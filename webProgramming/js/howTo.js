
/* ==========================================
   1. CITY CONFIGURATION
   Change this information for each new city.
========================================== */

const CITY_CONFIG = {

    city: "Riga",
    country: "Latvia",
    currency: "EUR",

    links: {
        parking: "https://www.rigassatiksme.lv/",
        transport: "https://www.rigassatiksme.lv/",
        housing: "https://www.ss.com/"
    }

};


/* ==========================================
   2. MISSION DATA
   All tutorial content is stored here.
   This makes adding other cities easier.
========================================== */

const missions = {

    parking: {

        title: "🚗 Parking Permit Mission",

        description:
            "Your goal is to understand how parking permits work in your city.",

        steps: [

            {
                title: "Step 1: Find the official parking website.",
                description:
                    "Search for your city's official parking authority. Look for its parking permits section.",
                linkText: "Visit parking information",
                linkType: "parking"
            },

            {
                title: "Step 2: Check if you are eligible.",
                description:
                    "Find out whether your address, vehicle and residency status qualify for a permit."
            },

            {
                title: "Step 3: Prepare your documents.",
                description:
                    "Check which identification, address and vehicle registration documents are required."
            },

            {
                title: "Step 4: Complete the application.",
                description:
                    "Follow the official instructions and enter the requested information."
            },

            {
                title: "Step 5: Check the payment.",
                description:
                    "Find out the permit cost, payment methods and validity period."
            },

            {
                title: "Step 6: Receive confirmation.",
                description:
                    "Check your application status and make sure you receive official approval before using the permit."
            }

        ]

    },


    transport: {

        title: "🚌 Public Transport Mission",

        description:
            "Your goal is to learn how to travel around your city using public transport.",

        steps: [

            {
                title: "Step 1: Find the transport website.",
                description:
                    "Visit your city's official transport provider to find route and ticket information.",
                linkText: "Visit transport website",
                linkType: "transport"
            },

            {
                title: "Step 2: Find your destination.",
                description:
                    "Enter your starting location and destination into a route planner."
            },

            {
                title: "Step 3: Choose your route.",
                description:
                    "Compare buses, trains, trams or other available transport options."
            },

            {
                title: "Step 4: Understand the tickets.",
                description:
                    "Check ticket types, prices, discounts and validity periods."
            },

            {
                title: "Step 5: Buy your ticket.",
                description:
                    "Use an official ticket machine, mobile application or authorized sales point."
            },

            {
                title: "Step 6: Travel correctly.",
                description:
                    "Follow the local rules for validating tickets and checking your journey."
            }

        ]

    },


    housing: {

        title: "🏠 Find Your New Home Mission",

        description:
            "Your goal is to find a suitable rental property in your chosen city.",

        steps: [

            {
                title: "Step 1: Set your budget.",
                description:
                    "Decide how much you can afford to spend on monthly rent and additional costs."
            },

            {
                title: "Step 2: Choose your location.",
                description:
                    "Find a neighbourhood that is close to work, school or public transport."
            },

            {
                title: "Step 3: Search for properties.",
                description:
                    "Use trusted property websites and local rental platforms.",
                linkText: "Visit housing website",
                linkType: "housing"
            },

            {
                title: "Step 4: Compare apartments.",
                description:
                    "Compare rental prices, location, size, condition and utility costs."
            },

            {
                title: "Step 5: Contact the landlord.",
                description:
                    "Ask questions and arrange a viewing. Verify the landlord or agent."
            },

            {
                title: "Step 6: Check the rental agreement.",
                description:
                    "Read the agreement carefully, including deposits, fees and termination rules."
            },

            {
                title: "Step 7: Complete the rental process.",
                description:
                    "Only sign once you understand the agreement and have verified the property and payment details."
            }

        ]

    }

};


/* ==========================================
   3. PLAYER PROGRESS
========================================== */

let completedSteps = JSON.parse(
    localStorage.getItem("cityQuestSteps") || "{}"
);

let completedMissions = JSON.parse(
    localStorage.getItem("cityQuestMissions") || "[]"
);

const XP_PER_MISSION = 100;
const TOTAL_XP = 300;


/* ==========================================
   4. LOCATION SETTINGS
========================================== */

function saveLocation() {

    const city = document.getElementById("cityInput").value.trim();
    const country = document.getElementById("countryInput").value.trim();

    if (!city || !country) {
        alert("Please enter both a city and a country!");
        return;
    }

    CITY_CONFIG.city = city;
    CITY_CONFIG.country = country;

    localStorage.setItem("cityQuestCity", city);
    localStorage.setItem("cityQuestCountry", country);

    updateLocation();

}

function updateLocation() {

    document.getElementById("locationDisplay").textContent =
        "🌍 Your location: " +
        CITY_CONFIG.city + ", " + CITY_CONFIG.country;

}

document.getElementById("saveLocation").addEventListener(
    "click",
    saveLocation
);


/* ==========================================
   5. OPEN A MISSION
========================================== */

function openMission(missionId) {

    const mission = missions[missionId];

    const area = document.getElementById("missionArea");

    let html = `
        <h2>${mission.title}</h2>

        <p>${mission.description}</p>

        <p><strong>Location:</strong>
        ${escapeHTML(CITY_CONFIG.city)},
        ${escapeHTML(CITY_CONFIG.country)}</p>

        <h3>Complete these tutorial steps:</h3>
    `;

    mission.steps.forEach((step, index) => {

        const stepId = missionId + "-" + index;

        const isCompleted = completedSteps[stepId] === true;

        html += `

            <div class="tutorial-step ${isCompleted ? "completed" : ""}">

                <label>

                    <input
                        type="checkbox"
                        ${isCompleted ? "checked" : ""}
                        onchange="completeStep('${missionId}', ${index}, this.checked)"
                    >

                    <span>

                        <strong>${step.title}</strong>

                        <br>

                        ${step.description}

                        ${step.linkType ? `
                            <br>
                            <a
                                href="${CITY_CONFIG.links[step.linkType]}"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                ${step.linkText} ↗
                            </a>
                        ` : ""}

                    </span>

                </label>

            </div>

        `;

    });

    html += `

        <div class="mission-reward">

            ⭐ Complete all steps to earn 100 XP!

            <p>Mission progress:
            ${getMissionProgress(missionId)}%</p>

        </div>

    `;

    area.innerHTML = html;

    area.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* ==========================================
   6. COMPLETE A TUTORIAL STEP
========================================== */

function completeStep(missionId, stepIndex, checked) {

    const stepId = missionId + "-" + stepIndex;

    completedSteps[stepId] = checked;

    localStorage.setItem(
        "cityQuestSteps",
        JSON.stringify(completedSteps)
    );

    checkMissionCompletion(missionId);

    updateGame();

    openMission(missionId);

}


/* ==========================================
   7. CHECK MISSION COMPLETION
========================================== */

function checkMissionCompletion(missionId) {

    const mission = missions[missionId];

    const allCompleted = mission.steps.every(
        (step, index) => {
            return completedSteps[missionId + "-" + index] === true;
        }
    );

    if (allCompleted) {

        if (!completedMissions.includes(missionId)) {

            completedMissions.push(missionId);

            alert("🎉 Mission Complete! You earned 100 XP!");

        }

    } else {

        completedMissions = completedMissions.filter(
            id => id !== missionId
        );

    }

    localStorage.setItem(
        "cityQuestMissions",
        JSON.stringify(completedMissions)
    );

}


/* ==========================================
   8. CALCULATE MISSION PROGRESS
========================================== */

function getMissionProgress(missionId) {

    const total = missions[missionId].steps.length;

    const completed = missions[missionId].steps.filter(
        (step, index) =>
            completedSteps[missionId + "-" + index] === true
    ).length;

    return Math.round((completed / total) * 100);

}


/* ==========================================
   9. UPDATE PLAYER XP AND PROGRESS BAR
========================================== */

function updateGame() {

    const xp = completedMissions.length * XP_PER_MISSION;

    const progress = (xp / TOTAL_XP) * 100;

    document.getElementById("xpDisplay").textContent =
        xp + " XP";

    document.getElementById("progressBar").style.width =
        progress + "%";

    document.getElementById("progressText").textContent =
        progress + "% Completed";

    document.getElementById("achievementStatus").textContent =

        completedMissions.length === 3

            ? "🏆 CONGRATULATIONS! You are now a CITY EXPLORER!"

            : "Complete all three missions to unlock your achievement!";

}


/* ==========================================
   10. BASIC HTML TEXT PROTECTION
========================================== */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


/* ==========================================
   11. LOAD SAVED PLAYER DATA
========================================== */

function loadGame() {

    const savedCity = localStorage.getItem("cityQuestCity");
    const savedCountry = localStorage.getItem("cityQuestCountry");

    if (savedCity) {
        CITY_CONFIG.city = savedCity;
        document.getElementById("cityInput").value = savedCity;
    }

    if (savedCountry) {
        CITY_CONFIG.country = savedCountry;
        document.getElementById("countryInput").value = savedCountry;
    }

    updateLocation();
    updateGame();

}

loadGame();
