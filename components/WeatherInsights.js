// /skycastpro/components/WeatherInsights.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Card, Subtitle, Title } from "./StyledComponents";

const WeatherInsights = ({ weatherData }) => {
  const { theme } = useTheme();

  const getInsights = () => {
    const insights = [];
    const temp = weatherData?.main?.temp || 20;
    const humidity = weatherData?.main?.humidity || 50;
    const condition = weatherData?.weather?.[0]?.main || "Clear";

    if (temp > 30) {
      insights.push({
        icon: "weather-sunny-alert",
        color: "#EF4444",
        text: "Heat advisory: Stay hydrated and avoid direct sun",
      });
    }

    if (humidity > 80) {
      insights.push({
        icon: "water-alert",
        color: "#3B82F6",
        text: "High humidity may affect breathing for sensitive individuals",
      });
    }

    if (condition === "Rain") {
      insights.push({
        icon: "umbrella",
        color: "#8B5CF6",
        text: "Rain expected: Carry an umbrella and plan indoor activities",
      });
    }

    if (condition === "Snow") {
      insights.push({
        icon: "snowflake-alert",
        color: "#06B6D4",
        text: "Snowfall: Drive carefully and dress warmly",
      });
    }

    // Add positive insights
    if (temp >= 20 && temp <= 25) {
      insights.push({
        icon: "thumb-up",
        color: "#10B981",
        text: "Perfect weather for outdoor activities!",
      });
    }

    return insights;
  };

  const insights = getInsights();

  if (insights.length === 0) return null;

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons
          name="lightbulb-on"
          size={24}
          color={theme.colors.warning}
        />
        <Title style={styles.title}>Weather Insights</Title>
      </View>

      {insights.map((insight, index) => (
        <View key={index} style={styles.insightItem}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: insight.color + "20" },
            ]}
          >
            <MaterialCommunityIcons
              name={insight.icon}
              size={20}
              color={insight.color}
            />
          </View>
          <Subtitle style={styles.insightText}>{insight.text}</Subtitle>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    marginLeft: 12,
    fontSize: 18,
    fontWeight: "600",
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    padding: 12,
    backgroundColor: "rgba(0,0,0,0.03)",
    borderRadius: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.9,
  },
});

export default WeatherInsights;
