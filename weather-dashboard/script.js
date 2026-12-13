
const API_KEY ="1352c40758eb99e02a1d2e786cf92c2e";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {

    const city = cityInput.value.trim();
    const error = document.getElementById("error");

    if (!city) {
        error.textContent = "Please enter a city name!";
        return;
    }

    error.textContent = "Loading weather...";

    try {
        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(currentURL);

        if (!response.ok) {
            throw new Error("City not found!");
        }

        const data = await response.json();

        displayWeather(data);

        await getForecast(data.coord.lat, data.coord.lon);

        error.textContent = "";

    } catch (err) {
        error.textContent = err.message;
    }
}

function displayWeather(data) {

    document.getElementById("city").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;

    document.getElementById("icon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

async function getForecast(lat, lon) {

    const url =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load forecast!");
    }

    const data = await response.json();

    displayForecast(data.list);
}

function displayForecast(list) {

    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    // Select one forecast around midday for each day
    const dailyData = {};

    list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyData[date] && item.dt_txt.includes("12:00:00")) {
            dailyData[date] = item;
        }
    });

    Object.values(dailyData).slice(0, 5).forEach(item => {

        const date = new Date(item.dt * 1000);

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <p>${date.toLocaleDateString("en", {
                weekday: "short"
            })}</p>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">

            <h3>${Math.round(item.main.temp)}°C</h3>

            <p>${item.weather[0].main}</p>
        `;

        forecast.appendChild(card);
    });
}
