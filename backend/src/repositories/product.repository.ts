import type { FilterQuery, UpdateQuery } from "mongoose";
import {IProduct, Product} from "../models/product.model";

export interface ProductFilters {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number
}

export interface ProductListOptions {
    page?: number;
    limit?: number;
    sort?: "newest" | "price_asc" | "price_desc";
}

export async function findProducts (
    filters: ProductFilters,
    options: ProductListOptions
) {
    const query: FilterQuery<IProduct> = {
        isActive: true
    };

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        query.price = {};

        if (filters.minPrice !== undefined) {
            query.price.$gte = filters.minPrice;
        }

        if (filters.maxPrice !== undefined) {
            query.price.$lte = filters.maxPrice;
        }
    }

    if (filters.search) {
        query.$text = { $search: filters.search };
    }

    const sortOptions = {
        newest: { createdAt: -1 },
        price_asc: { price: 1 },
        price_desc: { price: -1 }
    } as const;

    const skip = (options.page - 1) * options.limit;

    const [products, total] = await Promise.all([
        Product.find(query)
            .select("-__v")
            .sort(sortOptions[options.sort])
            .skip(skip)
            .limit(options.limit)
            .lean()
            .exec(),

        Product.countDocuments(query).exec()
    ]);

    return { products, total };
}

export async function findActiveBySlug (
    slug: string
) {
    const query = Product.findOne({
        isActive: true,
        slug: slug
    });

    return query.lean().exec();
}

export async function findById(id: string) {
    return Product.findById(id).exec();
}

export async function findBySlug(slug: string) {
    return Product.findOne({ slug }).exec();
}

export async function findBySku(sku: string) {
    return Product.findOne({ sku }).exec();
}

export async function createProduct(
    data: Pick<
        IProduct,
        | "name"
        | "slug"
        | "sku"
        | "description"
        | "category"
        | "price"
        | "images"
        | "stock"
    > & { compareAtPrice?: number }
) {
    return Product.create(data);
}

export async function updateProduct(
    id: string,
    data: UpdateQuery<IProduct>
) {
    return Product.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
    }).exec();
}

export async function deleteProduct(id: string) {
    return Product.findByIdAndDelete(id).exec();
}

export async function getInactiveProducts(
    filters: ProductFilters,
    options: ProductListOptions
) {
    const query: FilterQuery<IProduct> = {
        isActive: false
    };

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        query.price = {};
        if (filters.minPrice !== undefined) {
            query.price.$gte = filters.minPrice;
        }

        if (filters.maxPrice !== undefined) {
            query.price.$lte = filters.maxPrice;
        }
    }

    if (filters.search !== '') {
        query.$text = filters.search;
    }

    if (filters.category !== undefined) {
        query.category = filters.category;
    }

    const skip = (options.page - 1) * options.limit;
    const sortOptions = {
        newest: { createdAt: -1 },
        price_asc: { price: 1 },
        price_desc: { price: -1 }
    } as const;

    const [products, count] = await Promise.all([
        Product.find(query)
            .select('-__v')
            .sort(sortOptions[options.sort])
            .skip(skip)
            .limit(options.limit)
            .lean()
            .exec(),
        Product.countDocuments(query).exec()
    ]);

    return {products, count};
}
