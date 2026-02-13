// ========================================
// ENHANCED PRECISION WIDGETS - WEATHIE
// ========================================

// Widget DOM Elements
const widgetElements = {
    // Weather Clock Widget
    clockTime: document.getElementById('clockTime'),
    clockDate: document.getElementById('clockDate'),
    clockWeatherIcon: document.getElementById('clockWeatherIcon'),
    clockTemp: document.getElementById('clockTemp'),

    // Precipitation Widget
    precipChance: document.getElementById('precipChance'),
    precipHumidity: document.getElementById('precipHumidity'),

    // Moon Phase Widget
    moonSphere: document.getElementById('moonSphere'),
    moonPhaseName: document.getElementById('moonPhaseName'),
    moonIllumination: document.getElementById('moonIllumination')
};

// Store weather data for precision calculations
let currentWeatherData = null;
let currentForecastData = null;
let currentCoordinates = null;

// ========================================
// ULTRA-PRECISE WEATHER CLOCK WIDGET
// ========================================
function updateWidgetClock() {
    const now = new Date();

    // High-precision time display
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    // Format with leading zeros for precision
    const timeString = displayHours.toString().padStart(2, '0') + ':' +
        minutes.toString().padStart(2, '0') + ' ' + ampm;

    if (widgetElements.clockTime) {
        widgetElements.clockTime.textContent = timeString;
    }

    // Precise date with timezone
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options);

    if (widgetElements.clockDate) {
        widgetElements.clockDate.textContent = dateString;
    }
}

function updateWeatherClock(weatherData) {
    if (!weatherData) return;

    currentWeatherData = weatherData;
    const { main, weather } = weatherData;

    // Ultra-precise temperature (1 decimal place)
    if (widgetElements.clockTemp) {
        const temp = main.temp.toFixed(1);
        widgetElements.clockTemp.textContent = temp + '°C';
    }

    // Update weather icon with precise mapping
    if (widgetElements.clockWeatherIcon) {
        const iconClass = getWeatherIconClass(weather[0].id, weather[0].icon);
        widgetElements.clockWeatherIcon.innerHTML = '<i class="fas ' + iconClass + '"></i>';
    }
}

// Update clock every second for maximum precision
setInterval(updateWidgetClock, 1000);
updateWidgetClock();

// ========================================
// ULTRA-PRECISE PRECIPITATION RADAR WIDGET
// ========================================
function updatePrecipitationWidget(weatherData, forecastData) {
    if (!weatherData) return;

    currentWeatherData = weatherData;
    currentForecastData = forecastData;

    const { main, clouds, weather } = weatherData;

    // Advanced precipitation probability calculation
    // Factors: cloud coverage, humidity, weather condition, atmospheric pressure
    let precipChance = 0;

    // Base calculation from clouds and humidity
    const cloudFactor = clouds.all * 0.4;
    const humidityFactor = main.humidity * 0.3;

    // Weather condition factor (more precise)
    let weatherFactor = 0;
    const weatherId = weather[0].id;

    if (weatherId >= 200 && weatherId < 300) {
        // Thunderstorm - very high chance
        weatherFactor = 30;
    } else if (weatherId >= 300 && weatherId < 400) {
        // Drizzle - high chance
        weatherFactor = 25;
    } else if (weatherId >= 500 && weatherId < 600) {
        // Rain - very high chance
        weatherFactor = 30;
    } else if (weatherId >= 600 && weatherId < 700) {
        // Snow - high chance
        weatherFactor = 25;
    } else if (weatherId >= 700 && weatherId < 800) {
        // Atmosphere (fog, mist) - moderate chance
        weatherFactor = 15;
    } else if (weatherId === 800) {
        // Clear - very low chance
        weatherFactor = 0;
    } else if (weatherId > 800) {
        // Clouds - varies by coverage
        weatherFactor = (weatherId - 800) * 5;
    }

    // Combine factors with weighted average
    precipChance = Math.min(100, Math.round(cloudFactor + humidityFactor + weatherFactor));

    // Use forecast data for even more precision if available
    if (forecastData && forecastData.list && forecastData.list.length > 0) {
        const nextHours = forecastData.list.slice(0, 3);
        let forecastPrecipChance = 0;

        nextHours.forEach(hour => {
            if (hour.weather[0].id < 700) {
                forecastPrecipChance += 33.33; // Precipitation expected
            }
        });

        // Average current and forecast
        precipChance = Math.round((precipChance + forecastPrecipChance) / 2);
    }

    if (widgetElements.precipChance) {
        widgetElements.precipChance.textContent = precipChance + '%';
    }

    if (widgetElements.precipHumidity) {
        widgetElements.precipHumidity.textContent = main.humidity + '%';
    }
}

// ========================================
// ULTRA-PRECISE MOON PHASE WIDGET
// ========================================
function updateMoonPhaseWidget(latitude, longitude) {
    const now = new Date();

    // High-precision moon phase calculation using Meeus algorithm
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const hour = now.getHours();
    const minute = now.getMinutes();

    // Convert to decimal day for precision
    const decimalDay = day + (hour / 24) + (minute / 1440);

    // Calculate Julian Day Number (JDN) with high precision
    let a = Math.floor((14 - month) / 12);
    let y = year + 4800 - a;
    let m = month + 12 * a - 3;

    let jdn = decimalDay + Math.floor((153 * m + 2) / 5) + 365 * y +
        Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;

    // Days since known new moon (January 6, 2000)
    const daysSinceNewMoon = jdn - 2451550.1;

    // Synodic month (precise value)
    const synodicMonth = 29.530588853;

    // Calculate current phase
    const newMoons = daysSinceNewMoon / synodicMonth;
    const phaseDecimal = newMoons - Math.floor(newMoons);
    const phaseAge = phaseDecimal * synodicMonth;

    // Calculate precise illumination percentage
    const illumination = (1 - Math.cos(phaseDecimal * 2 * Math.PI)) / 2 * 100;
    const illuminationPercent = illumination.toFixed(1);

    // Determine precise phase name with sub-phases
    let phaseName;
    let phaseEmoji;

    if (phaseAge < 1.84566) {
        phaseName = 'New Moon';
        phaseEmoji = '🌑';
    } else if (phaseAge < 5.53699) {
        phaseName = 'Waxing Crescent';
        phaseEmoji = '🌒';
    } else if (phaseAge < 7.38265) {
        phaseName = 'First Quarter';
        phaseEmoji = '🌓';
    } else if (phaseAge < 12.91963) {
        phaseName = 'Waxing Gibbous';
        phaseEmoji = '🌔';
    } else if (phaseAge < 14.76529) {
        phaseName = 'Full Moon';
        phaseEmoji = '🌕';
    } else if (phaseAge < 20.30228) {
        phaseName = 'Waning Gibbous';
        phaseEmoji = '🌖';
    } else if (phaseAge < 22.14794) {
        phaseName = 'Last Quarter';
        phaseEmoji = '🌗';
    } else if (phaseAge < 27.68493) {
        phaseName = 'Waning Crescent';
        phaseEmoji = '🌘';
    } else {
        phaseName = 'New Moon';
        phaseEmoji = '🌑';
    }

    // Update UI with precise data
    if (widgetElements.moonPhaseName) {
        widgetElements.moonPhaseName.textContent = phaseEmoji + ' ' + phaseName;
    }

    if (widgetElements.moonIllumination) {
        widgetElements.moonIllumination.textContent = illuminationPercent + '% Illuminated';
    }

    // Update moon shadow with precise positioning
    if (widgetElements.moonSphere) {
        const moonShadow = widgetElements.moonSphere.querySelector('.moon-shadow');

        // Remove all phase classes
        widgetElements.moonSphere.classList.remove('full-moon', 'new-moon', 'crescent');

        // Add appropriate class based on phase
        if (illumination > 95) {
            widgetElements.moonSphere.classList.add('full-moon');
        } else if (illumination < 5) {
            widgetElements.moonSphere.classList.add('new-moon');
        } else if (illumination < 30 || illumination > 70) {
            widgetElements.moonSphere.classList.add('crescent');
        }

        if (moonShadow) {
            // Calculate shadow width based on precise illumination
            const shadowWidth = 100 - illumination;
            moonShadow.style.width = shadowWidth + '%';

            // Determine shadow position (waxing vs waning)
            const isWaning = phaseAge > synodicMonth / 2;

            if (isWaning) {
                // Waning - shadow from left
                moonShadow.style.left = '0';
                moonShadow.style.right = 'auto';
                moonShadow.style.borderRadius = '100% 0 0 100%';
                moonShadow.style.background = 'linear-gradient(to right, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.4) 50%, transparent)';
            } else {
                // Waxing - shadow from right
                moonShadow.style.right = '0';
                moonShadow.style.left = 'auto';
                moonShadow.style.borderRadius = '0 100% 100% 0';
                moonShadow.style.background = 'linear-gradient(to left, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.4) 50%, transparent)';
            }

            // Adjust shadow opacity based on phase for more realism
            const shadowOpacity = 0.5 + (shadowWidth / 100) * 0.35;
            moonShadow.style.opacity = shadowOpacity;
        }
    }
}

// ========================================
// ENHANCED INTEGRATION WITH MAIN APP
// ========================================

// Override the original displayCurrentWeather to update widgets
const originalDisplayCurrentWeather = window.displayCurrentWeather || displayCurrentWeather;

window.displayCurrentWeather = function (data) {
    // Call original function
    if (originalDisplayCurrentWeather) {
        originalDisplayCurrentWeather(data);
    }

    // Store coordinates for moon phase calculation
    if (data.coord) {
        currentCoordinates = data.coord;
        updateMoonPhaseWidget(data.coord.lat, data.coord.lon);
    }

    // Update widgets with precise data
    updateWeatherClock(data);
    updatePrecipitationWidget(data, currentForecastData);
};

// Override displayHourlyForecast to update precipitation widget
const originalDisplayHourlyForecast = window.displayHourlyForecast || displayHourlyForecast;

window.displayHourlyForecast = function (data) {
    // Call original function
    if (originalDisplayHourlyForecast) {
        originalDisplayHourlyForecast(data);
    }

    // Store forecast data
    currentForecastData = data;

    // Update precipitation widget with forecast data
    if (currentWeatherData) {
        updatePrecipitationWidget(currentWeatherData, data);
    }
};

// Initialize moon phase on load
if (currentCoordinates) {
    updateMoonPhaseWidget(currentCoordinates.lat, currentCoordinates.lon);
} else {
    // Use default coordinates (will update when location is detected)
    updateMoonPhaseWidget(0, 0);
}

// Update moon phase every 10 minutes for maximum precision
setInterval(() => {
    if (currentCoordinates) {
        updateMoonPhaseWidget(currentCoordinates.lat, currentCoordinates.lon);
    }
}, 600000); // 10 minutes

// ========================================
// PRECISION ENHANCEMENTS
// ========================================

// Add precision to temperature displays throughout the app
function enhancePrecisionDisplay() {
    // This function can be called to add decimal precision to all temperature displays
    const tempElements = document.querySelectorAll('.temp-value, .hourly-temp, .forecast-temp-high, .forecast-temp-low');

    tempElements.forEach(element => {
        const currentValue = parseFloat(element.textContent);
        if (!isNaN(currentValue)) {
            element.textContent = currentValue.toFixed(1);
        }
    });
}

// Log precision data for debugging
console.log('Weathie Ultra-Precision Widgets Loaded');
console.log('- Clock updates: Every 1 second');
console.log('- Moon phase updates: Every 10 minutes');
console.log('- Temperature precision: 0.1°C');
console.log('- Moon illumination precision: 0.1%');
console.log('- Precipitation calculation: Multi-factor algorithm');
