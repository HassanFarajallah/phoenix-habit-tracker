const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const { getUsers, saveUsers } = require("../storage/users");

const router = express.Router();

// Register a new Phoenix account
router.post("/register", async (req, res) => {
    try {
        // Get the data sent from the registration form
        const { name, email, password } = req.body || {};

        // Validate submitted data
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                error: "Please provide valid account details."
            });
        }

        // Remove spaces and standardize the email
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Check name, email format, and password length
        if (
            cleanName.length < 2 ||
            cleanName.length > 60 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            cleanEmail.length > 254 ||
            password.length < 8 ||
            password.length > 72
        ) {
            return res.status(400).json({
                error: "Please enter a valid name, email, and password (8–72 characters)."
            });
        }

        // Check for an existing account
        const users = await getUsers();

        const existingUser = users.find(
            user => user.email === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                error: "An account with this email already exists."
            });
        }

        // Hash the password before saving
        const passwordHash = await bcrypt.hash(password, 12);

        // Create a new user with a unique ID
        const newUser = {
            id: crypto.randomUUID(),
            name: cleanName,
            email: cleanEmail,
            passwordHash
        };

        users.push(newUser);
        await saveUsers(users);

        return res.status(201).json({
            message: "Account created successfully!"
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            error: "Unable to create account right now."
        });
    }
});

// Log in to an existing Phoenix account
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Validate submitted data
        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                error: "Please provide an email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find the user
        const users = await getUsers();

        const user = users.find(
            account => account.email === cleanEmail
        );

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        // Compare the password against the stored hash
        const validPassword = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!validPassword) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        // Create a fresh session after successful login
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    error: "Unable to start your session."
                });
            }

            // Save the user's ID in their session
            req.session.userId = user.id;

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        error: "Unable to save your session."
                    });
                }

                // Return account details without the password hash
                return res.json({
                    message: "Login successful!",
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });
            });
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            error: "Unable to log in right now."
        });
    }
});

// Check who is currently logged in
router.get("/me", async (req, res) => {
    // Reject requests without a logged-in user
    if (!req.session.userId) {
        return res.status(401).json({
            error: "You are not logged in."
        });
    }

    try {
        const users = await getUsers();

        // Find the account linked to the current session
        const user = users.find(
            account => account.id === req.session.userId
        );

        if (!user) {
            return res.status(401).json({
                error: "User account not found."
            });
        }

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: "Unable to load account."
        });
    }
});

// Log out of Phoenix
router.post("/logout", (req, res) => {
    // End the session and clear its cookie
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                error: "Unable to log out."
            });
        }

        res.clearCookie("phoenix.sid");
        res.json({ message: "Logged out successfully." });
    });
});

module.exports = router;
