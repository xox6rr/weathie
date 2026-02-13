// ========================================
// WEATHER ALERTS SYSTEM - WEATHIE V2.0
// ========================================

class WeatherAlertsSystem {
    constructor() {
        this.alerts = [];
        this.alertContainer = null;
        this.init();
    }

    init() {
        // Create alert container
        this.alertContainer = document.createElement('div');
        this.alertContainer.id = 'weatherAlertsContainer';
        this.alertContainer.className = 'weather-alerts-container';
        document.body.appendChild(this.alertContainer);
    }

    checkWeatherConditions(weatherData) {
        this.alerts = [];

        const { main, wind, weather } = weatherData;
        const temp = main.temp;
        const feelsLike = main.feels_like;
        const humidity = main.humidity;
        const windSpeed = wind.speed;
        const weatherId = weather[0].id;
        const weatherMain = weather[0].main;

        // Temperature Extremes
        if (temp < 0) {
            this.alerts.push({
                type: 'warning',
                icon: 'fa-temperature-low',
                title: 'Freezing Temperature',
                message: `Temperature is ${temp.toFixed(1)}°C. Dress warmly and be cautious of ice.`,
                severity: 'high'
            });
        } else if (temp > 35) {
            this.alerts.push({
                type: 'warning',
                icon: 'fa-temperature-high',
                title: 'Extreme Heat',
                message: `Temperature is ${temp.toFixed(1)}°C. Stay hydrated and avoid prolonged sun exposure.`,
                severity: 'high'
            });
        }

        // Feels Like Extreme
        if (feelsLike < -5) {
            this.alerts.push({
                type: 'caution',
                icon: 'fa-wind',
                title: 'Extreme Wind Chill',
                message: `Feels like ${feelsLike.toFixed(1)}°C. Frostbite risk is high.`,
                severity: 'medium'
            });
        } else if (feelsLike > 40) {
            this.alerts.push({
                type: 'caution',
                icon: 'fa-sun',
                title: 'Dangerous Heat Index',
                message: `Feels like ${feelsLike.toFixed(1)}°C. Heat exhaustion risk is high.`,
                severity: 'medium'
            });
        }

        // High Winds
        if (windSpeed > 50) {
            this.alerts.push({
                type: 'warning',
                icon: 'fa-wind',
                title: 'High Wind Warning',
                message: `Wind speed is ${windSpeed.toFixed(1)} km/h. Secure loose objects and avoid outdoor activities.`,
                severity: 'high'
            });
        } else if (windSpeed > 30) {
            this.alerts.push({
                type: 'info',
                icon: 'fa-wind',
                title: 'Windy Conditions',
                message: `Wind speed is ${windSpeed.toFixed(1)} km/h. Be cautious when driving.`,
                severity: 'low'
            });
        }

        // Severe Weather
        if (weatherId >= 200 && weatherId < 300) {
            this.alerts.push({
                type: 'danger',
                icon: 'fa-bolt',
                title: 'Thunderstorm Alert',
                message: 'Thunderstorm conditions detected. Seek shelter indoors and avoid open areas.',
                severity: 'critical'
            });
        }

        // Heavy Rain
        if (weatherId >= 500 && weatherId < 600) {
            const intensity = weatherId < 520 ? 'Moderate' : 'Heavy';
            this.alerts.push({
                type: 'info',
                icon: 'fa-cloud-rain',
                title: `${intensity} Rain`,
                message: 'Carry an umbrella and drive carefully. Roads may be slippery.',
                severity: 'low'
            });
        }

        // Snow
        if (weatherId >= 600 && weatherId < 700) {
            this.alerts.push({
                type: 'caution',
                icon: 'fa-snowflake',
                title: 'Snow Conditions',
                message: 'Snow is falling. Drive slowly and allow extra travel time.',
                severity: 'medium'
            });
        }

        // Poor Visibility
        if (weatherId >= 701 && weatherId < 800) {
            this.alerts.push({
                type: 'caution',
                icon: 'fa-smog',
                title: 'Reduced Visibility',
                message: `${weatherMain} conditions. Use headlights and drive carefully.`,
                severity: 'medium'
            });
        }

        // High Humidity
        if (humidity > 85) {
            this.alerts.push({
                type: 'info',
                icon: 'fa-droplet',
                title: 'High Humidity',
                message: `Humidity is ${humidity}%. Conditions may feel uncomfortable.`,
                severity: 'low'
            });
        }

        this.displayAlerts();
    }

    checkAirQuality(aqiData) {
        if (!aqiData || !aqiData.list || aqiData.list.length === 0) return;

        const aqi = aqiData.list[0].main.aqi;

        if (aqi >= 4) {
            this.alerts.push({
                type: 'danger',
                icon: 'fa-lungs',
                title: 'Poor Air Quality',
                message: 'Air quality is unhealthy. Limit outdoor activities and wear a mask if necessary.',
                severity: 'critical'
            });
        } else if (aqi === 3) {
            this.alerts.push({
                type: 'warning',
                icon: 'fa-lungs',
                title: 'Moderate Air Quality',
                message: 'Air quality is moderate. Sensitive individuals should limit prolonged outdoor activities.',
                severity: 'medium'
            });
        }

        this.displayAlerts();
    }

    displayAlerts() {
        if (this.alerts.length === 0) {
            this.alertContainer.innerHTML = '';
            this.alertContainer.classList.remove('show');
            return;
        }

        // Sort by severity
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        this.alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

        const alertsHTML = this.alerts.map(alert => `
      <div class="weather-alert alert-${alert.type}">
        <div class="alert-icon">
          <i class="fas ${alert.icon}"></i>
        </div>
        <div class="alert-content">
          <div class="alert-title">${alert.title}</div>
          <div class="alert-message">${alert.message}</div>
        </div>
        <button class="alert-close" onclick="weatherAlertsSystem.dismissAlert(this)">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `).join('');

        this.alertContainer.innerHTML = alertsHTML;
        this.alertContainer.classList.add('show');
    }

    dismissAlert(button) {
        const alert = button.closest('.weather-alert');
        alert.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            alert.remove();
            if (this.alertContainer.children.length === 0) {
                this.alertContainer.classList.remove('show');
            }
        }, 300);
    }

    clearAlerts() {
        this.alerts = [];
        this.alertContainer.innerHTML = '';
        this.alertContainer.classList.remove('show');
    }
}

// Initialize alerts system
const weatherAlertsSystem = new WeatherAlertsSystem();

// Integrate with existing weather display
const originalDisplayForAlerts = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    if (originalDisplayForAlerts) {
        originalDisplayForAlerts(data);
    }

    // Check for weather alerts
    weatherAlertsSystem.checkWeatherConditions(data);
};

// Integrate with air quality display
const originalDisplayAQI = window.displayAirQuality;
if (originalDisplayAQI) {
    window.displayAirQuality = function (data) {
        originalDisplayAQI(data);
        weatherAlertsSystem.checkAirQuality(data);
    };
}

console.log('Weather Alerts System loaded');
