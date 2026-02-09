import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import {
    Button,
    Card,
    Subtitle,
    Title,
} from "../../components/StyledComponents";
import WeatherCard from "../../components/WeatherCard";
import { useTheme } from "../../constants/theme";
import {
    fetchAirQuality,
    fetchForecast,
    fetchWeatherData,
} from "../../utils/weatherAPI";

export default function CityDetailsScreen() {
  const { city } = useLocalSearchParams();
  const { theme } = useTheme();
  const router = useRouter();
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unit, setUnit] = useState("metric");

  useEffect(() => {
    if (city) {
      fetchCityWeather();
    }
  }, [city, unit]);

  const fetchCityWeather = async () => {
    try {
      setLoading(true);
      // In a real app, you would get lat/lon from params or geocode the city name
      const lat = 40.7128; // Default to NYC for demo
      const lon = -74.006;

      const [weather, forecastData, aqi] = await Promise.all([
        fetchWeatherData(lat, lon, unit),
        fetchForecast(lat, lon, unit),
        fetchAirQuality(lat, lon),
      ]);

      setWeatherData(weather);
      setForecast(forecastData.list.slice(0, 8));
      setAirQuality(aqi);
    } catch (error) {
      Alert.alert("Error", `Failed to fetch weather for ${city}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    const icons = {
      Clear: "weather-sunny",
      Clouds: "weather-cloudy",
      Rain: "weather-rainy",
      Snow: "weather-snowy",
      Thunderstorm: "weather-lightning",
      Drizzle: "weather-pouring",
      Mist: "weather-fog",
    };
    return icons[condition] || "weather-cloudy";
  };

  if (loading || !weatherData) {
    return (
      <LinearGradient
        colors={theme.gradients.primary}
        style={styles.loadingContainer}
      >
        <MaterialCommunityIcons name="weather-cloudy" size={60} color="white" />
        <Title style={{ color: "#fff", marginTop: 20 }}>
          Loading {city}...
        </Title>
      </LinearGradient>
    );
  }

  const temp = Math.round(weatherData.main.temp);
  const feelsLike = Math.round(weatherData.main.feels_like);
  const condition = weatherData.weather[0].main;
  const description = weatherData.weather[0].description;
  const icon = getWeatherIcon(condition);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      {/* Header */}
      <LinearGradient colors={theme.gradients.primary} style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Title style={styles.cityName}>{city}</Title>
          <Subtitle style={styles.countryCode}>
            {weatherData.sys.country}
          </Subtitle>
          <View style={styles.tempContainer}>
            <Title style={styles.temperature}>
              {temp}°{unit === "metric" ? "C" : "F"}
            </Title>
            <Subtitle style={styles.condition}>{description}</Subtitle>
          </View>
        </View>

        <TouchableOpacity
          onPress={() =>
            setUnit((prev) => (prev === "metric" ? "imperial" : "metric"))
          }
          style={styles.unitButton}
        >
          <Title style={styles.unitText}>
            °{unit === "metric" ? "C" : "F"}
          </Title>
        </TouchableOpacity>
      </LinearGradient>

      {/* Current Conditions */}
      <Card style={styles.currentCard}>
        <View style={styles.currentHeader}>
          <MaterialCommunityIcons
            name={icon}
            size={40}
            color={theme.colors.primary}
          />
          <View style={styles.currentDetails}>
            <Title size="lg">Current Conditions</Title>
            <Subtitle>Feels like {feelsLike}°</Subtitle>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Subtitle>Humidity</Subtitle>
            <Title size="sm">{weatherData.main.humidity}%</Title>
          </View>
          <View style={styles.statItem}>
            <Subtitle>Pressure</Subtitle>
            <Title size="sm">{weatherData.main.pressure} hPa</Title>
          </View>
          <View style={styles.statItem}>
            <Subtitle>Wind</Subtitle>
            <Title size="sm">{weatherData.wind.speed} m/s</Title>
          </View>
          <View style={styles.statItem}>
            <Subtitle>Visibility</Subtitle>
            <Title size="sm">
              {(weatherData.visibility / 1000).toFixed(1)} km
            </Title>
          </View>
        </View>
      </Card>

      {/* Hourly Forecast */}
      <Card>
        <Title>Today's Forecast</Title>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.hourlyScroll}
        >
          {forecast.map((item, index) => {
            const date = new Date(item.dt * 1000);
            const hour = date.getHours();
            const hourTemp = Math.round(item.main.temp);
            const hourIcon = getWeatherIcon(item.weather[0].main);

            return (
              <View key={index} style={styles.hourItem}>
                <Subtitle>{index === 0 ? "Now" : `${hour}:00`}</Subtitle>
                <MaterialCommunityIcons
                  name={hourIcon}
                  size={30}
                  color={theme.colors.primary}
                  style={styles.hourIcon}
                />
                <Title size="sm">{hourTemp}°</Title>
              </View>
            );
          })}
        </ScrollView>
      </Card>

      {/* Additional Details */}
      <View style={styles.detailsGrid}>
        <WeatherCard
          title="Sunrise"
          icon="weather-sunset-up"
          value={new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString(
            [],
            { hour: "2-digit", minute: "2-digit" },
          )}
          color={theme.colors.warning}
        />
        <WeatherCard
          title="Sunset"
          icon="weather-sunset-down"
          value={new Date(weatherData.sys.sunset * 1000).toLocaleTimeString(
            [],
            { hour: "2-digit", minute: "2-digit" },
          )}
          color={theme.colors.warning}
        />
        <WeatherCard
          title="Wind Direction"
          icon="compass"
          value={`${weatherData.wind.deg}°`}
          color={theme.colors.info}
        />
        <WeatherCard
          title="Cloudiness"
          icon="cloud"
          value={`${weatherData.clouds.all}%`}
          color={theme.colors.textSecondary}
        />
      </View>

      {/* Air Quality */}
      {airQuality && (
        <Card>
          <Title>Air Quality</Title>
          <View style={styles.aqContainer}>
            <View style={styles.aqMain}>
              <Ionicons name="air" size={40} color={theme.colors.success} />
              <View style={styles.aqInfo}>
                <Title size="lg">Good</Title>
                <Subtitle>Air quality is satisfactory</Subtitle>
              </View>
            </View>
            <View style={styles.aqDetails}>
              <View style={styles.aqDetail}>
                <Subtitle>PM2.5</Subtitle>
                <Title size="sm">
                  {airQuality.list[0].components.pm2_5.toFixed(1)} µg/m³
                </Title>
              </View>
              <View style={styles.aqDetail}>
                <Subtitle>PM10</Subtitle>
                <Title size="sm">
                  {airQuality.list[0].components.pm10.toFixed(1)} µg/m³
                </Title>
              </View>
              <View style={styles.aqDetail}>
                <Subtitle>O₃</Subtitle>
                <Title size="sm">
                  {airQuality.list[0].components.o3.toFixed(1)} µg/m³
                </Title>
              </View>
            </View>
          </View>
        </Card>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title="View on Map"
          onPress={() => router.push("/map")}
          variant="outline"
          icon={
            <Ionicons
              name="map-outline"
              size={20}
              color={theme.colors.primary}
            />
          }
          style={styles.actionButton}
        />
        <Button
          title="Share"
          onPress={() => Alert.alert("Share", `Sharing weather for ${city}`)}
          variant="outline"
          icon={
            <Ionicons
              name="share-outline"
              size={20}
              color={theme.colors.primary}
            />
          }
          style={styles.actionButton}
        />
      </View>
    </ScrollView>
  );
}

import { TouchableOpacity } from "react-native";

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    paddingBottom: 40,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  backButton: {
    position: "absolute",
    top: 60,
    left: 20,
    zIndex: 1,
  },
  headerContent: {
    alignItems: "center",
    marginTop: 20,
  },
  cityName: {
    color: "#fff",
    fontSize: 32,
  },
  countryCode: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 16,
    marginTop: 4,
  },
  tempContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  temperature: {
    color: "#fff",
    fontSize: 48,
  },
  condition: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 18,
    textTransform: "capitalize",
    marginTop: 8,
  },
  unitButton: {
    position: "absolute",
    top: 60,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  unitText: {
    color: "#fff",
    fontSize: 16,
  },
  currentCard: {
    marginHorizontal: 16,
  },
  currentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  currentDetails: {
    marginLeft: 16,
    flex: 1,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statItem: {
    width: "48%",
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  hourlyScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  hourItem: {
    alignItems: "center",
    marginRight: 20,
    minWidth: 70,
  },
  hourIcon: {
    marginVertical: 8,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  aqContainer: {
    marginTop: 8,
  },
  aqMain: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  aqInfo: {
    marginLeft: 16,
    flex: 1,
  },
  aqDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  aqDetail: {
    alignItems: "center",
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});
