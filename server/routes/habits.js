
const express = require("express");
const crypto = require("crypto");

const { getHabits, saveHabits } = require("../storage/habits");

const router = express.Router();

// Protect all habit routes
router.use((req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Please log in first."
        });
    }

    next();
});

// GET — Retrieve the current user's habits
router.get("/", async (req, res) => {
    try {
        const habits = await getHabits();

        const myHabits = habits.filter(
            habit => habit.userId === req.session.userId
        );

        res.json(myHabits);
    } catch (error) {
        console.error("Unable to load habits:", error);
        res.status(500).json({ error: "Unable to load habits." });
    }
});

// POST — Create a new habit
router.post("/", async (req, res) => {
    try {
        const { name, avatarType } = req.body || {};

        const validAvatars = ["tree", "fire", "star"];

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

        const habit = {
            id: crypto.randomUUID(),
            userId: req.session.userId,
            name: name.trim(),
            avatarType,
            completedDates: [],
            createdAt: new Date().toISOString()
        };

        habits.push(habit);
        await saveHabits(habits);

        res.status(201).json(habit);

    } catch (error) {
        console.error("Unable to create habit:", error);
        res.status(500).json({ error: "Unable to create habit." });
    }
});

// POST — Complete a habit for today
router.post("/:id/complete", async (req, res) => {
    try {
        const habits = await getHabits();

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

        const today = new Date().toLocaleDateString("en-CA", {
            timeZone: "America/Toronto"
        });
        
        if (habit.completedDates.includes(today)) {
            return res.status(409).json({
                error: "You already completed this habit today."
            });
        }

        habit.completedDates.push(today);

        await saveHabits(habits);

        res.json(habit);

    } catch (error) {
        console.error("Unable to complete habit:", error);
        res.status(500).json({ error: "Unable to complete habit." });
    }
});

// DELETE — Remove a habit
router.delete("/:id", async (req, res) => {
    try {
        const habits = await getHabits();

        const index = habits.findIndex(
            habit =>
                habit.id === req.params.id &&
                habit.userId === req.session.userId
        );

        if (index === -1) {
            return res.status(404).json({
                error: "Habit not found."
            });
        }

        habits.splice(index, 1);
        await saveHabits(habits);

        res.json({ message: "Habit deleted successfully." });

    } catch (error) {
        console.error("Unable to delete habit:", error);
        res.status(500).json({ error: "Unable to delete habit." });
    }
});

module.exports = router;
