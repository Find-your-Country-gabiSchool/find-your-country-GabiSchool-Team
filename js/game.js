
// Game logic for the "Find Your Country" game


// step 1: api call to get the countries data

 const countriesAPI = "https://api.restcountries.com/countries/v5";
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
const Feedback = document.getElementById("feedback");
const guss = guessInput.value.trim().toLowerCase();



// step 4: fetch function

async function fetchCountries() {
    flagImage.style.visibility = "hidden" 
    try {
        const response = await fetch(
            'https://api.restcountries.com/countries/v5/names.common/Canada?pretty=1',
            { headers: { 'Authorization': 'Bearer rc_live_demo' } }
        );
        const result = await response.json();
        countriesData = result.data.objects;
        
        getRandomCountry();
        submit();

    } catch (error) {
        console.error("Error fetching countries:", error);
    }
};


// step 5: random flag function

function getRandomCountry() {
    flagImage.style.visibility = "visible";
    const randomIndex = Math.floor(Math.random() * countriesData.length);
    console.log("Random index selected:", randomIndex);
    randomCountry = countriesData[randomIndex];
    console.log("Random country selected:", randomCountry);
    flagImage.src = randomCountry.flag.url_png;
}

    
// step 6: submit function
function submit() {
    if (!randomCountry) return;

    const countryName = randomCountry.names.common.toLowerCase();
    console.log(countryName);

    const guess = guessInput.value.trim().toLowerCase();
    if (!guess) return;
    
    Feedback.style = "grid-column: 1 / -1; justify-self: center; width: fit-content; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";

    if(guess === countryName) {
        Feedback.textContent = "Correct 🎉";
    } else {
        Feedback.textContent = "Incorrect. Try again.";
    }
    //alert(guess === countryName ? "Correct" : "Incorrect. Try again.");
    flagImage.style.display = "block";

    
}

submitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    submit();
});


// step 7: hint function
hintBtn.addEventListener("click", () => {
    if (!randomCountry) return;
    Feedback.textContent = `The country starts with: ${randomCountry.names.common.charAt(0)} and is in ${randomCountry.continents}`;
    Feedback.style = "grid-column: 1 / -1; justify-self: center; width: fit-content; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";
});


// step 8: try again function
tryAgainBtn.addEventListener("click", () => {
    guessInput.value = "";
    getRandomCountry();
    submit();
    Feedback.style.display = "none";
});



// last step: call the fetchCountries function
fetchCountries();