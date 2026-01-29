// --- Data you will customize ---
const DATE_PERSON_NAME = "you"; // optional, not used heavily
const YOUR_NAME = "Calem";      // put your name or keep blank

// Replace with your real YouTube link
const YOUTUBE_LINK = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

// Categories + restaurants (edit names, links, and image filenames)
const RESTAURANTS = {
  sushi: [
    {
      name: "Sushi Place 1",
      url: "https://example.com/sushi1",
      images: ["img/sushi1.jpg", "img/sushi2.jpg", "img/sushi3.jpg"]
    },
    {
      name: "Sushi Place 2",
      url: "https://example.com/sushi2",
      images: ["img/sushi1.jpg", "img/sushi2.jpg", "img/sushi3.jpg"]
    }
  ],
  pizza: [
    {
      name: "Pizza Spot 1",
      url: "https://example.com/pizza1",
      images: ["img/pizza1.jpg", "img/pizza2.jpg", "img/pizza3.jpg"]
    },
    {
      name: "Pizza Spot 2",
      url: "https://example.com/pizza2",
      images: ["img/pizza1.jpg", "img/pizza2.jpg", "img/pizza3.jpg"]
    }
  ],
  steak: [
    {
      name: "Steakhouse 1",
      url: "https://example.com/steak1",
      images: ["img/steak1.jpg", "img/steak2.jpg", "img/steak3.jpg"]
    }
  ]
};

// ------------------------------
// Helpers
function qs(id) { return document.getElementById(id); }
function getParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

async function saveChoice({ category, restaurantName, restaurantUrl }) {
  // Saves to your server database
  const res = await fetch("/api/choice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category, restaurantName, restaurantUrl })
  });
  if (!res.ok) throw new Error("Failed to save choice.");
  return res.json();
}

// ------------------------------
// index.html logic
function initHome() {
  const linkBox = qs("videoLink");
  const linkAnchor = qs("videoAnchor");
  const revealArea = qs("revealArea");
  const yesBtn = qs("yesBtn");
  const noBtn = qs("noBtn");

  if (!linkBox || !linkAnchor) return;

  linkBox.value = YOUTUBE_LINK;
  linkAnchor.href = YOUTUBE_LINK;

  let noClicks = 0;

  // Only reveal buttons after she clicks the hyperlink
  linkAnchor.addEventListener("click", () => {
    revealArea.classList.remove("hidden");
  });

  yesBtn.addEventListener("click", () => {
    window.location.href = "/food.html";
  });

  noBtn.addEventListener("click", () => {
    noClicks += 1;
    noBtn.textContent = noClicks === 1 ? "Are you sure?" : "Are you REALLY sure?";
    // Enlarge each click
    const scale = 1 + (noClicks * 0.12);
    noBtn.style.transform = `scale(${scale})`;
  });
}

// ------------------------------
// food.html logic
function initFood() {
  const list = qs("categoryList");
  if (!list) return;

  const categories = [
    { key: "sushi", label: "Sushi 🍣" },
    { key: "pizza", label: "Pizza 🍕" },
    { key: "steak", label: "Steak 🥩" }
  ];

  list.innerHTML = "";
  categories.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = c.label;
    btn.addEventListener("click", () => {
      window.location.href = `/category.html?cat=${encodeURIComponent(c.key)}`;
    });
    list.appendChild(btn);
  });
}

// ------------------------------
// category.html logic
function initCategory() {
  const cat = getParam("cat");
  const title = qs("catTitle");
  const wrap = qs("restaurantsWrap");

  if (!title || !wrap) return;

  if (!cat || !RESTAURANTS[cat]) {
    title.textContent = "Category not found.";
    wrap.innerHTML = `<p class="small">Go back and pick a category.</p>`;
    return;
  }

  title.textContent = `Pick a ${cat.toUpperCase()} option`;

  wrap.innerHTML = "";
  RESTAURANTS[cat].forEach(r => {
    const card = document.createElement("div");
    card.className = "restaurant";

    const imgRow = document.createElement("div");
    imgRow.className = "thumbRow";
    r.images.slice(0, 3).forEach(src => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = r.name;
      imgRow.appendChild(img);
    });

    card.innerHTML = `
      <h3>${r.name}</h3>
      <div class="small">Website: <a href="${r.url}" target="_blank" rel="noopener">open</a></div>
    `;
    card.appendChild(imgRow);

    const pickBtn = document.createElement("button");
    pickBtn.className = "btn btn-primary";
    pickBtn.textContent = "Choose this one";
    pickBtn.addEventListener("click", async () => {
      try {
        await saveChoice({ category: cat, restaurantName: r.name, restaurantUrl: r.url });
        window.location.href = `/thankyou.html?restaurant=${encodeURIComponent(r.name)}`;
      } catch (e) {
        alert("Could not save your choice (server issue). Please try again.");
      }
    });

    card.appendChild(pickBtn);
    wrap.appendChild(card);
  });
}

// ------------------------------
// thankyou.html logic
function initThankYou() {
  const r = getParam("restaurant") || "your chosen place";
  const msg = qs("finalMessage");
  if (!msg) return;

  msg.textContent =
    `Thank you for accepting my invite to come with me on our first formal date to ${r}. ` +
    `I look forward to spending the day with you.`;
}

// ------------------------------
// admin.html logic (view saved choices)
async function initAdmin() {
  const out = qs("submissionsOut");
  const token = getParam("token");

  if (!out) return;

  if (!token) {
    out.textContent = "Missing token. Use /admin?token=YOUR_TOKEN";
    return;
  }

  const res = await fetch(`/api/submissions?token=${encodeURIComponent(token)}`);
  if (!res.ok) {
    out.textContent = "Unauthorized or server error.";
    return;
  }

  const data = await res.json();
  if (!data.rows || data.rows.length === 0) {
    out.textContent = "No submissions yet.";
    return;
  }

  out.innerHTML = data.rows.map(row => `
    <div class="card" style="margin-bottom:12px;">
      <div><b>${row.restaurant_name}</b> <span class="small">(${row.category})</span></div>
      <div class="small">${row.created_at}</div>
      <div class="small"><a href="${row.restaurant_url}" target="_blank" rel="noopener">Restaurant link</a></div>
    </div>
  `).join("");
}

// Run the right initializer
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.getAttribute("data-page");
  if (page === "home") initHome();
  if (page === "food") initFood();
  if (page === "category") initCategory();
  if (page === "thanks") initThankYou();
  if (page === "admin") initAdmin();
});
