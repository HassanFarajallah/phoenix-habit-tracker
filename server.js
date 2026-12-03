require("dotenv").config();

// Dependencies
const express = require("express");
const path = require("path");
const session = require("express-session");

const authRoutes = require("./server/routes/auth");
const habitRoutes = require("./server/routes/habits");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from .env");
}

// Read JSON requests
app.use(express.json({ limit: "10kb" }));

// Configure login sessions
app.use(session({
    name: "phoenix.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Authentication endpoints
app.use("/api/auth", authRoutes);
app.use("/api/habits", habitRoutes);

// Serve public website files
app.use(express.static(path.join(__dirname, "public")));

// Start Phoenix
app.listen(PORT, () => {
    console.log(`Phoenix is running at http://localhost:${PORT}`);
});
