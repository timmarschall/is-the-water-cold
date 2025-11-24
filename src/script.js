const API_KEY = "demo_key"; // Replace with your actual API key

const CITIES = {
  cph: { lat: 55.6761, lon: 12.5683, name: "Copenhagen" },
  aarhus: { lat: 56.1629, lon: 10.2039, name: "Aarhus" },
  skagen: { lat: 57.0488, lon: 9.9217, name: "Skagen" },
};

function initialize() {
  // Get default city select options
  createSelectOptions();
}

function createSelectOptions() {
  const selectContainer = document.getElementById("controls");
  const select = document.createElement("select");
  select.addEventListener("change", (e) => selectCity(e.target.value));
  // Create default option
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select a city";
  defaultOption.selected = true;
  defaultOption.disabled = true;
  select.appendChild(defaultOption);
  selectContainer.appendChild(select);

  for (const [key, city] of Object.entries(CITIES)) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = city.name;
    select.appendChild(option);
  }
}

async function selectCity(cityKey) {
  const city = CITIES[cityKey];
  if (!city) {
    return;
  }

  const statusEl = document.getElementById("status");
  statusEl.textContent = `Checking ${city.name}...`;

  // Clear previous results
  clearDisplay();

  // Then fetch water temperature
  // We use try/catch to handle potential errors from the async function
  // See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch
  try {
    const temperature = await fetchWaterTemp(city.lat, city.lon);
    console.log(temperature);
    displayWaterTemperatureFeedback(temperature);
  } catch (err) {
    statusEl.textContent = "Failed to fetch data.";
    console.error(err);
  }
}
// A function to fetch water temperature data
// Note the use of async/await for handling the asynchronous fetch operation
// See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
// Returns the water temperature value in °C if found, otherwise undefined
async function fetchWaterTemp(lat, lon) {
  const statusEl = document.getElementById("status");
  statusEl.textContent = "Checking water temperature...";

  // Calculate Bounding Box (a geographic are ~0.1 degrees around the point)
  const offset = 0.1;
  const bbox = `${lon - offset},${lat - offset},${lon + offset},${
    lat + offset
  }`;

  // Time - 6 hours
  const startTime = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(); // 6 hours ago
  const endTime = new Date().toISOString(); // now

  // Build URL with parameters
  const baseUrl =
    "https://dmigw.govcloud.dk/v2/oceanObs/collections/observation/items";
  const params = new URLSearchParams({
    // the range from startTime to endTime
    datetime: `${startTime}/${endTime}`,
    // We ar checking for water temperature (tw)
    parameterId: "tw",
    // We only need a few results
    limit: 5,
    // The bounding box to search within
    bbox: bbox,
    // Our API key that allows us to use the service
    "api-key": API_KEY,
  });

  const url = `${baseUrl}?${params}`;

  const response = await fetch(url);
  await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate delay to illustrate loading state a bit better
  const data = await response.json();

  statusEl.textContent = "";

  console.log(`Data fetched from URL: ${url}`, data);

  // Find first station with water temperature (tw)
  const feature = data.features.find((f) => f.properties.parameterId === "tw");

  if (!feature) {
    console.log("No water temperature data found in the fetched features.");
    return null;
  }

  console.log("Found water temperature feature:", feature);

  return feature.properties.value;
}

function displayWaterTemperatureFeedback(temp) {
  if (temp === null || temp === undefined) {
    const statusEl = document.getElementById("status");
    statusEl.textContent = "No water temperature data found nearby.";
    return;
  }

  const temperatureDisplay = `${temp}°C`;
  const body = document.body;
  const msgEl = document.getElementById("message");
  const tempEl = document.getElementById("temperature");

  tempEl.textContent = temperatureDisplay;
  let message = "";
  let color = "";

  if (temp < 0) {
    message = "It's literally freezing. Are you a penguin?";
    color = "#a8e6cf"; // Icy blue/green
  } else if (temp < 5) {
    message = "Arctic vibes! Only for the bold.";
    color = "#4dd0e1"; // Cyan
  } else if (temp < 10) {
    message = "Nope. Just nope. Hypothermia awaits.";
    color = "#81d4fa"; // Light blue
  } else if (temp < 15) {
    message = "Refreshing? More like bone-chilling.";
    color = "#4fc3f7"; // Blue
  } else if (temp < 20) {
    message = "Acceptable for a quick dip if you're brave.";
    color = "#fff176"; // Yellowish
  } else if (temp < 25) {
    message = "Now we're talking! Jump in!";
    color = "#ffb74d"; // Orange
  } else {
    message = "It's basically a bathtub. Enjoy!";
    color = "#ff8a65"; // Reddish orange
  }

  msgEl.textContent = message;
  body.style.backgroundColor = color;
}

function clearDisplay() {
  const statusEl = document.getElementById("status");
  const tempEl = document.getElementById("temperature");
  const msgEl = document.getElementById("message");

  statusEl.textContent = "";
  tempEl.textContent = "";
  msgEl.textContent = "";

  // Reset background color
  document.body.style.backgroundColor = "";
}

window.addEventListener("load", initialize);
