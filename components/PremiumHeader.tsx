// /skycastpro/components/PremiumHeader.js
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, TouchableOpacity, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Subtitle, Title } from "./StyledComponents";

const PremiumHeader = ({
  cityName,
  date,
  onSearchPress,
  onUnitToggle,
  unit = "metric",
  temperature = null,
}) => {
  const { theme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "🌅 Good Morning";
    if (hour < 17) return "☀️ Good Afternoon";
    if (hour < 21) return "🌇 Good Evening";
    return "🌙 Good Night";
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.greetingContainer}>
          <Subtitle style={styles.greeting}>{getGreeting()}</Subtitle>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: "rgba(255,255,255,0.15)" },
            ]}
            onPress={onSearchPress}
          >
            <Ionicons name="search" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: "rgba(255,255,255,0.15)" },
            ]}
            onPress={onUnitToggle}
          >
            <Title style={styles.unitText}>
              °{unit === "metric" ? "C" : "F"}
            </Title>
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Display */}
      <View style={styles.locationContainer}>
        <View>
          <View style={styles.cityRow}>
            <Ionicons name="location" size={20} color="#fff" />
            <Title style={styles.cityName}>{cityName}</Title>
          </View>
          <Subtitle style={styles.date}>{date}</Subtitle>
        </View>

        {temperature !== null && (
          <Animated.View
            style={[
              styles.temperatureBadge,
              { backgroundColor: theme.colors.primary + "40" },
            ]}
          >
            <Title style={styles.temperatureText}>
              {Math.round(temperature)}°{unit === "metric" ? "C" : "F"}
            </Title>
          </Animated.View>
        )}
      </View>

      {/* Weather Status Indicator */}
      <View style={styles.weatherStatus}>
        <View style={styles.statusItem}>
          <Ionicons name="sunny" size={16} color="#FFD700" />
          <Subtitle style={styles.statusText}>Clear</Subtitle>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Ionicons name="thermometer" size={16} color="#FF6B6B" />
          <Subtitle style={styles.statusText}>
            Feels {Math.round(temperature)}°
          </Subtitle>
        </View>
        <View style={styles.statusDivider} />
        <View style={styles.statusItem}>
          <Ionicons name="water" size={16} color="#4ECDC4" />
          <Subtitle style={styles.statusText}>45%</Subtitle>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: "rgba(0,0,0,0.2)",
    marginBottom: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    color: "#fff",
    fontSize: 14,
    opacity: 0.9,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  unitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  locationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cityName: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  date: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    marginTop: 4,
    marginLeft: 28,
  },
  temperatureBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  temperatureText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  weatherStatus: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 15,
    padding: 12,
    justifyContent: "space-around",
  },
  statusItem: {
    alignItems: "center",
    flex: 1,
  },
  statusDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    marginTop: 4,
    opacity: 0.9,
  },
});

export default PremiumHeader;
