//weather JS
// ==========================================
// 1. API CONFIGURATION
// ==========================================

const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";

const DEFAULT_CITY = {
  name: "Riga",
  latitude: 56.9496,
  longitude: 24.1052,
};

// Restore saved city or use Riga
let selectedCity = DEFAULT_CITY;

try {
  const savedCity = localStorage.getItem("weatherCity");

  if (savedCity) {
    const parsedCity = JSON.parse(savedCity);

    if (
      parsedCity.name &&
      Number.isFinite(parsedCity.latitude) &&
      Number.isFinite(parsedCity.longitude)
    ) {
      selectedCity = parsedCity;
    }
  }
} catch {
  localStorage.removeItem("weatherCity");
}
// ==========================================
// 2. WEATHER DESCRIPTIONS
// ==========================================

const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",

  45: "Fog",
  48: "Depositing rime fog",

  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",

  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",

  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",

  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",

  85: "Slight snow showers",
  86: "Heavy snow showers",

  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

// ==========================================
// 3. WEATHER ICONS
// ==========================================

const weatherIcons = {
  0: "☀️",
  1: "🌤️",
  2: "⛅",
  3: "☁️",

  45: "🌫️",
  48: "🌫️",

  51: "🌦️",
  53: "🌦️",
  55: "🌦️",
  56: "🌧️",
  57: "🌧️",

  61: "🌧️",
  63: "🌧️",
  65: "🌧️",
  66: "🌧️",
  67: "🌧️",

  71: "🌨️",
  73: "🌨️",
  75: "❄️",
  77: "❄️",

  80: "🌦️",
  81: "🌧️",
  82: "🌧️",

  85: "🌨️",
  86: "❄️",

  95: "⛈️",
  96: "⛈️",
  99: "⛈️",
};

// ==========================================
// 4. WEATHER CACHE
// ==========================================

let weatherCache = null;

let lastFetch = 0;

let cachedCity = null;

let pendingRequest = null;

const CACHE_DURATION = 10 * 60 * 1000;

// ==========================================
// 5. LOADING SCREEN
// ==========================================

function showLoading() {
  const container = document.getElementById("weather");

  container.innerHTML = `

        <div class="weather-loading">

            <div class="loading-icon">☁️</div>

            <h2>--°C</h2>

            <p>Fetching the sunshine...</p>

            <div class="loading-bar">
                <div class="loading-progress"></div>
            </div>

            <small>Just a little moment!</small>

        </div>

    `;
}

// ==========================================
// 6. ERROR MESSAGE
// ==========================================

function showError() {
  const container = document.getElementById("weather");

  container.innerHTML = `

        <div class="weather-error">

            <div class="loading-icon">🌧️</div>

            <h2>Oh no!</h2>

            <p>We couldn't fetch the weather.</p>

            <p>Please try again in a moment.</p>

            <button id="retryWeather">
                Try again
            </button>

        </div>

    `;

  document.getElementById("retryWeather").addEventListener("click", () => {
    loadWeather(true);
  });
}

// ==========================================
// 7. DISPLAY WEATHER
// ==========================================

function displayWeather(data) {
  // Update seasonal appearance
  if (typeof window.updateSeasonalTheme === "function") {
    window.updateSeasonalTheme(data.latitude, data.timezone);
  }

  const container = document.getElementById("weather");

  const current = data.current;

  const temperature = current.temperature_2m;

  const precipitation = current.precipitation;

  const code = current.weather_code;

  const description = weatherDescriptions[code] ?? "Unknown weather";

  const icon = weatherIcons[code] ?? "🌡️";

  container.innerHTML = `

        <div class="weather-card">

            <div class="weather-icon">
                ${icon}
            </div>

            <h2>${temperature}°C</h2>

            <h3>${description}</h3>

            <p>
                Precipitation: ${precipitation} mm
            </p>

            <small>
                Weather in ${selectedCity.name}
            </small>

        </div>

    `;
}

// ==========================================
// 8. FETCH WEATHER FOR SELECTED CITY
// ==========================================

async function fetchWeather() {
  const url = new URL(WEATHER_API);

  url.search = new URLSearchParams({
    latitude: selectedCity.latitude,
    longitude: selectedCity.longitude,
    current: "temperature_2m,precipitation,weather_code",
    timezone: "auto",
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Weather request failed");
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error("Weather data is missing");
  }

  return data;
}

// ==========================================
// 9. MAIN WEATHER FUNCTION
// ==========================================

export async function loadWeather(forceRefresh = false) {
  const now = Date.now();

  // Check existing cache

  if (
    !forceRefresh &&
    weatherCache &&
    cachedCity === selectedCity.name &&
    now - lastFetch < CACHE_DURATION
  ) {
    displayWeather(weatherCache);
    return weatherCache;
  }

   cachedCity = selectedCity.name;

  // Avoid duplicate simultaneous requests

  if (pendingRequest) {
    return pendingRequest;
  }

  showLoading();

  // Start API request

  pendingRequest = fetchWeather();

  try {
    const data = await pendingRequest;

    // Save response in cache
    weatherCache = data;

    lastFetch = Date.now();

    // Display weather
    displayWeather(data);

    console.log("Weather successfully loaded");

    return data;
  } catch (error) {
    console.error("Weather error:", error);

    showError();

    return null;
  } finally {
    pendingRequest = null;
  }
}

// ==========================================
// SEARCH FOR A CITY
// ==========================================

export async function searchCity(cityName) {
  if (!cityName.trim()) return;

  try {
    const url = new URL(GEOCODING_API);

    url.search = new URLSearchParams({
      name: cityName,
      count: 5,
      language: "en",
      format: "json",
    });

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("City search failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      alert("City not found. Try another city.");
      return;
    }

    const city = data.results[0];

    selectedCity = {
      name: city.name,
      latitude: city.latitude,
      longitude: city.longitude,
    };

    // Remember selected city
    localStorage.setItem("weatherCity", JSON.stringify(selectedCity));

    // Clear previous weather cache
    weatherCache = null;
    lastFetch = 0;

    // Load new city's weather
    await loadWeather(true);
  } catch (error) {
    console.error("City search error:", error);

    alert("Unable to search for this city.");
  }
}
