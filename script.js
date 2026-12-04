const searchBar = document.querySelector(".search-bar");
const searchBtn = document.querySelector(".search-bar-icon-container");
const weatherIcon = document.querySelector(".clear-image");
const temperature = document.querySelector(".temperature");
const city = document.querySelector(".city");
const humidity = document.querySelector(".humidity-percentage");
const windSpeed = document.querySelector(".wind-speed");
const errorMessage = document.querySelector(".error-message");

// Open-Meteo is free and does not need an API key
const geoUrl = "https://geocoding-api.open-meteo.com/v1/search?count=1&name=";
const weatherUrl = "https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code";

function resetDisplay() {
    temperature.innerHTML = `--°<span>C</span>`;
    city.textContent = "";
    humidity.textContent = "--%";
    windSpeed.textContent = "-- km/h";
    weatherIcon.src = "images/clear.png";
    document.body.style.background = "linear-gradient(135deg, #141e30, #243b55)";
}

function showError(message) {
    resetDisplay();
    errorMessage.textContent = message;
    errorMessage.style.color = "#ffd6d6";
}

// Open-Meteo gives a weather code (WMO) instead of a word like "Clouds"
function setWeatherLook(code) {
    if (code === 0 || code === 1) {
        weatherIcon.src = "images/clear.png";
        document.body.style.background = "linear-gradient(135deg, #1e3c72, #2a5298)";
    } else if (code === 2 || code === 3) {
        weatherIcon.src = "images/clouds.png";
        document.body.style.background = "linear-gradient(135deg, #485563, #29323c)";
    } else if (code === 45 || code === 48) {
        weatherIcon.src = "images/mist.png";
        document.body.style.background = "linear-gradient(135deg, #757f9a, #d7dde8)";
    } else if (code >= 51 && code <= 57) {
        weatherIcon.src = "images/drizzle.png";
        document.body.style.background = "linear-gradient(135deg, #4b6cb7, #355c7d)";
    } else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
        weatherIcon.src = "images/rain.png";
        document.body.style.background = "linear-gradient(135deg, #4b6cb7, #182848)";
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        weatherIcon.src = "images/snow.png";
        document.body.style.background = "linear-gradient(135deg, #83a4d4, #b6fbff)";
    } else if (code >= 95) {
        // thunderstorm: rain icon with a darker background
        weatherIcon.src = "images/rain.png";
        document.body.style.background = "linear-gradient(135deg, #232526, #414345)";
    } else {
        weatherIcon.src = "images/clear.png";
        document.body.style.background = "linear-gradient(135deg, #141e30, #243b55)";
    }
}

async function checkWeather(cityName) {
    temperature.innerHTML = `Loading...`;
    city.textContent = "";
    humidity.textContent = "--%";
    windSpeed.textContent = "-- km/h";
    errorMessage.textContent = "";

    try {
        // Step 1: turn the city name into coordinates
        const geoResponse = await fetch(geoUrl + encodeURIComponent(cityName));
        if (!geoResponse.ok) {
            showError("Something went wrong. Please try again.");
            return;
        }
        const geoData = await geoResponse.json();
        if (!geoData.results) {
            showError("City not found. Please try again.");
            return;
        }
        const place = geoData.results[0];

        // Step 2: get the weather for those coordinates
        const response = await fetch(weatherUrl + `&latitude=${place.latitude}&longitude=${place.longitude}`);
        if (!response.ok) {
            showError("Something went wrong. Please try again.");
            return;
        }
        const data = await response.json();

        temperature.innerHTML = `${Math.round(data.current.temperature_2m)}°<span>C</span>`;
        city.textContent = place.name;
        humidity.textContent = `${data.current.relative_humidity_2m}%`;
        windSpeed.textContent = `${data.current.wind_speed_10m} km/h`;
        setWeatherLook(data.current.weather_code);
    } catch (error) {
        // happens when there is no internet connection
        showError("Can't connect. Check your internet and try again.");
    }
}

function searchCity() {
    const cityName = searchBar.value.trim();
    if (cityName !== "") {
        checkWeather(cityName);
    }
}

searchBtn.addEventListener("click", searchCity);
searchBar.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchCity();
    }
});
window.addEventListener("load", () => {
    checkWeather("Kutaisi");
});
