const { ipcRenderer } = require('electron');

document.addEventListener("DOMContentLoaded", async () => {
  await loadStops();

  // came from favourites page?
  const params = new URLSearchParams(window.location.search);
  const stopIdFromURL = params.get("stopId");

  if (stopIdFromURL) {
    const dropdown = document.getElementById("stopDropdown");
    dropdown.value = stopIdFromURL;
    getETA();
  }
});

// grabs first 15 stops from api
function loadStops() {
  const dropdown = document.getElementById("stopDropdown");
  dropdown.innerHTML = "<option>Loading stops...</option>";

  return fetch("https://data.etabus.gov.hk/v1/transport/kmb/stop")
    .then(res => res.json())
    .then(data => {
      dropdown.innerHTML = "";

      const first15 = data.data.slice(0, 15);

      first15.forEach(stop => {
        const option = document.createElement("option");
        option.value = stop.stop;
        option.text = stop.name_en;
        dropdown.appendChild(option);
      });
    })
    .catch(err => {
      dropdown.innerHTML = "<option>Failed to load stops</option>";
      console.error("Stop fetch error:", err);
    });
}

// checks eta for selected stop
function getETA() {
  const stopId = document.getElementById("stopDropdown").value;
  const resultDiv = document.getElementById("result");

  console.log("Selected Stop ID:", stopId);

  if (!stopId) {
    alert("Please select a stop.");
    return;
  }

  resultDiv.innerHTML = "<p>Loading ETA...</p>";

  fetch(`https://data.etabus.gov.hk/v1/transport/kmb/stop-eta/${stopId}`)
    .then(res => res.json())
    .then(data => {
      console.log("API RESPONSE:", data);
      processETA(data);
    })
    .catch(err => {
      console.error("ETA fetch error:", err);
      resultDiv.innerHTML = "<p>Failed to get ETA.</p>";
    });
}

// shows next 3 buses
function processETA(apiResponse) {
  const resultDiv = document.getElementById("result");
  resultDiv.innerHTML = "";

  if (!apiResponse.data || apiResponse.data.length === 0) {
    resultDiv.innerHTML = "<p>No ETA data available.</p>";
    return;
  }

  // get rid of null entries
  const arrivals = apiResponse.data.filter(item => item.eta);

  if (arrivals.length === 0) {
    resultDiv.innerHTML = "<p>No buses arriving at this moment.</p>";
    return;
  }

  // earliest first
  arrivals.sort((a, b) => new Date(a.eta) - new Date(b.eta));

  // just show first 3
  const nextThree = arrivals.slice(0, 3);

  let output = `
    <div class="eta-card">
      <h3>Route ${nextThree[0].route}</h3>
      <p><strong>Destination:</strong> ${nextThree[0].dest_en || "N/A"}</p>
      <h4>Upcoming Buses</h4>
      <ul>
  `;

  nextThree.forEach((bus, index) => {
    const wait = calculateWaitingTime(bus.eta);

    const time = new Date(bus.eta).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });

    output += `
      <li>
        Bus ${index + 1}: ${wait} minutes 
        <span style="color: gray;">(${time})</span>
      </li>
    `;
  });

  output += "</ul></div>";

  resultDiv.innerHTML = output;
}

// minutes until bus arrives
function calculateWaitingTime(eta) {
  const now = new Date();
  const arrival = new Date(eta);

  const diff = Math.floor((arrival - now) / 60000);
  return diff < 0 ? 0 : diff;
}

// save current stop to favourites
function saveFavourite() {
  const dropdown = document.getElementById("stopDropdown");
  const nicknameInput = document.getElementById("nicknameInput");
  const noteInput = document.getElementById("noteInput");

  const nickname = nicknameInput.value.trim();
  const note = noteInput.value.trim();

  if (!nickname) {
    alert("Please enter a nickname.");
    return;
  }

  const stopData = {
    id: Date.now(),
    stopId: dropdown.value,
    stopName: dropdown.selectedOptions[0].text,
    nickname,
    note
  };

  ipcRenderer.send('save-favourite', stopData);

  nicknameInput.value = "";
  noteInput.value = "";

  alert("Favourite saved!");
}

// open favourites window
function openFavourites() {
  ipcRenderer.send('open-favourites-window');
}
