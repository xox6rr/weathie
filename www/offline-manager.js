// ========================================
// OFFLINE MODE MANAGER - WEATHIE V2.0
// ========================================

class OfflineManager {
    constructor() {
        this.cacheKey = 'weathie_cached_weather';
        this.cacheTimeKey = 'weathie_cache_time';
        this.maxCacheAge = 30 * 60 * 1000; // 30 minutes

        this.init();
    }

    init() {
        // Listen for online/offline events
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());

        // Check initial status
        if (!navigator.onLine) {
            this.handleOffline();
        }
    }

    // Handle going offline
    handleOffline() {
        this.showOfflineIndicator();
        this.loadCachedData();
    }

    // Handle coming back online
    handleOnline() {
        this.hideOfflineIndicator();
        showNotification('Back online! Refreshing weather data...', 'success');

        // Refresh data if we have a location
        if (currentWeatherData) {
            fetchWeatherByCoords(currentWeatherData.coord.lat, currentWeatherData.coord.lon);
        }
    }

    // Cache weather data
    cacheWeatherData(data) {
        try {
            const cacheData = {
                weather: data,
                timestamp: Date.now()
            };
            localStorage.setItem(this.cacheKey, JSON.stringify(cacheData));
            localStorage.setItem(this.cacheTimeKey, Date.now().toString());
            return true;
        } catch (error) {
            console.error('Error caching weather data:', error);
            return false;
        }
    }

    // Load cached weather data
    loadCachedData() {
        try {
            const cached = localStorage.getItem(this.cacheKey);
            if (!cached) {
                this.showNoCacheMessage();
                return null;
            }

            const cacheData = JSON.parse(cached);
            const age = Date.now() - cacheData.timestamp;

            if (age > this.maxCacheAge) {
                this.showExpiredCacheMessage();
                return null;
            }

            // Display cached data
            if (cacheData.weather) {
                displayCurrentWeather(cacheData.weather);
                this.showCacheIndicator(cacheData.timestamp);
                return cacheData.weather;
            }

            return null;
        } catch (error) {
            console.error('Error loading cached data:', error);
            return null;
        }
    }

    // Get cache age in minutes
    getCacheAge() {
        const cacheTime = localStorage.getItem(this.cacheTimeKey);
        if (!cacheTime) return null;

        const age = Date.now() - parseInt(cacheTime);
        return Math.floor(age / 60000); // Convert to minutes
    }

    // Check if cache is valid
    isCacheValid() {
        const cacheTime = localStorage.getItem(this.cacheTimeKey);
        if (!cacheTime) return false;

        const age = Date.now() - parseInt(cacheTime);
        return age <= this.maxCacheAge;
    }

    // Show offline indicator
    showOfflineIndicator() {
        let indicator = document.getElementById('offlineIndicator');

        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'offlineIndicator';
            indicator.className = 'offline-indicator';
            indicator.innerHTML = `
        <i class="fas fa-wifi-slash"></i>
        <span>You're offline</span>
      `;
            document.body.appendChild(indicator);
        }

        setTimeout(() => indicator.classList.add('show'), 10);
    }

    // Hide offline indicator
    hideOfflineIndicator() {
        const indicator = document.getElementById('offlineIndicator');
        if (indicator) {
            indicator.classList.remove('show');
            setTimeout(() => indicator.remove(), 300);
        }
    }

    // Show cache indicator
    showCacheIndicator(timestamp) {
        const age = Math.floor((Date.now() - timestamp) / 60000);
        const ageText = age < 1 ? 'Just now' : age === 1 ? '1 minute ago' : `${age} minutes ago`;

        let indicator = document.getElementById('cacheIndicator');

        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'cacheIndicator';
            indicator.className = 'cache-indicator';
            document.body.appendChild(indicator);
        }

        indicator.innerHTML = `
      <i class="fas fa-clock"></i>
      <span>Showing cached data from ${ageText}</span>
    `;

        setTimeout(() => indicator.classList.add('show'), 10);
    }

    // Show no cache message
    showNoCacheMessage() {
        showNotification('No cached weather data available', 'info');
    }

    // Show expired cache message
    showExpiredCacheMessage() {
        showNotification('Cached data is too old. Please connect to internet.', 'info');
    }

    // Clear cache
    clearCache() {
        localStorage.removeItem(this.cacheKey);
        localStorage.removeItem(this.cacheTimeKey);
    }
}

// Initialize offline manager
const offlineManager = new OfflineManager();

// Intercept weather data fetching to cache it
const originalFetchWeatherByCoords = window.fetchWeatherByCoords;
if (originalFetchWeatherByCoords) {
    window.fetchWeatherByCoords = function (lat, lon) {
        if (!navigator.onLine) {
            offlineManager.loadCachedData();
            return;
        }

        // Call original function
        const result = originalFetchWeatherByCoords(lat, lon);

        // Cache the data when it arrives
        if (result && result.then) {
            result.then(data => {
                if (data) {
                    offlineManager.cacheWeatherData(data);
                }
            });
        }

        return result;
    };
}

// Override displayCurrentWeather to cache data
const originalDisplayCurrentWeatherForOffline = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    // Cache the data
    offlineManager.cacheWeatherData(data);

    // Call original function
    if (originalDisplayCurrentWeatherForOffline) {
        originalDisplayCurrentWeatherForOffline(data);
    }
};

console.log('Offline Manager loaded - Status:', navigator.onLine ? 'Online' : 'Offline');
