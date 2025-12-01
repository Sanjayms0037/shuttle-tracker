let map = L.map("map").setView([12.9716, 77.5946], 15);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Map data © OpenStreetMap contributors"
}).addTo(map);

let busMarker = null;
let routeCoordinates = [];

fetch("http://localhost:5000/route")
    .then(res => res.json())
    .then(data => {
        routeCoordinates = data.coordinates;
        L.polyline(routeCoordinates, { color: "blue" }).addTo(map);
    });

function updateBusLocation() {
    fetch("http://localhost:5000/shuttle-location")
        .then(res => res.json())
        .then(data => {
            let coord = data.coordinate;
            if (busMarker) {
                busMarker.setLatLng(coord);
            } else {
                busMarker = L.marker(coord).addTo(map);
            }
            calculateETA(data.index);
        });
}

function calculateETA(index) {
    const remaining = routeCoordinates.length - index - 1;
    const etaMinutes = (remaining * 3) / 60;
    document.getElementById("etaText").innerText = 
        "ETA to final stop: " + etaMinutes.toFixed(2) + " minutes";
}

setInterval(updateBusLocation, 3000);

function startSim() {
    fetch("http://localhost:5000/start", { method: "POST" });
}

function stopSim() {
    fetch("http://localhost:5000/stop", { method: "POST" });
}
 