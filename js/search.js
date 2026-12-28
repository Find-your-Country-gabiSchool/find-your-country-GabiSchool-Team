<<<<<<< Updated upstream
// --- Task 1: Select HTML elements ---
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-btn");
const countryCard = document.getElementById("country-card");

// --- Task 2: REST Countries v5 fetch using local CONFIG ---
// Both values live in config.js (which is ignored by git)
const API_URL = CONFIG.API_URL;
const API_KEY = CONFIG.API_KEY;
const NOT_AVAILABLE = "N/A";
let activeController = null;

const isObject = (value) => Boolean(value) && typeof value === "object";

const pick = (source, keys) => keys.map((key) => source?.[key]);

function joinOrNA(items) {
  return items.filter(Boolean).join(", ") || NOT_AVAILABLE;
}

function stringOrNA(value) {
  return typeof value === "string" && value.trim() ? value : NOT_AVAILABLE;
}

function buildElement(tag, text = "", className = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function setCardMessage(message, type = "status") {
  countryCard.replaceChildren(buildElement("p", message, `search-${type}`));
}

function normalizeCountriesPayload(data) {
  const arrayShapes = [
    data,
    data?.data?.objects,
    data?.objects,
    data?.data,
    data?.results,
    data?.countries,
  ];

  let list = arrayShapes.find(Array.isArray);

  if (!list) {
    if (isObject(data?.country)) {
      list = [data.country];
    } else if (isObject(data) && !data.error) {
      list = [data];
    } else {
      list = [];
    }
  }

  return list.filter(isObject);
}

function iso2ToFlagEmoji(code) {
  const iso = typeof code === "string" ? code.trim() : "";
  if (!/^[A-Za-z]{2}$/.test(iso)) return "";

  return iso
    .toUpperCase()
    .replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
}

function getCountryName(country) {
  if (typeof country.name === "string" && country.name.trim()) {
    return country.name.trim();
  }
  return (
    country.names?.common ||
    country.names?.official ||
    country.name?.common ||
    country.name?.official ||
    country.common ||
    country.official ||
    country.title ||
    country.common_name ||
    country.countryName ||
    country.country_name ||
    "Unknown"
  );
}

function getCountryCode(country) {
  return (
    country.codes?.alpha_2 ||
    country.cca2 ||
    country.code ||
    country.iso2 ||
    ""
  );
}

function getFlagUrl(country) {
  const flagObj = isObject(country.flag) ? country.flag : null;
  const flagsObj = isObject(country.flags) ? country.flags : null;

  const candidates = [
    ...pick(flagObj, ["url_svg", "url_png"]),
    ...pick(flagsObj, ["svg", "png", "url", "src", "href"]),
    ...pick(flagObj, ["svg", "png", "url", "src", "href", "image", "img"]),
    country.images?.flag?.svg,
    country.images?.flag?.png,
    country.images?.flag,
    country.flag_svg,
    country.flag_png,
    country.flagUrl,
    country.flag_url,
    country.flag,
  ];

  const urlPattern = /^(https?:\/\/|\/|\.\/|\.\.\/)/i;

  const url = candidates
    .filter((value) => typeof value === "string")
    .map((value) => value.trim())
    .find((value) => urlPattern.test(value));

  return url || "";
}

function getFlagFallback(country) {
  const isoCode =
    getCountryCode(country) || country.alpha2Code || country.alpha2 || "";

  if (isObject(country.flag)) {
    const raw =
      country.flag.emoji || country.flag.symbol || country.flag.text || "";
    if (raw) return raw;
  }

  if (typeof country.flag === "string" && country.flag.trim()) {
    return country.flag.trim();
  }

  return iso2ToFlagEmoji(isoCode) || isoCode;
}

function getCapitalText(country) {
  const raw =
    country.capitals ??
    country.capital ??
    country.capitalCity ??
    country.capital_city;

  if (Array.isArray(raw)) {
    return joinOrNA(
      raw.map((item) =>
        typeof item === "string" ? item : item?.name || item?.city || ""
      )
    );
  }

  if (isObject(raw)) {
    return raw.name || raw.city || NOT_AVAILABLE;
  }

  return raw || NOT_AVAILABLE;
}

function getPopulationText(country) {
  const raw = country.population ?? country.pop;

  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw.toLocaleString();
  }
  if (typeof raw === "string" && raw.trim() && !Number.isNaN(Number(raw))) {
    return Number(raw).toLocaleString();
  }
  return NOT_AVAILABLE;
}

function getLanguagesText(country) {
  const raw = country.languages ?? country.language;

  if (Array.isArray(raw)) {
    return joinOrNA(
      raw.map((item) =>
        typeof item === "string" ? item : item?.name || item?.common || ""
      )
    );
  }

  if (isObject(raw)) {
    return joinOrNA(Object.values(raw));
  }

  return stringOrNA(raw);
}

function formatCurrency(item, fields) {
  if (typeof item === "string") return item;
  return pick(item, fields).filter(Boolean).join(" ");
}

function getCurrenciesText(country) {
  const raw = country.currencies ?? country.currency;

  if (Array.isArray(raw)) {
    return joinOrNA(
      raw.map((item) => formatCurrency(item, ["symbol", "name", "code"]))
    );
  }

  if (isObject(raw)) {
    return joinOrNA(
      Object.values(raw).map((item) => formatCurrency(item, ["symbol", "name"]))
    );
  }

  return stringOrNA(raw);
}

function getMapUrl(country) {
  return (
    country.maps?.googleMaps ||
    country.maps?.openStreetMaps ||
    country.googleMaps ||
    country.google_maps ||
    country.map_url ||
    ""
  );
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const NO_MATCH = 5;

function getMatchScore(country, query) {
  const q = normalizeText(query);
  const common = normalizeText(getCountryName(country));
  const official = normalizeText(
    country.names?.official || country.name?.official
  );
  const codes = [
    getCountryCode(country),
    country.codes?.alpha_3,
    country.cca3,
  ].map(normalizeText);
  const words = `${common} ${official}`.split(/\s+/);

  if (common === q || official === q) return 0;
  if (codes.includes(q)) return 1;
  if (common.startsWith(q)) return 2;
  if (words.some((word) => word.startsWith(q))) return 3;
  if (q.length >= 3 && (common.includes(q) || official.includes(q))) return 4;
  return NO_MATCH;
}

function rankCountries(countries, query) {
  const scored = countries
    .map((country) => ({ country, score: getMatchScore(country, query) }))
    .sort((a, b) => a.score - b.score);

  const exactMatches = scored.filter((item) => item.score === 0);
  const nameMatches = scored.filter((item) => item.score < NO_MATCH);

  const result = exactMatches.length ? exactMatches : nameMatches;

  return result.map((item) => item.country);
}

async function fetchCountries(query, signal) {
  const endpoint = `${API_URL}?q=${encodeURIComponent(query)}`;
  const headers = API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {};

  const response = await fetch(endpoint, { headers, signal });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(`Request failed with status ${response.status}: ${details}`);
  }

  const data = await response.json();
  return rankCountries(normalizeCountriesPayload(data), query);
}

function buildFlagImage(country, countryName, flagUrl) {
  const flag = document.createElement("img");
  flag.className = "country-flag";
  flag.src = flagUrl;
  flag.alt =
    country.flag?.description ||
    country.flags?.alt ||
    country.flag?.alt ||
    `Flag of ${countryName}`;
  flag.width = 150;
  flag.loading = "lazy";
  flag.addEventListener("error", () => flag.remove(), { once: true });
  return flag;
}

function buildMapLink(mapUrl) {
  const mapLink = buildElement("a", "View on Maps", "country-map-link");
  mapLink.href = mapUrl;
  mapLink.target = "_blank";
  mapLink.rel = "noopener noreferrer";
  return mapLink;
}

function buildCountryCard(country) {
  const countryName = getCountryName(country);
  const flagUrl = getFlagUrl(country);
  const mapUrl = getMapUrl(country);

  const card = document.createElement("article");
  card.className = "country-item";
  card.dataset.code = getCountryCode(country);

  card.append(
    buildElement("h2", countryName),
    buildElement("p", `Capital: ${getCapitalText(country)}`),
    buildElement("p", `Population: ${getPopulationText(country)}`),
    buildElement("p", `Languages: ${getLanguagesText(country)}`),
    buildElement("p", `Currencies: ${getCurrenciesText(country)}`)
  );

  if (flagUrl) {
    card.prepend(buildFlagImage(country, countryName, flagUrl));
  } else {
    const flagFallback = getFlagFallback(country);
    if (flagFallback) {
      card.prepend(
        buildElement("p", `Flag: ${flagFallback}`, "country-flag-fallback")
      );
    }
  }

  if (mapUrl) {
    card.appendChild(buildMapLink(mapUrl));
  }

  return card;
}

function renderCountryCards(countries) {
  countryCard.replaceChildren();

  if (!countries.length) {
    setCardMessage("No matching country found.", "empty");
    return;
  }

  const fragment = document.createDocumentFragment();
  countries.forEach((country) => fragment.appendChild(buildCountryCard(country)));
  countryCard.appendChild(fragment);
}

function setSearchDisabled(isDisabled) {
  if (searchButton) {
    searchButton.disabled = isDisabled;
  }
}

if (searchForm && searchInput && countryCard) {
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim();
    if (!query) {
      setCardMessage("Please enter a country name.", "empty");
      return;
    }

    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();

    setCardMessage("Searching...", "loading");
    setSearchDisabled(true);

    try {
      const countries = await fetchCountries(query, activeController.signal);
      renderCountryCards(countries);
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("Search API error:", error);
      setCardMessage("Unable to load country data right now.", "error");
    } finally {
      setSearchDisabled(false);
    }
  });
}
=======
// Get the HTML elements we need, using their id
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const card = document.getElementById("country-card");

// "async" lets us use "await" inside this function
async function searchCountry(event) {
    // Stop the form from reloading the page
    event.preventDefault();

    // 1. Read what the user typed
    let text = input.value;
    card.textContent = "Loading..."; // shown while we wait

    // 2. Ask the API and wait for the answer
    // encodeURIComponent makes spaces and symbols safe in a web address
    let response = await fetch("https://api.restcountries.com/countries/v5?q=" + encodeURIComponent(text), {
        headers: { Authorization: "Bearer " + API_KEY } // send our key
    });
    let json = await response.json(); // turn the answer into an object
    let country = json.data.objects[0]; // take the first result

    // 3. Join the languages into one piece of text
    let languages = "";
    for (let i = 0; i < country.languages.length; i++) {
        languages = languages + country.languages[i].name + " ";
    }

    // 4. Show the answer inside the card
    // ${...} puts a value inside the text
    card.innerHTML = `
        <img src="${country.flag.url_svg}" alt="Flag" style="width: 100%;">
        <h2>${country.names.common}</h2>
        <p>Capital: ${country.capitals[0].name}</p>
        <p>Population: ${country.population.toLocaleString()}</p>
        <p>Languages: ${languages}</p>
        <p>Currency: ${country.currencies[0].name}</p>
        <a href="${country.links.google_maps}" target="_blank">View on Maps</a>
    `;
}

// Run searchCountry when the form is submitted (Enter or button)
form.addEventListener("submit", searchCountry);

// Show Somalia when the page first opens
input.value = "Somalia"; form.requestSubmit();
>>>>>>> Stashed changes
