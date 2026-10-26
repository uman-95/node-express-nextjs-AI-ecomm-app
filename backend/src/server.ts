import { connectDatabase } from "./config/database";
import app from "./app";
import { env } from "./config/env";
import {connectRedis} from "./config/redis";

async function bootstrap(): Promise<void> {
    await connectDatabase();
    await connectRedis();

    app.listen(env.PORT, () => {
        console.log("Server Created!");
    });
}

bootstrap().catch((error) => {
    console.log("Failed to start application: ", error);
    process.exit(1);
});
