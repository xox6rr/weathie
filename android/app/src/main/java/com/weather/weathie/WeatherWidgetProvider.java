package com.weather.weathie;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import android.os.AsyncTask;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class WeatherWidgetProvider extends AppWidgetProvider {

    private static final String PREFS_NAME = "WeatherWidgetPrefs";
    private static final String PREF_CITY = "city";
    private static final String PREF_TEMP = "temperature";
    private static final String PREF_DESC = "description";
    private static final String PREF_HUMIDITY = "humidity";
    private static final String PREF_WIND = "wind";
    private static final String PREF_LAST_UPDATE = "lastUpdate";
    private static final String API_KEY = "a650a6c79e96d9cf6cbbc8f6c8cf8e8f";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.weather_widget);

        // Load saved data
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String city = prefs.getString(PREF_CITY, "Loading...");
        String temp = prefs.getString(PREF_TEMP, "--");
        String desc = prefs.getString(PREF_DESC, "Tap to refresh");
        String humidity = prefs.getString(PREF_HUMIDITY, "--");
        String wind = prefs.getString(PREF_WIND, "--");
        String lastUpdate = prefs.getString(PREF_LAST_UPDATE, "--");

        // Update views
        views.setTextViewText(R.id.widget_city_name, city);
        views.setTextViewText(R.id.widget_temperature, temp + "°");
        views.setTextViewText(R.id.widget_description, desc);
        views.setTextViewText(R.id.widget_humidity, "💧 " + humidity + "%");
        views.setTextViewText(R.id.widget_wind, "🌬️ " + wind + " km/h");
        views.setTextViewText(R.id.widget_last_updated, "Updated: " + lastUpdate);

        // Set up click to open app
        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, 
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_temperature, pendingIntent);

        // Fetch new weather data
        new FetchWeatherTask(context, appWidgetManager, appWidgetId).execute();

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static class FetchWeatherTask extends AsyncTask<Void, Void, WeatherData> {
        private Context context;
        private AppWidgetManager appWidgetManager;
        private int appWidgetId;

        FetchWeatherTask(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
            this.context = context;
            this.appWidgetManager = appWidgetManager;
            this.appWidgetId = appWidgetId;
        }

        @Override
        protected WeatherData doInBackground(Void... voids) {
            try {
                // Get location from SharedPreferences or use default
                SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                String city = prefs.getString(PREF_CITY, "London");

                // Fetch weather data
                String urlString = "https://api.openweathermap.org/data/2.5/weather?q=" + 
                    city + "&appid=" + API_KEY + "&units=metric";
                
                URL url = new URL(urlString);
                HttpURLConnection connection = (HttpURLConnection) url.openConnection();
                connection.setRequestMethod("GET");
                connection.setConnectTimeout(10000);
                connection.setReadTimeout(10000);

                BufferedReader reader = new BufferedReader(
                    new InputStreamReader(connection.getInputStream()));
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
                reader.close();

                // Parse JSON
                JSONObject json = new JSONObject(response.toString());
                WeatherData data = new WeatherData();
                data.city = json.getString("name");
                data.temp = String.valueOf(Math.round(json.getJSONObject("main").getDouble("temp")));
                data.description = json.getJSONArray("weather").getJSONObject(0).getString("description");
                data.humidity = String.valueOf(json.getJSONObject("main").getInt("humidity"));
                double windSpeed = json.getJSONObject("wind").getDouble("speed") * 3.6;
                data.wind = String.valueOf(Math.round(windSpeed));

                return data;
            } catch (Exception e) {
                e.printStackTrace();
                return null;
            }
        }

        @Override
        protected void onPostExecute(WeatherData data) {
            if (data != null) {
                // Save data
                SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                SharedPreferences.Editor editor = prefs.edit();
                editor.putString(PREF_CITY, data.city);
                editor.putString(PREF_TEMP, data.temp);
                editor.putString(PREF_DESC, capitalize(data.description));
                editor.putString(PREF_HUMIDITY, data.humidity);
                editor.putString(PREF_WIND, data.wind);
                
                SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.getDefault());
                editor.putString(PREF_LAST_UPDATE, sdf.format(new Date()));
                editor.apply();

                // Update widget
                RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.weather_widget);
                views.setTextViewText(R.id.widget_city_name, data.city);
                views.setTextViewText(R.id.widget_temperature, data.temp + "°");
                views.setTextViewText(R.id.widget_description, capitalize(data.description));
                views.setTextViewText(R.id.widget_humidity, "💧 " + data.humidity + "%");
                views.setTextViewText(R.id.widget_wind, "🌬️ " + data.wind + " km/h");
                views.setTextViewText(R.id.widget_last_updated, "Updated: " + sdf.format(new Date()));

                appWidgetManager.updateAppWidget(appWidgetId, views);
            }
        }
    }

    private static String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        return str.substring(0, 1).toUpperCase() + str.substring(1);
    }

    private static class WeatherData {
        String city;
        String temp;
        String description;
        String humidity;
        String wind;
    }
}
