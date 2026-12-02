
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Account from "./pages/Account.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderConfirmation from "./pages/OrderConfirmation.jsx";
import OrderDetails from "./pages/OrderDetails.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext.jsx";

import { CartProvider } from "./context/CartContext.jsx";
import { isAdmin } from "./utils/admin.js";

function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
      <div className="text-center">
        <p className="font-serif text-2xl font-semibold">Mistvale<span className="text-[#9A8056]">.</span></p>
        <p className="mt-2 text-sm text-[#6B756C]">Checking your session...</p>
      </div>
    </main>
  );
}

function GuestRoute({ children }) {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return <LoadingScreen />;
  }

  return user ? (
    <Navigate to="/" replace />
  ) : (
    children
  );
}

function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}

function AdminRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!isAdmin(user)) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F7F4EC] px-5 text-[#243D30]">
        <section className="w-full max-w-md rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-8 text-center">
          <h1 className="font-serif text-3xl">
            Admin access required
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#6B756C]">
            You're signed in, but your account is not an administrator.
          </p>

          <p className="mt-4 break-all rounded-lg bg-[#F7F4EC] p-3 text-sm">
            {user.email}
          </p>

          <Link
            to="/account"
            className="mt-6 inline-flex rounded-lg bg-[#294735] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1F3829]"
          >
            Return to my account
          </Link>
        </section>
      </main>
    );
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />

      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      <Route
        path="/account"
        element={
          <ProtectedRoute>
            <Account />
          </ProtectedRoute>
        }
      />

      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      <Route
        path="/order-confirmation"
        element={
          <ProtectedRoute>
            <OrderConfirmation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders/:orderId"
        element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
