
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api/api.js";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
});

function formatPrice(amount) {
    return CURRENCY_FORMATTER.format(Number(amount) || 0);
}

function formatDate(date) {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function getStatusClasses(status) {
    switch (status) {
        case "Delivered":
            return "bg-green-100 text-green-800";
        case "Cancelled":
            return "bg-red-100 text-red-700";
        case "Shipped":
            return "bg-blue-100 text-blue-800";
        case "Processing":
            return "bg-amber-100 text-amber-800";
        default:
            return "bg-[#EBE5D8] text-[#526256]";
    }
}

export default function Account() {
    const navigate = useNavigate();
    const { user, logout, updateUserProfile, changePassword } = useAuth();

    const [orders, setOrders] = useState([]);

    // Profile editing
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(user?.name || "");
    const [email, setEmail] = useState(user?.email || "");
    const [profileError, setProfileError] = useState("");
    const [profileSuccess, setProfileSuccess] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);

    // Password change
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [showPasswords, setShowPasswords] = useState(false);

    useEffect(() => {
        setName(user?.name || "");
        setEmail(user?.email || "");
    }, [user]);

    useEffect(() => {
        let cancelled = false;

        async function loadOrders() {
            if (!user) {
                setOrders([]);
                return;
            }

            try {
                const data = await apiRequest("/orders/my-orders");
                if (!cancelled) {
                    const backendOrders = (data.orders || []).map((o) => ({
                        ...o,
                        id: o._id,
                        orderNumber: `MV-${String(o._id).slice(-8).toUpperCase()}`,
                        status: (o.orderStatus || "pending").charAt(0).toUpperCase() + (o.orderStatus || "pending").slice(1),
                        subtotal: o.subtotal ?? o.total ?? 0,
                    }));
                    setOrders(backendOrders);
                }
            } catch (err) {
                console.error("Failed to load customer orders:", err);
            }
        }

        loadOrders();

        return () => {
            cancelled = true;
        };
    }, [user]);

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    function handleEdit() {
        setName(user?.name || "");
        setEmail(user?.email || "");
        setProfileError("");
        setProfileSuccess("");
        setIsEditing(true);
    }

    function handleCancelEdit() {
        setName(user?.name || "");
        setEmail(user?.email || "");
        setProfileError("");
        setIsEditing(false);
    }

    async function handleSaveProfile(event) {
        event.preventDefault();
        setProfileError("");
        setProfileSuccess("");

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2) {
            setProfileError("Name must contain at least 2 characters.");
            return;
        }

        if (!normalizedEmail) {
            setProfileError("Email address is required.");
            return;
        }

        setSavingProfile(true);

        try {
            const result = await updateUserProfile({
                name: trimmedName,
                email: normalizedEmail,
            });

            if (!result.success) {
                setProfileError(
                    result.message || "Unable to update your profile."
                );
                return;
            }

            setIsEditing(false);
            setProfileSuccess(
                result.message || "Profile updated successfully."
            );
        } catch {
            setProfileError("Something went wrong. Please try again.");
        } finally {
            setSavingProfile(false);
        }
    }

    function handleCancelPasswordChange() {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
        setPasswordSuccess("");
        setShowPasswords(false);
        setShowPasswordForm(false);
    }

    async function handleChangePassword(event) {
        event.preventDefault();
        setPasswordError("");
        setPasswordSuccess("");

        if (!currentPassword) {
            setPasswordError("Enter your current password.");
            return;
        }

        if (newPassword.length < 8) {
            setPasswordError("Your new password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setPasswordError("The new passwords do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                "Your new password must be different from your current password."
            );
            return;
        }

        setSavingPassword(true);

        try {
            const result = await changePassword(currentPassword, newPassword);

            if (!result.success) {
                setPasswordError(
                    result.message || "Unable to change your password."
                );
                return;
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setShowPasswords(false);
            setShowPasswordForm(false);
            setPasswordSuccess(
                result.message || "Password changed successfully."
            );
        } catch {
            setPasswordError("Something went wrong. Please try again.");
        } finally {
            setSavingPassword(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#F7F4EC] px-5 py-10 text-[#243D30] sm:px-8 sm:py-14">
            <div className="mx-auto max-w-5xl">
                {/* Page heading */}
                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A8056]">
                        Your Mistvale account
                    </p>

                    <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
                        My Account
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-[#6B756C] sm:text-base">
                        Manage your account and keep track of your tea orders.
                    </p>
                </div>

                {/* Personal details */}
                <section className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="grid size-14 shrink-0 place-items-center rounded-full bg-[#E9E5D9] font-serif text-2xl text-[#294735]">
                                {(user?.name || user?.email || "U")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div>
                                <h2 className="font-serif text-2xl font-semibold">
                                    Personal Details
                                </h2>
                                <p className="mt-1 text-sm text-[#6B756C]">
                                    Manage your personal information.
                                </p>
                            </div>
                        </div>

                        {!isEditing && (
                            <button
                                type="button"
                                onClick={handleEdit}
                                className="rounded-lg border border-[#294735] px-5 py-2.5 text-sm font-medium text-[#294735] transition hover:bg-[#F3EFE5]"
                            >
                                Edit details
                            </button>
                        )}
                    </div>

                    {isEditing ? (
                        <form
                            onSubmit={handleSaveProfile}
                            className="mt-8 max-w-2xl space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="account-name"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Full name
                                </label>
                                <input
                                    id="account-name"
                                    type="text"
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    minLength={2}
                                    required
                                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="account-email"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Email address
                                </label>
                                <input
                                    id="account-email"
                                    type="email"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                                />
                            </div>

                            {profileError && (
                                <p
                                    role="alert"
                                    className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {profileError}
                                </p>
                            )}

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    disabled={savingProfile}
                                    className="rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829] disabled:opacity-60"
                                >
                                    {savingProfile ? "Saving..." : "Save changes"}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    disabled={savingProfile}
                                    className="rounded-lg border border-[#DED8CA] px-5 py-3 text-sm font-medium transition hover:bg-[#F3EFE5]"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="mt-7 grid gap-6 border-t border-[#E6E0D3] pt-6 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-[#7B8279]">
                                    Full name
                                </p>
                                <p className="mt-2 break-words font-medium">
                                    {user?.name || "Not provided"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-[#7B8279]">
                                    Email address
                                </p>
                                <p className="mt-2 break-all font-medium">
                                    {user?.email || "Not provided"}
                                </p>
                            </div>
                        </div>
                    )}

                    {profileSuccess && !isEditing && (
                        <p
                            role="status"
                            className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
                        >
                            {profileSuccess}
                        </p>
                    )}

                    <div className="mt-7 flex flex-wrap gap-3 border-t border-[#E6E0D3] pt-6">
                        <Link
                            to="/#shop"
                            className="inline-flex items-center justify-center rounded-lg border border-[#294735] px-5 py-3 text-sm font-medium text-[#294735] transition hover:bg-[#F3EFE5]"
                        >
                            Continue shopping
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
                        >
                            Sign Out
                        </button>
                    </div>
                </section>

                {/* Change password */}
                <section className="mt-6 rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-serif text-2xl font-semibold">
                                Password & Security
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-[#6B756C]">
                                Keep your account secure by updating your password.
                            </p>
                        </div>

                        {!showPasswordForm && (
                            <button
                                type="button"
                                onClick={() => {
                                    setPasswordError("");
                                    setPasswordSuccess("");
                                    setShowPasswordForm(true);
                                }}
                                className="rounded-lg border border-[#294735] px-5 py-2.5 text-sm font-medium text-[#294735] transition hover:bg-[#F3EFE5]"
                            >
                                Change password
                            </button>
                        )}
                    </div>

                    {passwordSuccess && (
                        <p
                            role="status"
                            className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
                        >
                            {passwordSuccess}
                        </p>
                    )}

                    {showPasswordForm && (
                        <form
                            onSubmit={handleChangePassword}
                            className="mt-7 max-w-2xl space-y-5 border-t border-[#E6E0D3] pt-6"
                        >
                            <div>
                                <label
                                    htmlFor="current-password"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Current password
                                </label>
                                <input
                                    id="current-password"
                                    type={showPasswords ? "text" : "password"}
                                    autoComplete="current-password"
                                    value={currentPassword}
                                    onChange={(event) => setCurrentPassword(event.target.value)}
                                    required
                                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new-password"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    New password
                                </label>
                                <input
                                    id="new-password"
                                    type={showPasswords ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={newPassword}
                                    onChange={(event) => setNewPassword(event.target.value)}
                                    minLength={8}
                                    required
                                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                                />
                                <p className="mt-2 text-xs text-[#7B8279]">
                                    Use at least 8 characters.
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="confirm-new-password"
                                    className="mb-2 block text-sm font-medium"
                                >
                                    Confirm new password
                                </label>
                                <input
                                    id="confirm-new-password"
                                    type={showPasswords ? "text" : "password"}
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    minLength={8}
                                    required
                                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                                />
                            </div>

                            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-[#526256]">
                                <input
                                    type="checkbox"
                                    checked={showPasswords}
                                    onChange={(event) => setShowPasswords(event.target.checked)}
                                    className="size-4 accent-[#294735]"
                                />
                                Show passwords
                            </label>

                            {passwordError && (
                                <p
                                    role="alert"
                                    className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {passwordError}
                                </p>
                            )}

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    disabled={savingPassword}
                                    className="rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829] disabled:opacity-60"
                                >
                                    {savingPassword ? "Updating..." : "Update password"}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancelPasswordChange}
                                    disabled={savingPassword}
                                    className="rounded-lg border border-[#DED8CA] px-5 py-3 text-sm font-medium transition hover:bg-[#F3EFE5] disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </section>

                {/* My Orders */}
                <section className="mt-6 rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 shadow-sm sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className="font-serif text-2xl font-semibold">
                                My Orders
                            </h2>
                            <p className="mt-2 text-sm text-[#6B756C]">
                                View your recent purchases and order status.
                            </p>
                        </div>

                        <span className="rounded-full bg-[#F3EFE5] px-3 py-1 text-sm font-medium text-[#294735]">
                            {orders.length}
                        </span>
                    </div>

                    {orders.length === 0 ? (
                        <div className="mt-8 rounded-xl border border-dashed border-[#DCD5C7] bg-[#F9F7F1] px-5 py-10 text-center">
                            <h3 className="font-serif text-xl font-semibold">
                                No orders yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#6B756C]">
                                Your tea purchases will appear here once you place an order.
                            </p>

                            <Link
                                to="/#shop"
                                className="mt-5 inline-flex rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
                            >
                                Explore our teas
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-6 space-y-4">
                            {orders.map((order) => (
                                <article
                                    key={order.id}
                                    className="rounded-xl border border-[#E6E0D3] p-4 transition hover:border-[#C8BEA9] sm:p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="text-xs text-[#7B8279]">
                                                Order number
                                            </p>
                                            <h3 className="mt-1 font-medium">
                                                {order.orderNumber || order.id}
                                            </h3>
                                            <p className="mt-1 text-xs text-[#6B756C]">
                                                {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(order.status)}`}
                                        >
                                            {order.status || "Placed"}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#E6E0D3] pt-4">
                                        <div>
                                            <p className="text-xs text-[#6B756C]">
                                                {order.items?.length || 0}{" "}
                                                {(order.items?.length || 0) === 1
                                                    ? "product"
                                                    : "products"}
                                            </p>
                                            <p className="mt-1 font-semibold">
                                                {formatPrice(order.subtotal)}
                                            </p>
                                        </div>

                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="shrink-0 rounded-lg border border-[#294735] px-4 py-2 text-sm font-medium text-[#294735] transition hover:bg-[#F3EFE5]"
                                        >
                                            View order
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
