import jwt from "jsonwebtoken";
import {UserRole} from "../models/user.model";
import {env} from "../config/env";

export interface AccessTokenPayload {
    sub: string,
    role: UserRole,
    sessionId: string
}

export function createAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: "15m"
    });
}

export function verifyAccessToken(
    token: string
): AccessTokenPayload {
    return jwt.verify(
        token,
        env.JWT_ACCESS_SECRET
    ) as AccessTokenPayload;
}
