const fs = require("fs").promises;
const path = require("path");

// Location of the JSON file where habits are stored
const HABITS_FILE = path.join(__dirname, "../../data/habits.json");

// Read the saved habits
async function getHabits() {
    try {
        // Read the file and convert its JSON into a JavaScript array
        const data = await fs.readFile(HABITS_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist yet, return an empty array
        if (error.code === "ENOENT") {
            return [];
        }

        // Pass other errors to the calling function
        throw error;
    }
}

// Save all habits
async function saveHabits(habits) {
    // Create the data folder if it doesn't exist
    await fs.mkdir(path.dirname(HABITS_FILE), {
        recursive: true
    });

    // Convert the habits array to JSON and write it to the file
    await fs.writeFile(
        HABITS_FILE,
        JSON.stringify(habits, null, 2),
        "utf8"
    );
}

// Make these functions available to the habit routes
module.exports = { getHabits, saveHabits };
