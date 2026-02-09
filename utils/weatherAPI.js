const API_KEY = "d851e015e47818c1c1ff6090f149ca70"; // Get from https://openweathermap.org/api

// export const fetchWeatherData = async (
//   lat,
//   lon,
//   units = "metric",
//   type = "weather",
// ) => {
//   const baseURL = "https://api.openweathermap.org/data/2.5";
//   const url = `${baseURL}/${type}?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`;

//   try {
//     const response = await fetch(url);
//     if (!response.ok) throw new Error("Weather API failed");
//     return await response.json();
//   } catch (error) {
//     console.error("Error fetching weather:", error);
//     throw error;
//   }
// };

// export const fetchAirQuality = async (lat, lon) => {
//   const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

//   try {
//     const response = await fetch(url);
//     if (!response.ok) throw new Error("Air quality API failed");
//     return await response.json();
//   } catch (error) {
//     console.error("Error fetching air quality:", error);
//     throw error;
//   }
// };

// export const fetchForecast = async (lat, lon, units = "metric") => {
//   const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`;

//   try {
//     const response = await fetch(url);
//     if (!response.ok) throw new Error("Forecast API failed");
//     return await response.json();
//   } catch (error) {
//     console.error("Error fetching forecast:", error);
//     throw error;
//   }
// };

// export const searchCity = async (query) => {
//   const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`;

//   try {
//     const response = await fetch(url);
//     if (!response.ok) throw new Error("Search API failed");
//     return await response.json();
//   } catch (error) {
//     console.error("Error searching city:", error);
//     throw error;
//   }
// };

// // /skycastpro/utils/weatherAPI.js
// const API_KEY = 'YOUR_OPENWEATHER_API_KEY';

export const fetchWeatherData = async (
  lat,
  lon,
  units = "metric",
  type = "weather",
) => {
  const baseURL = "https://api.openweathermap.org/data/2.5";
  const url = `${baseURL}/${type}?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather API failed");
    return await response.json();
  } catch (error) {
    console.error("Error fetching weather:", error);
    throw error;
  }
};

export const fetchAirQuality = async (lat, lon) => {
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Air quality API failed");
    return await response.json();
  } catch (error) {
    console.error("Error fetching air quality:", error);
    throw error;
  }
};

export const fetchForecast = async (lat, lon, units = "metric") => {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Forecast API failed");
    return await response.json();
  } catch (error) {
    console.error("Error fetching forecast:", error);
    throw error;
  }
};

export const searchCity = async (query) => {
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Search API failed");
    const data = await response.json();

    // Return formatted results
    return data.map((city) => ({
      name: city.name,
      lat: city.lat,
      lon: city.lon,
      country: city.country,
      state: city.state,
    }));
  } catch (error) {
    console.error("Error searching city:", error);
    throw error;
  }
};

// Get weather by city name directly
export const fetchWeatherByCityName = async (cityName, units = "metric") => {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=${units}&appid=${API_KEY}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("City weather API failed");
    return await response.json();
  } catch (error) {
    console.error("Error fetching city weather:", error);
    throw error;
  }
};
