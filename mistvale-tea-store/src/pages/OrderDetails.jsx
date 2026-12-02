import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api/api.js";

const orderStages = [
    {
        key: "pending",
        title: "Order Placed",
        description: "Your order has been received successfully.",
    },
    {
        key: "processing",
        title: "Processing",
        description: "Your tea is being prepared for dispatch.",
    },
    {
        key: "shipped",
        title: "Shipped",
        description: "Your order has been dispatched.",
    },
    {
        key: "delivered",
        title: "Delivered",
        description: "Your order has reached its destination.",
    },
];

function getStageIndex(status) {
    const s = String(status || "").toLowerCase();
    if (s === "pending" || s === "confirmed" || s === "placed") return 0;
    if (s === "processing") return 1;
    if (s === "shipped") return 2;
    if (s === "delivered") return 3;
    return 0;
}

function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function formatOrderDate(date) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
        dateStyle: "long",
        timeStyle: "short",
    });
}

export default function OrderDetails() {
    const { orderId } = useParams();
    const { user, authLoading } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchOrder() {
            if (!orderId) return;

            try {
                setLoading(true);
                const data = await apiRequest(`/orders/${orderId}`);
                if (!cancelled) {
                    setOrder(data.order);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("Failed to load order:", err);
                    setError(err.message || "Unable to load order details.");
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

    if (authLoading || loading) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
                <div className="text-center">
                    <p className="font-serif text-2xl font-semibold">Mistvale<span className="text-[#9A8056]">.</span></p>
                    <p className="mt-2 text-sm text-[#6B756C]">Loading order details...</p>
                </div>
            </main>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (error || !order) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
                <div className="max-w-md rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-8 text-center">
                    <h1 className="font-serif text-2xl font-semibold">Order Not Found</h1>
                    <p className="mt-2 text-sm text-[#6B756C]">
                        {error || "We could not find the order you are looking for."}
                    </p>
                    <Link
                        to="/account"
                        className="mt-6 inline-flex rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
                    >
                        Back to my account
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
    const createdAt = order.createdAt;
    const rawStatus = (order.orderStatus || order.status || "pending").toLowerCase();
    const isCancelled = rawStatus === "cancelled";
    const currentStage = getStageIndex(rawStatus);

    const displayStatus = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);

    return (
        <main className="min-h-screen bg-[#F7F4EC] text-[#243D30]">
            <header className="flex items-center justify-between border-b border-[#E6E0D3] px-6 py-5 sm:px-12">
                <Link to="/" className="font-serif text-2xl font-semibold">
                    Mistvale<span className="text-[#9A8056]">.</span>
                </Link>

                <Link
                    to="/account"
                    className="text-sm transition hover:underline"
                >
                    My account
                </Link>
            </header>

            <section className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
                <Link
                    to="/account"
                    className="text-sm text-[#6B756C] underline underline-offset-4"
                >
                    Back to order history
                </Link>

                <div className="mt-6">
                    <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9A8056]">
                        Your Mistvale purchase
                    </p>

                    <h1 className="font-serif text-4xl sm:text-5xl">
                        Order details
                    </h1>

                    <p className="mt-3 text-sm font-mono text-[#6B756C]">
                        Order #{orderNumber}
                    </p>
                </div>

                <section className="mt-8 rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-[#6B756C]">
                                Order date
                            </p>

                            <p className="mt-2 font-medium">
                                {formatOrderDate(createdAt)}
                            </p>
                        </div>

                        <span
                            className={`rounded-full px-4 py-2 text-sm font-medium ${isCancelled
                                    ? "bg-red-50 text-red-700"
                                    : rawStatus === "delivered"
                                        ? "bg-green-50 text-green-700"
                                        : "bg-[#E8EEE5] text-[#294735]"
                                }`}
                        >
                            {displayStatus}
                        </span>
                    </div>
                </section>

                {/* Order tracking */}
                <section className="mt-6 rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#9A8056]">
                        Order progress
                    </p>

                    <h2 className="mt-2 font-serif text-2xl">
                        {isCancelled ? "Order cancelled" : "Track your order"}
                    </h2>

                    {isCancelled ? (
                        <div
                            role="status"
                            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5"
                        >
                            <p className="font-medium text-red-800">
                                This order has been cancelled.
                            </p>
                            <p className="mt-2 text-sm leading-6 text-red-700">
                                The order will not progress to shipping or
                                delivery. Please contact the store if you need
                                further assistance.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-8">
                            {orderStages.map((stage, index) => {
                                const isComplete = index <= currentStage;
                                const isCurrent = index === currentStage;

                                return (
                                    <div
                                        key={stage.key}
                                        className="relative flex gap-4 pb-8 last:pb-0"
                                    >
                                        {index < orderStages.length - 1 && (
                                            <span
                                                aria-hidden="true"
                                                className={`absolute left-[15px] top-8 h-[calc(100%-16px)] w-0.5 ${index < currentStage
                                                        ? "bg-[#496B50]"
                                                        : "bg-[#E6E0D3]"
                                                    }`}
                                            />
                                        )}

                                        <div
                                            className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border ${isComplete
                                                    ? "border-[#294735] bg-[#294735] text-white"
                                                    : "border-[#D8D1C3] bg-[#F7F4EC] text-[#8B9088]"
                                                }`}
                                        >
                                            {isComplete ? (
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    className="size-4"
                                                    aria-hidden="true"
                                                >
                                                    <path
                                                        d="m5 12 4 4L19 6"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            ) : (
                                                <span className="text-xs">
                                                    {index + 1}
                                                </span>
                                            )}
                                        </div>

                                        <div className="pt-1">
                                            <p
                                                className={`text-sm font-semibold ${isComplete
                                                        ? "text-[#294735]"
                                                        : "text-[#8B9088]"
                                                    }`}
                                            >
                                                {stage.title}

                                                {isCurrent && (
                                                    <span className="ml-2 rounded-full bg-[#E8EEE5] px-2 py-1 text-[10px] font-medium text-[#294735]">
                                                        Current stage
                                                    </span>
                                                )}
                                            </p>

                                            <p className="mt-1 text-sm leading-6 text-[#6B756C]">
                                                {stage.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
                    {/* Items */}
                    <section className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8">
                        <h2 className="font-serif text-2xl">
                            Items ordered
                        </h2>

                        <div className="mt-6 space-y-5">
                            {items.map((item, index) => (
                                <div
                                    key={item.product || index}
                                    className="flex items-center justify-between gap-4 border-b border-[#E6E0D3] pb-5 last:border-0 last:pb-0"
                                >
                                    <div className="flex min-w-0 items-center gap-4">
                                        {item.image && (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="size-20 shrink-0 rounded-xl object-cover"
                                            />
                                        )}

                                        <div>
                                            <h3 className="font-medium">
                                                {item.name}
                                            </h3>

                                            <p className="mt-1 text-sm text-[#6B756C]">
                                                {formatCurrency(item.price)} each
                                            </p>

                                            <p className="mt-1 text-sm text-[#6B756C]">
                                                Quantity: {item.quantity}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="shrink-0 text-sm font-medium">
                                        {formatCurrency(
                                            Number(item.price) *
                                            Number(item.quantity)
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 flex justify-between border-t border-[#E6E0D3] pt-5 text-base font-semibold">
                            <span>Total</span>
                            <span>{formatCurrency(subtotal)}</span>
                        </div>
                    </section>

                    {/* Delivery address */}
                    <section className="h-fit rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 sm:p-8">
                        <h2 className="font-serif text-2xl">
                            Delivery address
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
                </div>

                <div className="mt-8">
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
