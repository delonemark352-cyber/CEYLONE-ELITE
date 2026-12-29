
const DATA_URL = "../data/destinations.json";

const grid = document.getElementById("destination-grid");
const search = document.getElementById("search");
const category = document.getElementById("category");

let destinations = [];

function renderDestinations(items) {
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = "<p>No destinations found.</p>";
    return;
  }

  grid.innerHTML = items.map((d) => `
    <article class="destination-card">
      <div class="card-copy">
        <small>${d.category}</small>
        <h3>${d.name}</h3>
        <p>${d.region}</p>
        <p>${d.intro}</p>
        <p><strong>Highlights:</strong>
          ${(d.attractions || []).slice(0, 3).join(" · ")}
        </p>
      </div>
    </article>
  `).join("");
}

function filterDestinations() {
  const term = (search?.value || "").toLowerCase();
  const selected = category?.value || "";

  const filtered = destinations.filter((d) => {
    const text = [
      d.name,
      d.region,
      d.category,
      d.intro
    ].join(" ").toLowerCase();

    return text.includes(term) &&
      (!selected || d.category === selected);
  });

  renderDestinations(filtered);
}

async function loadDestinations() {
  if (!grid) return;

  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Unable to load destination data");
    }

    destinations = await response.json();

    if (!Array.isArray(destinations)) {
      throw new Error("Invalid destination data");
    }

    renderDestinations(destinations);
  } catch (error) {
    console.error(error);
    grid.innerHTML =
      "<p>Destination collection could not load. Please refresh.</p>";
  }
}

search?.addEventListener("input", filterDestinations);
category?.addEventListener("change", filterDestinations);

document.getElementById("year").textContent =
  new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

menuButton?.addEventListener("click", () => {
  const expanded =
    menuButton.getAttribute("aria-expanded") === "true";

  menuButton.setAttribute("aria-expanded", String(!expanded));
  navigation?.classList.toggle("is-open", !expanded);
});

loadDestinations();
