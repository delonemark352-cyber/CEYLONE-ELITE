const DATA_URL = new URL("../data/destinations.json", document.currentScript.src);

const grid = document.getElementById("destination-grid");
const search = document.getElementById("search");
const category = document.getElementById("category");

let destinations = [];

function safeText(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function getDestinationPhoto(destination) {
  if (String(destination.name || "").toLowerCase().includes("hiriketiya")) return "https://images.pexels.com/photos/34218746/pexels-photo-34218746/free-photo-of-aerial-view-of-hiriketiya-beach-sri-lanka.jpeg?auto=compress&dpr=1&h=750&w=1260";
  const query = encodeURIComponent(destination.name + " Sri Lanka");
  const api = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=" +
    query +
    "&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json&origin=*";

  try {
    const response = await fetch(api);
    if (!response.ok) return null;
    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});
    return pages[0]?.imageinfo?.[0]?.thumburl || null;
  } catch (error) {
    return null;
  }
}

function createCard(destination) {
  return `
    <a class="destination-card" href="destinations/${encodeURIComponent(destination.slug)}/index.html">
      <img class="destination-photo" alt="${safeText(destination.name)} Sri Lanka" loading="lazy">
      <div class="card-copy">
        <small>${safeText(destination.category)}</small>
        <h3>${safeText(destination.name)}</h3>
        <p>${safeText(destination.region)}</p>
      </div>
    </a>
  `;
}

function renderDestinations() {
  const term = (search?.value || "").toLowerCase();
  const selectedCategory = category?.value || "";

  const filtered = destinations.filter(destination => {
    const matchesText =
      destination.name.toLowerCase().includes(term) ||
      destination.region.toLowerCase().includes(term) ||
      destination.category.toLowerCase().includes(term);

    const matchesCategory =
      !selectedCategory || destination.category === selectedCategory;

    return matchesText && matchesCategory;
  });

  grid.innerHTML = filtered.length
    ? filtered.map(createCard).join("")
    : "<p>No destinations found.</p>";

  loadPhotos(filtered);
}

async function loadPhotos(items) {
  const cards = Array.from(grid.querySelectorAll(".destination-card"));

  await Promise.all(cards.map(async (card, index) => {
    const photo = await getDestinationPhoto(items[index]);
    const img = card.querySelector(".destination-photo");

    if (photo && img) {
      img.src = photo;
      img.onerror = () => {
        img.style.display = "none";
      };
    }
  }));
}

async function loadDestinations() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Data loading failed");

    destinations = await response.json();
    renderDestinations();
  } catch (error) {
    grid.innerHTML = "<p>Destinations could not load. Please refresh.</p>";
  }
}

search?.addEventListener("input", renderDestinations);
category?.addEventListener("change", renderDestinations);

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

menuButton?.addEventListener("click", () => {
  navigation?.classList.toggle("open");
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

loadDestinations();
