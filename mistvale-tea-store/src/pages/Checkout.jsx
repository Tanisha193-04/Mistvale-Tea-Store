
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api/api.js";
import { resolveMongoId } from "../utils/cart.js";

export default function Checkout() {
    const { cart, subtotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        phone: "",
        address: "",
        city: "",
        state: "",
        postalCode: "",
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const inputClass =
        "w-full rounded-lg border border-[#DED8CA] bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-[#AAA69C] focus:border-[#496B50] focus:ring-2 focus:ring-[#496B50]/10";

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (submitting) return;

        if (cart.length === 0) {
            setError("Your cart is empty. Add some tea before checking out.");
            return;
        }

        setSubmitting(true);

        try {
            const items = cart.map((item) => {
                const rawId = item._id || item.productId || item.id;
                const resolvedId = resolveMongoId(rawId) || resolveMongoId(item.name) || String(rawId);
                return {
                    productId: resolvedId,
                    name: item.name,
                    quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
                };
            });

            const shippingAddress = {
                fullName: formData.name.trim(),
                phone: formData.phone.trim(),
                addressLine1: formData.address.trim(),
                addressLine2: "",
                city: formData.city.trim(),
                state: formData.state.trim(),
                postalCode: formData.postalCode.trim(),
                country: "India",
            };

            const data = await apiRequest("/orders", {
                method: "POST",
                body: JSON.stringify({
                    items,
                    shippingAddress,
                    paymentMethod: "cod",
                }),
            });

            if (!data.success || !data.order) {
                throw new Error(data.message || "Unable to place order.");
            }

            clearCart();

            navigate("/order-confirmation", {
                replace: true,
                state: { orderId: data.order._id || data.order.id },
            });
        } catch (submitError) {
            console.error("Checkout failed:", submitError);
            setError(submitError.message || "We couldn't place your order. Please try again.");
            setSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#F7F4EC] text-[#243D30]">
            <header className="flex items-center justify-between border-b border-[#E6E0D3] px-6 py-5 sm:px-12">
                <Link to="/" className="font-serif text-2xl font-semibold">
                    Mistvale<span className="text-[#9A8056]">.</span>
                </Link>

                <Link to="/" className="text-sm hover:underline">
                    Back to store
                </Link>
            </header>

            <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
                <div className="mb-10">
                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9A8056]">
                        Almost time for tea
                    </p>

                    <h1 className="font-serif text-4xl sm:text-5xl">
                        Checkout
                    </h1>

                    <p className="mt-3 text-sm text-[#6B756C]">
                        Enter your delivery details and review your selection.
                    </p>
                </div>

                <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
                    <form
                        onSubmit={handleSubmit}
                        className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8"
                    >
                        <h2 className="font-serif text-2xl">
                            Delivery information
                        </h2>

                        <div className="mt-6 space-y-5">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Full name
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    minLength={2}
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Email address
                                    </label>

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        Phone number
                                    </label>

                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="10-digit phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        pattern="[0-9]{10}"
                                        title="Enter a 10-digit phone number"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="address"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Street address
                                </label>

                                <textarea
                                    id="address"
                                    name="address"
                                    autoComplete="street-address"
                                    placeholder="House number, street, area"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    minLength={5}
                                    rows={3}
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="city"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        City
                                    </label>

                                    <input
                                        id="city"
                                        name="city"
                                        autoComplete="address-level2"
                                        placeholder="Enter city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="state"
                                        className="mb-2 block text-sm font-medium"
                                    >
                                        State
                                    </label>

                                    <input
                                        id="state"
                                        name="state"
                                        autoComplete="address-level1"
                                        placeholder="Enter state"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="postalCode"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    PIN code
                                </label>

                                <input
                                    id="postalCode"
                                    name="postalCode"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="postal-code"
                                    placeholder="6-digit PIN code"
                                    value={formData.postalCode}
                                    onChange={handleChange}
                                    required
                                    pattern="[0-9]{6}"
                                    title="Enter a 6-digit PIN code"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || cart.length === 0}
                            className="mt-6 w-full rounded-lg bg-[#294735] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#1F3829] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? "Placing order..." : "Place order"}
                        </button>
                    </form>

                    <aside className="h-fit rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8">
                        <h2 className="font-serif text-2xl">
                            Order summary
                        </h2>

                        {cart.length === 0 ? (
                            <div className="py-8 text-center">
                                <p className="text-sm text-[#6B756C]">
                                    Your cart is empty.
                                </p>

                                <Link
                                    to="/#shop"
                                    className="mt-3 inline-block text-sm font-medium underline underline-offset-4"
                                >
                                    Explore teas
                                </Link>
                            </div>
                        ) : (
                            <div className="mt-6 space-y-5">
                                {cart.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-start justify-between gap-4"
                                    >
                                        <div className="flex items-start gap-3">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="size-16 rounded-lg object-cover"
                                                />
                                            )}

                                            <div>
                                                <p className="text-sm font-medium">
                                                    {item.name}
                                                </p>

                                                <p className="mt-1 text-xs text-[#6B756C]">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="whitespace-nowrap text-sm font-medium">
                                            ₹
                                            {(
                                                Number(item.price) * item.quantity
                                            ).toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                ))}

                                <div className="border-t border-[#E6E0D3] pt-4">
                                    <div className="flex justify-between text-sm">
                                        <span>Subtotal</span>
                                        <span>
                                            ₹{subtotal.toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex justify-between text-sm">
                                        <span>Shipping</span>
                                        <span>Calculated later</span>
                                    </div>

                                    <div className="mt-5 flex justify-between border-t border-[#E6E0D3] pt-4 font-medium">
                                        <span>Estimated total</span>
                                        <span>
                                            ₹{subtotal.toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-xs leading-5 text-[#6B756C]">
                                        Shipping charges and any applicable taxes have not
                                        yet been added.
                                    </p>
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </section>
        </main>
    );
}
