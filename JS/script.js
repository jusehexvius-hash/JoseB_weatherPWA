// let agora = new Date();
// console.log(agora); // Data e hora actual

// let dataDesdeTimestamp = new Date(16725531200000); //Milisegundos desde timestamp;
// console.log(dataDesdeTimestamp); // Calculo da data correspondente

// let timestampActual = Date.now();
// console.log(timestampActual); // Milisegundos desde 1970

// const date = new Date();
// console.log(date.getFullYear()); // 2025

// const date2 = new Date();
// console.log(date.getMonth()); // 2 (marzo, xa que os meses comezan en 0)

// const date3 = new Date();
// console.log(date.getDate()); // 30

// const date4 = new Date();
// console.log(date.getDay()); // 0 (domingo)

// const date5 = new Date();
// console.log(date.getHours()); // 12

// const date6 = new Date();
// console.log(date.getMinutes()); // Exemplo: 56
// console.log(date.getSeconds()); // Exemplo: 30

// const date7 = new Date();
// console.log(date.getMilliseconds()); // Exemplo: 999

const APIKEY = "66d4c8bc9e0c9fdacdde360b289a4e75";

// Obter parámetros da URL
const params = new URLSearchParams(window.location.search);
const lat = params.get("lat");
const lon = params.get("lon");

function formattedDate(date) {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return date.toLocaleDateString("es-ES", options);
}

//1 - TEMPO ACTUAL

async function fetchData(lat, lon) {
  // Correct API URL with template literals
  const URL_WEATHER = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${APIKEY}&units=metric&lang=gl`;

  try {
    const response = await fetch(URL_WEATHER);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Could not fetch weather data", error);
    return null; // Return null on error
  }
}

function formatGalicianTime(unixTimestamp) {
  const date = new Date(unixTimestamp * 1000);
  return new Intl.DateTimeFormat("gl-ES", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    hour12: false,
  }).format(date);
}

async function updateWeather(lat, lon) {
  // Show loading state in UI
  document.getElementById("CurrSky").innerHTML = "Loading...";
  document.getElementById("TempMax").innerHTML = "Loading...";
  document.getElementById("TempNow").innerHTML = "Loading...";
  document.getElementById("fecha").innerHTML = "Loading...";
  document.getElementById("Humid").innerHTML = "Loading...";
  document.getElementById("Feels").innerHTML = "Loading...";
  document.getElementById("ciudad").innerHTML = "Loading...";
  document.getElementById("sunset").innerHTML = "Loading...";
  document.getElementById("sunrise").innerHTML = "Loading...";

  try {
    const data = await fetchData(lat, lon);

    document.getElementById("CurrSky").innerHTML = data.weather[0].description;
    document.getElementById(
      "iconWeather"
    ).src = `./assets/iconos/${data.weather[0].icon}.png`;
    document.getElementById("TempNow").innerHTML = `${Math.round(
      data.main.temp
    )}°C`;
    document.getElementById("TempMax").innerHTML = `${Math.round(
      data.main.temp_max
    )}°C`;

    document.getElementById("Humid").innerHTML = `${Math.round(
      data.main.humidity
    )}%`;

    document.getElementById("Feels").innerHTML = `${Math.round(
      data.main.feels_like
    )}°C`;

    document.getElementById("ciudad").innerHTML = `${data.name}`;

    const sunsetTime = formatGalicianTime(data.sys.sunset, lat, lon);
    document.getElementById("sunset").innerHTML = sunsetTime;

    const sunriseTime = formatGalicianTime(data.sys.sunrise, lat, lon);
    document.getElementById("sunrise").innerHTML = sunriseTime;

    document.getElementById("fecha").innerHTML = formattedDate(new Date());
  } catch (error) {
    document.getElementById("error").innerHTML = `
      <span style="color:red">Network error: ${error.message}</span>
    `;
  }
  // Add this at the end:
  updateIconGradient();

  setInterval(updateIconGradient, 3000000);
}

// 2 - PRONOSTICO

async function obtenerPronostico(lat, lon) {
  const URL_API_FORECAST = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${APIKEY}&units=metric&lang=gl`;
  try {
    const response = await fetch(URL_API_FORECAST);
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error ao obter datos do clima", error);
    return null;
  }
}

window.onload = function () {
  const params = new URLSearchParams(window.location.search);
  let lat = params.get("lat");
  let lon = params.get("lon");

  if (!lat || !lon) {
    lat = 42.61;
    lon = -8.79;
  }

  actualizarPronostico(lat, lon);
};
async function actualizarPronostico(lat, lon) {
  const dataPronostico = await obtenerPronostico(lat, lon);

  if (dataPronostico) {
    const forecastContainer = document.getElementById("forecastContainer");
    const pronosticoContainer = forecastContainer.querySelector(
      ".pronosticoContainer"
    );

    // Clear previous forecast
    pronosticoContainer.innerHTML = "";

    // Show forecast for next 24 hours
    const forecastsToShow = dataPronostico.list.slice(0, 8);

    forecastsToShow.forEach((element) => {
      const forecastCard = document.createElement("div");
      forecastCard.className = "forecast__card";

      const date = new Date(element.dt * 1000);
      const hours = date.getHours().toString().padStart(2, "0");

      forecastCard.innerHTML = `
        <h4 class="forecast__hora">${hours}h</h4>
        <img class="forecast__icono" 
             src="assets/iconos/${element.weather[0].icon}.png" 
             alt="${element.weather[0].description}" />
        <p class="forecast__temperatura">${Math.round(element.main.temp)}ºC</p>
      `;

      pronosticoContainer.appendChild(forecastCard);
    });
  }

  // Update current weather
  updateWeather(lat, lon);
}

function updateIconGradient() {
  const iconElement = document.querySelector(".icon__weather");
  if (!iconElement) return;

  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const dayPercentage = ((hours * 60 + minutes) / 1440) * 100;
  const gradientPosition = dayPercentage * 0.8; // Scale to 80% of gradient

  iconElement.style.backgroundPosition = `${gradientPosition}% 0%`;

  console.log(
    `Icon gradient: ${hours}:${minutes} → ${gradientPosition.toFixed(1)}%`
  );
}
