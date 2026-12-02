
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import connectDB from "../src/db/index.js";
import User from "../src/models/user.js";
import { USER_ROLES } from "../src/constants.js";

const createAdmin = async () => {
    try {
        const args = process.argv.slice(2);
        const promoteIndex = args.indexOf("--promote");
        const promoteEmail = promoteIndex !== -1 ? args[promoteIndex + 1] : null;

        await connectDB();

        if (promoteEmail) {
            const targetEmail = promoteEmail.trim().toLowerCase();
            const user = await User.findOne({ email: targetEmail });

            if (!user) {
                throw new Error(`User with email "${targetEmail}" was not found.`);
            }

            user.role = USER_ROLES.ADMIN;
            user.isActive = true;
            await user.save();

            console.log(`User ${user.email} (${user.name}) has been promoted to administrator.`);
            return;
        }

        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_EMAIL) {
            throw new Error(
                "ADMIN_EMAIL must be set in .env or pass --promote <email>."
            );
        }

        const email = ADMIN_EMAIL.trim().toLowerCase();
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            if (existingUser.role === USER_ROLES.ADMIN) {
                console.log(`An admin account with email "${email}" already exists.`);
                return;
            }

            // Promote existing user to administrator
            existingUser.role = USER_ROLES.ADMIN;
            existingUser.isActive = true;
            await existingUser.save();
            console.log(`Existing user "${email}" promoted to administrator successfully.`);
            return;
        }

        if (!ADMIN_NAME || !ADMIN_PASSWORD) {
            throw new Error(
                "ADMIN_NAME and ADMIN_PASSWORD must be set in .env to create a new admin."
            );
        }

        if (ADMIN_PASSWORD.length < 8) {
            throw new Error(
                "ADMIN_PASSWORD must be at least 8 characters long."
            );
        }

        const admin = await User.create({
            name: ADMIN_NAME.trim(),
            email,
            password: ADMIN_PASSWORD,
            role: USER_ROLES.ADMIN,
            isActive: true,
        });

        console.log("Admin account created successfully.");
        console.log(`Admin email: ${admin.email}`);
        console.log("You can now log in using the configured admin credentials.");
    } catch (error) {
        console.error("Failed to configure admin:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect().catch(() => { });
    }
};

createAdmin();
