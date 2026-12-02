
import { reduceProductStock, updateProduct } from "./productStorage.js";

const ORDERS_KEY = "mistvale_orders";

export const ORDER_STATUSES = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
];

function saveOrders(orders) {
    try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
        window.dispatchEvent(new Event("orders-updated"));
        return true;
    } catch (error) {
        console.error("Failed to save orders:", error);
        return false;
    }
}

function restoreStock(items) {
    for (const item of items) {
        const productId = item.id;
        const product = JSON.parse(
            localStorage.getItem("mistvale_products") || "[]"
        ).find((entry) => entry.id === productId);

        if (!product) {
            return {
                success: false,
                message: `Could not restore stock for "${item.name}".`,
            };
        }

        const currentStock = Number(product.stock) || 0;

        const updated = updateProduct(productId, {
            stock: currentStock + item.quantity,
        });

        if (!updated) {
            return {
                success: false,
                message: `Could not restore stock for "${item.name}".`,
            };
        }
    }

    return { success: true };
}

export function getOrders() {
    try {
        const orders = JSON.parse(
            localStorage.getItem(ORDERS_KEY) || "[]"
        );

        return Array.isArray(orders) ? orders : [];
    } catch {
        return [];
    }
}

export function getOrderById(orderId) {
    return getOrders().find((order) => order.id === orderId) || null;
}

export function createOrder({ userId = null, customer, items }) {
    if (!customer || !Array.isArray(items) || items.length === 0) {
        return {
            success: false,
            message: "Customer details and cart items are required.",
        };
    }

    const normalizedItems = [];

    for (const item of items) {
        const price = Number(item.price);
        const quantity = Number(item.quantity);

        if (
            !Number.isFinite(price) ||
            price < 0 ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            return {
                success: false,
                message: "One or more cart items have an invalid price or quantity.",
            };
        }

        normalizedItems.push({
            id: item.id,
            name: item.name,
            price,
            quantity,
            image: item.image || "",
        });
    }

    // Deduct inventory before saving the order.
    // The stock utility validates availability and prevents overselling.
    const stockResult = reduceProductStock(normalizedItems);

    if (!stockResult.success) {
        return {
            success: false,
            message: stockResult.message || "Insufficient stock. Please update your cart.",
        };
    }

    const order = {
        id: crypto.randomUUID(),
        orderNumber: `MV-${Date.now().toString().slice(-8)}`,
        userId,
        customer: {
            name: customer.name.trim(),
            email: customer.email.trim().toLowerCase(),
            phone: customer.phone.trim(),
            address: customer.address.trim(),
            city: customer.city.trim(),
            state: customer.state.trim(),
            postalCode: customer.postalCode.trim(),
        },
        items: normalizedItems,
        subtotal: normalizedItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        ),
        status: "Placed",
        stockDeducted: true,
        stockRestored: false,
        createdAt: new Date().toISOString(),
    };

    const orders = getOrders();
    orders.push(order);

    if (!saveOrders(orders)) {
        // If saving the order fails, attempt to undo the stock deduction.
        const rollback = restoreStock(normalizedItems);

        return {
            success: false,
            message: rollback.success
                ? "Unable to save your order. Please try again."
                : "Unable to save the order, and stock restoration needs attention.",
        };
    }

    return { success: true, order };
}

export function updateOrderStatus(orderId, newStatus) {
    if (!ORDER_STATUSES.includes(newStatus)) {
        return { success: false, message: "Invalid order status." };
    }

    const orders = getOrders();
    const order = orders.find((entry) => entry.id === orderId);

    if (!order) {
        return { success: false, message: "Order not found." };
    }

    if (newStatus === "Cancelled" && order.status !== "Cancelled") {
        if (order.stockDeducted && !order.stockRestored) {
            const restoration = restoreStock(order.items);

            if (!restoration.success) {
                return restoration;
            }

            order.stockRestored = true;
        }
    }

    const updatedOrders = orders.map((entry) =>
        entry.id === orderId
            ? { ...entry, status: newStatus, stockRestored: order.stockRestored ?? false }
            : entry
    );

    if (!saveOrders(updatedOrders)) {
        return {
            success: false,
            message: "Unable to update the order status.",
        };
    }

    return {
        success: true,
        order: updatedOrders.find((entry) => entry.id === orderId),
    };
}
