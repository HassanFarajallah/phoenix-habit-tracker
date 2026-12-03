const fs = require("fs").promises;
const path = require("path");

// Location of the JSON file containing user accounts
const USERS_FILE = path.join(__dirname, "../../data/users.json");

// Read all registered users
async function getUsers() {
    try {
        // Read the file and convert JSON into a JavaScript array
        const data = await fs.readFile(USERS_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        // Return an empty array if the file doesn't exist yet
        if (error.code === "ENOENT") {
            return [];
        }

        // Pass other errors to the calling function
        throw error;
    }
}

// Save the user list
async function saveUsers(users) {
    // Create the data folder if it doesn't exist
    await fs.mkdir(path.dirname(USERS_FILE), {
        recursive: true
    });

    // Convert the users array to JSON and save it to the file
    await fs.writeFile(
        USERS_FILE,
        JSON.stringify(users, null, 2),
        "utf8"
    );
}

// Make these functions available to the authentication routes
module.exports = { getUsers, saveUsers };
