
const DATA_URL = new URL("../data/destinations.json", document.currentScript.src);

const grid = document.getElementById("destination-grid");
const search = document.getElementById("search");
const category = document.getElementById("category");
const year = document.getElementById("year");

let destinations = [];

async function getPhoto(name, attractions = []) {
  const query = `${name} Sri Lanka ${attractions[0] || ""}`;
  const api = "https://commons.wikimedia.org/w/api.php";

  try {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `filetype:bitmap ${query}`,
      gsrnamespace: "6",
      gsrlimit: "10",
      prop: "imageinfo",
      iiprop: "url",
      iiurlwidth: "700",
      format: "json",
      origin: "*"
    });

    const response = await fetch(`${api}?${params}`);
    const data = await response.json();
    const pages = Object.values(data.query?.pages || []);

    return pages[0]?.imageinfo?.[0]?.thumburl || "";
  } catch (error) {
    console.warn("Image unavailable:", name, error);
    return "";
  }
}

function render(items) {
  if (!grid) return;

  if (!items.length) {
    grid.innerHTML = "<p>No destinations found.</p>";
    return;
  }

  grid.innerHTML = items.map((d) => `
    <a class="destination-card"
       href="destinations/${d.slug}/index.html">
      <img
        src="${d.photo || ""}"
        alt="${d.name}, Sri Lanka"
        loading="lazy"
        onerror="this.style.display='none'">
      <div class="card-copy">
        <small>${d.category}</small>
        <h3>${d.name}</h3>
        <p>${d.region}</p>
      </div>
    </a>
  `).join("");
}

function filter() {
  const term = (search?.value || "").toLowerCase();
  const selected = category?.value || "";

  const result = destinations.filter((d) => {
    const text = `${d.name} ${d.region} ${d.category} ${d.intro}`.toLowerCase();
    return text.includes(term) &&
      (!selected || d.category === selected);
  });

  render(result);
}

async function start() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Destination data unavailable");

    destinations = await response.json();

    if (!Array.isArray(destinations)) {
      throw new Error("Invalid destination data");
    }

    render(destinations);

    for (const d of destinations) {
      d.photo = await getPhoto(d.name, d.attractions || []);
      const img = grid?.querySelector(
        `a[href="destinations/${d.slug}/index.html"] img`
      );
      if (img && d.photo) img.src = d.photo;
    }
  } catch (error) {
    console.error(error);
    grid.innerHTML = "<p>Unable to load destinations. Please refresh.</p>";
  }
}

search?.addEventListener("input", filter);
category?.addEventListener("change", filter);

if (year) year.textContent = new Date().getFullYear();

const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");

menu?.addEventListener("click", () => {
  const open = nav?.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(!!open));
});

start();

