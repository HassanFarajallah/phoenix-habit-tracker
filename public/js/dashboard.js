// Phoenix Dashboard
async function loadDashboard() {
    try {
        // Check which user is currently logged in
        const response = await fetch("/api/auth/me");

        // Redirect to login if the session is invalid
        if (!response.ok) {
            window.location.replace("/login.html");
            return;
        }

        const data = await response.json();
        const user = data.user;

        // Display the user's name on the dashboard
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
            // Ask the backend to destroy the current session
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

// Get the main dashboard elements from the HTML
const createHabitBtn = document.getElementById("create-habit-btn");
const habitPanel = document.getElementById("create-habit-panel");
const habitForm = document.getElementById("habit-form");
const habitsContainer = document.getElementById("habits-container");

// Show or hide the Create Habit form
createHabitBtn.addEventListener("click", () => {
    habitPanel.hidden = !habitPanel.hidden;

    // Focus on the name field when the form opens
    if (!habitPanel.hidden) {
        document.getElementById("habit-name").focus();
    }
});

// Create a habit
habitForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Collect the habit name and selected avatar
    const name = document.getElementById("habit-name").value.trim();
    const avatarType = document.getElementById("avatar-type").value;
    const message = document.getElementById("habit-form-message");

    try {
        // Send the new habit to the backend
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

        // Clear the form and reload the habit cards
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

    // Format the date as YYYY-MM-DD
    return `${year}-${month}-${day}`;
}

// Find the longest streak of consecutive completion dates
function calculateBestStreak(completedDates) {
    // Remove duplicate dates and sort them
    const dates = [...new Set(completedDates)].sort();

    if (dates.length === 0) return 0;

    let bestStreak = 1;
    let currentStreak = 1;

    for (let i = 1; i < dates.length; i++) {
        const previous = new Date(dates[i - 1] + "T12:00:00Z");
        const current = new Date(dates[i] + "T12:00:00Z");

        // Calculate the difference between dates in days
        const difference =
            (current - previous) / (1000 * 60 * 60 * 24);

        if (difference === 1) {
            // Consecutive day, so increase the streak
            currentStreak++;
        } else {
            // A day was missed, so restart the streak
            currentStreak = 1;
        }

        // Keep track of the longest streak found
        bestStreak = Math.max(bestStreak, currentStreak);
    }

    return bestStreak;
}


// Store temporary avatar preview stages for each habit
const previewStages = new Map();

// Determine the avatar stage based on total completions
function getStage(count) {
    if (count >= 7) return 2;
    if (count >= 3) return 1;
    return 0;
}

// Render habit cards
function renderHabits(habits) {
    // Remove old cards before rebuilding the dashboard
    habitsContainer.replaceChildren();

    if (habits.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No habits yet. Create your first habit!";
        habitsContainer.appendChild(empty);
    }

    const today = getToday();
    let completedToday = 0;
    let bestStreak = 0;

    // Create a card for each of the user's habits
    for (const habit of habits) {
        const count = habit.completedDates.length;

        // Find the highest streak across all habits
        bestStreak = Math.max(
            bestStreak,
            calculateBestStreak(habit.completedDates)
        );

        // Check whether this habit was completed today
        const isCompleted = habit.completedDates.includes(today);

        if (isCompleted) completedToday++;

        // Create the habit card and avatar container
        const card = document.createElement("article");
        card.className = "habit-card";

        const avatar = document.createElement("div");
        avatar.className = "habit-avatar";

        // Use the preview stage if selected, otherwise actual progress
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

        // Map the stored avatar types to their image filenames
        const avatarImages = {
            tree: "tree",
            fire: "phoenix",
            star: "fitness"
        };

        const imageType = avatarImages[habit.avatarType];

        if (imageType) {
            // Create the image using the avatar type and stage
            const image = document.createElement("img");

            image.src = `/images/${imageType}-stage${previewStage + 1}.png`;

            image.alt = `${imageType} evolution stage ${previewStage + 1}`;

            image.className = `evolution-image stage-${previewStage + 1}`;

            avatar.appendChild(image);
        }

        // Display the stage name and whether it's a preview
        const stageLabel = document.createElement("p");
        stageLabel.className = "avatar-stage-label";

        stageLabel.textContent =
            `Stage ${previewStage + 1}: ${stageNames[previewStage]}` +
            (previewStage !== actualStage ? " (Preview)" : "");

        // Display the habit name and completion count
        const title = document.createElement("h3");
        title.textContent = habit.name;

        const info = document.createElement("p");
        info.className = "habit-card-info";
        info.textContent = `${count} total completions`;

        // Create the progress bar
        const progress = document.createElement("div");
        progress.className = "habit-progress";

        const fill = document.createElement("div");
        fill.className = "habit-progress-fill";

        // Progress reaches 100% at seven completions
        fill.style.width = `${Math.min((count / 7) * 100, 100)}%`;

        progress.appendChild(fill);

        const actions = document.createElement("div");
        actions.className = "habit-actions";

        // Create the daily completion button
        const completeButton = document.createElement("button");
        completeButton.className = "btn";
        completeButton.textContent = isCompleted
            ? "✓ Completed Today"
            : "Complete Today";

        // Disable the button if the habit is already done today
        completeButton.disabled = isCompleted;

        completeButton.addEventListener("click", () => {
            completeHabit(habit.id);
        });

        // Create the delete button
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

        // Stop previews from going below Stage 1 or above Stage 3
        previousButton.disabled = previewStage === 0;
        nextButton.disabled = previewStage === 2;

        previousButton.addEventListener("click", () => {
            // Store the previous stage and redraw the cards
            previewStages.set(habit.id, previewStage - 1);
            renderHabits(habits);
        });

        nextButton.addEventListener("click", () => {
            // Store the next stage and redraw the cards
            previewStages.set(habit.id, previewStage + 1);
            renderHabits(habits);
        });

        resetButton.addEventListener("click", () => {
            // Remove the preview and return to actual progress
            previewStages.delete(habit.id);
            renderHabits(habits);
        });

        previewControls.append(
            previousButton,
            nextButton,
            resetButton
        );

        actions.append(completeButton, deleteButton);

        // Add all elements to the habit card
        card.append(
            avatar,
            stageLabel,
            title,
            info,
            progress,
            previewControls,
            actions
        );

        // Display the completed card on the dashboard
        habitsContainer.appendChild(card);
    }

    // Update the three dashboard statistics
    document.getElementById("total-habits").textContent =
        habits.length;

    document.getElementById("completed-today").textContent =
        completedToday;

    document.getElementById("best-streak").textContent =
        `${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;
}

// Habit Calendar

const calendarHabitSelect = document.getElementById("calendar-habit");
const calendarGrid = document.getElementById("calendar-grid");
const calendarMonthLabel = document.getElementById("calendar-month");
const calendarMessage = document.getElementById("calendar-message");

const calendarPrevBtn = document.getElementById("calendar-prev");
const calendarNextBtn = document.getElementById("calendar-next");

let calendarHabits = [];
let calendarSaving = false;

// Get today's date using the same timezone as the backend
function calendarToday() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
}

const initialCalendarDate = calendarToday().split("-").map(Number);
let calendarYear = initialCalendarDate[0];
let calendarMonth = initialCalendarDate[1] - 1;

// Format a date as YYYY-MM-DD
function calendarDate(year, month, day) {
    return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0")
    ].join("-");
}

// Update the calendar using the selected habit
function renderCalendar(habits) {
    calendarHabits = habits;

    const selectedId = calendarHabitSelect.value;
    calendarHabitSelect.replaceChildren();

    for (const habit of habits) {
        const option = document.createElement("option");
        option.value = habit.id;
        option.textContent = habit.name;
        calendarHabitSelect.appendChild(option);
    }

    // Keep the previously selected habit
    if (habits.some(habit => habit.id === selectedId)) {
        calendarHabitSelect.value = selectedId;
    }

    const habit = habits.find(
        item => item.id === calendarHabitSelect.value
    );

    calendarGrid.replaceChildren();

    calendarMonthLabel.textContent =
        new Intl.DateTimeFormat("en", {
            month: "long",
            year: "numeric"
        }).format(new Date(calendarYear, calendarMonth, 1));

    if (!habit) {
        calendarGrid.textContent = "Create a habit to use the calendar.";
        calendarHabitSelect.disabled = true;
        calendarNextBtn.disabled = true;
        calendarPrevBtn.disabled = true;
        return;
    }

    calendarHabitSelect.disabled = false;
    calendarPrevBtn.disabled = false;

    const today = calendarToday();
    const todayYear = Number(today.slice(0, 4));
    const todayMonth = Number(today.slice(5, 7)) - 1;

    // Prevent navigating beyond the current month
    calendarNextBtn.disabled =
        calendarYear > todayYear ||
        (calendarYear === todayYear && calendarMonth >= todayMonth);

    const firstDay = new Date(
        calendarYear, calendarMonth, 1
    ).getDay();

    // Convert Sunday-first numbering into Monday-first
    const offset = (firstDay + 6) % 7;

    const daysInMonth = new Date(
        calendarYear, calendarMonth + 1, 0
    ).getDate();

    // Add empty cells before the first day of the month
    for (let i = 0; i < offset; i++) {
        const empty = document.createElement("span");
        empty.className = "calendar-empty";
        calendarGrid.appendChild(empty);
    }

    // Create the calendar days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = calendarDate(calendarYear, calendarMonth, day);
        const completed = habit.completedDates.includes(date);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;

        if (completed) {
            button.classList.add("completed");
        }

        if (date === today) {
            button.classList.add("today");
        }

        // Future dates cannot be completed
        button.disabled = date > today || calendarSaving;

        button.setAttribute(
            "aria-label",
            `${date}, ${completed ? "completed" : "not completed"}`
        );

        button.setAttribute("aria-pressed", String(completed));

        button.addEventListener("click", () => {
            updateCalendarDate(habit.id, date, !completed);
        });

        calendarGrid.appendChild(button);
    }
}

// Change the completion status of a calendar date
async function updateCalendarDate(id, date, completed) {
    if (calendarSaving) return;

    calendarSaving = true;
    calendarMessage.textContent = "Saving...";
    renderCalendar(calendarHabits);

    try {
        const response = await fetch(
            `/api/habits/${encodeURIComponent(id)}/dates`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ date, completed })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            calendarMessage.textContent =
                data.error || "Unable to update date.";
            return;
        }

        // Refresh habit cards, stats, and calendar
        await loadHabits();
        calendarMessage.textContent = "Calendar updated.";

    } catch (error) {
        calendarMessage.textContent =
            "Unable to connect to the server.";
    } finally {
        calendarSaving = false;
        renderCalendar(calendarHabits);
    }
}

// Change the selected habit
calendarHabitSelect.addEventListener("change", () => {
    calendarMessage.textContent = "";
    renderCalendar(calendarHabits);
});

// Navigate between months
calendarPrevBtn.addEventListener("click", () => {
    calendarMonth--;

    if (calendarMonth < 0) {
        calendarMonth = 11;
        calendarYear--;
    }

    renderCalendar(calendarHabits);
});

calendarNextBtn.addEventListener("click", () => {
    const today = calendarToday();
    const currentYear = Number(today.slice(0, 4));
    const currentMonth = Number(today.slice(5, 7)) - 1;

    if (
        calendarYear > currentYear ||
        (calendarYear === currentYear && calendarMonth >= currentMonth)
    ) {
        return;
    }

    calendarMonth++;

    if (calendarMonth > 11) {
        calendarMonth = 0;
        calendarYear++;
    }

    renderCalendar(calendarHabits);
});

// Load habits from the backend
async function loadHabits() {
    try {
        // Request the current user's saved habits
        const response = await fetch("/api/habits");

        if (!response.ok) {
            throw new Error("Unable to load habits.");
        }

        // Convert the response to an array and display the cards
        const habits = await response.json();
        renderHabits(habits);
        renderCalendar(habits);

    } catch (error) {
        habitsContainer.textContent = "Unable to load your habits.";
    }
}

// Complete a habit
async function completeHabit(id) {
    try {
        // Send the habit ID to the daily completion endpoint
        const response = await fetch(
            `/api/habits/${encodeURIComponent(id)}/complete`,
            { method: "POST" }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Unable to complete habit.");
            return;
        }

        // Reload habits to show the updated progress
        await loadHabits();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
}

// Delete a habit
async function deleteHabit(id) {
    // Ask for confirmation before permanently deleting
    if (!confirm("Delete this habit permanently?")) return;

    try {
        // Request deletion of the selected habit
        const response = await fetch(
            `/api/habits/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        if (!response.ok) {
            alert("Unable to delete habit.");
            return;
        }

        // Refresh the dashboard after deletion
        await loadHabits();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
}

// Load habits when the dashboard opens
loadHabits();