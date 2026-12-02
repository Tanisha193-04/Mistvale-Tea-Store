import { apiRequest } from "../api/api.js";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const navigation = [
    { label: "Overview", icon: "grid" },
    { label: "Orders", icon: "orders" },
    { label: "Products", icon: "products" },
    { label: "Customers", icon: "customers" },
];

export const ORDER_STATUS_OPTIONS = [
    { value: "pending", label: "Pending" },
    { value: "confirmed", label: "Confirmed" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function StatusBadge({ status }) {
    const raw = String(status || "pending").toLowerCase();
    const styles = {
        pending: "bg-blue-50 text-blue-700",
        confirmed: "bg-blue-50 text-blue-700",
        placed: "bg-blue-50 text-blue-700",
        processing: "bg-amber-50 text-amber-700",
        shipped: "bg-purple-50 text-purple-700",
        delivered: "bg-green-50 text-green-700",
        cancelled: "bg-red-50 text-red-700",
    };

    const label = raw.charAt(0).toUpperCase() + raw.slice(1);

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                styles[raw] || "bg-gray-100 text-gray-700"
            }`}
        >
            {label}
        </span>
    );
}

function StatCard({ label, value, description }) {
    return (
        <article className="rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-5 sm:p-6">
            <p className="text-sm text-[#6B756C]">{label}</p>
            <p className="mt-3 font-serif text-3xl text-[#243D30]">{value}</p>
            <p className="mt-2 text-xs text-[#8B9088]">{description}</p>
        </article>
    );
}

function NavigationIcon({ name }) {
    const paths = {
        grid: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),
        orders: (
            <>
                <path d="M6 3h12v18H6z" />
                <path d="M9 8h6M9 12h6M9 16h4" />
            </>
        ),
        products: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
            </>
        ),
        customers: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
    };

    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5 shrink-0"
            aria-hidden="true"
        >
            {paths[name]}
        </svg>
    );
}

export default function AdminDashboard() {
    const [activeSection, setActiveSection] = useState("Overview");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [showProductForm, setShowProductForm] = useState(false);
    const [loading, setLoading] = useState(true);

    async function loadAdminOrders() {
        try {
            const data = await apiRequest("/admin/orders?limit=100");
            const backendOrders = (data.orders || []).map((o) => {
                const shipping = o.shippingAddress || {};
                return {
                    id: o._id,
                    orderNumber: `MV-${String(o._id).slice(-8).toUpperCase()}`,
                    customer: {
                        name: shipping.fullName || o.user?.name || "Customer",
                        email: o.user?.email || "—",
                        phone: shipping.phone || "—",
                    },
                    subtotal: o.subtotal ?? o.total ?? 0,
                    status: (o.orderStatus || "pending").toLowerCase(),
                    createdAt: o.createdAt,
                };
            });
            setOrders(backendOrders);
        } catch (error) {
            console.error("Unable to load admin orders:", error);
        }
    }

    async function loadAdminProducts() {
        try {
            const data = await apiRequest("/admin/products?limit=100");
            const backendProducts = (data.products || []).map((product) => ({
                ...product,
                id: product._id,
                soldOut: Number(product.stock ?? 0) <= 0 || product.status === "inactive",
            }));
            setProducts(backendProducts);
        } catch (error) {
            console.error("Unable to load admin products:", error);
        }
    }

    useEffect(() => {
        let cancelled = false;

        async function initDashboard() {
            setLoading(true);
            await Promise.all([loadAdminOrders(), loadAdminProducts()]);
            if (!cancelled) {
                setLoading(false);
            }
        }

        initDashboard();

        return () => {
            cancelled = true;
        };
    }, []);

    const sortedOrders = useMemo(
        () =>
            [...orders].sort(
                (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            ),
        [orders]
    );

    const customers = useMemo(() => {
        const customerMap = new Map();

        sortedOrders.forEach((order) => {
            const email = order.customer?.email?.trim().toLowerCase();

            if (!email || email === "—") return;

            const existing = customerMap.get(email) || {
                name: order.customer?.name || "Customer",
                email,
                phone: order.customer?.phone || "—",
                orders: 0,
                totalSpent: 0,
                lastOrder: null,
            };

            existing.orders += 1;

            if (order.status !== "cancelled") {
                existing.totalSpent += Number(order.subtotal || 0);
            }

            if (
                !existing.lastOrder ||
                new Date(order.createdAt) > new Date(existing.lastOrder)
            ) {
                existing.lastOrder = order.createdAt;
                existing.name = order.customer?.name || existing.name;
                existing.phone = order.customer?.phone || existing.phone;
            }

            customerMap.set(email, existing);
        });

        return [...customerMap.values()].sort(
            (a, b) => b.orders - a.orders
        );
    }, [sortedOrders]);

    const stats = useMemo(() => {
        const revenue = sortedOrders
            .filter((order) => order.status !== "cancelled")
            .reduce(
                (total, order) => total + Number(order.subtotal || 0),
                0
            );

        const pendingOrders = sortedOrders.filter((order) =>
            ["pending", "confirmed", "processing"].includes(order.status || "pending")
        ).length;

        return {
            revenue,
            totalOrders: sortedOrders.length,
            customers: customers.length,
            pendingOrders,
        };
    }, [sortedOrders, customers]);

    const sectionDescription = {
        Overview: "Here's what's happening with your tea store.",
        Orders: "Search, review, and manage customer orders.",
        Products: "Add, edit, and manage your tea inventory.",
        Customers: "Review customer details and purchasing summaries.",
    };

    function handleNavigation(label) {
        setActiveSection(label);
        setMobileMenuOpen(false);
    }

    async function handleStatusChange(orderId, newStatus) {
        try {
            await apiRequest(`/admin/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ orderStatus: newStatus.toLowerCase() }),
            });

            await loadAdminOrders();
        } catch (err) {
            window.alert(`Unable to update order status: ${err.message}`);
        }
    }

    async function handleAddProduct(productData) {
        try {
            const data = await apiRequest("/admin/products", {
                method: "POST",
                body: JSON.stringify({
                    name: productData.name,
                    description: productData.description,
                    category: productData.category,
                    price: Number(productData.price),
                    image: productData.image,
                    stock: Number(productData.stock),
                    status: Number(productData.stock) > 0 ? "active" : "inactive",
                    isFeatured: false,
                }),
            });

            const product = {
                ...data.product,
                id: data.product._id,
                soldOut: data.product.stock <= 0 || data.product.status === "inactive",
            };

            setProducts((previous) => [
                product,
                ...previous.filter((item) => item.id !== product.id),
            ]);
            setShowProductForm(false);

            return true;
        } catch (error) {
            window.alert(`Unable to add product: ${error.message}`);
            return false;
        }
    }

    async function handleEditProduct(productId, productData) {
        try {
            const data = await apiRequest(`/admin/products/${productId}`, {
                method: "PATCH",
                body: JSON.stringify({
                    name: productData.name,
                    description: productData.description,
                    category: productData.category,
                    price: Number(productData.price),
                    image: productData.image,
                    stock: Number(productData.stock),
                    status: Number(productData.stock) > 0 ? "active" : "inactive",
                }),
            });

            const product = {
                ...data.product,
                id: data.product._id,
                soldOut: data.product.stock <= 0 || data.product.status === "inactive",
            };

            setProducts((previous) =>
                previous.map((item) => (item.id === productId ? product : item))
            );
            setShowProductForm(false);

            return true;
        } catch (error) {
            window.alert(`Unable to update product: ${error.message}`);
            return false;
        }
    }

    async function handleDeleteProduct(productId) {
        const product = products.find((item) => item.id === productId);

        if (!product) {
            window.alert("Product not found.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
            return;
        }

        try {
            await apiRequest(`/admin/products/${productId}`, {
                method: "DELETE",
            });

            setProducts((previous) =>
                previous.filter((item) => item.id !== productId)
            );
        } catch (error) {
            window.alert(`Unable to delete product: ${error.message}`);
        }
    }

    return (
        <main className="min-h-screen bg-[#F7F4EC] text-[#243D30] lg:flex">
            {mobileMenuOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-[#0B1710]/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#E6E0D3] bg-[#FFFEFA] px-5 py-6 transition-transform duration-300 lg:static lg:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <Link to="/" className="mb-10 px-3">
                    <span className="font-serif text-3xl font-semibold">
                        Mistvale<span className="text-[#9A8056]">.</span>
                    </span>
                    <span className="mt-2 block text-[10px] uppercase tracking-[0.25em] text-[#6B756C]">
                        Store administration
                    </span>
                </Link>

                <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A8056]">
                    Workspace
                </p>

                <nav className="space-y-1">
                    {navigation.map((item) => {
                        const active = activeSection === item.label;

                        return (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => handleNavigation(item.label)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                                    active
                                        ? "bg-[#294735] font-medium text-white"
                                        : "text-[#536258] hover:bg-[#F2EEE4]"
                                }`}
                            >
                                <NavigationIcon name={item.icon} />
                                {item.label}

                                {item.label === "Orders" && orders.length > 0 && (
                                    <span
                                        className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
                                            active
                                                ? "bg-white/15 text-white"
                                                : "bg-[#E8EEE5] text-[#294735]"
                                        }`}
                                    >
                                        {orders.length}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="mt-auto border-t border-[#E6E0D3] pt-5">
                    <Link
                        to="/"
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#536258] transition hover:bg-[#F2EEE4]"
                    >
                        <span aria-hidden="true">←</span>
                        Back to storefront
                    </Link>
                </div>
            </aside>

            <div className="min-w-0 flex-1">
                <header className="flex min-h-[88px] items-center justify-between gap-4 border-b border-[#E6E0D3] bg-[#FFFEFA] px-5 sm:px-8 lg:px-10">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-label="Open navigation"
                            onClick={() => setMobileMenuOpen(true)}
                            className="grid size-10 place-items-center rounded-lg border border-[#E6E0D3] lg:hidden"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                className="size-5"
                                aria-hidden="true"
                            >
                                <path d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        <div>
                            <p className="text-[10px] uppercase tracking-[0.25em] text-[#9A8056]">
                                Mistvale / {activeSection}
                            </p>
                            <h1 className="mt-1 font-serif text-2xl sm:text-3xl">
                                {activeSection}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">Store Admin</p>
                            <p className="mt-1 text-xs text-[#6B756C]">
                                Connected to MongoDB
                            </p>
                        </div>
                        <div className="grid size-11 place-items-center rounded-full bg-[#E8EEE5] font-serif text-lg text-[#294735]">
                            M
                        </div>
                    </div>
                </header>

                <section className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
                    <p className="mb-8 text-sm text-[#6B756C]">
                        {sectionDescription[activeSection]}
                    </p>

                    {loading ? (
                        <div className="py-20 text-center text-[#6B756C]">
                            <p className="font-serif text-xl">Loading dashboard data...</p>
                        </div>
                    ) : (
                        <>
                            {activeSection === "Overview" && (
                                <>
                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                        <StatCard
                                            label="Total revenue"
                                            value={formatCurrency(stats.revenue)}
                                            description="From non-cancelled orders"
                                        />
                                        <StatCard
                                            label="Total orders"
                                            value={stats.totalOrders.toLocaleString("en-IN")}
                                            description="Recorded in MongoDB"
                                        />
                                        <StatCard
                                            label="Customers"
                                            value={stats.customers.toLocaleString("en-IN")}
                                            description="Unique customer emails"
                                        />
                                        <StatCard
                                            label="Pending orders"
                                            value={stats.pendingOrders.toLocaleString("en-IN")}
                                            description="Awaiting processing or shipment"
                                        />
                                    </div>

                                    <RecentOrders
                                        orders={sortedOrders.slice(0, 5)}
                                        onStatusChange={handleStatusChange}
                                    />
                                </>
                            )}

                            {activeSection === "Orders" && (
                                <RecentOrders
                                    orders={sortedOrders}
                                    showAll
                                    onStatusChange={handleStatusChange}
                                />
                            )}

                            {activeSection === "Products" && (
                                <ProductManagement
                                    products={products}
                                    showProductForm={showProductForm}
                                    onShowProductForm={() => setShowProductForm(true)}
                                    onCancelProductForm={() => setShowProductForm(false)}
                                    onAddProduct={handleAddProduct}
                                    onEditProduct={handleEditProduct}
                                    onDeleteProduct={handleDeleteProduct}
                                />
                            )}

                            {activeSection === "Customers" && (
                                <CustomerManagement customers={customers} />
                            )}
                        </>
                    )}

                    <p className="mt-10 text-xs leading-5 text-[#8B9088]">
                        Connected live to Mistvale Tea Store backend and MongoDB.
                    </p>
                </section>
            </div>
        </main>
    );
}

function RecentOrders({ orders, showAll = false, onStatusChange }) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const filteredOrders = useMemo(() => {
        const query = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesSearch = [
                order.orderNumber,
                order.customer?.name,
                order.customer?.email,
            ].some((value) => String(value || "").toLowerCase().includes(query));

            const matchesStatus =
                statusFilter === "All" ||
                order.status === statusFilter.toLowerCase();

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    return (
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D3] px-5 py-5 sm:px-7">
                <div>
                    <h2 className="font-serif text-2xl">
                        {showAll ? "All orders" : "Recent orders"}
                    </h2>
                    <p className="mt-1 text-xs text-[#6B756C]">
                        {showAll
                            ? "Search orders and update their status in the database."
                            : "The latest orders placed in your store."}
                    </p>
                </div>

                <span className="text-xs text-[#6B756C]">
                    {showAll ? filteredOrders.length : orders.length}{" "}
                    {(showAll ? filteredOrders.length : orders.length) === 1
                        ? "order"
                        : "orders"}
                </span>
            </div>

            {showAll && (
                <div className="flex flex-col gap-3 border-b border-[#E6E0D3] p-5 sm:flex-row sm:px-7">
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search order number, customer, email..."
                        aria-label="Search orders"
                        className="min-w-0 flex-1 rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none focus:border-[#496B50]"
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        aria-label="Filter orders by status"
                        className="rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none focus:border-[#496B50]"
                    >
                        <option value="All">All statuses</option>
                        {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {orders.length === 0 ? (
                <EmptySection
                    title="No orders yet"
                    description="Orders will appear here after customers complete checkout."
                />
            ) : filteredOrders.length === 0 ? (
                <EmptySection
                    title="No matching orders"
                    description="Try another search term or status filter."
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="border-b border-[#E6E0D3] bg-[#F7F4EC]/70 text-[10px] uppercase tracking-[0.15em] text-[#6B756C]">
                                <th className="px-6 py-4 font-medium">Order</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Total</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Update status</th>
                                <th className="px-6 py-4 font-medium">Details</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="border-b border-[#E6E0D3] last:border-0 hover:bg-[#F7F4EC]/50"
                                >
                                    <td className="px-6 py-5 text-sm font-medium font-mono">
                                        {order.orderNumber}
                                    </td>

                                    <td className="px-6 py-5">
                                        <p className="text-sm font-medium">
                                            {order.customer?.name || "Customer"}
                                        </p>
                                        <p className="mt-1 text-xs text-[#6B756C]">
                                            {order.customer?.email || "No email"}
                                        </p>
                                    </td>

                                    <td className="px-6 py-5 text-sm text-[#6B756C]">
                                        {order.createdAt &&
                                            !Number.isNaN(new Date(order.createdAt).getTime())
                                            ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })
                                            : "—"}
                                    </td>

                                    <td className="px-6 py-5 text-sm font-medium">
                                        {formatCurrency(order.subtotal)}
                                    </td>

                                    <td className="px-6 py-5">
                                        <StatusBadge status={order.status} />
                                    </td>

                                    <td className="px-6 py-5">
                                        <select
                                            value={order.status}
                                            onChange={(event) =>
                                                onStatusChange(order.id, event.target.value)
                                            }
                                            aria-label={`Update status for order ${order.orderNumber}`}
                                            className="max-w-[150px] rounded-lg border border-[#DED8CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#496B50]"
                                        >
                                            {ORDER_STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="px-6 py-5">
                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="text-sm font-medium text-[#294735] underline underline-offset-4 hover:text-[#9A8056]"
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function CustomerManagement({ customers }) {
    const [search, setSearch] = useState("");

    const filteredCustomers = customers.filter((customer) =>
        [customer.name, customer.email, customer.phone].some((value) =>
            String(value || "").toLowerCase().includes(search.trim().toLowerCase())
        )
    );

    return (
        <section className="overflow-hidden rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D3] px-5 py-5 sm:px-7">
                <div>
                    <h2 className="font-serif text-2xl">Customers</h2>
                    <p className="mt-1 text-sm text-[#6B756C]">
                        Customers are identified by orders saved in MongoDB.
                    </p>
                </div>

                <span className="text-sm text-[#6B756C]">
                    {customers.length} customers
                </span>
            </div>

            <div className="border-b border-[#E6E0D3] p-5 sm:px-7">
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, email, or phone..."
                    aria-label="Search customers"
                    className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none focus:border-[#496B50] sm:max-w-md"
                />
            </div>

            {customers.length === 0 ? (
                <EmptySection
                    title="No customers yet"
                    description="Customer details will appear here after customers place orders."
                />
            ) : filteredCustomers.length === 0 ? (
                <EmptySection
                    title="No matching customers"
                    description="Try a different name, email address, or phone number."
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left">
                        <thead>
                            <tr className="border-b border-[#E6E0D3] bg-[#F7F4EC]/70 text-[10px] uppercase tracking-[0.15em] text-[#6B756C]">
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Phone</th>
                                <th className="px-6 py-4 font-medium">Orders</th>
                                <th className="px-6 py-4 font-medium">Total spent</th>
                                <th className="px-6 py-4 font-medium">Last order</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCustomers.map((customer) => (
                                <tr
                                    key={customer.email}
                                    className="border-b border-[#E6E0D3] last:border-0 hover:bg-[#F7F4EC]/50"
                                >
                                    <td className="px-6 py-5">
                                        <p className="text-sm font-medium">{customer.name}</p>
                                        <p className="mt-1 text-xs text-[#6B756C]">
                                            {customer.email}
                                        </p>
                                    </td>

                                    <td className="px-6 py-5 text-sm text-[#6B756C]">
                                        {customer.phone}
                                    </td>

                                    <td className="px-6 py-5 text-sm">
                                        {customer.orders}
                                    </td>

                                    <td className="px-6 py-5 text-sm font-medium">
                                        {formatCurrency(customer.totalSpent)}
                                    </td>

                                    <td className="px-6 py-5 text-sm text-[#6B756C]">
                                        {customer.lastOrder &&
                                            !Number.isNaN(new Date(customer.lastOrder).getTime())
                                            ? new Date(customer.lastOrder).toLocaleDateString(
                                                "en-IN",
                                                {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                }
                                            )
                                            : "—"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function ProductManagement({
    products,
    showProductForm,
    onShowProductForm,
    onCancelProductForm,
    onAddProduct,
    onEditProduct,
    onDeleteProduct,
}) {
    const emptyForm = {
        name: "",
        category: "Black",
        description: "",
        price: "",
        image: "",
        stock: "10",
    };

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    function startAddProduct() {
        setEditingId(null);
        setForm({ ...emptyForm });
        onShowProductForm();
    }

    function startEditProduct(product) {
        setEditingId(product.id);
        setForm({
            name: product.name || "",
            category: product.category || "Black",
            description: product.description || "",
            price: String(product.price ?? ""),
            image: product.image || "",
            stock: String(product.stock ?? (product.soldOut ? 0 : 10)),
        });
        onShowProductForm();
    }

    function cancelForm() {
        setEditingId(null);
        setForm({ ...emptyForm });
        onCancelProductForm();
    }

    function updateField(event) {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const price = Number(form.price);
        const stock = Number(form.stock);

        if (
            !form.name.trim() ||
            !form.description.trim() ||
            !form.image.trim() ||
            !Number.isFinite(price) ||
            price <= 0 ||
            form.stock === "" ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            window.alert(
                "Enter a valid name, description, image URL, price, and stock."
            );
            return;
        }

        const productData = {
            name: form.name.trim(),
            category: form.category,
            description: form.description.trim(),
            image: form.image.trim(),
            price,
            stock,
            soldOut: stock === 0,
        };

        const success =
            editingId !== null
                ? await onEditProduct(editingId, productData)
                : await onAddProduct(productData);

        if (success) {
            setEditingId(null);
            setForm({ ...emptyForm });
        }
    }

    return (
        <section className="overflow-hidden rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D3] px-5 py-5 sm:px-7">
                <div>
                    <h2 className="font-serif text-2xl">All products</h2>
                    <p className="mt-1 text-sm text-[#6B756C]">
                        Manage products, prices, and stock quantities in MongoDB.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-sm text-[#6B756C]">
                        {products.length} products
                    </span>
                    <button
                        type="button"
                        onClick={startAddProduct}
                        className="rounded-lg bg-[#294735] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#1D3425]"
                    >
                        + Add Product
                    </button>
                </div>
            </div>

            {showProductForm && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 border-b border-[#E6E0D3] bg-[#F7F4EC]/60 p-5 sm:p-7"
                >
                    <h3 className="font-serif text-xl">
                        {editingId !== null ? "Edit product" : "Add a new product"}
                    </h3>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Product name" id="product-name">
                            <input
                                id="product-name"
                                name="name"
                                required
                                value={form.name}
                                onChange={updateField}
                                className={fieldClass}
                            />
                        </FormField>

                        <FormField label="Category" id="product-category">
                            <select
                                id="product-category"
                                name="category"
                                value={form.category}
                                onChange={updateField}
                                className={fieldClass}
                            >
                                {["Black", "Green", "Herbal", "White", "Oolong", "All teas"].map(
                                    (category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    )
                                )}
                            </select>
                        </FormField>

                        <FormField label="Price (₹)" id="product-price">
                            <input
                                id="product-price"
                                name="price"
                                type="number"
                                min="0.01"
                                step="0.01"
                                required
                                value={form.price}
                                onChange={updateField}
                                className={fieldClass}
                            />
                        </FormField>

                        <FormField label="Stock quantity" id="product-stock">
                            <input
                                id="product-stock"
                                name="stock"
                                type="number"
                                min="0"
                                step="1"
                                required
                                value={form.stock}
                                onChange={updateField}
                                className={fieldClass}
                            />
                        </FormField>

                        <FormField label="Image URL" id="product-image">
                            <input
                                id="product-image"
                                name="image"
                                type="url"
                                required
                                value={form.image}
                                onChange={updateField}
                                className={fieldClass}
                            />
                        </FormField>
                    </div>

                    {form.image.trim() && (
                        <div>
                            <p className="mb-2 text-sm font-medium">Image preview</p>
                            <img
                                src={form.image}
                                alt="Product preview"
                                className="size-28 rounded-xl border border-[#E6E0D3] object-cover"
                                onError={(event) => {
                                    event.currentTarget.style.visibility = "hidden";
                                }}
                                onLoad={(event) => {
                                    event.currentTarget.style.visibility = "visible";
                                }}
                            />
                        </div>
                    )}

                    <FormField label="Description" id="product-description">
                        <textarea
                            id="product-description"
                            name="description"
                            required
                            rows={3}
                            value={form.description}
                            onChange={updateField}
                            className={fieldClass}
                        />
                    </FormField>

                    <p className="text-xs text-[#6B756C]">
                        Stock of 0 automatically marks the product as Sold Out.
                    </p>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            className="rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1D3425]"
                        >
                            {editingId !== null ? "Save Changes" : "Save Product"}
                        </button>

                        <button
                            type="button"
                            onClick={cancelForm}
                            className="rounded-lg border border-[#DED8CA] px-5 py-3 text-sm font-medium transition hover:bg-white"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {products.length === 0 ? (
                <EmptySection
                    title="No products found"
                    description="Add your first tea product to get started."
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">
                        <thead>
                            <tr className="border-b border-[#E6E0D3] bg-[#F7F4EC]/70 text-xs uppercase tracking-wider text-[#6B756C]">
                                <th className="px-6 py-4 font-medium">Product</th>
                                <th className="px-6 py-4 font-medium">Category</th>
                                <th className="px-6 py-4 font-medium">Price</th>
                                <th className="px-6 py-4 font-medium">Stock</th>
                                <th className="px-6 py-4 font-medium">Availability</th>
                                <th className="px-6 py-4 font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.map((product) => {
                                const stock = Number(
                                    product.stock ?? (product.soldOut ? 0 : 10)
                                );
                                const soldOut = stock <= 0 || product.status === "inactive";

                                return (
                                    <tr
                                        key={product.id}
                                        className="border-b border-[#E6E0D3] last:border-0 hover:bg-[#F7F4EC]/50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                    className="size-14 rounded-lg object-cover"
                                                />
                                                <div>
                                                    <p className="font-medium">{product.name}</p>
                                                    <p className="mt-1 max-w-xs truncate text-xs text-[#6B756C]">
                                                        {product.description}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-[#6B756C]">
                                            {product.category}
                                        </td>

                                        <td className="px-6 py-4 text-sm font-medium">
                                            {formatCurrency(product.price)}
                                        </td>

                                        <td className="px-6 py-4 text-sm">{stock}</td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                                    soldOut
                                                        ? "bg-red-50 text-red-700"
                                                        : stock <= 5
                                                            ? "bg-amber-50 text-amber-800"
                                                            : "bg-green-50 text-green-700"
                                                }`}
                                            >
                                                {soldOut
                                                    ? "Sold out"
                                                    : stock <= 5
                                                        ? "Low stock"
                                                        : "Available"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => startEditProduct(product)}
                                                    className="rounded-lg border border-[#DED8CA] px-3 py-2 text-sm font-medium text-[#294735] transition hover:bg-[#E8EEE5]"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteProduct(product.id)}
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

const fieldClass =
    "w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none focus:border-[#496B50]";

function FormField({ label, id, children }) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm font-medium">
                {label}
            </label>
            {children}
        </div>
    );
}

function EmptySection({ title, description }) {
    return (
        <section className="px-6 py-14 text-center sm:px-10">
            <h3 className="font-serif text-2xl">{title}</h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#6B756C]">
                {description}
            </p>
        </section>
    );
}
