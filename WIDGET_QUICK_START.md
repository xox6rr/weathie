# 🚀 Quick Setup: Widgets & Permissions

## Step 1: Rebuild the App

```bash
# Open Android Studio
npx cap open android
```

In Android Studio:
1. **Build** → **Rebuild Project**
2. **Run** → **Run 'app'**
3. Install on your phone

## Step 2: Grant Permissions

When the app opens:
1. **Allow location access** when prompted
2. Select **"Allow all the time"** for best widget experience
3. Or select **"Allow only while using the app"** for basic use

## Step 3: Add Widget

### Home Screen:
1. **Long press** on home screen
2. Tap **"Widgets"**
3. Find **"Weather 3D"**
4. **Drag** to your home screen
5. Done! Widget will update automatically

### Lock Screen (Android 13+):
1. **Settings** → **Lock screen**
2. **Add widgets**
3. Select **"Weather 3D"**
4. Position and enjoy!

## What You Get

✅ **Beautiful gradient widget** with real-time weather
✅ **Auto-updates** every 30 minutes
✅ **Works on home & lock screen**
✅ **Tap to open** full app
✅ **Proper location permissions**
✅ **Minimal battery usage**

## Features

### Widget Shows:
- 🌡️ Temperature (large, bold)
- 🏙️ City name
- ☁️ Weather description
- 💧 Humidity
- 🌬️ Wind speed
- ⏰ Last update time

### Permissions:
- 📍 Fine location (GPS)
- 📍 Coarse location (Network)
- 📍 Background location (for widgets)

## Troubleshooting

**Widget not updating?**
- Check location permissions
- Ensure internet is connected
- Try removing and re-adding widget

**Location not working?**
- Enable location services in Settings
- Grant permissions when app asks
- Make sure GPS is ON

**Widget shows "Loading..."?**
- Wait 30 seconds for first update
- Check internet connection
- Verify location permissions

## Files Modified

✅ `AndroidManifest.xml` - Added permissions & widget receiver
✅ `script.js` - Added Capacitor Geolocation
✅ `WeatherWidgetProvider.java` - Widget logic
✅ `weather_widget.xml` - Widget layout
✅ `strings.xml` - Updated app name

## Ready to Go!

Your weather app now has:
- 🎨 Beautiful widgets
- 📍 Proper permissions
- 🔄 Auto-updates
- 🔒 Lock screen support

**Rebuild, install, and enjoy!** 🌤️✨
