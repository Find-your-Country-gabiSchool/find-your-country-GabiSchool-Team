// Get the HTML elements we need, using their id
const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const card = document.getElementById("country-card");


async function searchCountry(event) {
    event.preventDefault();
    let text = input.value;
    card.textContent = "Loading..."; 
    let response = await fetch("https://api.restcountries.com/countries/v5?q=" + encodeURIComponent(text), {
        headers: { Authorization: "Bearer " + API_KEY } 
    });
    let json = await response.json(); 
    let country = json.data.objects[0]; 
    let languages = "";
    for (let i = 0; i < country.languages.length; i++) {
        languages = languages + country.languages[i].name + " ";
    }
    card.innerHTML = `
        <article class="country-item">
            <img class="country-flag" src="${country.flag.url_svg}" alt="${country.names.common} flag">
            <h2>${country.names.common}</h2>
            <p>Capital: ${country.capitals[0].name}</p>
            <p>Population: ${country.population.toLocaleString()}</p>
            <p>Language: ${country.languages[0].name}</p>
            <p>Currency: ${country.currencies[0].name}</p>
            <a class="country-map-link" href="${country.links.google_maps}" target="_blank">View on Maps</a>
        </article>
    `;
}
form.addEventListener("submit", searchCountry);
input.value = "Somalia"; form.requestSubmit();