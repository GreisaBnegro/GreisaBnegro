// ==========================================
// WEATHER PAGE NAVIGATION
// ==========================================

const homeLink = document.getElementById("homeLink");

// ==========================================
// HOME NAVIGATION
// ==========================================

homeLink?.addEventListener("click", () => {
  window.location.href = "index.html";
});

// ==========================================
// LOAD WEATHER
// ==========================================

async function openWeatherPage() {
  localStorage.setItem("weatherActivated", "true");

  try {
    const weatherModule = await import("./weatherDesc.js");

    await weatherModule.loadWeather();
  } catch (error) {
    console.error("Unable to load weather:", error);

    document.getElementById("weather").textContent =
      "Unable to load weather. Please try again.";
  }
}

// ==========================================
// CITY SEARCH BUTTON
// ==========================================

const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchCity");

searchButton?.addEventListener("click", async () => {

    const weatherModule =
        await import("./weatherDesc.js");

    await weatherModule.searchCity(cityInput.value);

});

cityInput?.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchButton?.click();
    }

});

// Load weather when weather.html opens
openWeatherPage();
