// ========================================
// SHARE WEATHER - WEATHIE V2.0
// ========================================

class ShareWeather {
    constructor() {
        this.currentWeatherData = null;
    }

    setWeatherData(data) {
        this.currentWeatherData = data;
    }

    async shareWeather() {
        if (!this.currentWeatherData) {
            showNotification('No weather data to share', 'error');
            return;
        }

        const shareData = this.prepareShareData();

        // Check if Web Share API is supported
        if (navigator.share) {
            try {
                await navigator.share({
                    title: shareData.title,
                    text: shareData.text,
                    url: window.location.href
                });
                showNotification('Weather shared successfully!', 'success');
            } catch (error) {
                if (error.name !== 'AbortError') {
                    // Fallback to copy to clipboard
                    this.copyToClipboard(shareData.text);
                }
            }
        } else {
            // Fallback: Copy to clipboard
            this.copyToClipboard(shareData.text);
        }
    }

    prepareShareData() {
        const data = this.currentWeatherData;
        const temp = data.main.temp.toFixed(1);
        const feelsLike = data.main.feels_like.toFixed(1);
        const description = data.weather[0].description;
        const location = `${data.name}, ${data.sys.country}`;
        const humidity = data.main.humidity;
        const windSpeed = data.wind.speed.toFixed(1);

        const title = `Weather in ${location}`;
        const text = `🌤️ Weather in ${location}

🌡️ Temperature: ${temp}°C (feels like ${feelsLike}°C)
☁️ Conditions: ${description.charAt(0).toUpperCase() + description.slice(1)}
💧 Humidity: ${humidity}%
💨 Wind: ${windSpeed} km/h

Powered by Weathie ⚡`;

        return { title, text };
    }

    async generateWeatherCard() {
        if (!this.currentWeatherData) {
            showNotification('No weather data available', 'error');
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = 1200;
        canvas.height = 630;
        const ctx = canvas.getContext('2d');

        // Get current theme
        const theme = themeManager.getCurrentTheme();
        const isDark = theme === 'dark';

        // Background gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        if (isDark) {
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(0.5, '#16213e');
            gradient.addColorStop(1, '#0f3460');
        } else {
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(0.5, '#764ba2');
            gradient.addColorStop(1, '#f093fb');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Semi-transparent overlay
        ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const data = this.currentWeatherData;
        const textColor = isDark ? '#ffffff' : '#ffffff';

        // Location
        ctx.fillStyle = textColor;
        ctx.font = 'bold 60px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${data.name}, ${data.sys.country}`, canvas.width / 2, 120);

        // Temperature
        ctx.font = 'bold 180px Inter, Arial, sans-serif';
        const temp = data.main.temp.toFixed(1);
        ctx.fillText(`${temp}°C`, canvas.width / 2, 320);

        // Weather description
        ctx.font = '48px Inter, Arial, sans-serif';
        const description = data.weather[0].description;
        ctx.fillText(description.charAt(0).toUpperCase() + description.slice(1), canvas.width / 2, 400);

        // Details
        ctx.font = '36px Inter, Arial, sans-serif';
        ctx.textAlign = 'left';
        const leftX = 150;
        const rightX = canvas.width / 2 + 50;
        const detailsY = 500;

        ctx.fillText(`💧 Humidity: ${data.main.humidity}%`, leftX, detailsY);
        ctx.fillText(`💨 Wind: ${data.wind.speed.toFixed(1)} km/h`, rightX, detailsY);
        ctx.fillText(`🌡️ Feels like: ${data.main.feels_like.toFixed(1)}°C`, leftX, detailsY + 50);
        ctx.fillText(`👁️ Visibility: ${(data.visibility / 1000).toFixed(1)} km`, rightX, detailsY + 50);

        // Branding
        ctx.font = 'bold 32px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.8)';
        ctx.fillText('Weathie ⚡', canvas.width / 2, canvas.height - 40);

        return canvas;
    }

    async downloadWeatherCard() {
        try {
            const canvas = await this.generateWeatherCard();

            // Convert to blob
            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                const location = `${this.currentWeatherData.name}_${this.currentWeatherData.sys.country}`;
                link.download = `weather_${location}_${Date.now()}.png`;
                link.href = url;
                link.click();
                URL.revokeObjectURL(url);

                showNotification('Weather card downloaded!', 'success');
            }, 'image/png');
        } catch (error) {
            console.error('Error generating weather card:', error);
            showNotification('Failed to generate weather card', 'error');
        }
    }

    copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Weather info copied to clipboard!', 'success');
            }).catch(() => {
                this.fallbackCopyToClipboard(text);
            });
        } else {
            this.fallbackCopyToClipboard(text);
        }
    }

    fallbackCopyToClipboard(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();

        try {
            document.execCommand('copy');
            showNotification('Weather info copied to clipboard!', 'success');
        } catch (error) {
            showNotification('Failed to copy to clipboard', 'error');
        }

        document.body.removeChild(textarea);
    }
}

// Initialize share weather
const shareWeather = new ShareWeather();

// Integrate with existing weather display
const originalDisplayForShare = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    if (originalDisplayForShare) {
        originalDisplayForShare(data);
    }

    // Store weather data for sharing
    shareWeather.setWeatherData(data);
};

// Share button handler
function shareCurrentWeather() {
    shareWeather.shareWeather();
}

// Download card handler
function downloadWeatherCard() {
    shareWeather.downloadWeatherCard();
}

console.log('Share Weather loaded');
