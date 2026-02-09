import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Card, Subtitle, Title } from "./StyledComponents";

const CurrentWeather = ({ data, unit }) => {
  const { theme } = useTheme();

  const getWeatherIcon = (condition) => {
    const icons = {
      Clear: "weather-sunny",
      Clouds: "weather-cloudy",
      Rain: "weather-rainy",
      Snow: "weather-snowy",
      Thunderstorm: "weather-lightning",
      Drizzle: "weather-pouring",
      Mist: "weather-fog",
      Smoke: "weather-fog",
      Haze: "weather-fog",
      Dust: "weather-fog",
      Fog: "weather-fog",
      Sand: "weather-fog",
      Ash: "weather-fog",
      Squall: "weather-windy",
      Tornado: "weather-tornado",
    };
    return icons[condition] || "weather-cloudy";
  };

  const temp = Math.round(data.main.temp);
  const feelsLike = Math.round(data.main.feels_like);
  const condition = data.weather[0].main;
  const description = data.weather[0].description;
  const icon = getWeatherIcon(condition);

  return (
    <Card gradient={theme.gradients.primary}>
      <View style={styles.container}>
        <View style={styles.mainInfo}>
          <MaterialCommunityIcons name={icon} size={80} color="#FFD700" />
          <View style={styles.tempContainer}>
            <Title size="xl">
              {temp}°{unit === "metric" ? "C" : "F"}
            </Title>
            <Subtitle style={styles.condition}>{description}</Subtitle>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="thermometer" size={24} color="#fff" />
            <Subtitle style={styles.detailLabel}>Feels Like</Subtitle>
            <Title size="sm">{feelsLike}°</Title>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons
              name="water-percent"
              size={24}
              color="#fff"
            />
            <Subtitle style={styles.detailLabel}>Humidity</Subtitle>
            <Title size="sm">{data.main.humidity}%</Title>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="gauge" size={24} color="#fff" />
            <Subtitle style={styles.detailLabel}>Pressure</Subtitle>
            <Title size="sm">{data.main.pressure} hPa</Title>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="wind" size={24} color="#fff" />
            <Subtitle style={styles.detailLabel}>Wind</Subtitle>
            {/* <Title size="sm}>{data.wind.speed} m/s</Title> */}
          </View>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 8,
  },
  mainInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  tempContainer: {
    alignItems: "flex-end",
  },
  condition: {
    textTransform: "capitalize",
    color: "rgba(255,255,255,0.9)",
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailItem: {
    width: "48%",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  detailLabel: {
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
});

export default CurrentWeather;
