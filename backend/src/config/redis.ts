import { createClient } from "redis";

import { env } from "./env.js";

export const redis = createClient({
    url: env.REDIS_URL
});

redis.on("error", (error) => {
    console.error("Redis error:", error);
});

export async function connectRedis(): Promise<void> {
    await redis.connect();

    console.log("Redis connected");
}
