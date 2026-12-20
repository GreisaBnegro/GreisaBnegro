// ==========================================
// SEASONAL THEME DETECTION
// ==========================================

function updateSeasonalTheme() {
  const month = new Date().getMonth();

  let season;

  if (month >= 2 && month <= 4) {
    season = "spring";
  } else if (month >= 5 && month <= 7) {
    season = "summer";
  } else if (month >= 8 && month <= 10) {
    season = "autumn";
  } else {
    season = "winter";
  }

  // Apply seasonal theme
  document.body.dataset.season = season;

  // Remember selected season
  localStorage.setItem("currentSeason", season);

  console.log("Current season:", season);
}

// Run when page loads
document.addEventListener("DOMContentLoaded", updateSeasonalTheme);
