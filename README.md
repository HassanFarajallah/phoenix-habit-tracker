# Phoenix: Visual Habit Tracker

Phoenix is a full-stack habit-tracking web application that allows users to track daily habits and visualize their progress through evolving avatars.

## Features

- User registration and login
- Password hashing using bcrypt
- Session-based authentication
- Create and delete habits
- Daily habit completion tracking
- Completion counts and streak statistics
- Three avatar types: Tree, Phoenix, and Fitness
- Three evolution stages based on total completions
- Avatar preview controls
- Interactive habit calendar to view and edit past completions

## Technologies

**Frontend:** HTML, CSS, JavaScript

**Backend:** Node.js, Express

**Authentication:** express-session, bcryptjs

**Data Storage:** JSON files

## Installation

1. Install Node.js and npm.
2. Clone this repository:

   `git clone https://github.com/HassanFarajallah/phoenix-habit-tracker.git`

3. Open the project directory:

   `cd phoenix-habit-tracker`

4. Install dependencies:

   `npm install`

5. Create a `.env` file in the project root with:

   `SESSION_SECRET=replace-with-a-long-random-secret`

6. Start the server:

   `node server.js`

7. Open `http://localhost:3000` in your browser.

## How to Use

1. Register an account.
2. Log in.
3. Create a habit and choose an avatar type.
4. Click **Complete Today** to record a daily completion.
5. Track your progress through the dashboard statistics and evolving avatars.
6. Use the preview buttons to explore different avatar stages.
7. Use the habit calendar to view and edit previous completion dates.
8. Delete habits you no longer want to track.

## Evolution Stages

Stage: Total Completions
------------------------
Stage 1: 0–2 
Stage 2: 3–6 
Stage 3: 7+ 

Evolution is based on total completions rather than consecutive days.

## Project Structure

- `public/` : Frontend HTML, CSS, JavaScript, and images
- `server.js` : Main Express server
- `server/routes/` : Authentication and habit API endpoints
- `server/storage/` : JSON file storage functions
- `data/` : Locally stored user and habit records

## Notes

The application currently runs locally and uses JSON file storage. The `data/` directory and `.env` file are excluded from Git.

Future improvements could include habit editing, and persistent production session storage.

## Author

Hassan Ridha

SOEN 287 — Fall 2026

Concordia University