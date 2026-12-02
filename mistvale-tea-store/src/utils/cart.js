import { getProducts } from "./productStorage.js";

const CART_KEY = "mistvale_cart";

const LEGACY_ID_MAP = {
    "1": "6ae218e268a0db46c2466b27",
    "2": "6ae218e268a0db46c2466b28",
    "3": "6ae218e268a0db46c2466b29",
    "4": "6ae218e268a0db46c2466b2a",
    "5": "6ae218e268a0db46c2466b2b",
    "6": "6ae218e268a0db46c2466b2c",
    "7": "6ae218e268a0db46c2466b2d",
    "8": "6ae218e268a0db46c2466b2e",
    "Assam Breakfast": "6ae218e268a0db46c2466b27",
    "Darjeeling": "6ae218e268a0db46c2466b28",
    "Kashmiri Kahwa": "6ae218e268a0db46c2466b29",
    "Masala Chai": "6ae218e268a0db46c2466b2a",
    "Nilgiri": "6ae218e268a0db46c2466b2b",
    "Chamomile & Tulsi": "6ae218e268a0db46c2466b2c",
    "Hibiscus Rose": "6ae218e268a0db46c2466b2d",
    "Tea Lover’s Sampler": "6ae218e268a0db46c2466b2e",
};

export function resolveMongoId(idOrName) {
    if (!idOrName) return "";
    const str = String(idOrName).trim();
    if (/^[0-9a-fA-F]{24}$/.test(str)) return str;
    return LEGACY_ID_MAP[str] || str;
}

function notifyCartUpdated() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cart-updated"));
    }
}

// Get all cart items.
export function getCart() {
    try {
        const cart = JSON.parse(
            localStorage.getItem(CART_KEY) || "[]"
        );

        if (!Array.isArray(cart)) return [];

        let needsResave = false;
        const sanitized = cart
            .filter((item) => item && typeof item === "object" && (item.id != null || item._id != null))
            .map((item) => {
                const currentId = String(item._id || item.productId || item.id || "");
                const validId = resolveMongoId(currentId) || resolveMongoId(item.name);
                if (validId && validId !== currentId) {
                    needsResave = true;
                    return {
                        ...item,
                        id: validId,
                        _id: validId,
                        productId: validId,
                    };
                }
                return item;
            });

        if (needsResave && typeof window !== "undefined") {
            try {
                localStorage.setItem(CART_KEY, JSON.stringify(sanitized));
            } catch (e) {
                // Ignore storage error
            }
        }

        return sanitized;
    } catch {
        return [];
    }
}

// Save cart items.
export function saveCart(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        notifyCartUpdated();

        return cart;
    } catch (error) {
        console.error("Failed to save cart:", error);
        return null;
    }
}

// Add a product to the cart, respecting available stock.
export function addToCart(product) {
    if (!product) {
        return {
            success: false,
            message: "Invalid product.",
        };
    }

    const productId = String(product.id || product._id || "");
    if (!productId) {
        return {
            success: false,
            message: "Product ID missing.",
        };
    }

    // Determine stock: from product object or productStorage
    let stock = product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
    if (stock === null) {
        const stored = (getProducts() || []).find((item) => item && String(item.id || item._id) === productId);
        stock = stored ? Number(stored.stock ?? 0) : 10;
    }

    if (!Number.isFinite(stock) || stock <= 0) {
        return {
            success: false,
            message: "This product is sold out.",
        };
    }

    const cart = getCart();

    const existingItem = cart.find(
        (item) => String(item.id || item._id) === productId
    );

    const currentQuantity = Number(existingItem?.quantity ?? 0);

    if (currentQuantity + 1 > stock) {
        return {
            success: false,
            message: `Only ${stock} unit(s) of ${product.name || "this tea"} are available.`,
        };
    }

    const updatedCart = existingItem
        ? cart.map((item) =>
            String(item.id || item._id) === productId
                ? {
                    ...item,
                    quantity: currentQuantity + 1,
                    stock,
                    price: Number(product.price ?? item.price),
                }
                : item
        )
        : [
            ...cart,
            {
                id: productId,
                productId,
                name: product.name,
                price: Number(product.price),
                image: product.image || "",
                stock,
                quantity: 1,
            },
        ];

    const savedCart = saveCart(updatedCart);

    if (!savedCart) {
        return {
            success: false,
            message: "Unable to save your cart. Please try again.",
        };
    }

    return {
        success: true,
        message: `${product.name} added to your bag.`,
        cart: savedCart,
    };
}

// Update a product's quantity without exceeding stock.
export function updateCartQuantity(productId, quantity) {
    const requestedQuantity = Number(quantity);
    const targetId = String(productId);

    if (
        !Number.isSafeInteger(requestedQuantity) ||
        requestedQuantity < 1
    ) {
        return {
            success: false,
            message: "Quantity must be a positive whole number.",
        };
    }

    const cart = getCart();

    const existingItem = cart.find(
        (item) => String(item.id || item._id) === targetId
    );

    if (!existingItem) {
        return {
            success: false,
            message: "This item is not in your cart.",
        };
    }

    let stock = existingItem.stock;
    if (stock === undefined || stock === null) {
        const stored = (getProducts() || []).find((p) => p && String(p.id || p._id) === targetId);
        stock = stored ? Number(stored.stock ?? 0) : 10;
    }

    if (requestedQuantity > stock) {
        return {
            success: false,
            message: `Only ${stock} unit(s) of ${existingItem.name || "this tea"} are available.`,
        };
    }

    const updatedCart = cart.map((item) =>
        String(item.id || item._id) === targetId
            ? {
                ...item,
                quantity: requestedQuantity,
                stock,
            }
            : item
    );

    const savedCart = saveCart(updatedCart);

    if (!savedCart) {
        return {
            success: false,
            message: "Unable to update your cart. Please try again.",
        };
    }

    return {
        success: true,
        message: "Cart quantity updated.",
        cart: savedCart,
    };
}

// Remove a product from the cart.
export function removeFromCart(productId) {
    const targetId = String(productId);
    const cart = getCart();

    return saveCart(
        cart.filter((item) => String(item.id || item._id) !== targetId)
    );
}

// Empty the cart.
export function clearCart() {
    return saveCart([]);
}

// Get the total number of items.
export function getCartCount() {
    return getCart().reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );
}

// Calculate the cart subtotal.
export function getCartSubtotal() {
    return getCart().reduce(
        (total, item) =>
            total + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );
}
