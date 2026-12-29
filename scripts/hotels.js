
const DATA_URL = "./data/hotels.json";

const grid = document.getElementById("hotel-grid");
const status = document.getElementById("hotel-status");
const searchInput = document.getElementById("hotel-search");
const categorySelect = document.getElementById("hotel-category");
const locationSelect = document.getElementById("hotel-location");

let hotels = [];

const styles = document.createElement("style");
styles.textContent = `
.hotel-card-photo {
  position:relative;
  height:260px;
  overflow:hidden;
  background:#18251f;
}
.hotel-card-photo img {
  width:100%;
  height:100%;
  object-fit:cover;
  display:block;
  cursor:zoom-in;
}
.hotel-card-photo:after {
  content:"";
  position:absolute;
  inset:35% 0 0;
  background:linear-gradient(transparent,rgba(0,0,0,.85));
  pointer-events:none;
}
.hotel-card-photo h3 {
  position:absolute;
  z-index:2;
  bottom:15px;
  left:16px;
  right:12px;
  color:#fff;
  font-size:21px;
  margin:0;
  text-shadow:0 2px 8px #000;
}
.hotel-gallery {
  display:flex;
  gap:9px;
  overflow-x:auto;
  padding:12px 0;
}
.hotel-gallery img {
  width:105px;
  height:78px;
  object-fit:cover;
  border-radius:6px;
  cursor:zoom-in;
  flex-shrink:0;
}
.hotel-no-photo {
  height:260px;
  display:grid;
  place-items:center;
  color:#e5c77d;
  background:#18251f;
  text-align:center;
}
.hotel-viewer {
  position:fixed;
  inset:0;
  z-index:99999;
  background:rgba(0,0,0,.96);
  display:none;
  align-items:center;
  justify-content:center;
  padding:20px;
}
.hotel-viewer img {
  max-width:95%;
  max-height:85vh;
  object-fit:contain;
}
.hotel-viewer button {
  position:absolute;
  top:20px;
  right:24px;
  background:#d6b56e;
  border:0;
  padding:10px 16px;
  font-size:20px;
  cursor:pointer;
}
.hotel-photo-note {
  color:#d6b56e;
  font-size:13px;
  padding:8px 0;
}
`;
document.head.appendChild(styles);

const viewer = document.createElement("div");
viewer.className = "hotel-viewer";
viewer.innerHTML = `
  <button type="button" aria-label="Close">✕</button>
  <img alt="Hotel photograph">
`;
document.body.appendChild(viewer);

const viewerImage = viewer.querySelector("img");

function openViewer(src) {
  viewerImage.src = src;
  viewer.style.display = "flex";
}

function closeViewer() {
  viewer.style.display = "none";
  viewerImage.src = "";
}

viewer.querySelector("button").addEventListener("click", closeViewer);
viewer.addEventListener("click", e => {
  if (e.target === viewer) closeViewer();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeViewer();
});

function makeImage(src, alt, className = "") {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  img.className = className;

  img.addEventListener("click", () => openViewer(src));

  img.addEventListener("error", () => {
    img.style.display = "none";
  });

  return img;
}

function createCard(hotel) {
  const card = document.createElement("article");
  card.className = "hotel-card";

  const images = Array.isArray(hotel.images)
    ? [...new Set(hotel.images.filter(Boolean))]
    : [];

  const cover = document.createElement("div");
  cover.className = "hotel-card-photo";

  if (images.length) {
    cover.appendChild(makeImage(images[0], hotel.name));
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "hotel-no-photo";
    placeholder.textContent = "Official hotel photos coming soon";
    cover.appendChild(placeholder);
  }

  const heading = document.createElement("h3");
  heading.textContent = hotel.name;
  cover.appendChild(heading);

  card.appendChild(cover);

  const body = document.createElement("div");
  body.className = "hotel-card-body";

  const location = document.createElement("p");
  location.textContent = hotel.location || "";

  const category = document.createElement("p");
  category.textContent = hotel.category || "";

  const description = document.createElement("p");
  description.textContent = hotel.description || "";

  body.append(category, location, description);

  if (Array.isArray(hotel.facilities)) {
    const facilities = document.createElement("p");
    facilities.textContent = hotel.facilities.join(" • ");
    body.appendChild(facilities);
  }

  if (images.length > 1) {
    const gallery = document.createElement("div");
    gallery.className = "hotel-gallery";

    images.slice(1, 10).forEach(src => {
      gallery.appendChild(makeImage(src, hotel.name));
    });

    body.appendChild(gallery);
    const note = document.createElement("p");
    note.className = "hotel-photo-note";
    note.textContent = `${images.length} photos`;
    body.appendChild(note);
  }

  if (hotel.website) {
    const link = document.createElement("a");
    link.href = hotel.website;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Visit Official Website";
    body.appendChild(link);
  }

  card.appendChild(body);
  return card;
}

function populateFilters() {
  const categories = [...new Set(hotels.map(h => h.category).filter(Boolean))];
  const locations = [...new Set(hotels.map(h => h.location).filter(Boolean))];

  categories.forEach(value => {
    if (![...categorySelect.options].some(o => o.value === value)) {
      categorySelect.add(new Option(value, value));
    }
  });

  locations.forEach(value => {
    if (![...locationSelect.options].some(o => o.value === value)) {
      locationSelect.add(new Option(value, value));
    }
  });
}

function renderHotels() {
  const query = (searchInput?.value || "").toLowerCase().trim();
  const category = categorySelect?.value || "";
  const location = locationSelect?.value || "";

  const filtered = hotels.filter(h => {
    const matchesSearch =
      `${h.name} ${h.location} ${h.description}`.toLowerCase().includes(query);

    return matchesSearch &&
      (!category || h.category === category) &&
      (!location || h.location === location);
  });

  grid.replaceChildren();

  filtered.forEach(hotel => {
    grid.appendChild(createCard(hotel));
  });

  status.textContent = `${filtered.length} luxury hotels`;
}

[searchInput, categorySelect, locationSelect].forEach(input => {
  input?.addEventListener("input", renderHotels);
  input?.addEventListener("change", renderHotels);
});

fetch(DATA_URL)
  .then(response => {
    if (!response.ok) throw new Error("Hotel data could not load");
    return response.json();
  })
  .then(data => {
    hotels = data;
    populateFilters();
    renderHotels();
  })
  .catch(error => {
    console.error(error);
    status.textContent = "Hotel collection could not load. Please refresh.";
  });
