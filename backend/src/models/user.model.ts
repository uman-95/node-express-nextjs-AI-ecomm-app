import {model, Schema, Document} from "mongoose";

export type UserRole = "customer" | "admin";

export interface iUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<iUser>(
    {
        name: {
            type: String,
            required: true,
            minlength: 2,
            maxlength: 100
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            index: true
        },
        passwordHash: {
            type: String,
            required: true,
            select: false
        },role: {
            type: String,
            enum: ["customer", "admin"],
            default: "customer"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export const User = model<iUser>("User", userSchema);
