
const content = document.getElementById("destination-detail");
const slug = new URLSearchParams(window.location.search).get("slug");

const DATA_URL = "./data/destinations.json";

function safe(value, fallback = "") {
  return value ?? fallback;
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

async function commonsImage(query) {
  const api =
    "https://commons.wikimedia.org/w/api.php" +
    "?action=query&generator=search" +
    "&gsrsearch=" + encodeURIComponent("filetype:bitmap " + query) +
    "&gsrnamespace=6&gsrlimit=30" +
    "&prop=imageinfo&iiprop=url|extmetadata" +
    "&iiurlwidth=1200&format=json&origin=*";

  try {
    const response = await fetch(api);
    if (!response.ok) return [];

    const data = await response.json();

    return Object.values(data.query?.pages || {})
      .map(page => {
        const info = page.imageinfo?.[0];
        const meta = info?.extmetadata || {};

        return {
          url: info?.thumburl || info?.url || "",
          title: page.title || "",
          author: meta.Artist?.value || "Author not listed",
          license: meta.LicenseShortName?.value || "",
          page: info?.descriptionurl || ""
        };
      })
      .filter(image => image.url)
      .slice(0, 10);

  } catch (error) {
    console.error("Image search failed:", error);
    return [];
  }
}

async function loadDestination() {
  if (!content) return;

  if (!slug) {
    content.innerHTML = "<p>Destination name is missing.</p>";
    return;
  }

  try {
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error("Destination data could not load.");
    }

    const all = await response.json();
    const destinations = Array.isArray(all)
      ? all
      : all.destinations || [];

    const d = destinations.find(item => item.slug === slug);

    if (!d) {
      content.innerHTML = "<p>Destination not found.</p>";
      return;
    }

    const name = safe(d.name, "Sri Lanka Destination");
    const intro = safe(d.intro, "Discover this beautiful destination in Sri Lanka.");
    const region = safe(d.region, "Sri Lanka");
    const category = safe(d.category, "Travel");
    const coords = safe(d.coords, "");
    const attractions = list(d.attractions);
    const related = list(d.related);

    document.title = `${name} | CEYLON ÉLITE`;

    const meta = document.getElementById("meta-description");
    if (meta) meta.content = intro;

    const hero = document.getElementById("destination-hero");

    if (hero) {
      hero.innerHTML = `
        <div class="hero-content">
          <p class="crumb">CEYLON ÉLITE / DESTINATIONS</p>
          <h1>${name}</h1>
          <p>${region} · ${category}</p>
        </div>
      `;
    }

    const attractionHTML = attractions.length
      ? attractions.map(item => `<li>${item}</li>`).join("")
      : "<li>Explore the local attractions and experiences.</li>";

    const relatedHTML = related.map(item => {
      const destination = destinations.find(x => x.name === item);
      return destination
        ? `<a class="outline-link" href="destination.html?slug=${encodeURIComponent(destination.slug)}">${destination.name} ↗</a>`
        : "";
    }).join("");

    const latitude = Number(String(coords).split(",")[0]);
    const longitude = Number(String(coords).split(",")[1]);
    const hasCoords = Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      coords.includes(",");

    content.innerHTML = `
      <a class="back-link" href="index.html">← Back to all destinations</a>

      <div class="content-grid">
        <section>
          <p class="eyebrow">THE DESTINATION</p>
          <h2>Discover ${name}</h2>
          <p>${intro}</p>

          <h2>Things to see</h2>
          <ul>${attractionHTML}</ul>

          <h2>Experiences</h2>
          <p>${safe(d.activities, "Discover memorable experiences in this destination.")}</p>

          <div class="notice">
            Travel information can change. Confirm access, opening hours,
            weather and transport before travelling.
          </div>
        </section>

        <aside class="detail-panel">
          <h3>At a glance</h3>
          <p><b>Region</b><br>${region}</p>
          <p><b>Travel style</b><br>${category}</p>
          <p><b>Location</b><br>${coords || "See map"}</p>

          ${hasCoords ? `
            <p><a target="_blank" rel="noopener"
              href="https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=12/${latitude}/${longitude}">
              Open map ↗
            </a></p>
          ` : ""}

          <h3>Nearby inspiration</h3>
          <div class="stay-links">${relatedHTML}</div>
        </aside>
      </div>

      <section>
        <p class="eyebrow">VISUAL DISCOVERY</p>
        <h2>Photographs of ${name}</h2>
        <div class="gallery" id="photo-gallery">
          <p>Loading destination photographs...</p>
        </div>
      </section>

      <section class="hotel-directory">
        <p class="eyebrow">STAYS IN THE REGION</p>
        <h2>Find a considered place to stay.</h2>
        <p>Explore registered accommodation and verify property details.</p>
        <p><a href="https://www.srilanka.travel/accommodation"
          target="_blank" rel="noopener">
          Official accommodation directory ↗
        </a></p>
        <p><a href="https://www.sltda.gov.lk/en/register-with-us"
          target="_blank" rel="noopener">
          Verify SLTDA classification ↗
        </a></p>
      </section>

      ${hasCoords ? `
        <section>
          <p class="eyebrow">FIND YOUR WAY</p>
          <h2>Explore ${name}</h2>
          <iframe class="map-frame"
            title="Map of ${name}"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=${longitude-0.12}%2C${latitude-0.10}%2C${longitude+0.12}%2C${latitude+0.10}&layer=mapnik&marker=${latitude}%2C${longitude}">
          </iframe>
        </section>
      ` : ""}
    `;

    const images = await commonsImage(name + " Sri Lanka");
    const gallery = document.getElementById("photo-gallery");

    if (images.length) {
      gallery.innerHTML = images.map(image => `
        <figure>
          <a href="${image.page}" target="_blank" rel="noopener">
            <img loading="lazy" src="${image.url}"
              alt="${image.title.replace("File:", "")}">
          </a>
          <figcaption>
            <b>${image.title.replace("File:", "")}</b><br>
            ${image.author} · ${image.license || "Licence details unavailable"}<br>
            <a href="${image.page}" target="_blank" rel="noopener">
              Source and image details ↗
            </a>
          </figcaption>
        </figure>
      `).join("");

      if (hero) {
        hero.style.backgroundImage =
          `linear-gradient(0deg,#071f19dd,transparent),url("${images[0].url}")`;
      }
    } else {
      gallery.innerHTML =
        "<p class='notice'>No photographs were returned. Please try again later.</p>";
    }

  } catch (error) {
    console.error(error);
    content.innerHTML =
      "<p>Could not load destination information. Please refresh and try again.</p>";
  }
}

loadDestination();
