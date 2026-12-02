import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import { apiRequest } from "../api/api.js";

const AuthContext = createContext(null);

const TOKEN_KEY = "mistvale_token";
const USER_KEY = "mistvale_current_user";

function readSavedUser() {
    try {
        const saved = JSON.parse(localStorage.getItem(USER_KEY) || "null");
        if (saved && (saved.id || saved._id)) {
            return {
                ...saved,
                id: saved.id || saved._id,
            };
        }
        return null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readSavedUser);
    const [authLoading, setAuthLoading] = useState(
        () => Boolean(localStorage.getItem(TOKEN_KEY))
    );

    useEffect(() => {
        let cancelled = false;

        async function restoreSession() {
            const token = localStorage.getItem(TOKEN_KEY);

            if (!token) {
                setAuthLoading(false);
                return;
            }

            try {
                const data = await apiRequest("/auth/me");

                if (!cancelled) {
                    const normalizedUser = {
                        ...data.user,
                        id: data.user.id || data.user._id,
                    };
                    setUser(normalizedUser);
                    localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
                }
            } catch {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);

                if (!cancelled) {
                    setUser(null);
                }
            } finally {
                if (!cancelled) {
                    setAuthLoading(false);
                }
            }
        }

        restoreSession();

        function handleAuthExpired() {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            setUser(null);
            setAuthLoading(false);
        }

        window.addEventListener("auth-expired", handleAuthExpired);

        return () => {
            cancelled = true;
            window.removeEventListener("auth-expired", handleAuthExpired);
        };
    }, []);

    async function register({ name, email, password }) {
        try {
            const data = await apiRequest("/auth/register", {
                method: "POST",
                body: JSON.stringify({ name, email, password }),
            });

            const registeredUser = {
                ...data.user,
                id: data.user.id || data.user._id,
            };

            localStorage.setItem(TOKEN_KEY, data.token);
            localStorage.setItem(USER_KEY, JSON.stringify(registeredUser));
            setUser(registeredUser);

            return {
                success: true,
                user: registeredUser,
                message: data.message,
            };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async function login(email, password, rememberMe) {
        try {
            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });

            const loggedInUser = {
                ...data.user,
                id: data.user.id || data.user._id,
            };

            localStorage.setItem(TOKEN_KEY, data.token);
            localStorage.setItem(
                USER_KEY,
                JSON.stringify(loggedInUser)
            );

            setUser(loggedInUser);

            return {
                success: true,
                user: loggedInUser,
                message: data.message,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message || "Login failed.",
            };
        }
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
    }

    async function updateUserProfile({ name, email }) {
        try {
            const data = await apiRequest("/auth/profile", {
                method: "PATCH",
                body: JSON.stringify({ name, email }),
            });

            const updatedUser = {
                ...data.user,
                id: data.user.id || data.user._id,
            };

            localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
            setUser(updatedUser);

            return {
                success: true,
                user: updatedUser,
                message: data.message || "Profile updated successfully.",
            };
        } catch (error) {
            return {
                success: false,
                message: error.message || "Unable to update profile.",
            };
        }
    }

    async function changePassword(currentPassword, newPassword) {
        try {
            const data = await apiRequest("/auth/password", {
                method: "PATCH",
                body: JSON.stringify({ currentPassword, newPassword }),
            });

            return {
                success: true,
                message: data.message || "Password changed successfully.",
            };
        } catch (error) {
            return {
                success: false,
                message: error.message || "Unable to change password.",
            };
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                authLoading,
                register,
                login,
                logout,
                updateUserProfile,
                changePassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
