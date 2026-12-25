
// Game logic for the "Find Your Country" game


// step 1: api call to get the countries data
const countriesAPI = "https://api.restcountries.com/countries/v5?&offset=0";
const apiKey = "rc_live_44cc937cf01447e8894329eba1294466";


// step 2: store countries data
let countriesData = [];
let randomCountry = null;

// step 3: select elements from the DOM
const flagImage = document.getElementById("flag-image");
const guessInput = document.getElementById("guess-input");
const submitBtn = document.getElementById("submit-btn");
const tryAgainBtn = document.getElementById("Try-Another");
const hintBtn = document.getElementById("Hint-btn");


// step 4: fetch function

async function fetchCountries() {
    try {
        const response = await fetch(countriesAPI, {
            headers: {
                'Authorization': `Bearer ${apiKey}`
            }
        });
        const result = await response.json();
        countriesData = result.data.objects;
        
        getRandomCountry();

    } catch (error) {
        console.error("Error fetching countries:", error);
    }
};


// step 5: random flag function

function getRandomCountry() {
    const randomIndex = Math.floor(Math.random() * countriesData.length);
    const randomCountry = countriesData[randomIndex];
    console.log("Random country selected:", randomCountry);

    flagImage.src = randomCountry.flag.url_png;
}

// last step: call the fetchCountries function to start the game
fetchCountries();
