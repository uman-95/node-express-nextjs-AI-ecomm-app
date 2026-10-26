import { User, iUser } from "../models/user.model";
import {AppError} from "../utils/app-error";

export async function findByEmail(
    email: string,
    includePasswordHash: boolean = false
): Promise<iUser | null> {

    const query = User.findOne({email});
    if (includePasswordHash) {
        query.select("+passwordHash");
    }

    return query.exec();
}

export async function findById(
    id: string
): Promise<iUser | null> {
    const query = User.findById(id);
    return query.exec();
}

export async function createUser(data: {
        name: string;
        email: string;
        passwordHash: string;
    }): Promise<iUser> {
    return User.create(data);
}
