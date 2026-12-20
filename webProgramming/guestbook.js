const API = "api/guestbook.php";

const form = document.getElementById("guestbookForm");
const entries = document.getElementById("entries");
const status = document.getElementById("status");

// LOAD MESSAGES

async function loadMessages() {
  try {
    const response = await fetch(API);

    if (!response.ok) {
      throw new Error("Unable to load messages");
    }

    const messages = await response.json();

    entries.replaceChildren();

    if (messages.length === 0) {
      entries.textContent = "No messages yet. Be the first!";
      return;
    }

    messages.forEach((item) => {
      const box = document.createElement("div");
      box.className = "entry";

      const name = document.createElement("strong");
      name.textContent = item.name;

      const message = document.createElement("p");
      message.textContent = item.message;

      const date = document.createElement("small");
      date.textContent = item.created_at;

      box.append(name, date, message);
      entries.appendChild(box);
    });
  } catch (error) {
    entries.textContent = "Could not load messages.";
  }
}

// SUBMIT MESSAGE

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const message = document.getElementById("message").value.trim();

  status.textContent = "Sending...";

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, message }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Submission failed");
    }

    form.reset();
    status.textContent = "♡ Thank you for signing!";

    await loadMessages();
  } catch (error) {
    status.textContent = error.message;
  }
});

// INITIAL LOAD

loadMessages();
