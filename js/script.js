
const WEATHER_CODES = {
  0: { label: "Ciel dégagé", icon: "☀️" },
  1: { label: "Plutôt dégagé", icon: "🌤️" },
  2: { label: "Partiellement nuageux", icon: "⛅" },
  3: { label: "Couvert", icon: "☁️" },
  45: { label: "Brouillard", icon: "🌫️" },
  48: { label: "Brouillard givrant", icon: "🌫️" },
  51: { label: "Bruine légère", icon: "🌦️" },
  53: { label: "Bruine", icon: "🌦️" },
  55: { label: "Bruine forte", icon: "🌦️" },
  56: { label: "Bruine verglaçante", icon: "🌧️" },
  57: { label: "Bruine verglaçante", icon: "🌧️" },
  61: { label: "Pluie légère", icon: "🌧️" },
  63: { label: "Pluie", icon: "🌧️" },
  65: { label: "Pluie forte", icon: "🌧️" },
  66: { label: "Pluie verglaçante", icon: "🌧️" },
  67: { label: "Pluie verglaçante", icon: "🌧️" },
  71: { label: "Neige légère", icon: "🌨️" },
  73: { label: "Neige", icon: "🌨️" },
  75: { label: "Neige forte", icon: "❄️" },
  77: { label: "Grains de neige", icon: "🌨️" },
  80: { label: "Averses légères", icon: "🌦️" },
  81: { label: "Averses", icon: "🌧️" },
  82: { label: "Averses violentes", icon: "⛈️" },
  85: { label: "Averses de neige", icon: "🌨️" },
  86: { label: "Fortes averses de neige", icon: "❄️" },
  95: { label: "Orage", icon: "⛈️" },
  96: { label: "Orage avec grêle", icon: "⛈️" },
  99: { label: "Orage avec forte grêle", icon: "⛈️" },
};

const url = "https://geocoding-api.open-meteo.com/v1/search?name=";

const form = document.getElementById("search-form");
const city = document.getElementById("city");
const messageErreur = document.getElementById("message-erreur");
const loading = document.getElementById("loading");
const card = document.getElementById("Weather-card");
const forecastWeatre = document.getElementById("forecast-weather");
const Btn = document.getElementById("btn");

let lastCity = "";

async function getData(cityName) {
  try {
    const response = await fetch(
      `${url}${encodeURIComponent(cityName)}&countryCode=MA&language=fr&count=10`
    );

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      card.textContent = "";
      forecastWeatre.textContent = "";
      messageErreur.textContent = "Ville introuvable !";
      return;
    }

    const latitude = data.results[0].latitude;
    const longitude = data.results[0].longitude;

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&wind_speed_unit=kmh&daily=temperature_2m_min,temperature_2m_max,weather_code&forecast_days=7&timezone=auto`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error(`Weather status: ${weatherResponse.status}`);
    }

    const weatherData = await weatherResponse.json();

    // Prévisions des 14 jours
    const daily = weatherData.daily;
    const dates = daily.time;
    const minTemp = daily.temperature_2m_min;
    const maxTemp = daily.temperature_2m_max;
    const codes = daily.weather_code;

    const weatherObjet = dates.map((date, index) => {
      const dateFormated = new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long"
      });

      return {
        date: date,
        min: minTemp[index],
        max: maxTemp[index],
        code: codes[index],
        dateFormatted: dateFormated
      };
    });

    forecastWeatre.textContent = "";

    const forecastCards = weatherObjet.map((day) => {
      const forecastCard = document.createElement("div");


      forecastCard.className =
        "bg-blue-500 rounded-2xl shadow-lg p-5 border-2 border-white text-center text-white hover:shadow-xl transition duration-300";

      const weather = WEATHER_CODES[day.code] || {
        icon: "🌡️",
        label: "Donnée indisponible"
      };

      const date = document.createElement("p");
      date.textContent = day.dateFormatted;
      date.className = "font-bold text-lg capitalize mb-4";
      forecastCard.appendChild(date);

      const icon = document.createElement("p");
      icon.textContent = weather.icon;
      icon.className = "text-5xl mb-3";
      forecastCard.appendChild(icon);

      const description = document.createElement("p");
      description.textContent = weather.label;
      description.className = "text-sm text-blue-100 mb-4";
      forecastCard.appendChild(description);

      const temperatures = document.createElement("div");
      temperatures.className = "flex justify-around border-t border-white border-opacity-20 pt-4";

      const min = document.createElement("p");
      min.textContent = `↓ ${day.min ?? "—"}°C`;
      min.className = "font-semibold";
      temperatures.appendChild(min);

      const max = document.createElement("p");
      max.textContent = `↑ ${day.max ?? "—"}°C`;
      max.className = "font-semibold";
      temperatures.appendChild(max);

      forecastCard.appendChild(temperatures);

      return forecastCard;
    });

    forecastCards.forEach((forecastCard) => {
      forecastWeatre.appendChild(forecastCard);
    });

    // Météo actuelle
    const current = weatherData.current;
    const temperature = current.temperature_2m;
    const humidity = current.relative_humidity_2m;
    const weatherCode = current.weather_code;
    const windSpeed = current.wind_speed_10m;

    const weather = WEATHER_CODES[weatherCode] || {
      icon: "🌡️",
      label: "Donnée indisponible"
    };

    card.textContent = "";

    const ville = document.createElement("p");
    ville.textContent = `📍 ${cityName}`;
    ville.className = "text-xl font-semibold text-blue-100 mb-5";
    card.appendChild(ville);

    const title = document.createElement("h2");
    title.textContent = "Météo actuelle";
    title.className = "text-2xl font-bold mb-5";
    card.appendChild(title);

    const icon = document.createElement("p");
    icon.textContent = weather.icon;
    icon.className = "text-7xl mb-3";
    card.appendChild(icon);

    const temp = document.createElement("p");
    temp.textContent = `${temperature}°C`;
    temp.className = "text-6xl font-extrabold mb-3";
    card.appendChild(temp);

    const description = document.createElement("p");
    description.textContent = weather.label;
    description.className = "text-xl text-blue-100 mb-8";
    card.appendChild(description);

    const infos = document.createElement("div");
    infos.className = "grid grid-cols-1 sm:grid-cols-3 gap-4";

    const humidityInfo = document.createElement("div");
    humidityInfo.className = "weather-info rounded-xl p-4";
    humidityInfo.innerHTML = `
      <p class="text-2xl mb-2">💧</p>
      <p class="text-sm text-blue-100">Humidité</p>
      <p class="text-xl font-bold">${humidity}%</p>
    `;

    const windInfo = document.createElement("div");
    windInfo.className = "weather-info rounded-xl p-4";
    windInfo.innerHTML = `
      <p class="text-2xl mb-2">💨</p>
      <p class="text-sm text-blue-100">Vent</p>
      <p class="text-xl font-bold">${windSpeed} km/h</p>
    `;

    const tempInfo = document.createElement("div");
    tempInfo.className = "weather-info rounded-xl p-4";
    tempInfo.innerHTML = `
      <p class="text-2xl mb-2">🌡️</p>
      <p class="text-sm text-blue-100">Température</p>
      <p class="text-xl font-bold">${temperature}°C</p>
    `;

    infos.append(humidityInfo, windInfo, tempInfo);
    card.appendChild(infos);

  } catch (err) {
    console.error(err.message);

    if (err.message.includes("429")) {
      messageErreur.textContent =
        "Limite de requêtes atteinte. Réessayez plus tard.";
    } else if (err instanceof TypeError) {
      messageErreur.textContent =
        "Problème de connexion. Vérifiez votre réseau.";
    } else {
      messageErreur.textContent =
        "Le service météo est indisponible. Réessayez plus tard.";
    }

    Btn.hidden = false;

  } finally {
    loading.hidden = true;
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const cityName = city.value.trim();

  if (cityName === "") {
    messageErreur.textContent = "Entrez une ville.";
    return;
  }

  lastCity = cityName;
  messageErreur.textContent = "";
  Btn.hidden = true;
  loading.hidden = false;

  getData(cityName);
});


Btn.addEventListener("click", function () {
  if (!lastCity) return;

  messageErreur.textContent = "";
  Btn.hidden = true;
  loading.hidden = false;

  getData(lastCity);
});
