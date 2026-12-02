
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [visiblePassword, setVisiblePassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);


    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2) {
            setError("Name must contain at least 2 characters.");
            return;
        }

        if (!normalizedEmail) {
            setError("Please enter your email address.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const result = await register({
                name: trimmedName,
                email: normalizedEmail,
                password,
            });

            if (!result.success) {
                setError(result.message || "Unable to create your account.");
                return;
            }

            setSuccess("Your account has been created successfully!");
            navigate("/", { replace: true });
        } catch (error) {
            setError(error.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }


    return (
        <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EC] px-5 py-12">
            <section className="w-full max-w-md rounded-2xl border border-[#E6E0D3] bg-[#FFFEFA] p-6 shadow-sm sm:p-9">
                <div className="mb-8 text-center">
                    <h1 className="font-serif text-3xl font-semibold text-[#243D30]">
                        Create your account
                    </h1>

                    <p className="mt-2 text-sm text-[#6B756C]">
                        Join Mistvale Tea Co. and discover your next favorite tea.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-2 block text-sm font-medium text-[#243D30]"
                        >
                            Full name
                        </label>

                        <input
                            id="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter your full name"
                            minLength={2}
                            required
                            className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                        />
                    </div>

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
                                autoComplete="new-password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="At least 8 characters"
                                minLength={8}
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

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="mb-2 block text-sm font-medium text-[#243D30]"
                        >
                            Confirm password
                        </label>

                        <input
                            id="confirmPassword"
                            type={visiblePassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(event) =>
                                setConfirmPassword(event.target.value)
                            }
                            placeholder="Re-enter your password"
                            required
                            className="w-full rounded-lg border border-[#DED8CA] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#496B50]"
                        />
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    {success && (
                        <p
                            role="status"
                            className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
                        >
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-[#294735] px-5 py-3 font-medium text-white transition hover:bg-[#1F3829] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Creating account..." : "Create account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#6B756C]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-[#294735] underline underline-offset-4 hover:text-[#9A8056]"
                    >
                        Sign in
                    </Link>
                </p>
            </section>
        </main>
    );
}
