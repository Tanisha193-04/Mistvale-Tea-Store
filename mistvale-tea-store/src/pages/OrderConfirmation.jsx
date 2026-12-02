import { useEffect, useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import { apiRequest } from "../api/api.js";

export default function OrderConfirmation() {
    const location = useLocation();
    const orderId = location.state?.orderId;

    if (!orderId) {
        return <Navigate to="/" replace />;
    }

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchOrder() {
            try {
                setLoading(true);
                const data = await apiRequest(`/orders/${orderId}`);
                if (!cancelled) {
                    setOrder(data.order);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("Failed to load order confirmation:", err);
                    setError("Unable to retrieve order details.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchOrder();

        return () => {
            cancelled = true;
        };
    }, [orderId]);

    if (loading) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
                <div className="text-center">
                    <p className="font-serif text-2xl font-semibold">Mistvale<span className="text-[#9A8056]">.</span></p>
                    <p className="mt-2 text-sm text-[#6B756C]">Loading your order confirmation...</p>
                </div>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
                <div className="max-w-md rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-8 text-center">
                    <h1 className="font-serif text-2xl font-semibold">Order Details Unavailable</h1>
                    <p className="mt-2 text-sm text-[#6B756C]">
                        {error || "Could not find the requested order."}
                    </p>
                    <Link
                        to="/"
                        className="mt-6 inline-flex rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
                    >
                        Return to storefront
                    </Link>
                </div>
            </main>
        );
    }

    const shipping = order.shippingAddress || {};
    const customer = {
        name: shipping.fullName || order.user?.name || "Customer",
        email: order.user?.email || "—",
        phone: shipping.phone || "—",
        address: [shipping.addressLine1, shipping.addressLine2].filter(Boolean).join(", "),
        city: shipping.city || "",
        state: shipping.state || "",
        postalCode: shipping.postalCode || "",
    };

    const items = order.items || [];
    const subtotal = order.subtotal ?? order.total ?? 0;
    const orderNumber = order._id ? `MV-${String(order._id).slice(-8).toUpperCase()}` : order.id;
    const createdAt = order.createdAt || new Date().toISOString();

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

            <section className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
                <div className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 text-center sm:p-10">
                    <div className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-[#E8EEE5] text-[#294735]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="size-8"
                            aria-hidden="true"
                        >
                            <path
                                d="m5 12 4 4L19 6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>

                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9A8056]">
                        Thank you for choosing Mistvale
                    </p>

                    <h1 className="font-serif text-4xl sm:text-5xl">
                        Order confirmed
                    </h1>

                    <p className="mt-4 text-sm leading-6 text-[#6B756C]">
                        Your order has been recorded successfully. We hope your next
                        cup brings you a little calm.
                    </p>

                    <div className="mt-8 rounded-xl bg-[#F7F4EC] p-5">
                        <p className="text-xs uppercase tracking-widest text-[#6B756C]">
                            Order ID
                        </p>

                        <p className="mt-2 text-xl font-semibold font-mono">
                            {orderNumber}
                        </p>

                        <p className="mt-2 text-xs text-[#6B756C]">
                            Placed on{" "}
                            {new Date(createdAt).toLocaleString("en-IN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                            })}
                        </p>
                    </div>
                </div>

                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                    <section className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6">
                        <h2 className="font-serif text-2xl">
                            Delivery details
                        </h2>

                        <div className="mt-5 space-y-3 text-sm leading-6">
                            <p className="font-medium">{customer.name}</p>
                            <p>{customer.email}</p>
                            <p>{customer.phone}</p>
                            <p>
                                {customer.address}
                                <br />
                                {customer.city}, {customer.state}
                                <br />
                                PIN: {customer.postalCode}
                            </p>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6">
                        <h2 className="font-serif text-2xl">
                            Order summary
                        </h2>

                        <div className="mt-5 space-y-4">
                            {items.map((item, index) => (
                                <div
                                    key={item.product || index}
                                    className="flex items-start justify-between gap-3 text-sm"
                                >
                                    <div>
                                        <p className="font-medium">{item.name}</p>
                                        <p className="mt-1 text-xs text-[#6B756C]">
                                            Quantity: {item.quantity}
                                        </p>
                                    </div>

                                    <p className="whitespace-nowrap">
                                        ₹{(
                                            Number(item.price) * item.quantity
                                        ).toLocaleString("en-IN")}
                                    </p>
                                </div>
                            ))}

                            <div className="flex justify-between border-t border-[#E6E0D3] pt-4 font-medium">
                                <span>Total</span>
                                <span>
                                    ₹{Number(subtotal).toLocaleString("en-IN")}
                                </span>
                            </div>

                            <p className="text-xs leading-5 text-[#6B756C]">
                                Payment method: Cash on Delivery (COD).
                            </p>
                        </div>
                    </section>
                </div>

                <div className="mt-8 text-center">
                    <Link
                        to="/"
                        className="inline-flex rounded-lg bg-[#294735] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#1F3829]"
                    >
                        Continue shopping
                    </Link>
                </div>
            </section>
        </main>
    );
}
