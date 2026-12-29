
const DATA_URL = new URL("../data/destinations.json", document.currentScript.src);

const grid = document.getElementById("destination-grid");
const search = document.getElementById("search");
const category = document.getElementById("category");

let destinations = [];

const photoQueries = {
  "sigiriya": "Sigiriya Lion Rock fortress Sri Lanka",
  "ella": "Ella Nine Arch Bridge Sri Lanka",
  "mirissa": "Mirissa Coconut Tree Hill beach Sri Lanka",
  "galle": "Galle Fort lighthouse Sri Lanka",
  "nuwara-eliya": "Nuwara Eliya tea plantations Gregory Lake",
  "kandy": "Kandy Temple of Tooth Kandy Lake Sri Lanka",
  "yala": "Yala National Park Sri Lanka leopard landscape",
  "bentota": "Bentota beach Sri Lanka coastline",
  "arugam-bay": "Arugam Bay Sri Lanka surf beach",
  "trincomalee": "Trincomalee Nilaveli beach Sri Lanka",
  "hiriketiya": "Hiriketiya beach Sri Lanka aerial",
  "haputale": "Haputale Lipton Seat tea plantation",
  "anuradhapura": "Anuradhapura Ruwanwelisaya stupa Sri Lanka",
  "polonnaruwa": "Polonnaruwa Gal Vihara Sri Lanka",
  "dambulla": "Dambulla cave temple Sri Lanka",
  "udawalawe": "Udawalawe elephants Sri Lanka national park",
  "unawatuna": "Unawatuna beach Sri Lanka aerial",
  "horton-plains": "Horton Plains Worlds End Sri Lanka",
  "jaffna": "Jaffna Nallur Kandaswamy temple Sri Lanka",
  "kalpitiya": "Kalpitiya lagoon beach Sri Lanka"
};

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
  const slug = destination.slug;

  if (slug === "hiriketiya") {
    return {
      url: "https://images.pexels.com/photos/34218746/pexels-photo-34218746/free-photo-of-aerial-view-of-hiriketiya-beach-sri-lanka.jpeg?auto=compress&dpr=1&h=750&w=1260",
      credit: "Pexels"
    };
  }

  const query = photoQueries[slug] || (destination.name + " Sri Lanka");

  const api =
    "https://commons.wikimedia.org/w/api.php?action=query" +
    "&generator=search&gsrnamespace=6&gsrlimit=10" +
    "&gsrsearch=" + encodeURIComponent("filetype:bitmap " + query) +
    "&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900" +
    "&format=json&origin=*";

  try {
    const response = await fetch(api);
    if (!response.ok) return null;

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});

    const photos = pages.map(page => {
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata || {};

      return {
        url: info?.thumburl || info?.url,
        title: page.title || "",
        author: (meta.Artist?.value || "Author not listed")
          .replace(/<[^>]*>/g, ""),
        license: meta.LicenseShortName?.value || "Check license",
        page: info?.descriptionurl || ""
      };
    }).filter(photo => photo.url);

    return photos[0] || null;
  } catch (error) {
    return null;
  }
}

function createCard(destination) {
  return `
    <a class="destination-card"
       href="destinations/${encodeURIComponent(destination.slug)}/index.html">
      <img
        class="destination-photo"
        alt="${safeText(destination.name)} Sri Lanka"
        loading="lazy"
      >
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
    const destination = items[index];
    if (!destination) return;

    const photo = await getDestinationPhoto(destination);
    const img = card.querySelector(".destination-photo");

    if (photo && img) {
      img.onload = () => {
        img.style.opacity = "1";
      };

      img.onerror = () => {
        img.style.display = "none";
      };

      img.src = photo.url;
      img.title = photo.credit ||
        `${photo.author} · ${photo.license}`;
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
    grid.innerHTML =
      "<p>Destinations could not load. Please refresh.</p>";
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
