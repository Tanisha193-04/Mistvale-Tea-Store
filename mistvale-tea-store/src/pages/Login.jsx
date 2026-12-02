
import { useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [visiblePassword, setVisiblePassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const redirectTo =
        location.state?.from?.pathname || "/";


    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const result = await login(
                email.trim().toLowerCase(),
                password,
                rememberMe
            );

            if (!result.success) {
                setError(result.message || "Unable to sign in.");
                return;
            }

            navigate(redirectTo, { replace: true });
        } catch (error) {
            setError(error.message || "Unable to sign in.");
        } finally {
            setLoading(false);
        }
    }


    return (
        <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EC] px-5 py-12">
            <section className="w-full max-w-md rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 shadow-sm sm:p-9">
                <div className="mb-8 text-center">
                    <h1 className="font-serif text-3xl font-semibold text-[#243D30]">
                        Welcome back
                    </h1>

                    <p className="mt-2 text-sm text-[#6B756C]">
                        Sign in to your Mistvale Tea Co. account.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-[#243D30]"
                        >
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="you@example.com"
                            required
                            className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-[#243D30]"
                        >
                            Password
                        </label>

                        <div className="flex rounded-lg border border-[#DED8CA] bg-white focus-within:border-[#496B50]">
                            <input
                                id="password"
                                type={visiblePassword ? "text" : "password"}
                                autoComplete="current-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Enter your password"
                                required
                                className="min-w-0 flex-1 rounded-lg bg-transparent px-4 py-3 text-sm outline-none"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setVisiblePassword((previous) => !previous)
                                }
                                aria-label={
                                    visiblePassword ? "Hide password" : "Show password"
                                }
                                className="px-4 text-sm text-[#6B756C] hover:text-[#243D30]"
                            >
                                {visiblePassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm text-[#526256]">
                        <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(event) => setRememberMe(event.target.checked)}
                            className="size-4 accent-[#294735]"
                        />
                        Remember me
                    </label>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#294735] px-5 py-3 font-medium text-white transition hover:bg-[#1F3829] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#6B756C]">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="font-medium text-[#294735] underline underline-offset-4 hover:text-[#9A8056]"
                    >
                        Create account
                    </Link>
                </p>
            </section>
        </main>
    );
}
