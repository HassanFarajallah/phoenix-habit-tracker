
// Phoenix Dashboard

async function loadDashboard() {
    try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) {
            window.location.replace("/login.html");
            return;
        }

        const data = await response.json();
        const user = data.user;

        document.getElementById("welcome-message").textContent =
            `Welcome back, ${user.name}!`;

        document.getElementById("nav-user").textContent =
            user.name;

    } catch (error) {
        console.error("Dashboard loading error:", error);
        window.location.replace("/login.html");
    }
}

// Log out of Phoenix
document.getElementById("logout-btn").addEventListener(
    "click",
    async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (!response.ok) {
                alert("Unable to log out. Please try again.");
                return;
            }

            window.location.replace("/login.html");

        } catch (error) {
            alert("Unable to connect to the server.");
        }
    }
);

loadDashboard();


// Phoenix Habit Management

const createHabitBtn = document.getElementById("create-habit-btn");
const habitPanel = document.getElementById("create-habit-panel");
const habitForm = document.getElementById("habit-form");
const habitsContainer = document.getElementById("habits-container");

// Show or hide the Create Habit form
createHabitBtn.addEventListener("click", () => {
    habitPanel.hidden = !habitPanel.hidden;

    if (!habitPanel.hidden) {
        document.getElementById("habit-name").focus();
    }
});

// Create a habit
habitForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("habit-name").value.trim();
    const avatarType = document.getElementById("avatar-type").value;
    const message = document.getElementById("habit-form-message");

    try {
        const response = await fetch("/api/habits", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, avatarType })
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.error || "Unable to create habit.";
            return;
        }

        habitForm.reset();
        habitPanel.hidden = true;
        message.textContent = "";

        await loadHabits();

    } catch (error) {
        message.textContent = "Unable to connect to the server.";
    }
});

// Get today's date in the browser's local timezone
function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function calculateBestStreak(completedDates) {
    const dates = [...new Set(completedDates)].sort();

    if (dates.length === 0) return 0;

    let bestStreak = 1;
    let currentStreak = 1;

    for (let i = 1; i < dates.length; i++) {
        const previous = new Date(dates[i - 1] + "T12:00:00Z");
        const current = new Date(dates[i] + "T12:00:00Z");

        const difference =
            (current - previous) / (1000 * 60 * 60 * 24);

        if (difference === 1) {
            currentStreak++;
        } else {
            currentStreak = 1;
        }

        bestStreak = Math.max(bestStreak, currentStreak);
    }

    return bestStreak;
}


const previewStages = new Map();

function getStage(count) {
    if (count >= 7) return 2;
    if (count >= 3) return 1;
    return 0;
}

// Choose an avatar based on number of completions
function getAvatar(type, count) {
    const stages = {
        tree: ["🌱", "🌿", "🌳"],
        fire: ["🕯️", "🔥", "☀️"],
        star: ["✨", "🌟", "⭐"]
    };

    const options = stages[type] || stages.tree;

    if (count >= 7) return options[2];
    if (count >= 3) return options[1];

    return options[0];
}

// Render habit cards
function renderHabits(habits) {
    habitsContainer.replaceChildren();

    if (habits.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No habits yet. Create your first habit!";
        habitsContainer.appendChild(empty);
    }

    const today = getToday();
    let completedToday = 0;
    let bestStreak = 0;

    for (const habit of habits) {
        const count = habit.completedDates.length;
        bestStreak = Math.max(
            bestStreak,
            calculateBestStreak(habit.completedDates)
        );
        const isCompleted = habit.completedDates.includes(today);

        if (isCompleted) completedToday++;

        const card = document.createElement("article");
        card.className = "habit-card";
  
        const avatar = document.createElement("div");
        avatar.className = "habit-avatar";

        const actualStage = getStage(count);
        const previewStage = previewStages.has(habit.id)
            ? previewStages.get(habit.id)
            : actualStage;

        const stageCounts = [0, 3, 7];
        const stageNames = [
            "New Beginnings",
            "Growing Stronger",
            "Fully Evolved"
        ];
        
        const avatarImages = {
            tree: "tree",
            fire: "phoenix",
            star: "fitness"
        };

        const imageType = avatarImages[habit.avatarType];

        if (imageType) {
            const image = document.createElement("img");

            image.src = `/images/${imageType}-stage${previewStage + 1}.png`;

            image.alt = `${imageType} evolution stage ${previewStage + 1}`;

            image.className = `evolution-image stage-${previewStage + 1}`;

            avatar.appendChild(image);
        }

        const stageLabel = document.createElement("p");
        stageLabel.className = "avatar-stage-label";

        stageLabel.textContent =
            `Stage ${previewStage + 1} — ${stageNames[previewStage]}` +
            (previewStage !== actualStage ? " (Preview)" : "");

        const title = document.createElement("h3");
        title.textContent = habit.name;

        const info = document.createElement("p");
        info.className = "habit-card-info";
        info.textContent = `${count} total completions`;

        const progress = document.createElement("div");
        progress.className = "habit-progress";

        const fill = document.createElement("div");
        fill.className = "habit-progress-fill";
        fill.style.width = `${Math.min((count / 7) * 100, 100)}%`;

        progress.appendChild(fill);

        const actions = document.createElement("div");
        actions.className = "habit-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "btn";
        completeButton.textContent = isCompleted
            ? "✓ Completed Today"
            : "Complete Today";
        completeButton.disabled = isCompleted;

        completeButton.addEventListener("click", () => {
            completeHabit(habit.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteHabit(habit.id);
        });

        
        // Avatar evolution preview controls
        const previewControls = document.createElement("div");
        previewControls.className = "avatar-preview-controls";

        const previousButton = document.createElement("button");
        previousButton.type = "button";
        previousButton.className = "preview-btn";
        previousButton.textContent = "← Previous";

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "preview-btn";
        nextButton.textContent = "Next →";

        const resetButton = document.createElement("button");
        resetButton.type = "button";
        resetButton.className = "preview-reset";
        resetButton.textContent = "Actual Progress";

        previousButton.disabled = previewStage === 0;
        nextButton.disabled = previewStage === 2;

        previousButton.addEventListener("click", () => {
            previewStages.set(habit.id, previewStage - 1);
            renderHabits(habits);
        });

        nextButton.addEventListener("click", () => {
            previewStages.set(habit.id, previewStage + 1);
            renderHabits(habits);
        });

        resetButton.addEventListener("click", () => {
            previewStages.delete(habit.id);
            renderHabits(habits);
        });

        previewControls.append(
            previousButton,
            nextButton,
            resetButton
        );

        actions.append(completeButton, deleteButton);

        card.append(
            avatar,
            stageLabel,
            title,
            info,
            progress,
            previewControls,
            actions
        );

        habitsContainer.appendChild(card);
    }

    document.getElementById("total-habits").textContent =
        habits.length;

    document.getElementById("completed-today").textContent =
        completedToday;

    document.getElementById("best-streak").textContent =
        `${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;
}

// Load habits from the backend
async function loadHabits() {
    try {
        const response = await fetch("/api/habits");

        if (!response.ok) {
            throw new Error("Unable to load habits.");
        }

        const habits = await response.json();
        renderHabits(habits);

    } catch (error) {
        habitsContainer.textContent = "Unable to load your habits.";
    }
}

// Complete a habit
async function completeHabit(id) {
    try {
        const response = await fetch(
            `/api/habits/${encodeURIComponent(id)}/complete`,
            { method: "POST" }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Unable to complete habit.");
            return;
        }

        await loadHabits();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
}

// Delete a habit
async function deleteHabit(id) {
    if (!confirm("Delete this habit permanently?")) return;

    try {
        const response = await fetch(
            `/api/habits/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        if (!response.ok) {
            alert("Unable to delete habit.");
            return;
        }

        await loadHabits();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
}

// Load habits when the dashboard opens
loadHabits();

