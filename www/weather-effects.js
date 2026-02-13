// ========================================
// WEATHER EFFECTS MANAGER
// Dynamic weather-based visual effects
// ========================================

class WeatherEffects {
    constructor() {
        this.effectsContainer = null;
        this.currentEffect = null;
        this.init();
    }

    init() {
        // Create effects container if it doesn't exist
        if (!document.getElementById('weatherEffects')) {
            this.effectsContainer = document.createElement('div');
            this.effectsContainer.id = 'weatherEffects';
            this.effectsContainer.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 1;
                overflow: hidden;
            `;
            document.body.insertBefore(this.effectsContainer, document.body.firstChild);
        } else {
            this.effectsContainer = document.getElementById('weatherEffects');
        }
    }

    // Clear all effects
    clearEffects() {
        if (this.effectsContainer) {
            this.effectsContainer.innerHTML = '';
        }
        this.currentEffect = null;
    }

    // Apply effect based on weather condition ID
    applyWeatherEffect(weatherId, isNight = false) {
        this.clearEffects();

        // Reduce effects on mobile for better performance
        const isMobile = window.innerWidth < 768;
        const mobileReduction = isMobile ? 0.4 : 1; // 40% on mobile

        // Thunderstorm
        if (weatherId >= 200 && weatherId < 300) {
            this.createRainEffect(Math.floor(20 * mobileReduction));
            this.createLightningEffect();
        }
        // Drizzle
        else if (weatherId >= 300 && weatherId < 400) {
            this.createRainEffect(Math.floor(10 * mobileReduction));
        }
        // Rain
        else if (weatherId >= 500 && weatherId < 600) {
            if (weatherId === 511) {
                this.createSnowEffect(Math.floor(12 * mobileReduction)); // Freezing rain as snow
            } else {
                this.createRainEffect(Math.floor((weatherId >= 520 ? 25 : 15) * mobileReduction));
            }
        }
        // Snow
        else if (weatherId >= 600 && weatherId < 700) {
            this.createSnowEffect(Math.floor((weatherId >= 620 ? 25 : 15) * mobileReduction));
        }
        // Atmosphere (fog, mist, etc.)
        else if (weatherId >= 700 && weatherId < 800) {
            this.createFogEffect();
        }
        // Clear
        else if (weatherId === 800) {
            if (isNight) {
                this.createStarsEffect(Math.floor(30 * mobileReduction));
            } else {
                this.createSunRaysEffect();
            }
        }
        // Clouds
        else if (weatherId > 800) {
            const cloudCount = weatherId === 801 ? 2 : weatherId === 802 ? 3 : 5;
            this.createCloudEffect(Math.floor(cloudCount * mobileReduction));
        }
    }

    // Create rain effect
    createRainEffect(dropCount = 25) {
        this.currentEffect = 'rain';

        for (let i = 0; i < dropCount; i++) {
            const drop = document.createElement('div');
            drop.className = 'raindrop';
            drop.style.cssText = `
                position: absolute;
                width: 2px;
                height: ${Math.random() * 30 + 40}px;
                background: linear-gradient(to bottom, transparent, rgba(174, 194, 224, 0.7));
                left: ${Math.random() * 100}%;
                top: ${Math.random() * -100}px;
                animation: fall ${Math.random() * 0.5 + 0.5}s linear infinite;
                animation-delay: ${Math.random() * 2}s;
            `;
            this.effectsContainer.appendChild(drop);
        }
    }

    // Create snow effect
    createSnowEffect(flakeCount = 25) {
        this.currentEffect = 'snow';

        for (let i = 0; i < flakeCount; i++) {
            const flake = document.createElement('div');
            flake.className = 'snowflake';
            const size = Math.random() * 5 + 3;
            flake.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: white;
                border-radius: 50%;
                opacity: ${Math.random() * 0.6 + 0.4};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * -100}px;
                animation: snowfall ${Math.random() * 3 + 3}s linear infinite;
                animation-delay: ${Math.random() * 3}s;
            `;
            this.effectsContainer.appendChild(flake);
        }
    }

    // Create cloud effect
    createCloudEffect(cloudCount = 5) {
        this.currentEffect = 'clouds';

        for (let i = 0; i < cloudCount; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud';
            const width = Math.random() * 100 + 100;
            const height = width * 0.6;
            cloud.style.cssText = `
                position: absolute;
                width: ${width}px;
                height: ${height}px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 100px;
                top: ${Math.random() * 40}%;
                left: ${Math.random() * -200}px;
                animation: cloudFloat ${Math.random() * 30 + 40}s linear infinite;
                animation-delay: ${Math.random() * 10}s;
            `;

            // Add cloud puffs
            const puff1 = document.createElement('div');
            puff1.style.cssText = `
                position: absolute;
                width: ${width * 0.5}px;
                height: ${width * 0.5}px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                top: -${height * 0.4}px;
                left: ${width * 0.1}px;
            `;

            const puff2 = document.createElement('div');
            puff2.style.cssText = `
                position: absolute;
                width: ${width * 0.6}px;
                height: ${width * 0.6}px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                top: -${height * 0.5}px;
                right: ${width * 0.1}px;
            `;

            cloud.appendChild(puff1);
            cloud.appendChild(puff2);
            this.effectsContainer.appendChild(cloud);
        }
    }

    // Create lightning effect
    createLightningEffect() {
        const lightning = document.createElement('div');
        lightning.className = 'lightning-effect';
        lightning.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 2;
            background: transparent;
            animation: lightning ${Math.random() * 3 + 4}s infinite;
        `;
        this.effectsContainer.appendChild(lightning);
    }

    // Create fog effect
    createFogEffect() {
        this.currentEffect = 'fog';

        for (let i = 0; i < 3; i++) {
            const fog = document.createElement('div');
            fog.className = 'fog-layer';
            fog.style.cssText = `
                position: absolute;
                bottom: 0;
                left: 0;
                width: 200%;
                height: ${Math.random() * 30 + 40}%;
                background: linear-gradient(to top, 
                    rgba(200, 200, 200, ${Math.random() * 0.3 + 0.2}), 
                    transparent);
                animation: fogMove ${Math.random() * 10 + 15}s ease-in-out infinite;
                animation-delay: ${i * 3}s;
            `;
            this.effectsContainer.appendChild(fog);
        }
    }

    // Create stars effect
    createStarsEffect(starCount = 50) {
        this.currentEffect = 'stars';

        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            const size = Math.random() * 2 + 1;
            star.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: white;
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: twinkle ${Math.random() * 2 + 2}s ease-in-out infinite;
                animation-delay: ${Math.random() * 3}s;
                box-shadow: 0 0 ${size * 2}px rgba(255, 255, 255, 0.8);
            `;
            this.effectsContainer.appendChild(star);
        }
    }

    // Create sun rays effect
    createSunRaysEffect() {
        this.currentEffect = 'sunrays';

        const sunRays = document.createElement('div');
        sunRays.className = 'sun-rays-effect';
        sunRays.style.cssText = `
            position: fixed;
            top: 20%;
            right: 10%;
            width: 400px;
            height: 400px;
            pointer-events: none;
            z-index: 0;
            opacity: 0.3;
        `;

        const ray = document.createElement('div');
        ray.className = 'sun-ray';
        ray.style.cssText = `
            position: absolute;
            width: 100%;
            height: 100%;
            background: conic-gradient(
                from 0deg,
                transparent 0deg,
                rgba(255, 200, 0, 0.15) 10deg,
                transparent 20deg,
                transparent 40deg,
                rgba(255, 200, 0, 0.15) 50deg,
                transparent 60deg
            );
            animation: rotateSunRays 30s linear infinite;
        `;

        sunRays.appendChild(ray);
        this.effectsContainer.appendChild(sunRays);
    }

    // Reduce effects for mobile performance
    optimizeForMobile() {
        if (window.innerWidth < 768) {
            // Reduce particle count on mobile
            const elements = this.effectsContainer.children;
            const keepRatio = 0.5; // Keep 50% of effects

            for (let i = elements.length - 1; i >= 0; i--) {
                if (Math.random() > keepRatio) {
                    elements[i].remove();
                }
            }
        }
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to { transform: translateY(100vh); }
    }
    
    @keyframes snowfall {
        0% { transform: translateY(-10px) translateX(0); }
        100% { transform: translateY(100vh) translateX(100px); }
    }
    
    @keyframes cloudFloat {
        from { transform: translateX(-200px); }
        to { transform: translateX(calc(100vw + 200px)); }
    }
    
    @keyframes lightning {
        0%, 90%, 92%, 94%, 100% { background: transparent; }
        91%, 93% { background: rgba(255, 255, 255, 0.3); }
    }
    
    @keyframes fogMove {
        0%, 100% { opacity: 0.3; transform: translateX(0); }
        50% { opacity: 0.6; transform: translateX(50px); }
    }
    
    @keyframes twinkle {
        0%, 100% { opacity: 0.3; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.5); }
    }
    
    @keyframes rotateSunRays {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeatherEffects;
}
