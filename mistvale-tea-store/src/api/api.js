const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const API_BASE_URL = rawApiUrl || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("mistvale_token");

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers: {
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers,
            },
        });
    } catch (networkError) {
        throw new Error(
            networkError.message?.includes("fetch")
                ? "Unable to connect to the server. Please check your connection."
                : networkError.message || "Network request failed."
        );
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        // If the token is invalid or expired, notify auth listeners
        if (response.status === 401 && token) {
            window.dispatchEvent(new Event("auth-expired"));
        }

        const error = new Error(data.message || `Request failed (${response.status})`);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}
