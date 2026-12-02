import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "../src/app.js";
import connectDB from "../src/db/index.js";
import User from "../src/models/user.js";
import Product from "../src/models/product.js";
import Order from "../src/models/order.js";

dotenv.config();

const results = [];

function recordResult(endpoint, method, description, passed, details = "") {
    results.push({ endpoint, method, description, passed, details });
    const mark = passed ? "✓ PASS" : "✗ FAIL";
    console.log(`${mark} [${method}] ${endpoint} - ${description} ${details ? `(${details})` : ""}`);
}

async function runTests() {
    console.log("==================================================");
    console.log("Starting Mistvale Tea Store API Integration Audit");
    console.log("==================================================\n");

    await connectDB();

    // Start server on an ephemeral free port
    const server = await new Promise((resolve) => {
        const s = app.listen(0, () => resolve(s));
    });

    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}/api`;
    console.log(`Test server running at ${baseUrl}\n`);

    const cleanupIds = {
        users: [],
        products: [],
        orders: [],
    };

    let customerToken = null;
    let customerUser = null;
    let adminToken = null;
    let adminUser = null;
    let sampleProduct = null;
    let createdOrderId = null;

    try {
        // ----------------------------------------------------
        // 1. Health Endpoint
        // ----------------------------------------------------
        {
            const res = await fetch(`${baseUrl}/health`);
            const data = await res.json();
            const pass = res.status === 200 && data.success === true;
            recordResult("/api/health", "GET", "Health check probe", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 2. Public Products List & Filtering
        // ----------------------------------------------------
        {
            const res = await fetch(`${baseUrl}/products`);
            const data = await res.json();
            const products = data.products || [];
            const pass = res.status === 200 && Array.isArray(products) && products.length > 0;
            recordResult("/api/products", "GET", "Fetch public products catalog", pass, `Found ${products.length} products`);
            if (products.length > 0) {
                sampleProduct = products[0];
            }
        }

        {
            const res = await fetch(`${baseUrl}/products?category=black&limit=2`);
            const data = await res.json();
            const products = data.products || [];
            const pass = res.status === 200 && Array.isArray(products);
            recordResult("/api/products?category=black", "GET", "Filter products by category & limit", pass, `Returned ${products.length} items`);
        }

        // ----------------------------------------------------
        // 3. Public Product by ID / Slug
        // ----------------------------------------------------
        if (sampleProduct) {
            const prodId = String(sampleProduct._id || sampleProduct.id);
            const res = await fetch(`${baseUrl}/products/${prodId}`);
            const data = await res.json();
            const pass = res.status === 200 && data.success === true && String(data.product?._id || data.product?.id) === prodId;
            recordResult("/api/products/:id", "GET", "Fetch existing product by valid ID", pass, `Status ${res.status}`);
        }

        {
            const res = await fetch(`${baseUrl}/products/507f1f77bcf86cd799439011`);
            const pass = res.status === 404;
            recordResult("/api/products/:id", "GET", "Non-existent product ID returns 404", pass, `Status ${res.status}`);
        }

        {
            const res = await fetch(`${baseUrl}/products/invalid-object-id-123`);
            const pass = res.status === 400 || res.status === 404;
            recordResult("/api/products/:id", "GET", "Malformed product ID returns 400/404", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 4. Customer Registration & Login
        // ----------------------------------------------------
        const testCustomerEmail = `test_cust_${Date.now()}@example.com`;
        const testCustomerPassword = "Password123!";

        {
            // Invalid registration (short password)
            const res = await fetch(`${baseUrl}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: "Test Short Password",
                    email: `short_${Date.now()}@example.com`,
                    password: "123",
                }),
            });
            const pass = res.status === 400;
            recordResult("/api/auth/register", "POST", "Reject weak password with 400", pass, `Status ${res.status}`);
        }

        {
            // Valid registration
            const res = await fetch(`${baseUrl}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: "Automated Customer",
                    email: testCustomerEmail,
                    password: testCustomerPassword,
                }),
            });
            const data = await res.json();
            const pass = res.status === 201 && !!data.token;
            if (pass) {
                customerToken = data.token;
                customerUser = data.user;
                if (customerUser?.id || customerUser?._id) {
                    cleanupIds.users.push(customerUser.id || customerUser._id);
                }
            }
            recordResult("/api/auth/register", "POST", "Register new customer account", pass, `Status ${res.status}`);
        }

        {
            // Login with invalid credentials
            const res = await fetch(`${baseUrl}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: testCustomerEmail,
                    password: "WrongPassword999!",
                }),
            });
            const pass = res.status === 401;
            recordResult("/api/auth/login", "POST", "Reject invalid login credentials with 401", pass, `Status ${res.status}`);
        }

        {
            // Login with valid credentials
            const res = await fetch(`${baseUrl}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: testCustomerEmail,
                    password: testCustomerPassword,
                }),
            });
            const data = await res.json();
            const pass = res.status === 200 && !!data.token;
            if (pass) {
                customerToken = data.token;
            }
            recordResult("/api/auth/login", "POST", "Login with valid credentials", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 5. Auth Me, Profile, and Password Endpoints
        // ----------------------------------------------------
        {
            // Me endpoint unauthenticated
            const res = await fetch(`${baseUrl}/auth/me`);
            const pass = res.status === 401;
            recordResult("/api/auth/me", "GET", "Reject unauthenticated /me call with 401", pass, `Status ${res.status}`);
        }

        {
            // Me endpoint authenticated
            const res = await fetch(`${baseUrl}/auth/me`, {
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && data.user?.email === testCustomerEmail;
            recordResult("/api/auth/me", "GET", "Fetch current authenticated user profile", pass, `Status ${res.status}`);
        }

        {
            // Update profile
            const updatedName = "Automated Customer Updated";
            const res = await fetch(`${baseUrl}/auth/profile`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({ name: updatedName }),
            });
            const data = await res.json();
            const pass = res.status === 200 && data.user?.name === updatedName;
            recordResult("/api/auth/profile", "PATCH", "Update user name/profile", pass, `Status ${res.status}`);
        }

        {
            // Change password
            const newPassword = "NewPassword123!";
            const res = await fetch(`${baseUrl}/auth/password`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                    currentPassword: testCustomerPassword,
                    newPassword: newPassword,
                }),
            });
            const pass = res.status === 200;
            recordResult("/api/auth/password", "PATCH", "Change account password with valid current password", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 6. Admin Authorization Enforcement
        // ----------------------------------------------------
        {
            // Customer attempts admin product listing
            const res = await fetch(`${baseUrl}/admin/products`, {
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const pass = res.status === 403;
            recordResult("/api/admin/products", "GET", "Reject customer role with 403 Forbidden", pass, `Status ${res.status}`);
        }

        // Create a verified admin user for testing
        const testAdminEmail = `test_admin_${Date.now()}@example.com`;
        const testAdminPassword = "AdminPassword123!";
        const createdAdmin = await User.create({
            name: "Automated Admin",
            email: testAdminEmail,
            password: testAdminPassword,
            role: "admin",
            isActive: true,
        });
        cleanupIds.users.push(createdAdmin._id);

        {
            // Admin login
            const res = await fetch(`${baseUrl}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: testAdminEmail,
                    password: testAdminPassword,
                }),
            });
            const data = await res.json();
            const pass = res.status === 200 && data.user?.role === "admin";
            if (pass) {
                adminToken = data.token;
                adminUser = data.user;
            }
            recordResult("/api/auth/login", "POST", "Admin user login succeeds and issues admin token", pass, `Role: ${data.user?.role}`);
        }

        // ----------------------------------------------------
        // 7. Admin Product Management (CRUD)
        // ----------------------------------------------------
        let adminCreatedProductId = null;
        {
            // Admin lists products
            const res = await fetch(`${baseUrl}/admin/products`, {
                headers: { Authorization: `Bearer ${adminToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && data.success === true && Array.isArray(data.products);
            recordResult("/api/admin/products", "GET", "Admin fetches products inventory", pass, `Count: ${data.products?.length}`);
        }

        {
            // Admin creates product
            const newProdPayload = {
                name: "Integration Test Emerald Green Tea",
                description: "Delicate and crisp green tea tested via automated script.",
                price: 22.99,
                category: "green",
                stock: 45,
                status: "active",
                image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
                isFeatured: false,
            };

            const res = await fetch(`${baseUrl}/admin/products`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify(newProdPayload),
            });
            const data = await res.json();
            const pass = res.status === 201 && data.success === true && !!data.product?._id;
            if (pass) {
                adminCreatedProductId = data.product._id;
                cleanupIds.products.push(adminCreatedProductId);
            }
            recordResult("/api/admin/products", "POST", "Admin creates new tea product", pass, `Status ${res.status}, ID: ${adminCreatedProductId}`);
        }

        if (adminCreatedProductId) {
            // Admin updates product
            const res = await fetch(`${baseUrl}/admin/products/${adminCreatedProductId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({
                    price: 25.50,
                    stock: 50,
                }),
            });
            const data = await res.json();
            const pass = res.status === 200 && data.product?.price === 25.50 && data.product?.stock === 50;
            recordResult("/api/admin/products/:id", "PATCH", "Admin updates product price & stock", pass, `New price: ${data.product?.price}`);
        }

        if (adminCreatedProductId) {
            // Admin deletes product
            const res = await fetch(`${baseUrl}/admin/products/${adminCreatedProductId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${adminToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && data.success === true;
            recordResult("/api/admin/products/:id", "DELETE", "Admin deletes test product", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 8. Orders & Checkout Flow
        // ----------------------------------------------------
        if (sampleProduct) {
            // Unauthenticated order creation
            const res = await fetch(`${baseUrl}/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: [{ productId: sampleProduct._id || sampleProduct.id, quantity: 1 }],
                }),
            });
            const pass = res.status === 401;
            recordResult("/api/orders", "POST", "Reject unauthenticated order placement with 401", pass, `Status ${res.status}`);
        }

        if (sampleProduct && customerToken) {
            // Missing shipping address
            const res = await fetch(`${baseUrl}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                    items: [{ productId: sampleProduct._id || sampleProduct.id, quantity: 1 }],
                }),
            });
            const pass = res.status === 400;
            recordResult("/api/orders", "POST", "Reject order with missing shipping address with 400", pass, `Status ${res.status}`);
        }

        if (sampleProduct && customerToken) {
            // Insufficient stock checkout
            const res = await fetch(`${baseUrl}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                    items: [{ productId: sampleProduct._id || sampleProduct.id, quantity: 999999 }],
                    shippingAddress: {
                        fullName: "Automated Customer",
                        phone: "+1 555-0199",
                        addressLine1: "123 Tea Leaf Lane",
                        city: "Portland",
                        state: "OR",
                        postalCode: "97201",
                    },
                    paymentMethod: "cod",
                }),
            });
            const pass = res.status === 409 || res.status === 400;
            recordResult("/api/orders", "POST", "Reject order exceeding available stock with 409/400", pass, `Status ${res.status}`);
        }

        if (sampleProduct && customerToken) {
            // Valid checkout
            const initialStock = sampleProduct.stock;
            const res = await fetch(`${baseUrl}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                    items: [{ productId: sampleProduct._id || sampleProduct.id, quantity: 2 }],
                    shippingAddress: {
                        fullName: "Automated Customer",
                        phone: "+1 555-0199",
                        addressLine1: "123 Tea Leaf Lane",
                        city: "Portland",
                        state: "OR",
                        postalCode: "97201",
                    },
                    paymentMethod: "cod",
                }),
            });
            const data = await res.json();
            const pass = res.status === 201 && !!data.order?._id;
            if (pass) {
                createdOrderId = data.order._id;
                cleanupIds.orders.push(createdOrderId);

                // Verify stock deduction
                const updatedProd = await Product.findById(sampleProduct._id || sampleProduct.id);
                const stockPass = updatedProd.stock === initialStock - 2;
                recordResult("MongoDB Product Stock", "DB", "Authoritative stock deduction on order creation", stockPass, `Stock ${initialStock} -> ${updatedProd.stock}`);
            }
            recordResult("/api/orders", "POST", "Place valid order and compute backend prices", pass, `Order ID: ${createdOrderId}`);
        }

        if (customerToken) {
            // Place order using legacy numeric productId (backward-compatibility test)
            const res = await fetch(`${baseUrl}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                    items: [{ productId: "1", name: "Assam Breakfast", quantity: 1 }],
                    shippingAddress: {
                        fullName: "Legacy Customer",
                        phone: "+1 555-0188",
                        addressLine1: "456 Legacy Way",
                        city: "Seattle",
                        state: "WA",
                        postalCode: "98101",
                    },
                    paymentMethod: "cod",
                }),
            });
            const data = await res.json();
            const pass = res.status === 201 && !!data.order?._id;
            if (pass) {
                cleanupIds.orders.push(data.order._id);
            }
            recordResult("/api/orders", "POST", "Place order resolving legacy productId '1' to MongoDB ObjectId", pass, `Order ID: ${data.order?._id}`);
        }

        if (customerToken) {
            // Customer lists their own orders
            const res = await fetch(`${baseUrl}/orders/my-orders`, {
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && Array.isArray(data.orders) && data.orders.length >= 1;
            recordResult("/api/orders/my-orders", "GET", "Customer fetches order history", pass, `Found ${data.orders?.length} orders`);
        }

        if (createdOrderId && customerToken) {
            // Customer views own order by ID
            const res = await fetch(`${baseUrl}/orders/${createdOrderId}`, {
                headers: { Authorization: `Bearer ${customerToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && data.order?._id === createdOrderId;
            recordResult("/api/orders/:id", "GET", "Customer accesses their own order details", pass, `Status ${res.status}`);
        }

        // ----------------------------------------------------
        // 9. Admin Order Operations
        // ----------------------------------------------------
        {
            // Admin lists all orders
            const res = await fetch(`${baseUrl}/admin/orders`, {
                headers: { Authorization: `Bearer ${adminToken}` },
            });
            const data = await res.json();
            const pass = res.status === 200 && Array.isArray(data.orders);
            recordResult("/api/admin/orders", "GET", "Admin fetches global order list", pass, `Total: ${data.pagination?.total}`);
        }

        if (createdOrderId && adminToken) {
            // Admin updates order status
            const res = await fetch(`${baseUrl}/admin/orders/${createdOrderId}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({ status: "processing" }),
            });
            const data = await res.json();
            const pass = res.status === 200 && data.order?.orderStatus === "processing";
            recordResult("/api/admin/orders/:id/status", "PATCH", "Admin updates order status to 'processing'", pass, `Status: ${data.order?.orderStatus}`);
        }

        if (createdOrderId && adminToken) {
            // Admin updates order status with invalid enum
            const res = await fetch(`${baseUrl}/admin/orders/${createdOrderId}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`,
                },
                body: JSON.stringify({ status: "invalid_status_value" }),
            });
            const pass = res.status === 400;
            recordResult("/api/admin/orders/:id/status", "PATCH", "Reject invalid status enum with 400", pass, `Status ${res.status}`);
        }
    } catch (err) {
        console.error("Test execution encountered an error:", err);
    } finally {
        console.log("\nCleaning up test records...");
        // Re-add stock for sample product if deducted
        if (sampleProduct && createdOrderId) {
            try {
                await Product.findByIdAndUpdate(sampleProduct._id || sampleProduct.id, {
                    $inc: { stock: 2 },
                });
            } catch (e) {
                // Ignore cleanup error
            }
        }
        if (cleanupIds.orders.length > 0) {
            await Order.deleteMany({ _id: { $in: cleanupIds.orders } });
        }
        if (cleanupIds.products.length > 0) {
            await Product.deleteMany({ _id: { $in: cleanupIds.products } });
        }
        if (cleanupIds.users.length > 0) {
            await User.deleteMany({ _id: { $in: cleanupIds.users } });
        }

        await new Promise((resolve) => server.close(resolve));
        await mongoose.disconnect();

        console.log("\n==================================================");
        console.log("Audit Summary:");
        const passedCount = results.filter((r) => r.passed).length;
        const totalCount = results.length;
        console.log(`Total Endpoints & Edge Cases Tested: ${totalCount}`);
        console.log(`Passed: ${passedCount}`);
        console.log(`Failed: ${totalCount - passedCount}`);
        console.log("==================================================");

        if (passedCount !== totalCount) {
            process.exit(1);
        } else {
            process.exit(0);
        }
    }
}

runTests();
