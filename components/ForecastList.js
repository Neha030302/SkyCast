import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Card, Subtitle, Title } from "./StyledComponents";

const ForecastList = ({ forecast, unit }) => {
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
    };
    return icons[condition] || "weather-cloudy";
  };

  return (
    <Card>
      <Title>Hourly Forecast</Title>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {forecast.map((item, index) => {
          const date = new Date(item.dt * 1000);
          const hour = date.getHours();
          const temp = Math.round(item.main.temp);
          const condition = item.weather[0].main;

          return (
            <View key={index} style={styles.hourItem}>
              <Subtitle style={styles.hourText}>
                {index === 0 ? "Now" : `${hour}:00`}
              </Subtitle>
              <MaterialCommunityIcons
                name={getWeatherIcon(condition)}
                size={30}
                color={theme.colors.primary}
                style={styles.icon}
              />
              {/* <Title size="sm">
                {temp}°{unit === "metric" ? "C" : "F"}
              </Title> */}
              <Subtitle style={styles.conditionText}>{condition}</Subtitle>
            </View>
          );
        })}
      </ScrollView>
    </Card>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  hourItem: {
    alignItems: "center",
    marginRight: 20,
    minWidth: 70,
  },
  hourText: {
    marginBottom: 8,
  },
  icon: {
    marginBottom: 8,
  },
  conditionText: {
    marginTop: 4,
    fontSize: 12,
  },
});

export default ForecastList;
