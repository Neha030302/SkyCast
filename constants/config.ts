// constants/config.js
import Constants from 'expo-constants';

const Config = {
  // Google Maps
  GOOGLE_MAPS_API_KEY: Constants.expoConfig?.extra?.googleMapsApiKey || "",
  GOOGLE_PLACES_API_KEY: Constants.expoConfig?.extra?.googlePlacesApiKey || "",
  
  // Weather API
  OPENWEATHER_API_KEY: Constants.expoConfig?.extra?.openWeatherApiKey || "",
  OPENWEATHER_BASE_URL: "https://api.openweathermap.org/data/2.5",
  
  // App Settings
  DEFAULT_LATITUDE: 28.6139, // Delhi
  DEFAULT_LONGITUDE: 77.2090,
  
  // Cache Settings
  WEATHER_CACHE_DURATION: 10 * 60 * 1000, // 10 minutes
  
  // Units
  DEFAULT_UNITS: "metric", // metric for Celsius, imperial for Fahrenheit
};

export default Config;


// # .gitignore
// .env
// .env.local
// *.env
// node_modules/
// .expo/
// dist/