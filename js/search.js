const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const card = document.getElementById("country-card");

async function searchCountry(event) {
    event.preventDefault(); // don't reload the page
    card.textContent = "Loading...";

    // Ask the API and wait
    let response = await fetch(CONFIG.API_URL + "?q=" + encodeURIComponent(input.value), {
        headers: { Authorization: "Bearer " + CONFIG.API_KEY }
    });
    let json = await response.json();
    let country = json.data.objects[0];

    // Show the result
    card.innerHTML = `
        <img src="${country.flag.url_svg}" alt="Flag" style="width: 100%;">
        <h2>${country.names.common}</h2>
        <p>Capital: ${country.capitals[0].name}</p>
        <p>Population: ${country.population.toLocaleString()}</p>
        <p>Language: ${country.languages[0].name}</p>
        <p>Currency: ${country.currencies[0].name}</p>
        <a href="${country.links.google_maps}" target="_blank">View on Maps</a>
    `;
}

form.addEventListener("submit", searchCountry);
input.value = "Somalia"; form.requestSubmit();