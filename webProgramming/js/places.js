
/* =====================================
   CITY CONFIGURATION
===================================== */

const DEFAULT_CITY = {
  name: "Jelgava",
  country: "Latvia"
};

let currentCity = DEFAULT_CITY;
let map = null;
let cityMarker = null;
let placeMarkers = [];


/* =====================================
   PLACES DATABASE
===================================== */

const places = [

  {
    name: "Jelgava History and Art Museum",
    category: "Museum",
    icon: "🏛️",
    address: "Akadēmijas iela 10, Jelgava",
    hours: "May-Sep: Tue-Sun 11:00-18:00. Oct-Apr: Tue-Sun 10:00-17:00. Closed Monday.",
    price: "Adults €3, children €0.50. Tower €1.50.",
    description: "Discover Jelgava's history and art.",
    ticket: "https://jvmm.lv/en/services/",
    cost: 3,
    duration: 90,
    coordinates: [56.6515, 23.7225]
  },

  {
    name: "Holy Trinity Church Tower",
    category: "Museum",
    icon: "🔭",
    address: "Akadēmijas iela 1, Jelgava",
    hours: "Generally Tue-Sat 10:00-21:00, Sun 10:00-20:00. Check seasonal hours.",
    price: "Adults €1.50 or €4 with exhibitions. Students €0.80 or €1.50.",
    description: "Enjoy exhibitions and panoramic views of Jelgava.",
    ticket: "https://www.visit.jelgava.lv/en/sightseeing/culture-and-traditions/muzeji-un-ekspozicijas/item/81-jelgavas-sv-trisvienibas-baznicas-tornis",
    cost: 1.50,
    duration: 60,
    coordinates: [56.6512, 23.7220]
  },

  {
    name: "Jelgava Old Town House",
    category: "Museum",
    icon: "🏠",
    address: "Vecpilsētas iela 14, Jelgava",
    hours: "Tue-Sat 10:00-18:00, Sun 11:00-17:00. Closed Monday.",
    price: "Adults €4, students €1.50, family €6.",
    description: "Explore traditional wooden architecture and local history.",
    ticket: "https://www.visit.jelgava.lv/en/jelgava-old-town-house/open-hours-prices-contacts",
    cost: 4,
    duration: 60,
    coordinates: [56.6519, 23.7250]
  },

  {
    name: "Jelgava Palace",
    category: "Activity",
    icon: "🏰",
    address: "Lielā iela 2, Jelgava",
    hours: "Weekdays 09:00-17:00 (visitor access varies).",
    price: "Check guided tour and exhibition prices.",
    description: "Visit one of Latvia's most impressive Baroque palaces.",
    ticket: "https://www.visit.jelgava.lv/",
    cost: 5,
    duration: 90,
    coordinates: [56.6518, 23.7225]
  },

  {
    name: "Pasta Island",
    category: "Activity",
    icon: "🌳",
    address: "Pasta sala, Jelgava",
    hours: "Open outdoor area, 24 hours.",
    price: "Free. Special events may cost extra.",
    description: "Enjoy riverside walks, sculptures and outdoor activities.",
    ticket: "https://www.visit.jelgava.lv/",
    cost: 0,
    duration: 60,
    coordinates: [56.6540, 23.7190]
  },

  {
    name: "Clementine",
    category: "Cafe",
    icon: "☕",
    address: "Akadēmijas iela 4a, Jelgava",
    hours: "Tue-Wed 08:00-18:00, Thu 08:00-18:00, Fri 08:00-19:00, Sat 09:00-19:00, Sun 09:00-17:00.",
    price: "Estimated €5-15 per person. Check the menu for actual prices.",
    description: "Coffee, breakfast, lunch and delicious desserts.",
    ticket: "",
    cost: 10,
    duration: 60
  },

  {
    name: "Brokastnīca",
    category: "Cafe",
    icon: "🥐",
    address: "Jāņa Asara iela 1, Jelgava",
    hours: "Mon-Fri 07:30-16:00, Sat-Sun 09:00-16:00.",
    price: "Estimated €5-15 per person. Check the menu for actual prices.",
    description: "A cozy place for breakfast and brunch.",
    ticket: "",
    cost: 10,
    duration: 60
  },

  {
    name: "Tea House Silva",
    category: "Cafe",
    icon: "🫖",
    address: "Pilssalas iela 2a, Jelgava",
    hours: "Mon-Sat 11:00-20:00, Sun 11:00-20:00 (verify before visiting).",
    price: "Estimated €5-15 per person. Check the menu for actual prices.",
    description: "Relax with tea on Jelgava's Pasta Island.",
    ticket: "",
    cost: 10,
    duration: 60
  },

  {
    name: "Kafe Picērija",
    category: "Cafe",
    icon: "🍕",
    address: "Akadēmijas iela 4, Jelgava",
    hours: "Mon-Fri 10:00-21:00, Sat-Sun 11:00-21:00.",
    price: "Estimated €7-15 per person. Check the menu for actual prices.",
    description: "Pizza, casual food and a relaxed cafe atmosphere.",
    ticket: "",
    cost: 10,
    duration: 60
  }

];


/* =====================================
   CITY INFORMATION
===================================== */

async function fetchCity(city) {

  const cityName = document.getElementById("city-name");
  const mapSubtitle = document.getElementById("map-subtitle");

  cityName.textContent =
    `📍 ${city.name}, ${city.country}`;

  mapSubtitle.textContent =
    `Explore places around ${city.name}.`;

  const query = new URLSearchParams({
    city: city.name,
    country: city.country,
    format: "jsonv2",
    limit: "1"
  });

  const url =
    `https://nominatim.openstreetmap.org/search?${query}`;

  try {

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Unable to fetch city.");
    }

    const results = await response.json();

    if (!results.length) {
      throw new Error("City not found.");
    }

    const location = results[0];

    return {
      name: city.name,
      country: city.country,
      latitude: parseFloat(location.lat),
      longitude: parseFloat(location.lon)
    };

  } catch (error) {

    console.error("City fetching error:", error);

    return null;
  }

}


/* =====================================
   SEARCH AND FILTERS
===================================== */

const placesContainer =
  document.getElementById("places");

const searchInput =
  document.getElementById("search");

const filterButtons =
  document.querySelectorAll(".filters button");

let selectedCategory = "All";


function getMapLink(place) {

  if (place.coordinates) {

    const [lat, lng] = place.coordinates;

    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;

  }

  return "https://www.openstreetmap.org/search?query=" +
    encodeURIComponent(place.name + " " + place.address);

}


function displayPlaces(data) {

  placesContainer.innerHTML = "";

  if (data.length === 0) {

    placesContainer.innerHTML =
      "<p>No places found. Try another search!</p>";

    return;
  }

  data.forEach(place => {

    const mapLink = getMapLink(place);

    const card = document.createElement("article");

    card.className = "place-card";

    card.innerHTML = `

      <div class="place-icon">
        ${place.icon}
      </div>

      <span class="category">
        ${place.category}
      </span>

      <h3>${place.name}</h3>

      <p>📍 ${place.address}</p>

      <p>🕒 ${place.hours}</p>

      <p>💶 ${place.price}</p>

      <p>${place.description}</p>

      <div class="card-links">

        <a
          href="${mapLink}"
          target="_blank"
          rel="noopener noreferrer">
          View map
        </a>

        ${place.ticket ? `

          <a
            href="${place.ticket}"
            target="_blank"
            rel="noopener noreferrer">
            Tickets / Info
          </a>

        ` : ""}

      </div>

    `;

    placesContainer.appendChild(card);

  });

}


function filterPlaces() {

  const searchTerm =
    searchInput.value.toLowerCase();

  const filtered = places.filter(place => {

    const matchesCategory =
      selectedCategory === "All" ||
      place.category === selectedCategory;

    const matchesSearch =
      place.name.toLowerCase().includes(searchTerm) ||
      place.address.toLowerCase().includes(searchTerm) ||
      place.description.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;

  });

  displayPlaces(filtered);

}


searchInput.addEventListener(
  "input",
  filterPlaces
);


filterButtons.forEach(button => {

  button.addEventListener("click", () => {

    filterButtons.forEach(btn =>
      btn.classList.remove("active")
    );

    button.classList.add("active");

    selectedCategory =
      button.dataset.category;

    filterPlaces();

  });

});


/* =====================================
   ADVENTURE PLANNER
===================================== */

const budgetInput =
  document.getElementById("budget");

const timeInput =
  document.getElementById("time");

const recommendButton =
  document.getElementById("recommendButton");

const recommendations =
  document.getElementById("recommendations");


function shufflePlaces(array) {

  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];

  }

  return shuffled;

}




function recommendAdventure() {

  const budget = Number(budgetInput.value);
  const availableMinutes = Number(timeInput.value);

  // Validate inputs

  if (
    budgetInput.value === "" ||
    timeInput.value === "" ||
    !Number.isFinite(budget) ||
    !Number.isFinite(availableMinutes) ||
    budget < 0 ||
    budget > 1000 ||
    availableMinutes < 1 ||
    availableMinutes > 720
  ) {

    recommendations.innerHTML = `
      <div class="recommendation-card">
        <h3>Invalid settings</h3>
        <p>
          Please enter a budget between €0 and €1000
          and available time between 1 and 720 minutes.
        </p>
      </div>
    `;

    return;
  }

  let totalCost = 0;
  let totalTime = 0;

  const selectedPlaces = [];
  const shuffled = shufflePlaces(places);

  // Select places within budget and time

  for (const place of shuffled) {

    const cost = place.cost;
    const duration = place.duration;

    if (
      totalCost + cost <= budget &&
      totalTime + duration <= availableMinutes
    ) {

      selectedPlaces.push(place);
      totalCost += cost;
      totalTime += duration;

    }
  }

  // No recommendations

  if (selectedPlaces.length === 0) {

    recommendations.innerHTML = `
      <div class="recommendation-card">
        <h3>No adventures found!</h3>
        <p>
          Try increasing your budget or available time.
        </p>
      </div>
    `;

    return;
  }

  // Display recommendations

  let resultsHTML = `
    <h3>🎉 Your ${currentCity.name} adventure!</h3>

    <p>
      We found ${selectedPlaces.length} places
      you could visit.
    </p>
  `;

  selectedPlaces.forEach((place, index) => {

    const mapLink = getMapLink(place);

    resultsHTML += `
      <div class="recommendation-card">

        <h3>
          ${index + 1}. ${place.icon} ${place.name}
        </h3>

        <p>📍 ${place.address}</p>

        <p>🕒 ${place.hours}</p>

        <p>
          💶 Estimated spending:
          €${place.cost.toFixed(2)}
        </p>

        <p>
          ⏱️ Suggested visit:
          ${place.duration} minutes
        </p>

        <p>${place.description}</p>

        <a
          href="${mapLink}"
          target="_blank"
          rel="noopener noreferrer">
          Get directions
        </a>

        ${place.ticket ? `
          <a
            href="${place.ticket}"
            target="_blank"
            rel="noopener noreferrer">
            Tickets / Info
          </a>
        ` : ""}

      </div>
    `;
  });

  // Calculate remaining budget and time

  const remainingBudget = budget - totalCost;
  const remainingTime = availableMinutes - totalTime;

  // Adventure summary

  resultsHTML += `
    <div class="adventure-total">

      <h3>💰 Your adventure summary</h3>

      <p>
        Estimated total:
        <strong>€${totalCost.toFixed(2)}</strong>
      </p>

      <p>
        Remaining budget:
        <strong>€${remainingBudget.toFixed(2)}</strong>
      </p>

      <p>
        Planned visiting time:
        <strong>${totalTime} minutes</strong>
      </p>

      <p>
        Remaining free time:
        <strong>${remainingTime} minutes</strong>
      </p>

      <p>
        Total available time:
        <strong>${availableMinutes} minutes</strong>
      </p>

      <p>
        Prices are estimates. Check venue prices,
        menus and opening hours before visiting.
        Travel time between places is not included.
      </p>

    </div>
  `;

  recommendations.innerHTML = resultsHTML;
}

recommendButton.addEventListener(
  "click",
  recommendAdventure
);


/* =====================================
   OPENSTREETMAP + LEAFLET
===================================== */

// Initialize Leaflet only once

function initializeMap() {

  if (map) return;

  map = L.map("map");

  L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,

      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    }
  ).addTo(map);

}


// Add city marker

function addCityMarker(location) {

  const coordinates = [
    location.latitude,
    location.longitude
  ];

  if (cityMarker) {
    map.removeLayer(cityMarker);
  }

  cityMarker = L.marker(coordinates)
    .addTo(map)
    .bindPopup(
      `<strong>${location.name}, ${location.country}</strong>`
    );

}


// Add place markers

function addPlaceMarkers() {

  // Remove previous place markers

  placeMarkers.forEach(marker => {
    map.removeLayer(marker);
  });

  placeMarkers = [];

  places.forEach(place => {

    if (!place.coordinates) return;

    const marker = L.marker(
      place.coordinates
    ).addTo(map);

    marker.bindPopup(`

      <strong>${place.name}</strong>

      <p>${place.category}</p>

      <p>${place.price}</p>

      <p>${place.address}</p>

      <a
        href="${getMapLink(place)}"
        target="_blank"
        rel="noopener noreferrer">
        Open location
      </a>

    `);

    placeMarkers.push(marker);

  });

}


// Update map markers based on category

function updateMapMarkers() {

  placeMarkers.forEach(marker => {
    map.removeLayer(marker);
  });

  placeMarkers = [];

  const searchTerm =
    searchInput.value.toLowerCase();

  const filteredPlaces = places.filter(place => {

    const matchesCategory =
      selectedCategory === "All" ||
      place.category === selectedCategory;

    const matchesSearch =
      place.name.toLowerCase().includes(searchTerm) ||
      place.address.toLowerCase().includes(searchTerm) ||
      place.description.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;

  });

  filteredPlaces.forEach(place => {

    if (!place.coordinates) return;

    const marker = L.marker(
      place.coordinates
    ).addTo(map);

    marker.bindPopup(`

      <strong>${place.icon} ${place.name}</strong>

      <p>${place.category}</p>

      <p>${place.address}</p>

      <p>${place.price}</p>

      <a
        href="${getMapLink(place)}"
        target="_blank"
        rel="noopener noreferrer">
        Open location
      </a>

    `);

    placeMarkers.push(marker);

  });

}


// Load city and initialize map

async function loadCity(city) {

  const location = await fetchCity(city);

  // Use Jelgava coordinates if Nominatim is unavailable

  const cityLocation = location || {
    name: city.name,
    country: city.country,
    latitude: 56.6515,
    longitude: 23.7215
  };

  initializeMap();

  const coordinates = [
    cityLocation.latitude,
    cityLocation.longitude
  ];

  map.setView(coordinates, 14);

  addCityMarker(cityLocation);

  addPlaceMarkers();

  // Fit map around all places

  if (placeMarkers.length > 0) {

    const markerGroup =
      L.featureGroup(placeMarkers);

    map.fitBounds(
      markerGroup.getBounds().pad(0.15)
    );

  }

  // Refresh map size after loading

  setTimeout(() => {
    map.invalidateSize();
  }, 100);

}


/* =====================================
   CONNECT FILTERS TO MAP
===================================== */

// Update map when searching

searchInput.addEventListener(
  "input",
  updateMapMarkers
);


// Update map when selecting categories

filterButtons.forEach(button => {

  button.addEventListener("click", () => {

    updateMapMarkers();

  });

});


/* =====================================
   START APPLICATION
===================================== */

document.addEventListener(
  "DOMContentLoaded",
  () => {

    // Display places immediately

    displayPlaces(places);

    // Load Jelgava map

    loadCity(DEFAULT_CITY);

  }
);
