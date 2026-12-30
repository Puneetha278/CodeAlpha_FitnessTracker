
const form = document.getElementById("activityForm");
const activityList = document.getElementById("activityList");

const today = new Date();
document.getElementById("todayDate").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

let activities = [];

try {
    activities = JSON.parse(localStorage.getItem("fitTrackActivities")) || [];
    if (!Array.isArray(activities)) activities = [];
} catch {
    activities = [];
}

function saveActivities() {
    localStorage.setItem("fitTrackActivities", JSON.stringify(activities));
}

function getTodayActivities() {
    const todayKey = new Date().toLocaleDateString("en-CA");
    return activities.filter(item => item.date === todayKey);
}

function renderDashboard() {
    const todayActivities = getTodayActivities();

    const steps = todayActivities.reduce((sum, item) => sum + item.steps, 0);
    const calories = todayActivities.reduce((sum, item) => sum + item.calories, 0);
    const minutes = todayActivities.reduce((sum, item) => sum + item.duration, 0);

    document.getElementById("totalSteps").textContent = steps.toLocaleString();
    document.getElementById("totalCalories").textContent = calories.toLocaleString();
    document.getElementById("totalMinutes").textContent = minutes;

    const progress = Math.min((steps / 10000) * 100, 100);
    document.getElementById("progressBar").style.width = progress + "%";
    document.getElementById("goalText").textContent =
        `${steps.toLocaleString()} / 10,000`;

    document.getElementById("goalMessage").textContent =
        steps >= 10000
            ? "Congratulations! You reached your daily step goal!"
            : `${Math.max(10000 - steps, 0).toLocaleString()} steps remaining to reach your goal.`;

    renderActivities();
    renderWeeklyChart();
}

function renderActivities() {
    activityList.innerHTML = "";

    const recent = [...activities].reverse().slice(0, 8);

    if (recent.length === 0) {
        activityList.innerHTML = '<p class="empty">No activities added yet.</p>';
        return;
    }

    recent.forEach(item => {
        const element = document.createElement("div");
        element.className = "activity-item";

        const info = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.type;

        const details = document.createElement("small");
        details.textContent =
            `${item.steps.toLocaleString()} steps · ${item.calories} kcal · ${item.duration} min`;

        info.append(name, details);

        const removeButton = document.createElement("button");
        removeButton.textContent = "Delete";
        removeButton.type = "button";
        removeButton.addEventListener("click", () => deleteActivity(item.id));

        element.append(info, removeButton);
        activityList.appendChild(element);
    });
}

function deleteActivity(id) {
    activities = activities.filter(item => item.id !== id);
    saveActivities();
    renderDashboard();
}

function renderWeeklyChart() {
    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date);
    }

    const totals = days.map(date => {
        const key = date.toLocaleDateString("en-CA");
        return activities
            .filter(item => item.date === key)
            .reduce((sum, item) => sum + item.steps, 0);
    });

    const maximum = Math.max(...totals, 10000);

    days.forEach((date, index) => {
        const column = document.createElement("div");
        column.className = "day-column";

        const count = document.createElement("small");
        count.textContent = totals[index].toLocaleString();

        const area = document.createElement("div");
        area.className = "bar-area";

        const bar = document.createElement("div");
        bar.className = "day-bar";
        bar.style.height = Math.max((totals[index] / maximum) * 100, 2) + "%";

        area.appendChild(bar);

        const label = document.createElement("small");
        label.textContent = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        column.append(count, area, label);
        chart.appendChild(column);
    });
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const type = document.getElementById("activityType").value;
    const steps = Number(document.getElementById("steps").value);
    const calories = Number(document.getElementById("calories").value);
    const duration = Number(document.getElementById("duration").value);

    if (
        !Number.isInteger(steps) || steps < 0 ||
        !Number.isInteger(calories) || calories < 0 ||
        !Number.isInteger(duration) || duration <= 0
    ) {
        document.getElementById("formMessage").textContent =
            "Please enter valid positive numbers.";
        return;
    }

    activities.push({
        id: Date.now(),
        type,
        steps,
        calories,
        duration,
        date: new Date().toLocaleDateString("en-CA")
    });

    saveActivities();
    renderDashboard();
    form.reset();

    document.getElementById("formMessage").textContent =
        "Activity added successfully!";
});

renderDashboard();
