
import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/product.js";
import {
    PRODUCT_STATUS,
    DEFAULT_PAGE,
    DEFAULT_LIMIT,
    MAX_LIMIT,
} from "../constants.js";

const router = Router();

// GET /api/products
// List active products with optional search, category, and pagination.
router.get("/", async (req, res, next) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || DEFAULT_PAGE
        );

        const requestedLimit =
            Number.parseInt(req.query.limit, 10) || DEFAULT_LIMIT;

        const limit = Math.min(
            Math.max(requestedLimit, 1),
            MAX_LIMIT
        );

        const filter = {
            status: PRODUCT_STATUS.ACTIVE,
        };

        // Filter products by category.
        if (
            typeof req.query.category === "string" &&
            req.query.category.trim()
        ) {
            filter.category = req.query.category.trim();
        }

        // Search product names and descriptions.
        if (
            typeof req.query.search === "string" &&
            req.query.search.trim()
        ) {
            const searchTerm = req.query.search.trim().slice(0, 100);

            filter.$text = {
                $search: searchTerm,
            };
        }

        // Optionally show only featured products.
        if (req.query.featured === "true") {
            filter.isFeatured = true;
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Product.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/products/:id
// Retrieve the details of one active product.
router.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const product = await Product.findOne({
            _id: id,
            status: PRODUCT_STATUS.ACTIVE,
        }).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        return res.status(200).json({
            success: true,
            product,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
