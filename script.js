// Weather Portal - fetches live weather from the OpenWeatherMap API

// 1. Paste your own API key from openweathermap.org between the quotes
const API_KEY = "afbeca20bc2bfe9dd36c24c6e0bd0519";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const TIMEOUT_MS = 15000;      // stop waiting after 15 seconds
const CACHE_MS = 10 * 60 * 1000; // keep results for 10 minutes

// Page elements
const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusBox = document.getElementById("status");
const currentSection = document.getElementById("current");
const forecastSection = document.getElementById("forecast");
const forecastList = document.getElementById("forecast-list");

// Used to ignore old responses and to remember recent searches
let requestCounter = 0;
const cache = new Map();

// ---------- Loading and error messages ----------

function showLoading() {
  statusBox.className = "status loading";
  statusBox.innerHTML = '<span class="spinner"></span>Loading weather data...';
  statusBox.hidden = false;
  currentSection.hidden = true;
  forecastSection.hidden = true;
  searchBtn.disabled = true;
}

function showError(message) {
  statusBox.className = "status error";
  statusBox.textContent = message;
  statusBox.hidden = false;
  currentSection.hidden = true;
  forecastSection.hidden = true;
}

function hideStatus() {
  statusBox.hidden = true;
}

// Small message inside the forecast area (loading or error)
function showForecastMessage(message) {
  forecastList.innerHTML = "";
  const note = document.createElement("p");
  note.className = "forecast-message";
  note.textContent = message;
  forecastList.appendChild(note);
  forecastSection.hidden = false;
}

// ---------- Fetching data ----------

// Fetches a URL and turns common problems into clear messages
async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
  let response;

  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The weather server is taking too long to respond. Please try again.");
    }
    // fetch only throws when the request could not be made at all
    throw new Error("Could not connect. Please check your internet connection and try again.");
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("City not found. Please check the spelling and try again.");
    }
    if (response.status === 401) {
      throw new Error("The API key is invalid or not active yet. New keys can take a few hours to start working.");
    }
    if (response.status === 429) {
      throw new Error("Too many requests. Please wait a minute and try again.");
    }
    throw new Error("Something went wrong (error " + response.status + "). Please try again later.");
  }

  return response.json();
}

async function getWeather(city) {
  if (API_KEY === "PASTE_YOUR_API_KEY_HERE") {
    showError("API key is missing. Open script.js and paste your OpenWeatherMap API key.");
    return;
  }

  const requestId = ++requestCounter;
  const cacheKey = city.toLowerCase();

  // Same city searched recently: show it instantly
  const saved = cache.get(cacheKey);
  if (saved && Date.now() - saved.time < CACHE_MS) {
    renderCurrent(saved.current);
    renderForecast(saved.forecast);
    hideStatus();
    return;
  }

  showLoading();

  const query = encodeURIComponent(city);
  const currentUrl = BASE_URL + "/weather?q=" + query + "&units=metric&appid=" + API_KEY;
  const forecastUrl = BASE_URL + "/forecast?q=" + query + "&units=metric&appid=" + API_KEY;

  // Start both requests at the same time
  const currentPromise = fetchJson(currentUrl);
  const forecastPromise = fetchJson(forecastUrl);
  forecastPromise.catch(function () {}); // handled below, this stops a console warning

  try {
    // Show the current weather as soon as it arrives, without waiting for the forecast
    const current = await currentPromise;
    if (requestId !== requestCounter) return;

    renderCurrent(current);
    hideStatus();
    searchBtn.disabled = false;
    showForecastMessage("Loading forecast...");

    try {
      const forecast = await forecastPromise;
      if (requestId !== requestCounter) return;

      renderForecast(forecast);
      cache.set(cacheKey, { time: Date.now(), current: current, forecast: forecast });
    } catch (forecastError) {
      if (requestId !== requestCounter) return;
      showForecastMessage("Forecast could not be loaded. Please search again.");
    }
  } catch (error) {
    if (requestId !== requestCounter) return;
    showError(error.message);
  } finally {
    if (requestId === requestCounter) {
      searchBtn.disabled = false;
    }
  }
}

// ---------- Showing data on the page ----------

function iconUrl(code) {
  return "https://openweathermap.org/img/wn/" + code + "@2x.png";
}

function renderCurrent(data) {
  const weather = data.weather[0];

  document.getElementById("city-name").textContent = data.name + ", " + data.sys.country;
  document.getElementById("description").textContent = weather.description;
  document.getElementById("temperature").textContent = Math.round(data.main.temp) + "°C";
  document.getElementById("feels-like").textContent = Math.round(data.main.feels_like) + "°C";
  document.getElementById("humidity").textContent = data.main.humidity + "%";
  document.getElementById("wind").textContent = data.wind.speed + " m/s";
  document.getElementById("pressure").textContent = data.main.pressure + " hPa";

  const icon = document.getElementById("weather-icon");
  icon.src = iconUrl(weather.icon);
  icon.alt = weather.description;

  currentSection.hidden = false;
}

function renderForecast(data) {
  forecastList.innerHTML = "";

  // The API gives a forecast every 3 hours. Take the midday one for each day.
  const days = data.list.filter(function (item) {
    return item.dt_txt.indexOf("12:00:00") !== -1;
  }).slice(0, 5);

  days.forEach(function (item) {
    const date = new Date(item.dt_txt.replace(" ", "T"));
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

    const card = document.createElement("div");
    card.className = "day";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = dayName;

    const icon = document.createElement("img");
    icon.src = iconUrl(item.weather[0].icon);
    icon.alt = item.weather[0].description;
    icon.width = 60;
    icon.height = 60;

    const temp = document.createElement("div");
    temp.className = "temp";
    temp.textContent = Math.round(item.main.temp) + "°C";

    const desc = document.createElement("div");
    desc.className = "desc";
    desc.textContent = item.weather[0].description;

    card.append(name, icon, temp, desc);
    forecastList.appendChild(card);
  });

  forecastSection.hidden = days.length === 0;
}

// ---------- Events ----------

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (city === "") {
    showError("Please enter a city name.");
    return;
  }

  getWeather(city);
});

// Start with an empty search box every time the page opens
cityInput.value = "";
