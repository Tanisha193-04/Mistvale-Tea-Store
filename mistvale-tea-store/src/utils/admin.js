// Administrator authorization check
// Authoritative check based on the authenticated user's role in MongoDB.
export function isAdmin(user) {
    if (!user || typeof user !== "object") {
        return false;
    }

    return user.role === "admin";
}
