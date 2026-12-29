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
    <div class="country-item">
        <img class="country-flag"
             src="${country.flag.url_svg}"
             alt="${country.names.common} flag">
        <h2>${country.names.common}</h2>
        <p>Capital: ${country.capitals[0].name}</p>
        <p>Population: ${country.population.toLocaleString()}</p>
        <p>Languages: ${languages}</p>
        <p>Currency: ${country.currencies[0].name}</p>
        <a class="country-map-link" href="${country.links.google_maps} "target="_blank"> View on Maps </a>
    </div>
`;
}

// Run searchCountry when the form is submitted (Enter or button)
form.addEventListener("submit", searchCountry);

// Show Somalia when the page first opens
input.value = "Somalia"; form.requestSubmit();