import {Request, Response, NextFunction} from "express";
import {ZodError} from "zod";
import {AppError} from "../utils/app-error";

export function errorHandler(
    error: unknown,
    req: Request,
    resp: Response,
    next: NextFunction
) {
    console.error(error);

    if (error instanceof ZodError) {
        return resp.status(400).json({
            message: "Validation Failed",
            errors: error.flatten().fieldErrors
        });
    }

    if (error instanceof AppError) {
        return resp.status(error.statusCode).json({
            message: error.message
        });
    }

    return resp.status(500).json({
        message: "Internal Server Error"
    });
}
