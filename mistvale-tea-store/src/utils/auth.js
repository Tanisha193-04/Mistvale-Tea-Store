
const USERS_KEY = "mistvale_users";
const LOCAL_USER_KEY = "mistvale_current_user";
const SESSION_USER_KEY = "mistvale_session_user";

export function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

export function registerUser({ name, email, password }) {
    const users = getUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = users.find(
        (user) => user.email === normalizedEmail
    );

    if (existingUser) {
        return {
            success: false,
            message: "An account with this email already exists.",
        };
    }

    const newUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        password,
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    return { success: true };
}

export function loginUser(email, password, rememberMe) {
    const users = getUsers();

    const user = users.find(
        (item) =>
            item.email === email.trim().toLowerCase() &&
            item.password === password
    );

    if (!user) {
        return {
            success: false,
            message: "Invalid email or password.",
        };
    }

    const currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
    };

    localStorage.removeItem(LOCAL_USER_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);

    if (rememberMe) {
        localStorage.setItem(
            LOCAL_USER_KEY,
            JSON.stringify(currentUser)
        );
    } else {
        sessionStorage.setItem(
            SESSION_USER_KEY,
            JSON.stringify(currentUser)
        );
    }

    return { success: true, user: currentUser };
}

export function getCurrentUser() {
    const localUser = localStorage.getItem(LOCAL_USER_KEY);
    const sessionUser = sessionStorage.getItem(SESSION_USER_KEY);

    return JSON.parse(localUser || sessionUser || "null");
}

export function logoutUser() {
    localStorage.removeItem(LOCAL_USER_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);
}

export function changePassword(userId, currentPassword, newPassword) {
    const users = getUsers();

    const userIndex = users.findIndex(
        (user) => user.id === userId
    );

    if (userIndex === -1) {
        return {
            success: false,
            message: "Account not found.",
        };
    }

    if (users[userIndex].password !== currentPassword) {
        return {
            success: false,
            message: "Your current password is incorrect.",
        };
    }

    if (newPassword.length < 8) {
        return {
            success: false,
            message: "New password must contain at least 8 characters.",
        };
    }

    if (currentPassword === newPassword) {
        return {
            success: false,
            message:
                "Your new password must be different from your current password.",
        };
    }

    users[userIndex] = {
        ...users[userIndex],
        password: newPassword,
    };

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    return {
        success: true,
        message: "Password changed successfully.",
    };
}

export function updateProfile(userId, { name, email }) {
    const users = getUsers();

    const userIndex = users.findIndex(
        (user) => user.id === userId
    );

    if (userIndex === -1) {
        return {
            success: false,
            message: "Account not found.",
        };
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
        return {
            success: false,
            message: "Name must contain at least 2 characters.",
        };
    }

    if (!normalizedEmail) {
        return {
            success: false,
            message: "Email address is required.",
        };
    }

    const emailAlreadyExists = users.some(
        (user) =>
            user.id !== userId &&
            user.email === normalizedEmail
    );

    if (emailAlreadyExists) {
        return {
            success: false,
            message: "This email address is already in use.",
        };
    }

    const updatedUser = {
        ...users[userIndex],
        name: trimmedName,
        email: normalizedEmail,
    };

    users[userIndex] = updatedUser;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const currentUser = {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
    };

    if (localStorage.getItem(LOCAL_USER_KEY)) {
        localStorage.setItem(
            LOCAL_USER_KEY,
            JSON.stringify(currentUser)
        );
    } else if (sessionStorage.getItem(SESSION_USER_KEY)) {
        sessionStorage.setItem(
            SESSION_USER_KEY,
            JSON.stringify(currentUser)
        );
    }

    return {
        success: true,
        user: currentUser,
        message: "Profile updated successfully.",
    };
}
