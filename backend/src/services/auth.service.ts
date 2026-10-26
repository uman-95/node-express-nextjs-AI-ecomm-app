import * as userRepository from "../repositories/user.repository";
import {AppError} from "../utils/app-error";
import argon2 from "argon2";
import {createSession, deleteSession, rotateRefreshToken} from "./session.service";
import {createAccessToken} from "../utils/jwt";
import {findByEmail} from "../repositories/user.repository";

interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

interface LoginInput {
    email: string;
    password: string
}

export async function register(
    input: RegisterInput
) {

    const existingUser = await userRepository.findByEmail(input.email, false);
    if (existingUser) {
        throw new AppError(
            409,
            "User Already Exists!"
        );
    }

    const hashedPassword = await argon2.hash(input.password);
    const user = await userRepository.createUser({
        name: input.name,
        email: input.email,
        passwordHash: hashedPassword
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

export async function login(input: LoginInput) {
    const existingUser = await userRepository.findByEmail(
        input.email,
        true
    );

    if (!existingUser) {
        throw new AppError(
            409,
            "Unable to find user!"
        );
    }

    const passwordValid =
        await argon2.verify(
            existingUser.passwordHash,
            input.password
        );

    if (!passwordValid) {
        throw new AppError(
            401,
            "Invalid email or password"
        );
    }

    if (!existingUser.isActive) {
        throw new AppError(
            403,
            "Account is disabled"
        );
    }

    const session = await createSession({
        userId: existingUser.id,
        role: existingUser.role
    });

    const accessToken = createAccessToken({
        sub: existingUser.id,
        role: existingUser.role,
        sessionId: session.sessionId
    });

    return {
        accessToken,
        refreshToken: session.refreshToken,
        sessionId: session.sessionId,
        user: {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
            role: existingUser.role
        }
    };
}

export async function refresh(refreshToken: string) {
    const session = await rotateRefreshToken(refreshToken);
    const user = await userRepository.findById(session.userId);

    if (!user || !user.isActive) {
        await deleteSession(session.sessionId);
        throw new AppError(401, "Session is no longer valid");
    }

    const accessToken = createAccessToken({
        sub: user.id,
        role: user.role,
        sessionId: session.sessionId
    });

    return {
        accessToken,
        refreshToken: session.refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
}
