# 🌤️ Weathie - Premium 3D Weather Application

A stunning, feature-rich 3D weather application with glassmorphism design, real-time data, comprehensive weather information, and premium 3D widgets.

## ✨ Features

### 🎨 Premium 3D Design
- **Glassmorphism UI** - Modern frosted glass effect with backdrop blur
- **Animated Gradient Background** - Dynamic color-shifting backgrounds that change based on weather conditions
- **3D Weather Icons** - Floating, rotating weather icons with depth effects
- **Particle Animation System** - Beautiful floating particles in the background
- **Smooth Micro-animations** - Every interaction feels premium and responsive
- **Mobile-First Responsive Design** - Perfect on all devices from phones to desktops

### 🌡️ Complete Weather Data
- **Current Weather** - Real-time temperature, conditions, and "feels like" temperature
- **5-Day Forecast** - Extended forecast with high/low temperatures and conditions
- **Hourly Forecast** - 24-hour forecast in 3-hour intervals
- **Weather Descriptions** - Detailed weather condition descriptions

### 📊 Advanced Metrics
- **UV Index** - With safety recommendations and visual indicator
- **Air Quality Index (AQI)** - Real-time air quality with PM2.5, PM10, O₃, and NO₂ levels
- **Humidity** - Current humidity percentage
- **Wind Speed & Direction** - With interactive compass showing wind direction
- **Wind Gusts** - Peak wind speed information
- **Atmospheric Pressure** - Current pressure in hPa
- **Visibility** - How far you can see in kilometers

### 🌅 Sun & Moon
- **Sunrise & Sunset Times** - Precise times with visual arc indicator
- **Sun Position Tracker** - Animated arc showing current sun position
- **Dynamic Backgrounds** - Different gradients for day, night, and various weather conditions

### 📱 Mobile Optimization
- **Touch-Friendly** - Large touch targets and swipeable forecast cards
- **Responsive Layout** - Adapts perfectly to any screen size
- **Optimized Performance** - Reduced particles and animations on mobile for smooth performance
- **PWA Support** - Can be installed as a standalone app on mobile devices

### 🎯 User Experience
- **Geolocation** - Automatic weather detection using your location
- **City Search** - Search for any city worldwide
- **Loading States** - Beautiful loading animations
- **Error Handling** - Graceful error messages
- **Auto-Updates** - Timestamp showing last data update

### 🎲 Premium 3D Widgets
- **Weather Clock Widget** - Real-time clock with current weather icon and temperature
- **Precipitation Radar Widget** - Animated radar showing precipitation chance and humidity
- **Moon Phase Widget** - 3D moon visualization with current phase and illumination percentage
- **Translucent Glassmorphism** - All widgets feature premium glass effects with 3D transforms
- **Real-time Updates** - Widgets update automatically with live weather data

## 🚀 How to Use

### Method 1: Direct Open (Easiest)
1. Double-click `index.html` to open in your default browser
2. Click "Use My Location" or search for a city
3. Enjoy your premium weather experience!

### Method 2: Local Server (Recommended for Development)
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open: `http://localhost:8000`

### Method 3: Live Server (VS Code)
1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Select "Open with Live Server"

## 🔑 API Configuration

The app uses OpenWeatherMap API. The current API key is included, but you can replace it with your own:

1. Get a free API key from [OpenWeatherMap](https://openweathermap.org/api)
2. Open `script.js`
3. Replace the `API_KEY` constant at the top:
```javascript
const API_KEY = "your_api_key_here";
```

## 📱 Progressive Web App (PWA)

This app can be installed on your device:

### On Mobile (Android/iOS):
1. Open the app in your browser
2. Tap the browser menu (⋮ or share icon)
3. Select "Add to Home Screen" or "Install App"
4. The app will appear on your home screen like a native app!

### On Desktop (Chrome/Edge):
1. Look for the install icon (⊕) in the address bar
2. Click it and confirm installation
3. The app will open in its own window

## 🎨 Design Features

### Color Schemes
- **Clear Day**: Warm orange/yellow gradient
- **Clear Night**: Deep purple/indigo gradient
- **Rainy**: Blue-grey gradient
- **Snowy**: Light blue gradient
- **Cloudy**: Purple gradient
- **Thunderstorm**: Dark purple gradient
- **Foggy**: Grey gradient

### Animations
- Gradient shifting background (15s cycle)
- Floating particles
- 3D icon rotation and floating
- Hover effects on all interactive elements
- Smooth transitions throughout

### Responsive Breakpoints
- **Desktop**: > 1400px (full features)
- **Laptop**: 768px - 1400px (optimized layout)
- **Tablet**: 480px - 768px (2-column grids)
- **Mobile**: < 480px (single column, optimized touch)

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Advanced styling with:
  - CSS Grid & Flexbox
  - CSS Variables (Custom Properties)
  - Backdrop Filter (glassmorphism)
  - CSS Animations & Transforms
  - Media Queries
- **JavaScript (ES6+)** - Modern JavaScript with:
  - Async/Await
  - Fetch API
  - DOM Manipulation
  - Geolocation API
- **Font Awesome 6** - Premium icons
- **Google Fonts (Inter)** - Modern typography
- **OpenWeatherMap API** - Weather data

## 📊 API Endpoints Used

1. **Current Weather**: `/weather`
2. **5-Day Forecast**: `/forecast`
3. **Air Quality**: `/air_pollution`

## 🌟 Key Improvements Over Basic Weather Apps

1. **3D Visual Effects** - Not just flat design
2. **Comprehensive Data** - UV, AQI, wind compass, sun times
3. **Dynamic Backgrounds** - Changes with weather conditions
4. **Particle System** - Atmospheric background effects
5. **Hourly + Daily Forecasts** - Both short and long-term planning
6. **Mobile-Optimized** - Works perfectly on phones
7. **PWA Support** - Installable like a native app
8. **Accessibility** - Semantic HTML and proper ARIA labels
9. **Performance** - Optimized animations and reduced motion support
10. **Professional Design** - Premium aesthetics that wow users

## 📁 File Structure

```
weather app/
├── index.html          # Main HTML structure
├── style.css           # All styles and animations
├── script.js           # JavaScript functionality
├── manifest.json       # PWA configuration
└── icon-512.png        # App icon
```

## 🎯 Browser Support

- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Customization

### Change Colors
Edit CSS variables in `style.css`:
```css
:root {
    --primary: #6366f1;
    --secondary: #8b5cf6;
    --accent: #ec4899;
    /* ... more variables */
}
```

### Modify Particle Count
In `script.js`, find the `createParticles()` function:
```javascript
const particleCount = window.innerWidth < 768 ? 20 : 40;
```

### Adjust Animation Speed
In `style.css`, modify animation durations:
```css
animation: gradientShift 15s ease infinite;
```

## 🐛 Troubleshooting

### Weather data not loading?
- Check your internet connection
- Verify the API key is valid
- Check browser console for errors

### Geolocation not working?
- Ensure you've granted location permissions
- Use HTTPS or localhost (required for geolocation)

### Animations laggy on mobile?
- The app automatically reduces particles on mobile
- Try closing other browser tabs
- Update your browser to the latest version

## 📝 Credits

- **Developer**: Priyam
- **Weather Data**: OpenWeatherMap API
- **Icons**: Font Awesome
- **Fonts**: Google Fonts (Inter)

## 📄 License

This project is open source and available for personal and commercial use.

---

## 🎉 Enjoy Your Premium Weather Experience!

Made with ❤️ by Priyam | © 2025
