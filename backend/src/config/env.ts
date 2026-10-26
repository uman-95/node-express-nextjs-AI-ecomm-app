import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "test", "production"])
        .default("development"),

    PORT: z.coerce.number().default(4000),

    MONGODB_URI: z.string().min(1),

    FRONTEND_URL: z.string().url(),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),

    REDIS_URL: z.string().min(1),

    RABBITMQ_URL: z.string().min(1),

    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),

    SENTRY_DSN: z.string().optional()
});

export const env = envSchema.parse(process.env);
