
import { Router } from "express";
import mongoose from "mongoose";

import Product from "../models/product.js";
import Order from "../models/order.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { ORDER_STATUS, PRODUCT_STATUS } from "../constants.js";

const router = Router();

// Every route in this file requires administrator access.
router.use(protect, adminOnly);

// Convert a product name into a URL-friendly slug.
const createSlug = (name) =>
    name
        .trim()
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

// Check whether a value is a valid non-negative price.
const isValidPrice = (value) =>
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0;

// Check whether stock is a non-negative whole number.
const isValidStock = (value) =>
    Number.isInteger(value) && value >= 0;

// GET /api/admin/orders
// List orders for the administrator.
router.get("/orders", async (req, res, next) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const requestedLimit =
            Number.parseInt(req.query.limit, 10) || 10;

        const limit = Math.min(Math.max(requestedLimit, 1), 100);

        const filter = {};

        if (req.query.status) {
            if (!Object.values(ORDER_STATUS).includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status.",
                });
            }

            filter.orderStatus = req.query.status;
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate("user", "name email")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            orders,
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

// PATCH /api/admin/orders/:id/status
// Update the status of an existing order.
router.patch("/orders/:id/status", async (req, res, next) => {
    try {
        const { id } = req.params;
        const orderStatus = req.body.orderStatus || req.body.status;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }

        if (!Object.values(ORDER_STATUS).includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status.",
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        // Do not allow an order to leave a terminal state.
        if (
            order.orderStatus === ORDER_STATUS.DELIVERED ||
            order.orderStatus === ORDER_STATUS.CANCELLED
        ) {
            return res.status(409).json({
                success: false,
                message: "A delivered or cancelled order cannot be changed.",
            });
        }

        order.orderStatus = orderStatus;
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order,
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/admin/products
// List all products (active and inactive) for the administrator.
router.get("/products", async (req, res, next) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const requestedLimit =
            Number.parseInt(req.query.limit, 10) || 50;

        const limit = Math.min(Math.max(requestedLimit, 1), 100);

        const filter = {};

        if (req.query.status && Object.values(PRODUCT_STATUS).includes(req.query.status)) {
            filter.status = req.query.status;
        }

        if (req.query.category && req.query.category !== "All teas") {
            filter.category = req.query.category.trim();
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

// POST /api/admin/products
// Create a new tea product.
router.post("/products", async (req, res, next) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image = "",
            stock = 0,
            status = PRODUCT_STATUS.ACTIVE,
            isFeatured = false,
        } = req.body;

        if (
            typeof name !== "string" ||
            typeof description !== "string" ||
            typeof category !== "string" ||
            !name.trim() ||
            !description.trim() ||
            !category.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, description, and category are required.",
            });
        }

        if (!isValidPrice(price) || !isValidStock(stock)) {
            return res.status(400).json({
                success: false,
                message: "Price must be non-negative and stock must be a non-negative integer.",
            });
        }

        if (!Object.values(PRODUCT_STATUS).includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product status.",
            });
        }

        if (typeof image !== "string" || typeof isFeatured !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Image must be a string and isFeatured must be a boolean.",
            });
        }

        const slug = createSlug(name);

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Product name must contain letters or numbers.",
            });
        }

        const existingProduct = await Product.findOne({ slug });

        if (existingProduct) {
            return res.status(409).json({
                success: false,
                message: "A product with this name already exists.",
            });
        }

        const product = await Product.create({
            name: name.trim(),
            slug,
            description: description.trim(),
            price,
            category: category.trim(),
            image: image.trim(),
            stock,
            status,
            isFeatured,
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully.",
            product,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A product with this slug already exists.",
            });
        }

        next(error);
    }
});

// PATCH /api/admin/products/:id
// Update selected fields of a product.
router.patch("/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "stock",
            "status",
            "isFeatured",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (Object.hasOwn(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one valid product field to update.",
            });
        }

        if (
            Object.hasOwn(updates, "name") &&
            (typeof updates.name !== "string" || !updates.name.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Product name cannot be empty.",
            });
        }

        if (
            Object.hasOwn(updates, "description") &&
            (typeof updates.description !== "string" ||
                !updates.description.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Product description cannot be empty.",
            });
        }

        if (
            Object.hasOwn(updates, "category") &&
            (typeof updates.category !== "string" ||
                !updates.category.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Product category cannot be empty.",
            });
        }

        if (
            Object.hasOwn(updates, "price") &&
            !isValidPrice(updates.price)
        ) {
            return res.status(400).json({
                success: false,
                message: "Price must be a non-negative number.",
            });
        }

        if (
            Object.hasOwn(updates, "stock") &&
            !isValidStock(updates.stock)
        ) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative whole number.",
            });
        }

        if (
            Object.hasOwn(updates, "status") &&
            !Object.values(PRODUCT_STATUS).includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product status.",
            });
        }

        if (
            Object.hasOwn(updates, "image") &&
            typeof updates.image !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Image must be a string.",
            });
        }

        if (
            Object.hasOwn(updates, "isFeatured") &&
            typeof updates.isFeatured !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "isFeatured must be a boolean.",
            });
        }

        if (Object.hasOwn(updates, "name")) {
            updates.name = updates.name.trim();
            updates.slug = createSlug(updates.name);

            if (!updates.slug) {
                return res.status(400).json({
                    success: false,
                    message: "Product name must contain letters or numbers.",
                });
            }
        }

        if (Object.hasOwn(updates, "description")) {
            updates.description = updates.description.trim();
        }

        if (Object.hasOwn(updates, "category")) {
            updates.category = updates.category.trim();
        }

        if (Object.hasOwn(updates, "image")) {
            updates.image = updates.image.trim();
        }

        const product = await Product.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            product,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A product with this slug already exists.",
            });
        }

        next(error);
    }
});

// DELETE /api/admin/products/:id
// Permanently delete a product.
router.delete("/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID.",
            });
        }

        // Prevent deletion if an order already references this product.
        const referencedOrder = await Order.exists({
            "items.product": id,
        });

        if (referencedOrder) {
            return res.status(409).json({
                success: false,
                message: "This product belongs to an existing order. Set its status to inactive instead.",
            });
        }

        const product = await Product.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
});

export default router;
