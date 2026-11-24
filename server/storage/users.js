
const fs = require("fs").promises;
const path = require("path");

const USERS_FILE = path.join(__dirname, "../../data/users.json");

// Read all registered users
async function getUsers() {
    try {
        const data = await fs.readFile(USERS_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        if (error.code === "ENOENT") {
            return [];
        }

        throw error;
    }
}

// Save the user list
async function saveUsers(users) {
    await fs.mkdir(path.dirname(USERS_FILE), {
        recursive: true
    });

    await fs.writeFile(
        USERS_FILE,
        JSON.stringify(users, null, 2),
        "utf8"
    );
}

module.exports = { getUsers, saveUsers };
