const express = require("express");
const crypto = require("crypto");

const { getHabits, saveHabits } = require("../storage/habits");

const router = express.Router();

// Protect all habit routes
router.use((req, res, next) => {
    // Check whether the user has an active session
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Please log in first."
        });
    }

    // Continue to the requested route if logged in
    next();
});

// GET --> Retrieve the current user's habits
router.get("/", async (req, res) => {
    try {
        // Load all habits from JSON storage
        const habits = await getHabits();

        // Only return habits belonging to the logged-in user
        const myHabits = habits.filter(
            habit => habit.userId === req.session.userId
        );

        res.json(myHabits);
    } catch (error) {
        console.error("Unable to load habits:", error);
        res.status(500).json({ error: "Unable to load habits." });
    }
});

// POST --> Create a new habit
router.post("/", async (req, res) => {
    try {
        // Get the habit name and avatar selected on the dashboard
        const { name, avatarType } = req.body || {};

        // These are the three supported avatar types
        const validAvatars = ["tree", "fire", "star"];

        // Validate the habit name and avatar selection
        if (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 60 ||
            !validAvatars.includes(avatarType)
        ) {
            return res.status(400).json({
                error: "Enter a valid habit name and avatar."
            });
        }

        const habits = await getHabits();

        // Create a new habit linked to the current user
        const habit = {
            id: crypto.randomUUID(),
            userId: req.session.userId,
            name: name.trim(),
            avatarType,
            completedDates: [],
            createdAt: new Date().toISOString()
        };

        // Add the habit to the array and save it to habits.json
        habits.push(habit);
        await saveHabits(habits);

        // Return the newly created habit
        res.status(201).json(habit);

    } catch (error) {
        console.error("Unable to create habit:", error);
        res.status(500).json({ error: "Unable to create habit." });
    }
});

// POST --> Complete a habit for today
router.post("/:id/complete", async (req, res) => {
    try {
        const habits = await getHabits();

        // Find the habit using its ID and the logged-in user's ID
        const habit = habits.find(
            item =>
                item.id === req.params.id &&
                item.userId === req.session.userId
        );

        if (!habit) {
            return res.status(404).json({
                error: "Habit not found."
            });
        }

        // Get today's date using Toronto's timezone
        const today = new Date().toLocaleDateString("en-CA", {
            timeZone: "America/Toronto"
        });

        // Prevent completing the same habit twice in one day
        if (habit.completedDates.includes(today)) {
            return res.status(409).json({
                error: "You already completed this habit today."
            });
        }

        // Add today's date to the completion history
        habit.completedDates.push(today);

        await saveHabits(habits);

        // Return the updated habit
        res.json(habit);

    } catch (error) {
        console.error("Unable to complete habit:", error);
        res.status(500).json({ error: "Unable to complete habit." });
    }
});

// DELETE --> Remove a habit
router.delete("/:id", async (req, res) => {
    try {
        const habits = await getHabits();

        // Find the habit's position in the array, checking ownership
        const index = habits.findIndex(
            habit =>
                habit.id === req.params.id &&
                habit.userId === req.session.userId
        );

        // findIndex returns -1 when no matching habit exists
        if (index === -1) {
            return res.status(404).json({
                error: "Habit not found."
            });
        }

        // Remove one habit at the found index
        habits.splice(index, 1);
        await saveHabits(habits);

        res.json({ message: "Habit deleted successfully." });

    } catch (error) {
        console.error("Unable to delete habit:", error);
        res.status(500).json({ error: "Unable to delete habit." });
    }
});

module.exports = router;
