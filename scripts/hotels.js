
const HOTEL_DATA_URL = "./data/hotels.json";

const HOTEL_FALLBACK =
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85";

const hotelGrid = document.getElementById("hotel-grid");
const hotelStatus = document.getElementById("hotel-status");
const searchInput = document.getElementById("hotel-search");
const categorySelect = document.getElementById("hotel-category");
const locationSelect = document.getElementById("hotel-location");

let allHotels = [];

function safeText(value) {
  return String(value ?? "");
}

function createHotelCard(hotel) {
  const card = document.createElement("article");
  card.className = "hotel-card";

  const photo = document.createElement("div");
  photo.className = "hotel-card-photo";

  const image = document.createElement("img");
  image.src = HOTEL_FALLBACK;
  image.alt = `${hotel.name} luxury hotel`;
  image.loading = "lazy";

  const title = document.createElement("h3");
  title.className = "hotel-card-name";
  title.textContent = safeText(hotel.name);

  photo.append(image, title);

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

  (hotel.galleryQueries || []).forEach((query, index) => {
    const galleryImage = document.createElement("img");
    galleryImage.src = HOTEL_FALLBACK;
    galleryImage.alt = `${hotel.name} gallery image ${index + 1}`;
    galleryImage.loading = "lazy";
    gallery.appendChild(galleryImage);
  });

  const link = document.createElement("a");
  link.className = "hotel-view-link";
  link.href = safeText(hotel.website);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "VISIT OFFICIAL WEBSITE ↗";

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
  const categories = [...new Set(allHotels.map(h => h.category))].sort();
  const locations = [...new Set(allHotels.map(h => h.location))].sort();

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });

  locations.forEach(location => {
    const option = document.createElement("option");
    option.value = location;
    option.textContent = location;
    locationSelect.appendChild(option);
  });
}

function renderHotels() {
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
    hotelStatus.textContent = "No matching hotels found. Please try another search.";
    return;
  }

  hotelStatus.hidden = true;

  filtered.forEach(hotel => {
    hotelGrid.appendChild(createHotelCard(hotel));
  });
}

async function initializeHotels() {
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
    renderHotels();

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
