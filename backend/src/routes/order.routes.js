
import { Router } from "express";
import mongoose from "mongoose";

import Order from "../models/order.js";
import Product from "../models/product.js";
import { protect } from "../middleware/auth.js";
import { PRODUCT_STATUS } from "../constants.js";

const router = Router();

// All order routes require an authenticated customer.

// POST /api/orders
// Create an order using trusted product prices from MongoDB.
router.post("/", protect, async (req, res, next) => {
    const { items, shippingAddress, paymentMethod = "cod", notes = "" } =
        req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Your order must contain at least one item.",
        });
    }

    if (!shippingAddress || typeof shippingAddress !== "object") {
        return res.status(400).json({
            success: false,
            message: "A shipping address is required.",
        });
    }

    if (!["cod", "online"].includes(paymentMethod)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method.",
        });
    }

    if (typeof notes !== "string" || notes.length > 1000) {
        return res.status(400).json({
            success: false,
            message: "Order notes must be 1000 characters or fewer.",
        });
    }

    const requiredAddressFields = [
        "fullName",
        "phone",
        "addressLine1",
        "city",
        "state",
        "postalCode",
    ];

    for (const field of requiredAddressFields) {
        if (
            typeof shippingAddress[field] !== "string" ||
            !shippingAddress[field].trim()
        ) {
            return res.status(400).json({
                success: false,
                message: `Shipping address field "${field}" is required.`,
            });
        }
    }

    // Combine repeated product IDs so quantities cannot bypass stock checks.
    const quantities = new Map();

    const legacySlugs = [
        "assam-breakfast",
        "darjeeling",
        "kashmiri-kahwa",
        "masala-chai",
        "nilgiri",
        "chamomile-tulsi",
        "hibiscus-rose",
        "tea-lovers-sampler",
    ];

    for (const item of items) {
        if (!item || !Number.isInteger(item.quantity) || item.quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Each item needs a valid productId and positive integer quantity.",
            });
        }

        let productId = typeof item.productId === "string" ? item.productId.trim() : String(item.productId || "");

        // If not a valid ObjectId, attempt resolution via legacy index, name, or slug
        if (!mongoose.isValidObjectId(productId)) {
            const legacyIndex = Number.parseInt(productId, 10);
            let matchedProduct = null;

            if (Number.isInteger(legacyIndex) && legacyIndex >= 1 && legacyIndex <= legacySlugs.length) {
                matchedProduct = await Product.findOne({ slug: legacySlugs[legacyIndex - 1] });
            } else if (typeof item.name === "string" && item.name.trim()) {
                matchedProduct = await Product.findOne({ name: item.name.trim() });
            } else if (typeof item.slug === "string" && item.slug.trim()) {
                matchedProduct = await Product.findOne({ slug: item.slug.trim() });
            }

            if (matchedProduct) {
                productId = String(matchedProduct._id);
            }
        }

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Each item needs a valid productId and positive integer quantity.",
            });
        }

        const id = productId;
        const combinedQuantity = (quantities.get(id) || 0) + item.quantity;

        if (combinedQuantity > 1000) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is too large.",
            });
        }

        quantities.set(id, combinedQuantity);
    }

    // Limit the number of distinct products in one request.
    if (quantities.size > 50) {
        return res.status(400).json({
            success: false,
            message: "An order cannot contain more than 50 different products.",
        });
    }

    const session = await mongoose.startSession();

    try {
        let createdOrder;

        await session.withTransaction(async () => {
            const orderItems = [];
            let subtotal = 0;

            for (const [productId, quantity] of quantities.entries()) {
                // Read the product and its price from the database, not the client.
                const product = await Product.findOne({
                    _id: productId,
                    status: PRODUCT_STATUS.ACTIVE,
                }).session(session);

                if (!product) {
                    const error = new Error(
                        `Product ${productId} was not found or is unavailable.`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                if (product.stock < quantity) {
                    const error = new Error(
                        `Insufficient stock for "${product.name}".`
                    );
                    error.statusCode = 409;
                    throw error;
                }

                // Atomically reduce stock only if enough stock remains.
                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        status: PRODUCT_STATUS.ACTIVE,
                        stock: { $gte: quantity },
                    },
                    {
                        $inc: { stock: -quantity },
                    },
                    {
                        new: true,
                        session,
                    }
                );

                if (!updatedProduct) {
                    const error = new Error(
                        `Stock changed for "${product.name}". Please try again.`
                    );
                    error.statusCode = 409;
                    throw error;
                }

                const lineTotal = product.price * quantity;
                subtotal += lineTotal;

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    quantity,
                });
            }

            // Keep shipping cost server-controlled.
            const shippingFee = 0;
            const total = Number((subtotal + shippingFee).toFixed(2));

            const [order] = await Order.create(
                [
                    {
                        user: req.user._id,
                        items: orderItems,
                        shippingAddress,
                        subtotal: Number(subtotal.toFixed(2)),
                        shippingFee,
                        total,
                        paymentMethod,
                        paymentStatus: "pending",
                        notes: notes.trim(),
                    },
                ],
                { session }
            );

            createdOrder = order;
        });

        return res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order: createdOrder,
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        return next(error);
    } finally {
        await session.endSession();
    }
});

// GET /api/orders/my-orders
// Return only the authenticated customer's orders.
router.get("/my-orders", protect, async (req, res, next) => {
    try {
        const orders = await Order.find({
            user: req.user._id,
        })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/orders/:id
// Customers can retrieve their own order; administrators can retrieve any order.
router.get("/:id", protect, async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }

        const query = { _id: id };
        if (req.user.role !== "admin") {
            query.user = req.user._id;
        }

        const order = await Order.findOne(query)
            .populate("user", "name email")
            .lean();

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        return res.status(200).json({
            success: true,
            order,
        });
    } catch (error) {
        next(error);
    }
});

export default router;
