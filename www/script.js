// ========================================
// PREMIUM 3D WEATHER APP - JAVASCRIPT
// ========================================

// API Configuration
const API_KEY = "a650a6c79e96d9cf6cbbc8f6c8cf8e8f";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Initialize Weather Effects Manager
let weatherEffects;
if (typeof WeatherEffects !== 'undefined') {
  weatherEffects = new WeatherEffects();
}

// DOM Elements
const elements = {
  // Forms & Inputs
  weatherForm: document.getElementById("weatherForm"),
  cityInput: document.getElementById("cityInput"),
  useLocationBtn: document.getElementById("useLocationBtn"),

  // Containers
  loadingContainer: document.getElementById("loadingContainer"),
  weatherContainer: document.getElementById("weatherContainer"),
  particlesContainer: document.getElementById("particlesContainer"),

  // Current Weather
  cityName: document.getElementById("cityName"),
  currentDate: document.getElementById("currentDate"),
  currentLocation: document.getElementById("currentLocation"),
  tempValue: document.getElementById("tempValue"),
  weatherDescription: document.getElementById("weatherDescription"),
  feelsLike: document.getElementById("feelsLike"),
  weatherIcon3D: document.getElementById("weatherIcon3D"),

  // Quick Stats
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),

  // Additional Info
  sunrise: document.getElementById("sunrise"),
  sunset: document.getElementById("sunset"),
  sunIndicator: document.getElementById("sunIndicator"),
  uvValue: document.getElementById("uvValue"),
  uvFill: document.getElementById("uvFill"),
  uvDescription: document.getElementById("uvDescription"),
  aqiValue: document.getElementById("aqiValue"),
  aqiDescription: document.getElementById("aqiDescription"),
  aqiComponents: document.getElementById("aqiComponents"),
  windDirection: document.getElementById("windDirection"),
  windGust: document.getElementById("windGust"),
  compassArrow: document.getElementById("compassArrow"),

  // Forecasts
  hourlyForecast: document.getElementById("hourlyForecast"),
  forecastGrid: document.getElementById("forecastGrid"),

  // Footer
  lastUpdated: document.getElementById("lastUpdated")
};

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
  createParticles();
  updateDateTime();
  setInterval(updateDateTime, 60000); // Update every minute
});

async function initializeApp() {
  // Event Listeners
  elements.weatherForm.addEventListener("submit", handleSearch);
  elements.useLocationBtn.addEventListener("click", handleGeolocation);

  // Request location permissions on mobile
  if (typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform()) {
    try {
      const { Geolocation } = await import('@capacitor/geolocation');

      // Check and request permissions
      const permissionStatus = await Geolocation.checkPermissions();

      if (permissionStatus.location !== 'granted') {
        const requestResult = await Geolocation.requestPermissions();

        if (requestResult.location === 'granted') {
          // Permission granted, get location
          handleGeolocationCapacitor();
        }
      } else {
        // Already have permission
        handleGeolocationCapacitor();
      }
    } catch (error) {
      console.log('Geolocation permission error:', error);
      // Fallback to browser geolocation
      if (navigator.geolocation) {
        handleGeolocation();
      }
    }
  } else {
    // Web browser - use standard geolocation
    if (navigator.geolocation) {
      handleGeolocation();
    }
  }
}

// ========================================
// PARTICLE ANIMATION BACKGROUND
// ========================================
function createParticles() {
  // Significantly reduce particles for better mobile performance
  const particleCount = window.innerWidth < 768 ? 8 : 15;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";

    // Smaller particles for better performance
    const size = Math.random() * 40 + 15;
    const startX = Math.random() * window.innerWidth;
    const duration = Math.random() * 12 + 18; // Slower, smoother animation
    const delay = Math.random() * 8;

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${startX}px`;
    particle.style.bottom = `-${size}px`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    // Use will-change for better performance
    particle.style.willChange = 'transform';

    elements.particlesContainer.appendChild(particle);
  }
}

// ========================================
// DATE & TIME UPDATES
// ========================================
function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
  elements.lastUpdated.textContent = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

// ========================================
// SEARCH HANDLER
// ========================================
async function handleSearch(e) {
  e.preventDefault();
  const city = elements.cityInput.value.trim();

  if (!city) {
    showNotification("Please enter a city name", "error");
    return;
  }

  await fetchWeatherData(city);
}

// ========================================
// GEOLOCATION HANDLER
// ========================================
function handleGeolocation() {
  if (!navigator.geolocation) {
    showNotification("Geolocation is not supported by your browser", "error");
    return;
  }

  showLoading(true);
  elements.currentLocation.textContent = "Detecting location...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      await fetchWeatherByCoords(latitude, longitude);
    },
    (error) => {
      showLoading(false);
      elements.currentLocation.textContent = "Location unavailable";
      showNotification("Unable to retrieve your location", "error");
      console.error("Geolocation error:", error);
    }
  );
}

// Capacitor Geolocation Handler (for native apps)
async function handleGeolocationCapacitor() {
  try {
    const { Geolocation } = await import('@capacitor/geolocation');

    showLoading(true);
    elements.currentLocation.textContent = "Detecting location...";

    const coordinates = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    });

    const { latitude, longitude } = coordinates.coords;
    await fetchWeatherByCoords(latitude, longitude);
  } catch (error) {
    showLoading(false);
    elements.currentLocation.textContent = "Location unavailable";
    showNotification("Unable to retrieve your location", "error");
    console.error("Capacitor Geolocation error:", error);
  }
}

// ========================================
// FETCH WEATHER DATA
// ========================================
async function fetchWeatherData(city) {
  showLoading(true);

  try {
    // Fetch current weather
    const currentResponse = await fetch(
      `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    if (!currentResponse.ok) {
      throw new Error(currentResponse.status === 404 ? "City not found" : "Failed to fetch weather data");
    }

    const currentData = await currentResponse.json();

    // Fetch forecast data
    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    const forecastData = await forecastResponse.json();

    // Fetch air quality data
    const { coord } = currentData;
    const aqiResponse = await fetch(
      `${BASE_URL}/air_pollution?lat=${coord.lat}&lon=${coord.lon}&appid=${API_KEY}`
    );

    const aqiData = await aqiResponse.json();

    // Display all data
    displayCurrentWeather(currentData);
    displayHourlyForecast(forecastData);
    displayFiveDayForecast(forecastData);
    displayAirQuality(aqiData);

    elements.currentLocation.textContent = `${currentData.name}, ${currentData.sys.country}`;
    showLoading(false);
    updateDateTime();

  } catch (error) {
    showLoading(false);
    showNotification(error.message, "error");
    console.error("Error fetching weather:", error);
  }
}

async function fetchWeatherByCoords(lat, lon) {
  showLoading(true);

  try {
    // Fetch current weather
    const currentResponse = await fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );

    const currentData = await currentResponse.json();

    // Fetch forecast data
    const forecastResponse = await fetch(
      `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );

    const forecastData = await forecastResponse.json();

    // Fetch air quality data
    const aqiResponse = await fetch(
      `${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
    );

    const aqiData = await aqiResponse.json();

    // Display all data
    displayCurrentWeather(currentData);
    displayHourlyForecast(forecastData);
    displayFiveDayForecast(forecastData);
    displayAirQuality(aqiData);

    elements.currentLocation.textContent = `${currentData.name}, ${currentData.sys.country}`;
    elements.cityInput.value = currentData.name;
    showLoading(false);
    updateDateTime();

  } catch (error) {
    showLoading(false);
    showNotification("Failed to fetch weather data", "error");
    console.error("Error fetching weather:", error);
  }
}

// ========================================
// DISPLAY CURRENT WEATHER
// ========================================
function displayCurrentWeather(data) {
  const { main, weather, wind, visibility, sys, clouds } = data;

  // Main info with enhanced precision
  elements.cityName.textContent = data.name;
  // Display temperature with 1 decimal place for precision
  elements.tempValue.textContent = main.temp.toFixed(1);
  elements.weatherDescription.textContent = weather[0].description;
  // Feels like temperature with 1 decimal place
  elements.feelsLike.textContent = `Feels like ${main.feels_like.toFixed(1)}°C`;

  // Weather icon
  updateWeatherIcon(weather[0].id, weather[0].icon);

  // Quick stats with enhanced precision
  elements.humidity.textContent = `${main.humidity.toFixed(1)}%`;
  // Wind speed with 2 decimal places for precision
  elements.windSpeed.textContent = `${(wind.speed * 3.6).toFixed(2)} km/h`;
  // Pressure with 1 decimal place
  elements.pressure.textContent = `${main.pressure.toFixed(1)} hPa`;
  // Visibility with 2 decimal places
  elements.visibility.textContent = `${(visibility / 1000).toFixed(2)} km`;

  // Sun times
  displaySunTimes(sys.sunrise, sys.sunset, data.timezone);

  // Wind details
  displayWindDetails(wind);

  // UV Index (simulated based on time and weather)
  displayUVIndex(weather[0].id, sys.sunrise, sys.sunset, data.timezone);

  // Update background based on weather
  updateBackgroundWeather(weather[0].id, weather[0].icon);
}

// ========================================
// WEATHER ICON MAPPING
// ========================================
function updateWeatherIcon(weatherId, iconCode) {
  const iconMap = {
    // Thunderstorm
    2: "fa-cloud-bolt",
    // Drizzle
    3: "fa-cloud-rain",
    // Rain
    5: weatherId === 511 ? "fa-snowflake" : "fa-cloud-showers-heavy",
    // Snow
    6: "fa-snowflake",
    // Atmosphere (fog, mist, etc.)
    7: "fa-smog",
    // Clear
    800: iconCode.includes('n') ? "fa-moon" : "fa-sun",
    // Clouds
    80: weatherId === 801 ? "fa-cloud-sun" : weatherId === 802 ? "fa-cloud" : "fa-cloud"
  };

  const iconClass = iconMap[weatherId] || iconMap[Math.floor(weatherId / 100)] || "fa-cloud-sun";
  elements.weatherIcon3D.innerHTML = `<i class="fas ${iconClass}"></i>`;
}

// ========================================
// HOURLY FORECAST
// ========================================
function displayHourlyForecast(data) {
  elements.hourlyForecast.innerHTML = "";

  // Show next 24 hours (8 items, 3-hour intervals)
  const hourlyData = data.list.slice(0, 8);

  hourlyData.forEach(item => {
    const time = new Date(item.dt * 1000);
    const hour = time.getHours();
    const timeString = hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`;

    const iconClass = getWeatherIconClass(item.weather[0].id, item.weather[0].icon);

    const hourlyItem = document.createElement("div");
    hourlyItem.className = "hourly-item";
    hourlyItem.innerHTML = `
            <div class="hourly-time">${timeString}</div>
            <i class="fas ${iconClass} hourly-icon"></i>
            <div class="hourly-temp">${item.main.temp.toFixed(1)}°</div>
            <div class="hourly-desc">${item.weather[0].main}</div>
        `;

    elements.hourlyForecast.appendChild(hourlyItem);
  });
}

// ========================================
// 5-DAY FORECAST
// ========================================
function displayFiveDayForecast(data) {
  elements.forecastGrid.innerHTML = "";

  // Group by day and get one forecast per day (around noon)
  const dailyForecasts = {};

  data.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toDateString();

    // Get forecast around noon (12:00)
    if (!dailyForecasts[dateKey] || Math.abs(date.getHours() - 12) < Math.abs(new Date(dailyForecasts[dateKey].dt * 1000).getHours() - 12)) {
      dailyForecasts[dateKey] = item;
    }
  });

  // Get first 5 days
  const forecasts = Object.values(dailyForecasts).slice(0, 5);

  forecasts.forEach((item, index) => {
    const date = new Date(item.dt * 1000);
    const dayName = index === 0 ? "Today" : date.toLocaleDateString('en-US', { weekday: 'long' });
    const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const iconClass = getWeatherIconClass(item.weather[0].id, item.weather[0].icon);

    const forecastCard = document.createElement("div");
    forecastCard.className = "forecast-card";
    forecastCard.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-date">${dateString}</div>
            <i class="fas ${iconClass} forecast-icon"></i>
            <div class="forecast-temps">
                <span class="forecast-temp-high">${item.main.temp_max.toFixed(1)}°</span>
                <span class="forecast-temp-low">${item.main.temp_min.toFixed(1)}°</span>
            </div>
            <div class="forecast-desc">${item.weather[0].description}</div>
            <div class="forecast-details">
                <div><i class="fas fa-droplet"></i> ${item.main.humidity.toFixed(1)}%</div>
                <div><i class="fas fa-wind"></i> ${(item.wind.speed * 3.6).toFixed(2)} km/h</div>
            </div>
        `;

    elements.forecastGrid.appendChild(forecastCard);
  });
}

// ========================================
// SUN TIMES
// ========================================
function displaySunTimes(sunriseTimestamp, sunsetTimestamp, timezone) {
  const sunrise = new Date((sunriseTimestamp + timezone) * 1000);
  const sunset = new Date((sunsetTimestamp + timezone) * 1000);

  elements.sunrise.textContent = sunrise.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  });

  elements.sunset.textContent = sunset.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  });

  // Calculate sun position for arc indicator
  const now = Date.now() / 1000;
  const sunriseTime = sunriseTimestamp;
  const sunsetTime = sunsetTimestamp;
  const dayDuration = sunsetTime - sunriseTime;
  const currentProgress = (now - sunriseTime) / dayDuration;

  if (currentProgress >= 0 && currentProgress <= 1) {
    const angle = currentProgress * 180;
    const x = 50 + 40 * Math.cos((angle - 90) * Math.PI / 180);
    const y = 100 - 40 * Math.sin((angle - 90) * Math.PI / 180);
    elements.sunIndicator.style.left = `${x}%`;
    elements.sunIndicator.style.bottom = `${y}%`;
  } else if (currentProgress < 0) {
    elements.sunIndicator.style.left = "10%";
    elements.sunIndicator.style.bottom = "0%";
  } else {
    elements.sunIndicator.style.left = "90%";
    elements.sunIndicator.style.bottom = "0%";
  }
}

// ========================================
// UV INDEX
// ========================================
function displayUVIndex(weatherId, sunrise, sunset, timezone) {
  // Simulate UV index based on time and weather
  const now = Date.now() / 1000;
  const isDaytime = now > sunrise && now < sunset;

  let uvIndex = 0;

  if (isDaytime) {
    // Peak UV at solar noon
    const solarNoon = (sunrise + sunset) / 2;
    const timeSinceNoon = Math.abs(now - solarNoon);
    const maxUV = weatherId >= 800 ? 8 : weatherId >= 700 ? 3 : weatherId >= 600 ? 2 : 5;
    uvIndex = Math.max(0, maxUV - (timeSinceNoon / 3600) * 2);
  }

  uvIndex = Math.round(uvIndex);

  elements.uvValue.textContent = uvIndex;
  elements.uvFill.style.width = `${(uvIndex / 11) * 100}%`;

  const uvLevels = [
    { max: 2, text: "Low - No protection needed", color: "#10b981" },
    { max: 5, text: "Moderate - Seek shade during midday", color: "#f59e0b" },
    { max: 7, text: "High - Protection essential", color: "#f97316" },
    { max: 10, text: "Very High - Extra protection needed", color: "#ef4444" },
    { max: 11, text: "Extreme - Avoid sun exposure", color: "#991b1b" }
  ];

  const level = uvLevels.find(l => uvIndex <= l.max) || uvLevels[uvLevels.length - 1];
  elements.uvDescription.textContent = level.text;
  elements.uvFill.style.background = level.color;
}

// ========================================
// AIR QUALITY
// ========================================
function displayAirQuality(data) {
  if (!data.list || data.list.length === 0) {
    elements.aqiValue.textContent = "N/A";
    elements.aqiDescription.textContent = "Data unavailable";
    return;
  }

  const aqi = data.list[0].main.aqi;
  const components = data.list[0].components;

  const aqiLevels = [
    { level: 1, text: "Good", desc: "Air quality is satisfactory", color: "#10b981" },
    { level: 2, text: "Fair", desc: "Acceptable air quality", color: "#84cc16" },
    { level: 3, text: "Moderate", desc: "Sensitive groups may be affected", color: "#f59e0b" },
    { level: 4, text: "Poor", desc: "Health effects for everyone", color: "#f97316" },
    { level: 5, text: "Very Poor", desc: "Serious health effects", color: "#ef4444" }
  ];

  const currentLevel = aqiLevels[aqi - 1] || aqiLevels[0];

  elements.aqiValue.textContent = currentLevel.text;
  elements.aqiValue.style.color = currentLevel.color;
  elements.aqiDescription.textContent = currentLevel.desc;

  // Display components
  elements.aqiComponents.innerHTML = `
        <div class="aqi-component">PM2.5: ${components.pm2_5?.toFixed(1) || 'N/A'}</div>
        <div class="aqi-component">PM10: ${components.pm10?.toFixed(1) || 'N/A'}</div>
        <div class="aqi-component">O₃: ${components.o3?.toFixed(1) || 'N/A'}</div>
        <div class="aqi-component">NO₂: ${components.no2?.toFixed(1) || 'N/A'}</div>
    `;
}

// ========================================
// WIND DETAILS
// ========================================
function displayWindDetails(wind) {
  const degrees = wind.deg || 0;
  // Enhanced precision: 2 decimal places for wind speed
  const speed = (wind.speed * 3.6).toFixed(2);
  const gust = wind.gust ? (wind.gust * 3.6).toFixed(2) : speed;

  // Rotate compass arrow with precise degree
  elements.compassArrow.style.transform = `rotate(${degrees}deg)`;

  // Get precise direction name (16-point compass)
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round(degrees / 22.5) % 16;
  const direction = directions[index];

  // Display with precise degree (1 decimal)
  elements.windDirection.textContent = `${direction} (${degrees.toFixed(1)}°)`;
  elements.windGust.textContent = `Gust: ${gust} km/h`;
}

// ========================================
// HELPER FUNCTIONS
// ========================================
function getWeatherIconClass(weatherId, iconCode) {
  const iconMap = {
    2: "fa-cloud-bolt",
    3: "fa-cloud-rain",
    5: weatherId === 511 ? "fa-snowflake" : "fa-cloud-showers-heavy",
    6: "fa-snowflake",
    7: "fa-smog",
    800: iconCode.includes('n') ? "fa-moon" : "fa-sun",
    801: "fa-cloud-sun",
    802: "fa-cloud",
    803: "fa-cloud",
    804: "fa-cloud"
  };

  return iconMap[weatherId] || iconMap[Math.floor(weatherId / 100)] || "fa-cloud-sun";
}

function updateBackgroundWeather(weatherId, iconCode) {
  const body = document.body;

  // Different gradients based on weather
  if (weatherId >= 200 && weatherId < 300) {
    // Thunderstorm - dark purple
    body.style.background = "linear-gradient(135deg, #2d1b69 0%, #5a3d8a 50%, #8b5cf6 100%)";
  } else if (weatherId >= 300 && weatherId < 600) {
    // Rain - blue grey
    body.style.background = "linear-gradient(135deg, #4a5568 0%, #667eea 50%, #764ba2 100%)";
  } else if (weatherId >= 600 && weatherId < 700) {
    // Snow - light blue
    body.style.background = "linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)";
  } else if (weatherId >= 700 && weatherId < 800) {
    // Atmosphere - grey
    body.style.background = "linear-gradient(135deg, #6b7280 0%, #9ca3af 50%, #d1d5db 100%)";
  } else if (weatherId === 800) {
    // Clear - sunny or night
    if (iconCode.includes('n')) {
      body.style.background = "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)";
    } else {
      body.style.background = "linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #f97316 100%)";
    }
  } else {
    // Clouds - default
    body.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)";
  }

  body.style.backgroundSize = "400% 400%";
  body.style.animation = "gradientShift 15s ease infinite";

  // Apply weather effects
  if (weatherEffects) {
    const isNight = iconCode.includes('n');
    weatherEffects.applyWeatherEffect(weatherId, isNight);
    weatherEffects.optimizeForMobile();
  }
}

function showLoading(show) {
  if (show) {
    elements.loadingContainer.classList.add("active");
    elements.weatherContainer.classList.remove("active");
  } else {
    elements.loadingContainer.classList.remove("active");
    elements.weatherContainer.classList.add("active");
  }
}

function showNotification(message, type = "info") {
  // Simple alert for now - can be enhanced with custom notification UI
  alert(message);
}

// ========================================
// SERVICE WORKER (PWA Support)
// ========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('[PWA] Service Worker registered successfully:', registration.scope);
      })
      .catch((error) => {
        console.log('[PWA] Service Worker registration failed:', error);
      });

    console.log('Weather App 3D loaded successfully');
  });
}
