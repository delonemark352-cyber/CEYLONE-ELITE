
const HOTEL_DATA_URL = "./data/hotels.json";

const HOTEL_FALLBACK =
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85";

const hotelGrid = document.getElementById("hotel-grid");
const hotelStatus = document.getElementById("hotel-status");
const searchInput = document.getElementById("hotel-search");
const categorySelect = document.getElementById("hotel-category");
const locationSelect = document.getElementById("hotel-location");

let allHotels = [];
let renderVersion = 0;

function safeText(value) {
  return String(value ?? "");
}

function addHotelStyles() {
  if (document.getElementById("hotel-gallery-styles")) return;

  const style = document.createElement("style");
  style.id = "hotel-gallery-styles";

  style.textContent = `
    .hotel-card-photo {
      position: relative;
      height: 270px;
      overflow: hidden;
      background: #18251e;
    }

    .hotel-card-photo > img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform .5s ease;
    }

    .hotel-card:hover .hotel-card-photo > img {
      transform: scale(1.04);
    }

    .hotel-card-name {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      margin: 0;
      padding: 45px 18px 18px;
      color: #f4dfaa;
      font-size: 23px;
      background: linear-gradient(transparent, rgba(0,0,0,.88));
      text-shadow: 0 2px 5px #000;
    }

    .hotel-card-body {
      padding: 20px;
    }

    .hotel-card-category {
      color: #a48648;
      font-weight: bold;
      letter-spacing: 1px;
    }

    .hotel-card-location {
      color: #777;
      font-size: 13px;
      letter-spacing: 1px;
    }

    .hotel-card-description {
      line-height: 1.7;
    }

    .hotel-gallery {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 7px;
      margin: 18px 0;
    }

    .hotel-gallery img {
      width: 100%;
      height: 95px;
      object-fit: cover;
      border-radius: 5px;
      cursor: pointer;
      background: #eee;
    }

    .hotel-gallery img:hover {
      opacity: .8;
    }

    .hotel-view-link {
      display: inline-block;
      margin-top: 12px;
      text-decoration: none;
    }

    .hotel-image-viewer {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(0,0,0,.94);
    }

    .hotel-image-viewer.active {
      display: flex;
    }

    .hotel-image-viewer img {
      max-width: 95%;
      max-height: 85vh;
      object-fit: contain;
    }

    .hotel-image-close {
      position: absolute;
      top: 15px;
      right: 22px;
      border: 0;
      background: transparent;
      color: white;
      font-size: 38px;
      cursor: pointer;
    }

    .hotel-image-caption {
      position: absolute;
      bottom: 15px;
      color: white;
      text-align: center;
      font-size: 14px;
    }
  `;

  document.head.appendChild(style);
}

function createImageViewer() {
  if (document.getElementById("hotel-image-viewer")) return;

  const viewer = document.createElement("div");
  viewer.id = "hotel-image-viewer";
  viewer.className = "hotel-image-viewer";

  viewer.innerHTML = `
    <button class="hotel-image-close" aria-label="Close image">&times;</button>
    <img alt="Hotel gallery preview">
    <p class="hotel-image-caption"></p>
  `;

  document.body.appendChild(viewer);

  viewer.querySelector(".hotel-image-close")
    .addEventListener("click", closeImageViewer);

  viewer.addEventListener("click", event => {
    if (event.target === viewer) closeImageViewer();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeImageViewer();
  });
}

function openImageViewer(src, caption) {
  const viewer = document.getElementById("hotel-image-viewer");
  viewer.querySelector("img").src = src;
  viewer.querySelector(".hotel-image-caption").textContent = caption;
  viewer.classList.add("active");
}

function closeImageViewer() {
  document.getElementById("hotel-image-viewer")
    ?.classList.remove("active");
}

async function searchCommons(query) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");

  url.search = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "6",
    gsrlimit: "10",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "1000",
    format: "json",
    origin: "*"
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Image search unavailable");
  }

  const data = await response.json();

  return Object.values(data.query?.pages || {})
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .map(page => page.imageinfo?.[0]?.thumburl ||
                 page.imageinfo?.[0]?.url)
    .filter(Boolean);
}

async function getHotelPhotos(hotel) {
  const photos = [];
  const used = new Set();

  const queries = (hotel.galleryQueries || []).slice(0, 5);

  for (const query of queries) {
    if (photos.length >= 10) break;

    try {
      const results = await searchCommons(
        `${hotel.name} ${hotel.location} Sri Lanka ${query}`
      );

      for (const imageUrl of results) {
        if (!used.has(imageUrl)) {
          used.add(imageUrl);
          photos.push(imageUrl);
        }

        if (photos.length >= 10) break;
      }
    } catch (error) {
      console.warn("Hotel photo search failed:", hotel.name, error);
    }
  }

  if (!photos.length) {
    photos.push(HOTEL_FALLBACK);
  }

  return photos.slice(0, 10);
}

function makeImage(src, alt) {
  const image = document.createElement("img");
  image.src = src;
  image.alt = alt;
  image.loading = "lazy";

  image.addEventListener("error", () => {
    if (image.src !== HOTEL_FALLBACK) {
      image.src = HOTEL_FALLBACK;
    }
  });

  return image;
}

async function createHotelCard(hotel) {
  const card = document.createElement("article");
  card.className = "hotel-card";

  const photos = await getHotelPhotos(hotel);

  const photo = document.createElement("div");
  photo.className = "hotel-card-photo";

  const cover = makeImage(
    photos[0],
    `${hotel.name} luxury hotel cover`
  );

  const title = document.createElement("h3");
  title.className = "hotel-card-name";
  title.textContent = safeText(hotel.name);

  photo.append(cover, title);

  photo.addEventListener("click", () => {
    openImageViewer(photos[0], hotel.name);
  });

  const body = document.createElement("div");
  body.className = "hotel-card-body";

  const category = document.createElement("span");
  category.className = "hotel-card-category";
  category.textContent = safeText(hotel.category);

  const location = document.createElement("p");
  location.className = "hotel-card-location";
  location.textContent = "LOCATION · " + safeText(hotel.location);

  const description = document.createElement("p");
  description.className = "hotel-card-description";
  description.textContent = safeText(hotel.description);

  const facilities = document.createElement("div");
  facilities.className = "hotel-facilities";

  (hotel.facilities || []).forEach(item => {
    const tag = document.createElement("span");
    tag.textContent = safeText(item);
    facilities.appendChild(tag);
  });

  const gallery = document.createElement("div");
  gallery.className = "hotel-gallery";

  photos.slice(1).forEach((src, index) => {
    const image = makeImage(
      src,
      `${hotel.name} gallery image ${index + 2}`
    );

    image.addEventListener("click", () => {
      openImageViewer(src, hotel.name);
    });

    gallery.appendChild(image);
  });

  const link = document.createElement("a");
  link.className = "hotel-view-link";

  const website = safeText(hotel.website);

  if (/^https?:\/\//i.test(website)) {
    link.href = website;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "VISIT OFFICIAL WEBSITE ↗";
  } else {
    link.textContent = "Official website unavailable";
  }

  body.append(
    category,
    location,
    description,
    facilities,
    gallery,
    link
  );

  card.append(photo, body);

  return card;
}

function populateFilters() {
  const categories = [
    ...new Set(allHotels.map(h => h.category).filter(Boolean))
  ].sort();

  const locations = [
    ...new Set(allHotels.map(h => h.location).filter(Boolean))
  ].sort();

  categories.forEach(category => {
    if ([...categorySelect.options].some(o => o.value === category)) return;

    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });

  locations.forEach(location => {
    if ([...locationSelect.options].some(o => o.value === location)) return;

    const option = document.createElement("option");
    option.value = location;
    option.textContent = location;
    locationSelect.appendChild(option);
  });
}

async function renderHotels() {
  const currentVersion = ++renderVersion;

  const search = searchInput.value.toLowerCase().trim();
  const category = categorySelect.value;
  const location = locationSelect.value;

  const filtered = allHotels.filter(hotel => {
    const searchable = [
      hotel.name,
      hotel.location,
      hotel.category,
      hotel.description,
      ...(hotel.facilities || [])
    ].join(" ").toLowerCase();

    return (
      searchable.includes(search) &&
      (!category || hotel.category === category) &&
      (!location || hotel.location === location)
    );
  });

  hotelGrid.replaceChildren();

  if (!filtered.length) {
    hotelStatus.hidden = false;
    hotelStatus.textContent =
      "No matching hotels found. Please try another search.";
    return;
  }

  hotelStatus.hidden = false;
  hotelStatus.textContent =
    `Loading photos for ${filtered.length} hotel(s)...`;

  const cards = await Promise.all(
    filtered.map(hotel => createHotelCard(hotel))
  );

  if (currentVersion !== renderVersion) return;

  hotelGrid.replaceChildren(...cards);

  hotelStatus.hidden = false;
  hotelStatus.textContent =
    `${filtered.length} luxury hotel(s) found.`;
}

async function initializeHotels() {
  addHotelStyles();
  createImageViewer();

  try {
    const response = await fetch(HOTEL_DATA_URL);

    if (!response.ok) {
      throw new Error("Could not load hotel data.");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid hotel data.");
    }

    allHotels = data;

    populateFilters();
    await renderHotels();

  } catch (error) {
    hotelStatus.hidden = false;
    hotelStatus.textContent =
      "Hotel collection could not load. Please refresh the page.";

    console.error(error);
  }
}

searchInput.addEventListener("input", renderHotels);
categorySelect.addEventListener("change", renderHotels);
locationSelect.addEventListener("change", renderHotels);

initializeHotels();
