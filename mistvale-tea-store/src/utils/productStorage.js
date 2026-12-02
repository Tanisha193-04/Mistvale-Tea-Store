import { products as initialProducts } from "../data/products.js";

const PRODUCTS_KEY = "mistvale_products";

// Normalize products so stock is always a non-negative integer.
function normalizeProduct(product) {
    const stock = Number(product.stock);

    const validStock =
        product.stock !== undefined &&
        product.stock !== null &&
        product.stock !== "" &&
        Number.isSafeInteger(stock) &&
        stock >= 0;

    const normalizedStock = validStock ? stock : 0;

    return {
        ...product,
        stock: normalizedStock,
        price: Number(product.price),
        soldOut: normalizedStock === 0,
    };
}

// Notify components that product data has changed.
function notifyProductsUpdated() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("products-updated"));
    }
}

// Get all products and migrate older saved products.
export function getProducts() {
    try {
        const storedProducts = localStorage.getItem(PRODUCTS_KEY);

        if (storedProducts === null) {
            const normalizedProducts = initialProducts.map((product) =>
                normalizeProduct({
                    ...product,
                    stock:
                        product.stock ??
                        (product.soldOut ? 0 : 10),
                })
            );

            localStorage.setItem(
                PRODUCTS_KEY,
                JSON.stringify(normalizedProducts)
            );

            return normalizedProducts;
        }

        const parsedProducts = JSON.parse(storedProducts);

        if (!Array.isArray(parsedProducts)) {
            return initialProducts.map((product) =>
                normalizeProduct({
                    ...product,
                    stock:
                        product.stock ??
                        (product.soldOut ? 0 : 10),
                })
            );
        }

        // Retain Sold Out status, assign stock, and ensure valid MongoDB product IDs
        const normalizedProducts = parsedProducts.map((product) => {
            const rawId = String(product._id || product.id || "");
            const matchingInitial = initialProducts.find(
                (p) => String(p.id) === rawId || p.name === product.name
            );
            const resolvedId = matchingInitial ? matchingInitial.id : (rawId || initialProducts[0]?.id);

            const baseProduct = {
                ...product,
                id: resolvedId,
                _id: resolvedId,
            };

            if (
                product.stock !== undefined &&
                product.stock !== null &&
                product.stock !== ""
            ) {
                return normalizeProduct(baseProduct);
            }

            return normalizeProduct({
                ...baseProduct,
                stock: product.soldOut ? 0 : 10,
            });
        });

        localStorage.setItem(
            PRODUCTS_KEY,
            JSON.stringify(normalizedProducts)
        );

        return normalizedProducts;
    } catch (error) {
        console.error("Failed to load products:", error);
        return initialProducts.map((product) =>
            normalizeProduct({
                ...product,
                stock:
                    product.stock ??
                    (product.soldOut ? 0 : 10),
            })
        );
    }
}

// Save all products.
export function saveProducts(products) {
    try {
        if (!Array.isArray(products)) {
            return false;
        }

        const normalizedProducts = products.map(normalizeProduct);

        localStorage.setItem(
            PRODUCTS_KEY,
            JSON.stringify(normalizedProducts)
        );

        notifyProductsUpdated();
        return true;
    } catch (error) {
        console.error("Failed to save products:", error);
        return false;
    }
}

// Add a new product.
export function addProduct(product) {
    const currentProducts = getProducts();

    const stock = Number(product.stock);

    if (
        product.stock === undefined ||
        product.stock === null ||
        product.stock === "" ||
        !Number.isSafeInteger(stock) ||
        stock < 0
    ) {
        return null;
    }

    const price = Number(product.price);

    if (!Number.isFinite(price) || price <= 0) {
        return null;
    }

    const newProduct = normalizeProduct({
        ...product,
        id: Date.now(),
        price,
        stock,
    });

    const saved = saveProducts([
        ...currentProducts,
        newProduct,
    ]);

    return saved ? newProduct : null;
}

// Update an existing product.
export function updateProduct(productId, updates) {
    const currentProducts = getProducts();

    const productExists = currentProducts.some(
        (product) => product.id === productId
    );

    if (!productExists) {
        return false;
    }

    if (updates.stock !== undefined) {
        const stock = Number(updates.stock);

        if (
            updates.stock === "" ||
            updates.stock === null ||
            !Number.isSafeInteger(stock) ||
            stock < 0
        ) {
            return false;
        }
    }

    if (updates.price !== undefined) {
        const price = Number(updates.price);

        if (!Number.isFinite(price) || price <= 0) {
            return false;
        }
    }

    const updatedProducts = currentProducts.map((product) => {
        if (product.id !== productId) {
            return product;
        }

        return normalizeProduct({
            ...product,
            ...updates,
            id: product.id,
            price:
                updates.price !== undefined
                    ? Number(updates.price)
                    : product.price,
            stock:
                updates.stock !== undefined
                    ? Number(updates.stock)
                    : product.stock,
        });
    });

    return saveProducts(updatedProducts);
}

// Reduce stock after validating requested quantities.
// This function updates localStorage only; call it after validating
// an order and coordinate it with order creation.
export function reduceProductStock(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return {
            success: false,
            message: "No items were provided.",
        };
    }

    const requestedQuantities = new Map();

    for (const item of items) {
        const productId = item.productId ?? item.id;
        const quantity = Number(item.quantity);

        if (
            productId === undefined ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return {
                success: false,
                message: "An item has an invalid product ID or quantity.",
            };
        }

        requestedQuantities.set(
            productId,
            (requestedQuantities.get(productId) || 0) + quantity
        );
    }

    const currentProducts = getProducts();

    for (const [productId, quantity] of requestedQuantities) {
        const product = currentProducts.find(
            (item) => item.id === productId
        );

        if (!product) {
            return {
                success: false,
                message: "A product in your order no longer exists.",
            };
        }

        if (quantity > product.stock) {
            return {
                success: false,
                message: `Only ${product.stock} unit(s) of ${product.name} are available.`,
            };
        }
    }

    const updatedProducts = currentProducts.map((product) => {
        const quantity = requestedQuantities.get(product.id) || 0;

        return quantity > 0
            ? normalizeProduct({
                ...product,
                stock: product.stock - quantity,
            })
            : product;
    });

    const saved = saveProducts(updatedProducts);

    return saved
        ? { success: true, products: updatedProducts }
        : {
            success: false,
            message: "Unable to update stock. Please try again.",
        };
}

// Delete a product.
export function deleteProduct(productId) {
    const currentProducts = getProducts();

    const updatedProducts = currentProducts.filter(
        (product) => product.id !== productId
    );

    if (updatedProducts.length === currentProducts.length) {
        return false;
    }

    return saveProducts(updatedProducts);
}