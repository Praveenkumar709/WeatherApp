// DOM elements
const cityInput = document.getElementById("cityInput");
const locationEl = document.getElementById("location");
const dateEl = document.getElementById("date");
const currentIcon = document.getElementById("current-icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const hourlyForecast = document.getElementById("hourlyForecast");
const dailyForecast = document.getElementById("dailyForecast");

// Icons
function getWeatherIcon(code) {
    const icons = {
        0:'🌞',1:'⛅',2:'🌥️',3:'☁️',
        45:'🌫️',48:'🌫️',
        51:'🌦️',53:'🌧️',55:'🌧️',
        61:'🌧️',63:'🌧️',65:'🌧️',
        71:'❄️',73:'❄️',75:'❄️',
        77:'❄️',
        80:'🌦️',81:'🌧️',82:'🌧️',
        85:'❄️',86:'❄️',
        95:'⛈️',96:'⛈️',99:'⛈️'
    };
    return icons[code] || '⛅';
}

function getWeatherDescription(code) {
    const desc = {
        0:'Clear sky',1:'Mainly cloudy',2:'Partly cloudy',3:'Overcast',
        45:'Foggy',48:'Foggy',
        51:'Light drizzle',53:'Moderate drizzle',55:'Heavy drizzle',
        61:'Light rain',63:'Moderate rain',65:'Heavy rain',
        71:'Light snow',73:'Moderate snow',75:'Heavy snow',
        80:'Rain showers',81:'Heavy showers',82:'Violent showers',
        95:'Thunderstorm'
    };
    return desc[code] || 'Unknown';
}

// API
async function getCoordinates(city) {
    const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );
    const data = await res.json();
    if (!data.results) throw new Error("City not found");
    return data.results[0];
}

async function getWeather(lat, lon) {
    const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`
    );
    return await res.json();
}

// UI updates
function updateCurrentWeather(loc, weather) {
    const c = weather.current;

    locationEl.textContent = `${loc.name}, ${loc.country}`;
    dateEl.textContent = new Date().toDateString();
    currentIcon.textContent = getWeatherIcon(c.weather_code);
    temperature.textContent = `${Math.round(c.temperature_2m)}°C`;
    description.textContent = getWeatherDescription(c.weather_code);
    feelsLike.textContent = `${Math.round(c.apparent_temperature)}°C`;
    humidity.textContent = `${c.relative_humidity_2m}%`;
    windSpeed.textContent = `${Math.round(c.wind_speed_10m)} km/h`;
    pressure.textContent = `${Math.round(c.pressure_msl)} hPa`;
}

function updateHourlyForecast(weather) {
    hourlyForecast.innerHTML = '';
    for (let i = 0; i < 24; i++) {
        hourlyForecast.innerHTML += `
        <div class="hourly-item">
            <div>${new Date(weather.hourly.time[i]).getHours()}:00</div>
            <div>${getWeatherIcon(weather.hourly.weather_code[i])}</div>
            <div>${Math.round(weather.hourly.temperature_2m[i])}°</div>
        </div>`;
    }
}

function updateDailyForecast(weather) {
    dailyForecast.innerHTML = '';
    for (let i = 0; i < 7; i++) {
        dailyForecast.innerHTML += `
        <div class="daily-item">
            <div>${i === 0 ? 'Today' : new Date(weather.daily.time[i]).toLocaleDateString('en',{weekday:'short'})}</div>
            <div>${getWeatherIcon(weather.daily.weather_code[i])}</div>
            <div>
                <span class="temp-max">${Math.round(weather.daily.temperature_2m_max[i])}°</span>
                <span class="temp-min">${Math.round(weather.daily.temperature_2m_min[i])}°</span>
            </div>
        </div>`;
    }
}

// Search
async function searchWeather() {
    try {
        const city = cityInput.value.trim();
        if (!city) return;

        const loc = await getCoordinates(city);
        const weather = await getWeather(loc.latitude, loc.longitude);

        updateCurrentWeather(loc, weather);
        updateHourlyForecast(weather);
        updateDailyForecast(weather);
    } catch (err) {
        alert("City not found!");
        console.error(err);
    }
}
