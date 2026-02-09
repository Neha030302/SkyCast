// /skycastpro/app/city/[name].js
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import AirQualityCard from "../../components/AirQualityCard";
import CurrentWeather from "../../components/CurrentWeather";
import ForecastList from "../../components/ForecastList";
import { Button, Subtitle, Title } from "../../components/StyledComponents";
import WeatherCard from "../../components/WeatherCard";
import WeatherChart from "../../components/WeatherChart";
import { useTheme } from "../../constants/theme";
import {
    fetchAirQuality,
    fetchForecast,
    fetchWeatherData,
    searchCity,
} from "../../utils/weatherAPI";

export default function CityDetailsScreen() {
  const { name } = useLocalSearchParams();
  const { theme } = useTheme();
  const router = useRouter();
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unit, setUnit] = useState("metric");
  const [cityInfo, setCityInfo] = useState(null);

  useEffect(() => {
    if (name) {
      loadCityWeather();
    }
  }, [name, unit]);

  const loadCityWeather = async () => {
    try {
      setLoading(true);

      // First search for the city to get coordinates
      const searchResults = await searchCity(name);
      if (searchResults.length === 0) {
        Alert.alert("Error", `City "${name}" not found`);
        router.back();
        return;
      }

      const city = searchResults[0];
      setCityInfo(city);

      // Fetch weather data using coordinates
      const [weather, forecastData, aqi] = await Promise.all([
        fetchWeatherData(city.lat, city.lon, unit),
        fetchForecast(city.lat, city.lon, unit),
        fetchAirQuality(city.lat, city.lon),
      ]);

      setWeatherData(weather);
      setForecast(forecastData.list.slice(0, 8));
      setAirQuality(aqi);
    } catch (error) {
      Alert.alert("Error", `Failed to load weather for ${name}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const saveLocation = async () => {
    if (!cityInfo) return;

    const newLocation = {
      name: cityInfo.name,
      lat: cityInfo.lat,
      lon: cityInfo.lon,
      timestamp: Date.now(),
    };

    try {
      const saved = await AsyncStorage.getItem("@saved_locations");
      const savedLocations = saved ? JSON.parse(saved) : [];

      const updated = [
        newLocation,
        ...savedLocations.filter((loc) => loc.name !== cityInfo.name),
      ].slice(0, 5);

      await AsyncStorage.setItem("@saved_locations", JSON.stringify(updated));
      Alert.alert("Success", `${cityInfo.name} saved to locations!`);
    } catch (error) {
      Alert.alert("Error", "Failed to save location");
    }
  };

  const toggleUnit = () => {
    setUnit((prev) => (prev === "metric" ? "imperial" : "metric"));
  };

  if (loading || !weatherData) {
    return (
      <LinearGradient
        colors={theme.gradients.primary}
        style={styles.loadingContainer}
      >
        <MaterialCommunityIcons name="weather-cloudy" size={60} color="white" />
        <Title style={{ color: "#fff", marginTop: 20 }}>
          Loading {name}...
        </Title>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.gradients.primary} style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.cityHeader}>
            <Title style={styles.cityName}>
              {weatherData.name}, {weatherData.sys.country}
            </Title>
            {cityInfo?.state && (
              <Subtitle style={styles.stateName}>{cityInfo.state}</Subtitle>
            )}
          </View>

          <TouchableOpacity onPress={toggleUnit} style={styles.unitButton}>
            <Title style={styles.unitText}>
              °{unit === "metric" ? "C" : "F"}
            </Title>
          </TouchableOpacity>
        </View>

        {/* Current Weather */}
        <CurrentWeather data={weatherData} unit={unit} />

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Save Location"
            onPress={saveLocation}
            variant="outline"
            icon={<Ionicons name="bookmark-outline" size={20} color="#fff" />}
            style={styles.actionButton}
          />
          <Button
            title="View on Map"
            onPress={() =>
              router.push(`/map?lat=${cityInfo.lat}&lon=${cityInfo.lon}`)
            }
            variant="outline"
            icon={<Ionicons name="map-outline" size={20} color="#fff" />}
            style={styles.actionButton}
          />
        </View>

        {/* Forecast */}
        <ForecastList forecast={forecast} unit={unit} />

        {/* Weather Chart */}
        <WeatherChart forecast={forecast} unit={unit} />

        {/* Air Quality */}
        {airQuality && <AirQualityCard data={airQuality} />}

        {/* Weather Details */}
        <View style={styles.detailsContainer}>
          <WeatherCard
            title="Sunrise & Sunset"
            icon="weather-sunset"
            value={`${new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} / ${new Date(weatherData.sys.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
            color={theme.colors.warning}
          />

          <WeatherCard
            title="Wind Speed"
            icon="weather-windy"
            value={`${weatherData.wind.speed} m/s`}
            color={theme.colors.info}
          />

          <WeatherCard
            title="Humidity"
            icon="water-percent"
            value={`${weatherData.main.humidity}%`}
            color={theme.colors.secondary}
          />

          <WeatherCard
            title="Pressure"
            icon="gauge"
            value={`${weatherData.main.pressure} hPa`}
            color={theme.colors.primary}
          />
        </View>

        {/* Coordinates */}
        <View style={styles.coordinatesCard}>
          <View style={styles.coordinatesHeader}>
            <Ionicons name="location" size={20} color={theme.colors.primary} />
            <Title style={styles.coordinatesTitle}>Coordinates</Title>
          </View>
          <View style={styles.coordinatesGrid}>
            <View style={styles.coordinateItem}>
              <Subtitle style={styles.coordinateLabel}>Latitude</Subtitle>
              <Title style={styles.coordinateValue}>
                {cityInfo.lat.toFixed(4)}°
              </Title>
            </View>
            <View style={styles.coordinateItem}>
              <Subtitle style={styles.coordinateLabel}>Longitude</Subtitle>
              <Title style={styles.coordinateValue}>
                {cityInfo.lon.toFixed(4)}°
              </Title>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 8,
  },
  cityHeader: {
    alignItems: "center",
    flex: 1,
    marginHorizontal: 16,
  },
  cityName: {
    color: "#fff",
    fontSize: 20,
    textAlign: "center",
  },
  stateName: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  unitButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  unitText: {
    color: "#fff",
    fontSize: 16,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderColor: "rgba(255,255,255,0.5)",
  },
  detailsContainer: {
    paddingHorizontal: 16,
  },
  coordinatesCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    margin: 16,
    borderRadius: 16,
    padding: 16,
  },
  coordinatesHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  coordinatesTitle: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 16,
  },
  coordinatesGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  coordinateItem: {
    alignItems: "center",
  },
  coordinateLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    marginBottom: 4,
  },
  coordinateValue: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Menlo",
  },
});
