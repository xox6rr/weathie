// ========================================
// WEATHER ANIMATION ENGINE - WEATHIE V2.0
// ========================================

class WeatherAnimationEngine {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.animationId = null;
        this.currentWeather = null;
        this.isActive = false;
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        this.init();
    }

    init() {
        // Create canvas element
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'weatherCanvas';
        this.canvas.className = 'weather-canvas';
        document.body.appendChild(this.canvas);

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        // Listen for window resize
        window.addEventListener('resize', () => this.resize());

        // Pause when tab is hidden (performance)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else if (this.currentWeather) {
                this.resume();
            }
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    updateWeather(weatherId, weatherMain) {
        this.currentWeather = { id: weatherId, main: weatherMain };
        this.stop();
        this.particles = [];

        // Determine animation type based on weather ID
        if (weatherId >= 200 && weatherId < 300) {
            // Thunderstorm
            this.createRainParticles(true);
            this.startLightning();
        } else if (weatherId >= 300 && weatherId < 400) {
            // Drizzle
            this.createRainParticles(false, 'light');
        } else if (weatherId >= 500 && weatherId < 600) {
            // Rain
            const intensity = weatherId < 520 ? 'medium' : 'heavy';
            this.createRainParticles(false, intensity);
        } else if (weatherId >= 600 && weatherId < 700) {
            // Snow
            const intensity = weatherId < 620 ? 'medium' : 'heavy';
            this.createSnowParticles(intensity);
        } else if (weatherId >= 701 && weatherId < 800) {
            // Fog/Mist - subtle effect
            this.createFogEffect();
        } else if (weatherId > 800) {
            // Clouds
            this.createCloudParticles();
        }

        if (this.particles.length > 0) {
            this.start();
        }
    }

    createRainParticles(hasThunder = false, intensity = 'medium') {
        const counts = {
            light: this.isMobile ? 50 : 100,
            medium: this.isMobile ? 100 : 200,
            heavy: this.isMobile ? 150 : 350
        };

        const count = counts[intensity] || counts.medium;

        for (let i = 0; i < count; i++) {
            this.particles.push(new RainDrop(this.canvas.width, this.canvas.height, intensity));
        }
    }

    createSnowParticles(intensity = 'medium') {
        const counts = {
            light: this.isMobile ? 40 : 80,
            medium: this.isMobile ? 80 : 150,
            heavy: this.isMobile ? 120 : 250
        };

        const count = counts[intensity] || counts.medium;

        for (let i = 0; i < count; i++) {
            this.particles.push(new SnowFlake(this.canvas.width, this.canvas.height, intensity));
        }
    }

    createCloudParticles() {
        // Subtle cloud movement effect
        const count = this.isMobile ? 3 : 5;
        for (let i = 0; i < count; i++) {
            this.particles.push(new Cloud(this.canvas.width, this.canvas.height));
        }
    }

    createFogEffect() {
        // Create fog layers
        const count = this.isMobile ? 2 : 4;
        for (let i = 0; i < count; i++) {
            this.particles.push(new FogLayer(this.canvas.width, this.canvas.height, i));
        }
    }

    startLightning() {
        // Random lightning flashes
        this.lightningInterval = setInterval(() => {
            if (Math.random() > 0.7) {
                this.flash();
            }
        }, 5000 + Math.random() * 10000);
    }

    flash() {
        const overlay = document.createElement('div');
        overlay.className = 'lightning-flash';
        document.body.appendChild(overlay);

        setTimeout(() => overlay.classList.add('active'), 10);
        setTimeout(() => {
            overlay.classList.remove('active');
            setTimeout(() => overlay.remove(), 200);
        }, 100);
    }

    animate() {
        if (!this.isActive) return;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw particles
        this.particles.forEach(particle => {
            particle.update(this.canvas.width, this.canvas.height);
            particle.draw(this.ctx);
        });

        // Request next frame
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    start() {
        if (this.isActive) return;
        this.isActive = true;
        this.animate();
    }

    pause() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    resume() {
        if (!this.isActive && this.particles.length > 0) {
            this.start();
        }
    }

    stop() {
        this.pause();
        if (this.lightningInterval) {
            clearInterval(this.lightningInterval);
        }
    }

    clear() {
        this.stop();
        this.particles = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

// ========================================
// RAIN DROP PARTICLE
// ========================================
class RainDrop {
    constructor(canvasWidth, canvasHeight, intensity = 'medium') {
        this.reset(canvasWidth, canvasHeight, intensity);
    }

    reset(canvasWidth, canvasHeight, intensity) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight - canvasHeight;

        const speeds = {
            light: { min: 8, max: 12 },
            medium: { min: 12, max: 18 },
            heavy: { min: 18, max: 25 }
        };

        const speed = speeds[intensity] || speeds.medium;
        this.speed = speed.min + Math.random() * (speed.max - speed.min);

        this.length = 10 + Math.random() * 15;
        this.opacity = 0.3 + Math.random() * 0.4;
        this.width = 1 + Math.random();
    }

    update(canvasWidth, canvasHeight) {
        this.y += this.speed;
        this.x += this.speed * 0.1; // Slight angle

        // Reset when off screen
        if (this.y > canvasHeight) {
            this.y = -this.length;
            this.x = Math.random() * canvasWidth;
        }
    }

    draw(ctx) {
        ctx.strokeStyle = `rgba(174, 194, 224, ${this.opacity})`;
        ctx.lineWidth = this.width;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.length * 0.1, this.y + this.length);
        ctx.stroke();
    }
}

// ========================================
// SNOW FLAKE PARTICLE
// ========================================
class SnowFlake {
    constructor(canvasWidth, canvasHeight, intensity = 'medium') {
        this.reset(canvasWidth, canvasHeight, intensity);
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = (Math.random() - 0.5) * 0.05;
    }

    reset(canvasWidth, canvasHeight, intensity) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight - canvasHeight;

        const speeds = {
            light: { min: 0.5, max: 1.5 },
            medium: { min: 1, max: 2.5 },
            heavy: { min: 2, max: 4 }
        };

        const speed = speeds[intensity] || speeds.medium;
        this.speed = speed.min + Math.random() * (speed.max - speed.min);

        this.size = 2 + Math.random() * 4;
        this.opacity = 0.5 + Math.random() * 0.5;
        this.drift = (Math.random() - 0.5) * 0.5;
    }

    update(canvasWidth, canvasHeight) {
        this.y += this.speed;
        this.x += this.drift + Math.sin(this.y * 0.01) * 0.5;
        this.angle += this.angleSpeed;

        // Reset when off screen
        if (this.y > canvasHeight) {
            this.y = -this.size;
            this.x = Math.random() * canvasWidth;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath();

        // Draw snowflake shape
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.moveTo(0, 0);
            ctx.lineTo(0, this.size);
        }

        ctx.fill();
        ctx.restore();
    }
}

// ========================================
// CLOUD PARTICLE
// ========================================
class Cloud {
    constructor(canvasWidth, canvasHeight) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * (canvasHeight * 0.3);
        this.width = 80 + Math.random() * 120;
        this.height = 40 + Math.random() * 60;
        this.speed = 0.2 + Math.random() * 0.5;
        this.opacity = 0.1 + Math.random() * 0.2;
    }

    update(canvasWidth, canvasHeight) {
        this.x += this.speed;

        // Loop around
        if (this.x > canvasWidth + this.width) {
            this.x = -this.width;
        }
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath();
        ctx.ellipse(this.x, this.y, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ========================================
// FOG LAYER
// ========================================
class FogLayer {
    constructor(canvasWidth, canvasHeight, index) {
        this.x = 0;
        this.y = canvasHeight * 0.3 + index * 100;
        this.width = canvasWidth;
        this.height = 150;
        this.speed = 0.1 + index * 0.05;
        this.opacity = 0.05 + index * 0.02;
        this.offset = 0;
    }

    update(canvasWidth, canvasHeight) {
        this.offset += this.speed;
        if (this.offset > canvasWidth) {
            this.offset = 0;
        }
    }

    draw(ctx) {
        const gradient = ctx.createLinearGradient(0, this.y, 0, this.y + this.height);
        gradient.addColorStop(0, `rgba(200, 200, 200, 0)`);
        gradient.addColorStop(0.5, `rgba(200, 200, 200, ${this.opacity})`);
        gradient.addColorStop(1, `rgba(200, 200, 200, 0)`);

        ctx.fillStyle = gradient;
        ctx.fillRect(this.offset - this.width, this.y, this.width * 2, this.height);
    }
}

// Initialize animation engine
const weatherAnimationEngine = new WeatherAnimationEngine();

// Integrate with existing weather display
const originalDisplayForAnimations = window.displayCurrentWeather;
window.displayCurrentWeather = function (data) {
    if (originalDisplayForAnimations) {
        originalDisplayForAnimations(data);
    }

    // Start weather animations
    weatherAnimationEngine.updateWeather(data.weather[0].id, data.weather[0].main);
};

console.log('Weather Animation Engine loaded');
