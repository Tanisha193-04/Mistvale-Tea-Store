import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    getCart,
    addToCart as addCartItem,
    updateCartQuantity as updateCartItemQuantity,
    removeFromCart as removeCartItem,
    clearCart as clearSavedCart,
    getCartCount,
    getCartSubtotal,
} from "../utils/cart.js";

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => getCart());

    useEffect(() => {
        function handleCartUpdate() {
            setCart(getCart());
        }

        window.addEventListener("cart-updated", handleCartUpdate);

        return () => {
            window.removeEventListener(
                "cart-updated",
                handleCartUpdate
            );
        };
    }, []);

    function addItem(product) {
        if (!product) {
            return {
                success: false,
                message: "No product provided.",
            };
        }

        const id = product.id || product._id;
        const stock = Number(product.stock ?? 10);

        if (stock <= 0) {
            return {
                success: false,
                message: "This product is sold out.",
            };
        }

        const currentCart = getCart();
        const existingItem = currentCart.find(
            (item) => String(item.id || item._id) === String(id)
        );

        const currentQuantity = Number(existingItem?.quantity ?? 0);

        if (currentQuantity + 1 > stock) {
            return {
                success: false,
                message: `Only ${stock} unit(s) of ${product.name} are available.`,
            };
        }

        const result = addCartItem({
            ...product,
            id,
            stock,
        });

        return result;
    }

    function updateQuantity(productId, quantity) {
        const requestedQuantity = Number(quantity);

        if (
            !Number.isInteger(requestedQuantity) ||
            requestedQuantity < 1
        ) {
            return {
                success: false,
                message: "Quantity must be at least 1.",
            };
        }

        return updateCartItemQuantity(productId, requestedQuantity);
    }

    function removeItem(productId) {
        removeCartItem(productId);
    }

    function clearCart() {
        clearSavedCart();
    }

    const itemCount = getCartCount();
    const subtotal = getCartSubtotal();

    return (
        <CartContext.Provider
            value={{
                cart,
                itemCount,
                subtotal,
                addItem,
                updateQuantity,
                removeItem,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            "useCart must be used inside CartProvider"
        );
    }

    return context;
}
