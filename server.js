
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve files from the public folder
app.use(express.static("public"));

// Start the server
app.listen(PORT, () => {
    console.log(`Phoenix is running at http://localhost:${PORT}`);
});
