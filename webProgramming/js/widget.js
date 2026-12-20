document.addEventListener("DOMContentLoaded", () => {
  const activated = localStorage.getItem("weatherActivated") === "true";

  if (!activated) return;

  const city = localStorage.getItem("weatherCity");

  const widget = document.createElement("div");
  widget.id = "weather-widget";

  widget.innerHTML = `
    <div class="weather-widget-content">
      <h3>Weather</h3>
      <p id="weather-city">${city || "Loading..."}</p>
      <button id="weather-close">Close</button>
    </div>
  `;

  document.body.appendChild(widget);

  document.getElementById("weather-close").addEventListener("click", () => {
    widget.remove();
  });
});
