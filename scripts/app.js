
const DATA_URL = "./data/destinations.json";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85";

const photoQueries = {
  sigiriya: "Sigiriya rock fortress Sri Lanka",
  ella: "Ella Sri Lanka mountains",
  "galle-fort": "Galle Fort Sri Lanka",
  mirissa: "Mirissa beach Sri Lanka",
  yala: "Yala national park Sri Lanka",
  udawalawe: "Udawalawe national park Sri Lanka",
  kandy: "Kandy lake Sri Lanka",
  "nuwara-eliya": "Nuwara Eliya Sri Lanka",
  bentota: "Bentota beach Sri Lanka",
  "arugam-bay": "Arugam Bay Sri Lanka",
  trincomalee: "Trincomalee beach Sri Lanka",
  pasikudah: "Pasikudah beach Sri Lanka",
  dambulla: "Dambulla cave temple Sri Lanka",
  anuradhapura: "Anuradhapura Sri Lanka",
  polonnaruwa: "Polonnaruwa Sri Lanka",
  "horton-plains": "Horton Plains Sri Lanka",
  haputale: "Haputale Sri Lanka",
  "adams-peak": "Adam's Peak Sri Lanka",
  hiriketiya: "Hiriketiya beach Sri Lanka",
  colombo: "Colombo Sri Lanka"
};

const specialPhotos = {
  hiriketiya:
    "https://images.pexels.com/photos/34218746/pexels-photo-34218746/free-photo-of-aerial-view-of-hiriketiya-beach-sri-lanka.jpeg?auto=compress&dpr=1&h=750&w=1260"
};

function getSlug(item) {
  return String(
    item.slug ||
    item.id ||
    item.name ||
    item.title ||
    ""
  )
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getName(item) {
  return item.name || item.title || item.destination || "Explore Sri Lanka";
}

function getDescription(item) {
  return (
    item.shortDescription ||
    item.description ||
    item.summary ||
    "Discover the beauty and extraordinary experiences of Sri Lanka."
  );
}

function getPhotoQuery(item) {
  const slug = getSlug(item);
  return photoQueries[slug] || `${getName(item)} Sri Lanka travel`;
}

async function findPhoto(query) {
  const api =
    "https://commons.wikimedia.org/w/api.php" +
    "?action=query&generator=search" +
    "&gsrnamespace=6&gsrlimit=10" +
    "&gsrsearch=" + encodeURIComponent(query + " filetype:bitmap") +
    "&prop=imageinfo&iiprop=url&iiurlwidth=900" +
    "&format=json&origin=*";

  try {
    const response = await fetch(api);
    if (!response.ok) throw new Error("Image search failed");

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});

    const valid = pages.find(page => {
      const url = page.imageinfo?.[0]?.thumburl || "";
      return /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url);
    });

    return valid?.imageinfo?.[0]?.thumburl || null;
  } catch (error) {
    console.warn("Photo search error:", error);
    return null;
  }
}


function createCard(item, index) {
  const slug = getSlug(item);
  const name = getName(item);
  const description = getDescription(item);
  const query = getPhotoQuery(item);

  const card = document.createElement("a");
  card.className = "destination-card";
  card.href = `destination.html?slug=${encodeURIComponent(slug)}`;

  const photo = document.createElement("div");
  photo.className = "destination-photo";

  photo.style.position = "relative";
  photo.style.overflow = "hidden";
  photo.style.minHeight = "260px";

  const img = document.createElement("img");
  img.src = specialPhotos[slug] || FALLBACK_IMAGE;
  img.alt = `${name}, Sri Lanka`;
  img.loading = index < 6 ? "eager" : "lazy";
  img.decoding = "async";
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.minHeight = "260px";
  img.style.objectFit = "cover";
  img.style.display = "block";

  img.onerror = () => {
    img.onerror = null;
    img.src = FALLBACK_IMAGE;
  };

  photo.appendChild(img);

  // Dark gradient for readable title
  const overlay = document.createElement("div");
  overlay.style.position = "absolute";
  overlay.style.inset = "0";
  overlay.style.background =
    "linear-gradient(to top, rgba(4,25,20,0.92), transparent 75%)";
  overlay.style.pointerEvents = "none";

  photo.appendChild(overlay);

  // Destination name on the photograph
  const title = document.createElement("h3");
  title.textContent = name;
  title.style.position = "absolute";
  title.style.left = "20px";
  title.style.right = "15px";
  title.style.bottom = "18px";
  title.style.margin = "0";
  title.style.color = "#ffffff";
  title.style.fontFamily = "'Cormorant Garamond', serif";
  title.style.fontSize = "32px";
  title.style.fontWeight = "600";
  title.style.lineHeight = "1.15";
  title.style.textShadow = "0 2px 8px rgba(0,0,0,0.8)";
  title.style.zIndex = "2";

  photo.appendChild(title);

  const content = document.createElement("div");
  content.className = "destination-content";

  const category = document.createElement("span");
  category.className = "destination-category";
  category.textContent = item.category || "SRI LANKA";

  const text = document.createElement("p");
  text.textContent = description;

  content.append(category, text);
  card.append(photo, content);

  if (!specialPhotos[slug]) {
    findPhoto(query).then(url => {
      if (url && img.isConnected) {
        img.src = url;
      }
    });
  }

  return card;
}


function renderDestinations(items) {
  const grid = document.getElementById("destination-grid");
  if (!grid) {
    console.error("destination-grid element not found");
    return;
  }

  grid.innerHTML = "";

  items.forEach((item, index) => {
    grid.appendChild(createCard(item, index));
  });

  if (items.length === 0) {
    grid.innerHTML = "<p>No destinations found.</p>";
  }
}

let allDestinations = [];

function filterDestinations() {
  const searchInput = document.getElementById("search");
  const categorySelect = document.getElementById("category");

  const search = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const category = categorySelect
    ? categorySelect.value.toLowerCase()
    : "";

  const filtered = allDestinations.filter(item => {
    const name = getName(item).toLowerCase();
    const description = getDescription(item).toLowerCase();
    const itemCategory = String(item.category || "").toLowerCase();

    const matchesSearch =
      name.includes(search) || description.includes(search);

    const matchesCategory =
      !category ||
      category === "all" ||
      itemCategory === category;

    return matchesSearch && matchesCategory;
  });

  renderDestinations(filtered);
}

async function loadDestinations() {
  const grid = document.getElementById("destination-grid");

  try {
    if (grid) {
      grid.innerHTML = "<p>Discovering destinations...</p>";
    }

    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Could not load destinations.json");
    }

    const data = await response.json();

    allDestinations = Array.isArray(data)
      ? data
      : data.destinations || data.places || [];

    if (!allDestinations.length) {
      throw new Error("No destination records found");
    }

    renderDestinations(allDestinations);

    document
      .getElementById("search")
      ?.addEventListener("input", filterDestinations);

    document
      .getElementById("category")
      ?.addEventListener("change", filterDestinations);

  } catch (error) {
    console.error("CEYLON ELITE:", error);

    if (grid) {
      grid.innerHTML =
        "<p>Destinations could not be loaded. Please refresh the page.</p>";
    }
  }
}

document.addEventListener("DOMContentLoaded", loadDestinations);
