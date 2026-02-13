// ========================================
// LOCATIONS MANAGER - WEATHIE V2.0
// ========================================

class LocationsManager {
    constructor() {
        this.storageKey = 'weathie_saved_locations';
        this.maxLocations = 10;
        this.locations = this.loadLocations();
    }

    // Load saved locations from localStorage
    loadLocations() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading locations:', error);
            return [];
        }
    }

    // Save locations to localStorage
    saveLocations() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.locations));
            return true;
        } catch (error) {
            console.error('Error saving locations:', error);
            return false;
        }
    }

    // Add a new location
    addLocation(locationData) {
        // Check if location already exists
        const exists = this.locations.some(loc =>
            loc.name === locationData.name && loc.country === locationData.country
        );

        if (exists) {
            return { success: false, message: 'Location already saved' };
        }

        // Check max limit
        if (this.locations.length >= this.maxLocations) {
            return { success: false, message: `Maximum ${this.maxLocations} locations allowed` };
        }

        // Add location with timestamp
        const newLocation = {
            id: Date.now(),
            name: locationData.name,
            country: locationData.country,
            lat: locationData.lat,
            lon: locationData.lon,
            addedAt: new Date().toISOString()
        };

        this.locations.unshift(newLocation); // Add to beginning
        this.saveLocations();

        return { success: true, message: 'Location saved successfully', location: newLocation };
    }

    // Remove a location by ID
    removeLocation(locationId) {
        const initialLength = this.locations.length;
        this.locations = this.locations.filter(loc => loc.id !== locationId);

        if (this.locations.length < initialLength) {
            this.saveLocations();
            return { success: true, message: 'Location removed' };
        }

        return { success: false, message: 'Location not found' };
    }

    // Get all saved locations
    getAllLocations() {
        return this.locations;
    }

    // Clear all locations
    clearAll() {
        this.locations = [];
        this.saveLocations();
        return { success: true, message: 'All locations cleared' };
    }

    // Get location by ID
    getLocationById(locationId) {
        return this.locations.find(loc => loc.id === locationId);
    }

    // Check if location is saved
    isLocationSaved(name, country) {
        return this.locations.some(loc =>
            loc.name === name && loc.country === country
        );
    }
}

// Initialize locations manager
const locationsManager = new LocationsManager();

// ========================================
// UI FUNCTIONS FOR LOCATIONS
// ========================================

// Render saved locations dropdown
function renderSavedLocations() {
    const container = document.getElementById('savedLocationsContainer');
    if (!container) return;

    const locations = locationsManager.getAllLocations();

    if (locations.length === 0) {
        container.innerHTML = `
      <div class="no-locations">
        <i class="fas fa-map-marker-alt"></i>
        <p>No saved locations yet</p>
        <small>Search for a city and click the star to save it</small>
      </div>
    `;
        return;
    }

    const locationsHTML = locations.map(loc => `
    <div class="saved-location-item" data-location-id="${loc.id}">
      <div class="location-info" onclick="loadSavedLocation(${loc.id})">
        <i class="fas fa-map-marker-alt"></i>
        <div class="location-details">
          <div class="location-name">${loc.name}</div>
          <div class="location-country">${loc.country}</div>
        </div>
      </div>
      <button class="delete-location-btn" onclick="deleteSavedLocation(${loc.id})" title="Remove location">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `).join('');

    container.innerHTML = locationsHTML;
}

// Load a saved location
function loadSavedLocation(locationId) {
    const location = locationsManager.getLocationById(locationId);
    if (!location) return;

    // Fetch weather for this location
    fetchWeatherByCoords(location.lat, location.lon);

    // Close dropdown
    toggleSavedLocationsDropdown();
}

// Delete a saved location
function deleteSavedLocation(locationId) {
    const result = locationsManager.removeLocation(locationId);

    if (result.success) {
        renderSavedLocations();
        updateSaveLocationButton();
        showNotification('Location removed', 'success');
    }
}

// Toggle save/unsave current location
function toggleSaveCurrentLocation() {
    if (!currentWeatherData) {
        showNotification('No location to save', 'error');
        return;
    }

    const locationData = {
        name: currentWeatherData.name,
        country: currentWeatherData.sys.country,
        lat: currentWeatherData.coord.lat,
        lon: currentWeatherData.coord.lon
    };

    const isSaved = locationsManager.isLocationSaved(locationData.name, locationData.country);

    if (isSaved) {
        // Find and remove
        const location = locationsManager.getAllLocations().find(loc =>
            loc.name === locationData.name && loc.country === locationData.country
        );
        if (location) {
            locationsManager.removeLocation(location.id);
            showNotification('Location removed from saved', 'success');
        }
    } else {
        // Add new
        const result = locationsManager.addLocation(locationData);
        showNotification(result.message, result.success ? 'success' : 'error');
    }

    renderSavedLocations();
    updateSaveLocationButton();
}

// Update save location button state
function updateSaveLocationButton() {
    const saveBtn = document.getElementById('saveLocationBtn');
    if (!saveBtn || !currentWeatherData) return;

    const isSaved = locationsManager.isLocationSaved(
        currentWeatherData.name,
        currentWeatherData.sys.country
    );

    if (isSaved) {
        saveBtn.innerHTML = '<i class="fas fa-star"></i>';
        saveBtn.classList.add('saved');
        saveBtn.title = 'Remove from saved locations';
    } else {
        saveBtn.innerHTML = '<i class="far fa-star"></i>';
        saveBtn.classList.remove('saved');
        saveBtn.title = 'Save this location';
    }
}

// Toggle saved locations dropdown
function toggleSavedLocationsDropdown() {
    const dropdown = document.getElementById('savedLocationsDropdown');
    if (!dropdown) return;

    const isVisible = dropdown.classList.contains('show');

    if (isVisible) {
        dropdown.classList.remove('show');
    } else {
        renderSavedLocations();
        dropdown.classList.add('show');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('savedLocationsDropdown');
    const toggleBtn = document.getElementById('savedLocationsBtn');

    if (dropdown && !dropdown.contains(e.target) && e.target !== toggleBtn && !toggleBtn?.contains(e.target)) {
        dropdown.classList.remove('show');
    }
});

// Simple notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
    <span>${message}</span>
  `;

    document.body.appendChild(notification);

    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Store current weather data globally for location saving
let currentWeatherData = null;

// Update the original displayCurrentWeather to store data
const originalDisplayCurrentWeatherForLocations = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    currentWeatherData = data;

    if (originalDisplayCurrentWeatherForLocations) {
        originalDisplayCurrentWeatherForLocations(data);
    }

    updateSaveLocationButton();
};

console.log('Locations Manager loaded - Max locations:', locationsManager.maxLocations);
