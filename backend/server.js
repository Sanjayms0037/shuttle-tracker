const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

let routes = JSON.parse(fs.readFileSync("routes.json"));
let shuttleState = JSON.parse(fs.readFileSync("shuttleState.json"));


function saveState() {
    fs.writeFileSync("shuttleState.json", JSON.stringify(shuttleState, null, 2));
}

// SIMULATION ENGINE
setInterval(() => {
    if (!shuttleState.running) return;

    const routeData = routes[shuttleState.route];
    const totalPoints = routeData.coordinates.length;

    shuttleState.positionIndex = (shuttleState.positionIndex + 1) % totalPoints;

    saveState();
}, 3000);

// API — Get shuttle location
app.get("/shuttle-location", (req, res) => {
    const routeData = routes[shuttleState.route];
    const coord = routeData.coordinates[shuttleState.positionIndex];
    res.json({
        coordinate: coord,
        index: shuttleState.positionIndex
    });
});

// API — Start simulation
app.post("/start", (req, res) => {
    shuttleState.running = true;
    saveState();
    res.json({ message: "Simulation started" });
});

// API — Stop simulation
app.post("/stop", (req, res) => {
    shuttleState.running = false;
    saveState();
    res.json({ message: "Simulation stopped" });
});

// API — Get route
app.get("/route", (req, res) => {
    res.json(routes[shuttleState.route]);
});

app.listen(5000, () => console.log("Backend running on http://localhost:5000"));
