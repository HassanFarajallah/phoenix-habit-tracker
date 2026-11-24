
const fs = require("fs").promises;
const path = require("path");

const HABITS_FILE = path.join(__dirname, "../../data/habits.json");

// Read the saved habits
async function getHabits() {
    try {
        const data = await fs.readFile(HABITS_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            return [];
        }

        throw error;
    }
}

// Save all habits
async function saveHabits(habits) {
    await fs.mkdir(path.dirname(HABITS_FILE), {
        recursive: true
    });

    await fs.writeFile(
        HABITS_FILE,
        JSON.stringify(habits, null, 2),
        "utf8"
    );
}

module.exports = { getHabits, saveHabits };
