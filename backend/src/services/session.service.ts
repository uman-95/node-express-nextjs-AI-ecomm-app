
import crypto from "node:crypto";
import { redis } from "../config/redis.js";
import { AppError } from "../utils/app-error.js";

const SESSION_TTL = 60 * 60 * 24 * 30;

interface SessionData {
    userId: string;
    refreshTokenHash: string;
}

export interface RotatedSession {
    sessionId: string;
    userId: string;
    refreshToken: string;
}

function sessionKey(sessionId: string): string {
    return `session:${sessionId}`;
}

function refreshKey(hash: string): string {
    return `refresh:${hash}`;
}

function hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function generateRefreshToken(): string {
    return crypto.randomBytes(32).toString("base64url");
}

export async function createSession(data: {
    userId: string;
    role: string;
}): Promise<RotatedSession> {
    const sessionId = crypto.randomUUID();
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);

    const session: SessionData = {
        userId: data.userId,
        refreshTokenHash
    };

    await redis
        .multi()
        .set(sessionKey(sessionId), JSON.stringify(session), {
            EX: SESSION_TTL
        })
        .set(refreshKey(refreshTokenHash), sessionId, {
            EX: SESSION_TTL
        })
        .exec();

    return { sessionId, userId: data.userId, refreshToken };
}

export async function getSession(
    sessionId: string
): Promise<{ userId: string } | null> {
    const data = await redis.get(sessionKey(sessionId));

    if (!data) return null;

    const session = JSON.parse(data) as SessionData;
    return { userId: session.userId };
}

export async function rotateRefreshToken(
    oldRefreshToken: string
): Promise<RotatedSession> {
    const oldHash = hashToken(oldRefreshToken);
    const oldIndexKey = refreshKey(oldHash);

    const sessionId = await redis.get(oldIndexKey);

    if (!sessionId) {
        throw new AppError(401, "Invalid or expired refresh token");
    }

    const key = sessionKey(sessionId);
    const sessionJson = await redis.get(key);

    if (!sessionJson) {
        throw new AppError(401, "Session is invalid or expired");
    }

    const session = JSON.parse(sessionJson) as SessionData;

    if (session.refreshTokenHash !== oldHash) {
        throw new AppError(401, "Invalid or expired refresh token");
    }

    const newRefreshToken = generateRefreshToken();
    const newHash = hashToken(newRefreshToken);

    // Compare-and-rotate atomically to prevent concurrent reuse.
    const script = `
    local sessionJson = redis.call('GET', KEYS[1])
    local oldSessionIndex = redis.call('GET', KEYS[2])

    if not sessionJson or oldSessionIndex ~= ARGV[1] then
      return 0
    end

    local session = cjson.decode(sessionJson)

    if session.refreshTokenHash ~= ARGV[2] then
      return 0
    end

    session.refreshTokenHash = ARGV[3]

    redis.call('SET', KEYS[1], cjson.encode(session), 'EX', ARGV[4])
    redis.call('DEL', KEYS[2])
    redis.call('SET', KEYS[3], ARGV[1], 'EX', ARGV[4])

    return 1
  `;

    const result = await redis.eval(script, {
        keys: [key, oldIndexKey, refreshKey(newHash)],
        arguments: [
            sessionId,
            oldHash,
            newHash,
            String(SESSION_TTL)
        ]
    });

    if (Number(result) !== 1) {
        throw new AppError(401, "Refresh token has already been used or expired");
    }

    return {
        sessionId,
        userId: session.userId,
        refreshToken: newRefreshToken
    };
}

export async function deleteSession(sessionId: string): Promise<void> {
    const key = sessionKey(sessionId);
    const sessionJson = await redis.get(key);

    if (!sessionJson) return;

    const session = JSON.parse(sessionJson) as Partial<SessionData>;

    const transaction = redis.multi().del(key);

    if (session.refreshTokenHash) {
        transaction.del(refreshKey(session.refreshTokenHash));
    }

    await transaction.exec();
}
