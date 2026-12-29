
<<<<<<< Updated upstream
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-btn");
const countryCard = document.getElementById("country-card");
=======
// Get the HTML elements we need, using their id
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const card = document.getElementById("country-card");
>>>>>>> Stashed changes


// ==========================================
// 2. API CONFIGURATION
// ==========================================

const API_URL = CONFIG.API_URL;
const API_KEY = CONFIG.API_KEY;

let activeController = null;


// ==========================================
// 3. DISPLAY MESSAGES
// ==========================================

function setCardMessage(message, type = "status") {
    countryCard.replaceChildren();

    const p = document.createElement("p");
    p.className = `search-${type}`;
    p.textContent = message;

    countryCard.appendChild(p);
}


// ==========================================
// 4. NORMALIZE API RESPONSE
// ==========================================

function normalizeCountriesPayload(data) {
    const list = Array.isArray(data)
        ? data
        : data?.data?.objects ||
          data?.objects ||
          data?.data ||
          data?.results ||
          data?.countries ||
          [];

    return Array.isArray(list)
        ? list.filter(item => item && typeof item === "object")
        : [];
}


// ==========================================
// 5. GET COUNTRY INFORMATION
// ==========================================

function getCountryName(country) {
    return country.names?.common ||
           country.names?.official ||
           country.name?.common ||
           country.name?.official ||
           country.name ||
           country.common ||
           country.official ||
           "Unknown";
}


function getFlagUrl(country) {
    return country.flag?.url_svg ||
           country.flag?.url_png ||
           country.flags?.svg ||
           country.flags?.png ||
           "";
}


function getFlagFallback(country) {
    const code = country.codes?.alpha_2 ||
                 country.cca2 ||
                 country.code ||
                 "";

    if (country.flag?.emoji) {
        return country.flag.emoji;
    }

    if (typeof country.flag === "string") {
        return country.flag;
    }

    if (/^[A-Za-z]{2}$/.test(code)) {
        return code.toUpperCase().replace(/./g, char =>
            String.fromCodePoint(127397 + char.charCodeAt(0))
        );
    }

    return "";
}


function getCapitalText(country) {
    const capital = country.capitals ?? country.capital;

    if (Array.isArray(capital)) {
        return capital.map(item =>
            typeof item === "string" ? item : item?.name || ""
        ).filter(Boolean).join(", ") || "N/A";
    }

    return capital || "N/A";
}


function getPopulationText(country) {
    const population = country.population ?? country.pop;

    return typeof population === "number"
        ? population.toLocaleString()
        : Number.isFinite(Number(population)) && population !== null
            ? Number(population).toLocaleString()
            : "N/A";
}


function getLanguagesText(country) {
    const languages = country.languages ?? country.language;

    if (Array.isArray(languages)) {
        return languages.map(item =>
            typeof item === "string" ? item : item?.name || ""
        ).filter(Boolean).join(", ") || "N/A";
    }

    if (languages && typeof languages === "object") {
        return Object.values(languages).join(", ") || "N/A";
    }

    return languages || "N/A";
}


function getCurrenciesText(country) {
    const currencies = country.currencies ?? country.currency;

    if (Array.isArray(currencies)) {
        return currencies.map(item =>
            typeof item === "string"
                ? item
                : [item?.symbol, item?.name, item?.code]
                    .filter(Boolean).join(" ")
        ).filter(Boolean).join(", ") || "N/A";
    }

    if (currencies && typeof currencies === "object") {
        return Object.values(currencies).map(item =>
            typeof item === "string"
                ? item
                : [item?.symbol, item?.name]
                    .filter(Boolean).join(" ")
        ).filter(Boolean).join(", ") || "N/A";
    }

    return currencies || "N/A";
}


function getMapUrl(country) {
    return country.maps?.googleMaps ||
           country.maps?.openStreetMaps ||
           country.googleMaps ||
           country.google_maps ||
           country.map_url ||
           "";
}


// ==========================================
// 6. FETCH COUNTRIES FROM API
// ==========================================

async function fetchCountries(query, signal) {

    const endpoint = `${API_URL}?q=${encodeURIComponent(query)}`;

    const headers = {
        Authorization: `Bearer ${API_KEY}`
    };

    const response = await fetch(endpoint, {
        headers,
        signal
    });

    if (response.status === 404) {
        return [];
    }

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();

    return normalizeCountriesPayload(data);
}


// ==========================================
// 7. DISPLAY COUNTRY CARDS
// ==========================================

function renderCountryCards(countries) {

    countryCard.replaceChildren();

    if (!countries.length) {
        setCardMessage("No matching country found.", "empty");
        return;
    }

    // Put exact country matches first
    const query = searchInput.value.trim().toLowerCase();

    countries = [...countries].sort((a, b) => {

        const nameA = String(getCountryName(a)).trim().toLowerCase();
        const nameB = String(getCountryName(b)).trim().toLowerCase();

        if (nameA === query && nameB !== query) return -1;
        if (nameB === query && nameA !== query) return 1;

        return nameA.localeCompare(nameB);
    });

    const fragment = document.createDocumentFragment();

    countries.forEach(country => {

        const countryName = getCountryName(country);
        const flagUrl = getFlagUrl(country);
        const mapUrl = getMapUrl(country);

        const card = document.createElement("article");
        card.className = "country-item";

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

        // Country flag
        if (flagUrl) {

            const flag = document.createElement("img");

            flag.className = "country-flag";
            flag.src = flagUrl;
            flag.alt = `Flag of ${countryName}`;
            flag.width = 150;
            flag.loading = "lazy";

            flag.addEventListener("error", () => flag.remove(), {
                once: true
            });

            card.prepend(flag);

        } else {

            const fallback = getFlagFallback(country);

            if (fallback) {
                const flagText = document.createElement("p");

                flagText.className = "country-flag-fallback";
                flagText.textContent = `Flag: ${fallback}`;

                card.prepend(flagText);
            }
        }

        // Google Maps link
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
    });

    countryCard.appendChild(fragment);
}


// ==========================================
// 8. SEARCH FORM EVENT
// ==========================================

if (searchForm && searchInput && countryCard) {

    searchForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const query = searchInput.value.trim();

        if (!query) {
            setCardMessage("Please enter a country name.", "empty");
            return;
        }

        // Cancel previous search
        if (activeController) {
            activeController.abort();
        }

        const controller = new AbortController();
        activeController = controller;

        setCardMessage("Searching...", "loading");

        if (searchButton) {
            searchButton.disabled = true;
        }

        try {

            const countries = await fetchCountries(
                query,
                controller.signal
            );

            if (activeController !== controller) return;

            renderCountryCards(countries);

        } catch (error) {

            if (error.name === "AbortError") return;

            console.error("Search API error:", error);

            setCardMessage(
                "Unable to load country data right now.",
                "error"
            );

        } finally {

            if (activeController === controller) {
                activeController = null;

                if (searchButton) {
                    searchButton.disabled = false;
                }
            }
        }
    });
}
