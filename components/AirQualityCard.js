import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Card, SafeText, Subtitle, Title } from "./StyledComponents";

const AirQualityCard = ({ data }) => {
  const { theme } = useTheme();
  const aqi = data.list[0].main.aqi;
  const components = data.list[0].components;

  const getAQIInfo = (aqi) => {
    const levels = [
      {
        level: "Good",
        color: theme.colors.aqiGood,
        icon: "happy",
        desc: "Air quality is satisfactory",
      },
      {
        level: "Fair",
        color: theme.colors.aqiGood,
        icon: "thumbs-up",
        desc: "Acceptable air quality",
      },
      {
        level: "Moderate",
        color: theme.colors.aqiModerate,
        icon: "alert",
        desc: "Sensitive groups be cautious",
      },
      {
        level: "Poor",
        color: theme.colors.aqiPoor,
        icon: "sad",
        desc: "Unhealthy for sensitive groups",
      },
      {
        level: "Very Poor",
        color: theme.colors.aqiPoor,
        icon: "warning",
        desc: "Health alert for everyone",
      },
    ];
    return levels[aqi - 1] || levels[0];
  };

  const aqiInfo = getAQIInfo(aqi);

  return (
    <Card style={{ borderLeftWidth: 4, borderLeftColor: aqiInfo.color }}>
      <View style={styles.header}>
        <Ionicons name="air" size={24} color={aqiInfo.color} />
        <Title style={{ marginLeft: 8, flex: 1 }}>Air Quality Index</Title>
        <View style={[styles.aqiBadge, { backgroundColor: aqiInfo.color }]}>
          {/* Use SafeText here */}
          <SafeText style={styles.aqiText}>{aqiInfo.level}</SafeText>
        </View>
      </View>

      <Subtitle style={styles.description}>{aqiInfo.desc}</Subtitle>

      <View style={styles.pollutants}>
        <View style={styles.pollutant}>
          <Subtitle>PM2.5</Subtitle>
          <Title size="sm">{components.pm2_5.toFixed(1)} µg/m³</Title>
        </View>
        <View style={styles.pollutant}>
          <Subtitle>PM10</Subtitle>
          <Title size="sm">{components.pm10.toFixed(1)} µg/m³</Title>
        </View>
        <View style={styles.pollutant}>
          <Subtitle>O₃</Subtitle>
          <Title size="sm">{components.o3.toFixed(1)} µg/m³</Title>
        </View>
        <View style={styles.pollutant}>
          <Subtitle>NO₂</Subtitle>
          <Title size="sm">{components.no2.toFixed(1)} µg/m³</Title>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  aqiBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aqiText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  description: {
    marginBottom: 16,
  },
  pollutants: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  pollutant: {
    width: "48%",
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
});

export default AirQualityCard;
