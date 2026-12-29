
// Game logic for the "Find Your Country" game

// step 1: api call to get the countries data
<<<<<<< Updated upstream

 const countriesAPI = "https://api.restcountries.com/countries/v5";
 const apiKey = "rc_live_44cc937cf01447e8894329eba1294466";

=======
const countriesUrl = "https://api.restcountries.com/countries/v5?&offset=0";
const ipAdress = "https://api.restcountries.com/ip/v1";
const apikey = "rc_live_96daac5c50f341d382061fab53307167";
>>>>>>> Stashed changes

// step 2: store countries data
let countriesData = [];
let randomCountry = null;
// ip address variable
let ipAddress = "";
// step 3: select elements from the DOM
const flagImage = document.getElementById("flag-image");
const guessInput = document.getElementById("guess-input");
const submitBtn = document.getElementById("submit-btn");
const tryAgainBtn = document.getElementById("Try-Another");
const hintBtn = document.getElementById("Hint-btn");
const Feedback = document.getElementById("feedback");
const guss = guessInput.value.trim().toLowerCase();
const ipBtn = document.getElementById("ip-btn");



// step 4: fetch function

async function fetchCountries() {
    flagImage.style.visibility = "hidden" 
    try {
<<<<<<< Updated upstream
        const response = await fetch(
            'https://api.restcountries.com/countries/v5/names.common/Canada?pretty=1',
            { headers: { 'Authorization': 'Bearer rc_live_demo' } }
        );
=======
        let response = await fetch(countriesUrl, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${apikey}`,
                "Content-Type": "application/json"
            }
        });
>>>>>>> Stashed changes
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
    // console.log("Random index selected:", randomIndex);
    randomCountry = countriesData[randomIndex];
    // console.log("Random country selected:", randomCountry);
    flagImage.src = randomCountry.flag.url_png;
}

    
// step 6: submit function
function submit() {
    if (!randomCountry) return;

    const countryName = randomCountry.names.common.toLowerCase();
    // console.log(countryName);

    const guess = guessInput.value.trim().toLowerCase();
    if (!guess) return;
    
<<<<<<< Updated upstream
    Feedback.style = "grid-column: 1 / -1; justify-self: center; width: fit-content; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";

    if(guess === countryName) {
        Feedback.textContent = "Correct 🎉";
    } else {
        Feedback.textContent = "Incorrect. Try again.";
    }
    //alert(guess === countryName ? "Correct" : "Incorrect. Try again.");
=======
    guess === countryName ? Feedback.textContent = "Correct!" : Feedback.textContent = "Incorrect. Try again."; 
    Feedback.style = "flex-basis: 100%; display: block; width: 100%; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";
>>>>>>> Stashed changes
    flagImage.style.display = "block";

    
}

submitBtn.addEventListener("click", (e) => {
    e.preventDefault();
    submit();
});


// step 7: hint function
hintBtn.addEventListener("click", () => {
    if (!randomCountry) return;
<<<<<<< Updated upstream
    Feedback.textContent = `The country starts with: ${randomCountry.names.common.charAt(0)} and is in ${randomCountry.continents}`;
    Feedback.style = "grid-column: 1 / -1; justify-self: center; width: fit-content; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";
=======
    Feedback.textContent = `The country starts with: ${randomCountry.names.common.substring(0, 4)} and is in ${randomCountry.continents}`;
    Feedback.style = "flex-basis: 100%; display: block; width: 100%; padding: 10px 18px; border-radius: 999px; font-weight: 600; text-align: center; background-color: #fef9c3; color: #382f26;";
>>>>>>> Stashed changes
});


// step 8: try again function
tryAgainBtn.addEventListener("click", () => {
    guessInput.value = "";
    getRandomCountry();
    submit();
    Feedback.style.display = "none";
});

// step 9: fetch ip address function

async function fetchIpAddress() {
    const response = await fetch(ipAdress, {
        headers: {
            'Authorization': `Bearer ${apikey}`
        }
    });
    const back = await response.json();
    ipAddress = back.data.objects[0].ip;
    // console.log("ip address:", ipAddress);
}

ipBtn.addEventListener("click", async () => {
    ipBtn.textContent = `Your IP Address: ${ipAddress}`;
});

<<<<<<< Updated upstream
// last step: call the fetchCountries function
fetchCountries();
=======
// last step: call the fetchCountries function to start the game
fetchCountries();
fetchIpAddress();
>>>>>>> Stashed changes
