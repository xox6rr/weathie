// ========================================
// DYNAMIC BACKGROUND MANAGER - WEATHIE V2.0
// ========================================

class DynamicBackgroundManager {
    constructor() {
        this.currentWeather = null;
        this.currentTime = null;
    }

    updateBackground(weatherMain, weatherId, timezone = 0) {
        // Determine time of day
        const now = new Date();
        const utcHours = now.getUTCHours();
        const localHours = (utcHours + (timezone / 3600)) % 24;

        let timeOfDay;
        if (localHours >= 5 && localHours < 7) {
            timeOfDay = 'sunrise';
        } else if (localHours >= 7 && localHours < 17) {
            timeOfDay = 'day';
        } else if (localHours >= 17 && localHours < 19) {
            timeOfDay = 'sunset';
        } else {
            timeOfDay = 'night';
        }

        // Determine weather category
        let weatherCategory;
        if (weatherId >= 200 && weatherId < 300) {
            weatherCategory = 'thunderstorm';
        } else if (weatherId >= 300 && weatherId < 600) {
            weatherCategory = 'rain';
        } else if (weatherId >= 600 && weatherId < 700) {
            weatherCategory = 'snow';
        } else if (weatherId >= 700 && weatherId < 800) {
            weatherCategory = weatherMain.toLowerCase();
        } else if (weatherId === 800) {
            weatherCategory = 'clear';
        } else {
            weatherCategory = 'clouds';
        }

        // Apply data attributes to HTML element
        document.documentElement.setAttribute('data-weather', weatherCategory);
        document.documentElement.setAttribute('data-time', timeOfDay);

        this.currentWeather = weatherCategory;
        this.currentTime = timeOfDay;
    }

    getCurrentWeather() {
        return this.currentWeather;
    }

    getCurrentTime() {
        return this.currentTime;
    }
}

// Initialize background manager
const dynamicBackgroundManager = new DynamicBackgroundManager();

// Integrate with existing weather display
const originalDisplayForBackground = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    if (originalDisplayForBackground) {
        originalDisplayForBackground(data);
    }

    // Update dynamic background
    dynamicBackgroundManager.updateBackground(
        data.weather[0].main,
        data.weather[0].id,
        data.timezone
    );
};

console.log('Dynamic Background Manager loaded');
