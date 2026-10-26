import { Schema, Document, model } from "mongoose";

export interface IProduct extends Document {
    name: string;
    slug: string;
    sku: string;
    description: string;
    category: string;
    price: number;
    compareAtPrice?: number;
    images: string[];
    stock: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 150
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        sku: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },
        category: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            index: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        compareAtPrice: {
            type: Number,
            min: 0
        },
        images: {
            type: [String],
            default: []
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
productSchema.index({ name: "text", description: "text" });

export const Product = model<IProduct>("Product", productSchema);
