import type {UserRole} from "../models/user.model";

declare global {
    namespace Express {
        interface Request {
            auth?: {
                userId: string;
                sessionId: string;
                role: UserRole,
                name: string,
                email: string
            }
        }
    }
}
