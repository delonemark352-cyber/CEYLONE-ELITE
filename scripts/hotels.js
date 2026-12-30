
const DATA_URL = "./data/hotels.json";

const grid = document.getElementById("hotel-grid");
const status = document.getElementById("hotel-status");
const searchInput = document.getElementById("hotel-search");
const categorySelect = document.getElementById("hotel-category");
const locationSelect = document.getElementById("hotel-location");

let hotels = [];

const styles = document.createElement("style");
styles.textContent = `
.hotel-card {
  background:#17332b;
  border:1px solid rgba(201,171,112,.45);
  border-radius:13px;
  overflow:hidden;
  box-shadow:0 8px 25px rgba(0,0,0,.12);
  transition:transform .3s,box-shadow .3s;
}
.hotel-card:hover {
  transform:translateY(-5px);
  box-shadow:0 14px 30px rgba(0,0,0,.2);
}
.hotel-card-photo {
  position:relative;
  height:270px;
  overflow:hidden;
  background:#172b25;
}
.hotel-card-photo img {
  width:100%;height:100%;
  object-fit:cover;display:block;
  cursor:zoom-in;
  transition:transform .5s;
}

}
.hotel-card-photo:after {
  content:"";
  position:absolute;inset:35% 0 0;
  background:linear-gradient(transparent,rgba(0,0,0,.85));
  pointer-events:none;
}
.hotel-card-photo h3 {
  position:absolute;z-index:2;
  bottom:17px;left:18px;right:15px;
  color:#f0d49a;font-family:Georgia,serif;
  font-size:23px;font-weight:500;
  margin:0;text-shadow:0 2px 8px #000;
}
.hotel-no-photo {
  height:100%;
  display:grid;place-content:center;
  text-align:center;padding:20px;
  color:#d9bd83;background:
  radial-gradient(ellipse at center,#315044,#142820);
  font-family:Georgia,serif;
}
.hotel-card-body {
  padding:21px;
  color:#f4eddf;
  background:#17332b;
}
.hotel-card-body p {
  line-height:1.7;
  font-size:14px;
  margin:10px 0;
  color:#e4dfd2;
}
.hotel-card-body .hotel-tagline {
  color:#d9bd83;
  font-family:Georgia,serif;
  font-size:17px;
}
.hotel-category-label {
  color:#d9bd83!important;
  font-size:11px!important;
  letter-spacing:2px;
  text-transform:uppercase;
}
.hotel-section-title {
  color:#e6ca91;
  font-family:Georgia,serif;
  font-size:17px;
  margin:20px 0 8px;
}
.hotel-tags {
  display:flex;flex-wrap:wrap;gap:7px;
  margin:12px 0;
}
.hotel-tag {
  padding:6px 10px;
  border:1px solid rgba(217,189,131,.4);
  border-radius:20px;
  background:#29483c;
  color:#f0dfbd;
  font-size:11px;
}
.hotel-gallery {
  display:flex;gap:9px;
  overflow-x:auto;padding:12px 0;
}
.hotel-gallery img {
  width:110px;height:80px;
  object-fit:cover;border-radius:7px;
  cursor:zoom-in;flex-shrink:0;
}
.hotel-photo-note {
  color:#d9bd83!important;font-size:12px!important;
}
.hotel-website-link {
  display:inline-block;
  margin-top:16px;padding:11px 17px;
  border-radius:4px;
  background:#d9bd83;color:#17332b!important;
  text-decoration:none;font-size:12px;
  font-weight:bold;letter-spacing:.5px;
}
.hotel-website-link:hover {
  background:#f1dfb7;
}
.hotel-viewer {
  position:fixed;inset:0;z-index:99999;
  background:rgba(0,0,0,.96);
  display:none;align-items:center;
  justify-content:center;padding:20px;
}
.hotel-viewer img {
  max-width:95%;max-height:85vh;
  object-fit:contain;
}
.hotel-viewer button {
  position:absolute;top:20px;right:24px;
  background:#d9bd83;color:#17332b;
  border:0;padding:10px 16px;
  font-size:20px;cursor:pointer;
}
@media(max-width:600px) {
  .hotel-card-photo {height:225px}
  .hotel-card-body {padding:16px}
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

function makeImage(src, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  img.addEventListener("click", () => openViewer(src));
  img.addEventListener("error", () => img.remove());
  return img;
}

function addSection(parent, heading, items) {
  if (!Array.isArray(items) || !items.length) return;

  const title = document.createElement("h4");
  title.className = "hotel-section-title";
  title.textContent = heading;
  parent.appendChild(title);

  const tags = document.createElement("div");
  tags.className = "hotel-tags";

  items.forEach(item => {
    const tag = document.createElement("span");
    tag.className = "hotel-tag";
    tag.textContent = item;
    tags.appendChild(tag);
  });

  parent.appendChild(tags);
}

function createCard(hotel) {
  const card = document.createElement("article");
  card.className = "hotel-card";

  const images = Array.isArray(hotel.images)
    ? [...new Set(hotel.images.filter(url =>
        typeof url === "string" &&
        /^https?:\/\//i.test(url)
      ))].slice(0, 10)
    : [];

  const cover = document.createElement("div");
  cover.className = "hotel-card-photo";

  if (images.length) {
    cover.appendChild(makeImage(images[0], hotel.name));
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "hotel-no-photo";
    placeholder.textContent = "CEYLON ÉLITE | Luxury Collection";
    cover.appendChild(placeholder);
  }

  const heading = document.createElement("h3");
  heading.textContent = hotel.name;
  cover.appendChild(heading);
  card.appendChild(cover);

  const body = document.createElement("div");
  body.className = "hotel-card-body";

  const category = document.createElement("p");
  category.className = "hotel-category-label";
  category.textContent = hotel.category || "Luxury Collection";
  body.appendChild(category);

  const location = document.createElement("p");
  location.textContent = "⌖ " + (hotel.location || "");
  body.appendChild(location);

  if (hotel.tagline) {
    const tagline = document.createElement("p");
    tagline.className = "hotel-tagline";
    tagline.textContent = hotel.tagline;
    body.appendChild(tagline);
  }

  const description = document.createElement("p");
  description.textContent = hotel.description || "";
  body.appendChild(description);

  if (hotel.overview) {
    const overview = document.createElement("p");
    overview.textContent = hotel.overview;
    body.appendChild(overview);
  }

  addSection(body, "HIGHLIGHTS", hotel.highlights);
  addSection(body, "FACILITIES", hotel.facilities);
  addSection(body, "EXPERIENCES", hotel.experiences);

  if (images.length > 1) {
    const title = document.createElement("h4");
    title.className = "hotel-section-title";
    title.textContent = "PHOTO GALLERY";
    body.appendChild(title);

    const gallery = document.createElement("div");
    gallery.className = "hotel-gallery";

    images.slice(1).forEach(src => {
      gallery.appendChild(makeImage(src, hotel.name));
    });

    body.appendChild(gallery);

    const note = document.createElement("p");
    note.className = "hotel-photo-note";
    note.textContent = `${images.length} photographs`;
    body.appendChild(note);
  }

  if (hotel.website) {
    const link = document.createElement("a");
    link.className = "hotel-website-link";
    link.href = hotel.website;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "EXPLORE OFFICIAL WEBSITE →";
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
    const text = `${h.name} ${h.location} ${h.description}`.toLowerCase();

    return text.includes(query) &&
      (!category || h.category === category) &&
      (!location || h.location === location);
  });

  grid.replaceChildren();
  filtered.forEach(hotel => grid.appendChild(createCard(hotel)));

  status.textContent = `${filtered.length} luxury hotels`;
}

[searchInput, categorySelect, locationSelect].forEach(input => {
  input?.addEventListener("input", renderHotels);
  input?.addEventListener("change", renderHotels);
});


async function loadHotelPhotos(hotel) {
  const queries = [
    hotel.name + " Sri Lanka",
    ...(hotel.galleryQueries || [])
  ];

  const photos = [];

  for (const query of queries) {
    if (photos.length >= 10) break;

    try {
      const params = new URLSearchParams({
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

      const response = await fetch(
        `https://commons.wikimedia.org/w/api.php?${params}`
      );

      if (!response.ok) continue;

      const data = await response.json();
      const pages = Object.values(data.query?.pages || {});

      pages.forEach(page => {
        const url = page.imageinfo?.[0]?.thumburl;

        if (url && !photos.includes(url)) {
          photos.push(url);
        }
      });

    } catch (error) {
      console.error("Photo search:", query, error);
    }
  }

  return photos.slice(0, 10);
}
fetch(DATA_URL)
  .then(response => {
    if (!response.ok) {
      throw new Error("Hotel data could not load");
    }
    return response.json();
  })
  .then(async data => {
    hotels = data;

    for (let i = 0; i < hotels.length; i += 3) {
      const batch = hotels.slice(i, i + 3);

      status.textContent =
        `Loading hotel photos ${Math.min(i + 3, hotels.length)} of ${hotels.length}...`;

      await Promise.all(
        batch.map(async hotel => {
          if (!hotel.images?.length) {
            hotel.images = await loadHotelPhotos(hotel);
          }
        })
      );
    }

    populateFilters();
    renderHotels();
  })
  .catch(error => {
    console.error(error);
    status.textContent =
      "Hotel collection could not load. Please refresh.";
  });
