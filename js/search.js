// --- Task 1: Select HTML elements ---
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-btn");
const countryCard = document.getElementById("country-card");

// --- Task 2: REST Countries v5 fetch using local CONFIG ---
const API_URL = CONFIG?.API_URL || "https://api.restcountries.com/countries/v5";
const API_KEY = CONFIG?.API_KEY || "";
let activeController = null;

function setCardMessage(message, type = "status") {
  countryCard.replaceChildren();
  const p = document.createElement("p");
  p.className = `search-${type}`;
  p.textContent = message;
  countryCard.appendChild(p);
}

// v5 puts the records under data.objects; the other shapes are kept as fallbacks
function normalizeCountriesPayload(data) {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data?.objects)
      ? data.data.objects
      : Array.isArray(data?.objects)
        ? data.objects
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.results)
            ? data.results
            : Array.isArray(data?.countries)
              ? data.countries
              : data?.country && typeof data.country === "object"
                ? [data.country]
                : data && typeof data === "object" && !data.error
                  ? [data]
                  : [];

  return list.filter((item) => item && typeof item === "object");
}

function iso2ToFlagEmoji(code) {
  if (typeof code !== "string" || !/^[A-Za-z]{2}$/.test(code.trim())) {
    return "";
  }
  return code
    .trim()
    .toUpperCase()
    .replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
}

function getCountryName(country) {
  if (typeof country.name === "string" && country.name.trim()) {
    return country.name.trim();
  }
  return (
    country.names?.common || // v5
    country.names?.official || // v5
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

function getFlagUrl(country) {
  const flagObj =
    country.flag && typeof country.flag === "object" ? country.flag : null;
  const flagsObj =
    country.flags && typeof country.flags === "object" ? country.flags : null;

  const candidates = [
    flagObj?.url_svg, // v5
    flagObj?.url_png, // v5
    flagsObj?.svg,
    flagsObj?.png,
    flagsObj?.url,
    flagsObj?.src,
    flagsObj?.href,
    flagObj?.svg,
    flagObj?.png,
    flagObj?.url,
    flagObj?.src,
    flagObj?.href,
    flagObj?.image,
    flagObj?.img,
    country.images?.flag?.svg,
    country.images?.flag?.png,
    country.images?.flag,
    country.flag_svg,
    country.flag_png,
    country.flagUrl,
    country.flag_url,
    typeof country.flag === "string" ? country.flag : "",
  ];

  for (const value of candidates) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(trimmed)) {
        return trimmed;
      }
    }
  }

  return "";
}

// Used only when no flag image URL is available
function getFlagFallback(country) {
  const isoCode =
    country.codes?.alpha_2 || // v5
    country.cca2 ||
    country.code ||
    country.iso2 ||
    country.alpha2Code ||
    country.alpha2 ||
    "";

  if (country.flag && typeof country.flag === "object") {
    const raw =
      country.flag.emoji ||
      country.flag.symbol ||
      country.flag.text ||
      "";
    if (raw) return raw;
  }

  if (typeof country.flag === "string" && country.flag.trim()) {
    return country.flag.trim();
  }

  return iso2ToFlagEmoji(isoCode) || isoCode;
}

function getCapitalText(country) {
  const raw =
    country.capitals ?? // v5
    country.capital ??
    country.capitalCity ??
    country.capital_city;

  if (Array.isArray(raw)) {
    return (
      raw
        .map((item) =>
          typeof item === "string" ? item : item?.name || item?.city || ""
        )
        .filter(Boolean)
        .join(", ") || "N/A"
    );
  }

  if (raw && typeof raw === "object") {
    return raw.name || raw.city || "N/A";
  }

  return raw || "N/A";
}

function getPopulationText(country) {
  const raw = country.population ?? country.pop;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw.toLocaleString();
  }
  if (typeof raw === "string" && raw.trim() && !Number.isNaN(Number(raw))) {
    return Number(raw).toLocaleString();
  }
  return "N/A";
}

function getLanguagesText(country) {
  const raw = country.languages ?? country.language;
  if (Array.isArray(raw)) {
    return (
      raw
        .map((item) =>
          typeof item === "string" ? item : item?.name || item?.common || ""
        )
        .filter(Boolean)
        .join(", ") || "N/A"
    );
  }
  if (raw && typeof raw === "object") {
    return Object.values(raw).filter(Boolean).join(", ") || "N/A";
  }
  return typeof raw === "string" && raw.trim() ? raw : "N/A";
}

function getCurrenciesText(country) {
  const raw = country.currencies ?? country.currency;
  if (Array.isArray(raw)) {
    return (
      raw
        .map((item) =>
          typeof item === "string"
            ? item
            : [item?.symbol, item?.name, item?.code].filter(Boolean).join(" ")
        )
        .filter(Boolean)
        .join(", ") || "N/A"
    );
  }
  if (raw && typeof raw === "object") {
    return (
      Object.values(raw)
        .map((item) =>
          typeof item === "string"
            ? item
            : [item?.symbol, item?.name].filter(Boolean).join(" ")
        )
        .filter(Boolean)
        .join(", ") || "N/A"
    );
  }
  return typeof raw === "string" && raw.trim() ? raw : "N/A";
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

async function fetchCountries(query, signal) {
  const endpoint = `${API_URL}?q=${encodeURIComponent(query)}`;
  const headers = {};

  if (API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`;
  }

  const response = await fetch(endpoint, { headers, signal });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(`Request failed with status ${response.status}: ${details}`);
  }

  const data = await response.json();
  return normalizeCountriesPayload(data);
}

function renderCountryCards(countries) {
  countryCard.replaceChildren();

  if (!countries.length) {
    setCardMessage("No matching country found.", "empty");
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const country of countries) {
    const countryName = getCountryName(country);
    const flagUrl = getFlagUrl(country);
    const mapUrl = getMapUrl(country);

    const card = document.createElement("article");
    card.className = "country-item";
    card.dataset.code =
      country.codes?.alpha_2 || country.cca2 || country.code || country.iso2 || "";

    const name = document.createElement("h2");
    name.textContent = countryName;

    const capital = document.createElement("p");
    capital.textContent = `Capital: ${getCapitalText(country)}`;

    const population = document.createElement("p");
    population.textContent = `Population: ${getPopulationText(country)}`;

    const languages = document.createElement("p");
    languages.textContent = `Languages: ${getLanguagesText(country)}`;

    const currencies = document.createElement("p");
    currencies.textContent = `Currencies: ${getCurrenciesText(country)}`;

    card.append(name, capital, population, languages, currencies);

    if (flagUrl) {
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
      card.prepend(flag);
    } else {
      const flagFallback = getFlagFallback(country);
      if (flagFallback) {
        const badge = document.createElement("p");
        badge.className = "country-flag-fallback";
        badge.textContent = `Flag: ${flagFallback}`;
        card.prepend(badge);
      }
    }

    if (mapUrl) {
      const mapLink = document.createElement("a");
      mapLink.className = "country-map-link";
      mapLink.href = mapUrl;
      mapLink.target = "_blank";
      mapLink.rel = "noopener noreferrer";
      mapLink.textContent = "View on Maps";
      card.appendChild(mapLink);
    }

    fragment.appendChild(card);
  }

  countryCard.appendChild(fragment);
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
    if (searchButton) {
      searchButton.disabled = true;
    }

    try {
      const countries = await fetchCountries(query, activeController.signal);
      renderCountryCards(countries);
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("Search API error:", error);
      setCardMessage("Unable to load country data right now.", "error");
    } finally {
      if (searchButton) {
        searchButton.disabled = false;
      }
    }
  });
}
