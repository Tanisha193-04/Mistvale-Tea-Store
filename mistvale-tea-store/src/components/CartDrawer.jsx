import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "./Button.jsx";
import Icon from "./Icon.jsx";
import { getProducts } from "../utils/productStorage.js";

export default function CartDrawer({
  open,
  items,
  onClose,
  onChangeQuantity,
  onRemoveItem,
}) {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

  // Support both array-based and object-based cart data.
  const cartItems = (Array.isArray(items)
    ? items
    : Object.values(items || {})
  )
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      // Support both { product, quantity } and { id, name, price, quantity }.
      const product = item.product || item;
      const id = product.id ?? product._id ?? item.id ?? item._id;

      return {
        product: {
          ...product,
          id: id != null ? String(id) : null,
        },
        quantity: Number(item.quantity) || 0,
      };
    })
    .filter(
      (item) =>
        item.product &&
        item.product.id != null &&
        item.quantity > 0
    );

  const count = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum +
      Number(item.product.price || 0) * item.quantity,
    0
  );

  useEffect(() => {
    setMessage("");
  }, [open, count]);

  function getCurrentStock(productId) {
    if (!productId) return 0;

    const idStr = String(productId);
    const inCart = cartItems.find((entry) => entry?.product?.id === idStr);
    if (inCart?.product?.stock !== undefined && inCart.product.stock !== null) {
      return Math.max(0, Number(inCart.product.stock) || 0);
    }

    const storedProducts = getProducts() || [];
    const currentProduct = storedProducts.find(
      (product) => product && String(product.id ?? product._id) === idStr
    );

    return currentProduct
      ? Math.max(0, Number(currentProduct.stock) || 0)
      : 10;
  }

  function handleQuantityChange(productId, quantity) {
    setMessage("");

    const currentStock = getCurrentStock(productId);

    if (quantity > currentStock) {
      setMessage(
        currentStock === 0
          ? "This tea is currently sold out."
          : `Only ${currentStock} item(s) are currently available.`
      );
      return;
    }

    const result = onChangeQuantity?.(productId, quantity);

    if (result?.success === false) {
      setMessage(
        result.message || "Unable to update the quantity."
      );
    }
  }

  function handleRemove(productId) {
    setMessage("");
    onRemoveItem?.(productId);
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-[#0b1710]/50 transition ${open ? "visible opacity-100" : "invisible opacity-0"
          }`}
        onMouseDown={onClose}
      />

      <aside
        aria-label="Shopping bag"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[460px] flex-col bg-[#f6f1e7] px-8 shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex min-h-[104px] items-center justify-between border-b border-[var(--line)]">
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-widest text-[#4f7942]">
              Your selection
            </p>
            <h2 className="m-0 text-3xl">Shopping bag</h2>
          </div>

          <Button
            variant="text"
            aria-label="Close cart"
            onClick={onClose}
          >
            <Icon name="close" />
          </Button>
        </div>

        {message && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {message}
          </p>
        )}

        {!count ? (
          <div className="m-auto pb-20 text-center">
            <span className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-[#ebe2cf] text-[#1f3d2b]">
              <Icon name="bag" size={30} />
            </span>

            <h3 className="text-2xl">Your bag is quiet</h3>

            <p className="mb-5 text-sm text-[#6d726e]">
              Choose a tea for your next unhurried cup.
            </p>

            <Button onClick={onClose}>Explore the teas</Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto py-6">
            {cartItems.map(({ product, quantity }) => {
              const stock = getCurrentStock(product.id);
              const soldOut = stock <= 0;
              const atStockLimit = quantity >= stock;

              return (
                <div
                  key={product.id}
                  className="mb-5 grid grid-cols-[96px_1fr] gap-4 border-b border-[var(--line)] pb-5"
                >
                  <img
                    src={product.image || ""}
                    alt={product.name || "Tea product"}
                    className="aspect-square rounded-lg object-cover"
                  />

                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] uppercase tracking-widest text-[#4f7942]">
                      Hill-grown tea
                    </p>

                    <h3 className="mb-1 text-xl">
                      {product.name || "Unnamed tea"}
                    </h3>

                    <p className="text-sm">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>

                    <p
                      className={`mt-1 text-xs ${soldOut
                          ? "text-red-700"
                          : stock <= 5
                            ? "text-amber-800"
                            : "text-[#6d726e]"
                        }`}
                    >
                      {soldOut
                        ? "Currently sold out"
                        : `${stock} available in stock`}
                    </p>

                    <div className="mt-3 flex h-10 w-28 items-center justify-between rounded-lg border border-[var(--line)]">
                      <Button
                        variant="text"
                        aria-label={`Decrease ${product.name || "tea"
                          } quantity`}
                        className="w-9 px-1"
                        disabled={quantity <= 1}
                        onClick={() =>
                          handleQuantityChange(
                            product.id,
                            quantity - 1
                          )
                        }
                      >
                        <Icon name="minus" size={16} />
                      </Button>

                      <span>{quantity}</span>

                      <Button
                        variant="text"
                        aria-label={`Increase ${product.name || "tea"
                          } quantity`}
                        className="w-9 px-1"
                        disabled={atStockLimit}
                        onClick={() =>
                          handleQuantityChange(
                            product.id,
                            quantity + 1
                          )
                        }
                      >
                        <Icon name="plus" size={16} />
                      </Button>
                    </div>

                    {atStockLimit && !soldOut && (
                      <p className="mt-2 text-xs text-[#6d726e]">
                        Maximum available quantity reached.
                      </p>
                    )}

                    {onRemoveItem && (
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        className="mt-3 text-xs text-[#6d726e] underline underline-offset-4 transition hover:text-[#1f3d2b]"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-between border-b border-[var(--line)] py-4">
              <span>Subtotal</span>
              <b>₹{subtotal.toLocaleString("en-IN")}</b>
            </div>

            <p className="mt-3 text-xs text-[#6d726e]">
              Shipping and taxes calculated at checkout.
            </p>

            <Button
              className="mt-4 w-full"
              onClick={() => {
                onClose();
                navigate("/checkout");
              }}
            >
              Proceed to checkout
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
