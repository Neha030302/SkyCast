// /skycastpro/components/ProductivityDashboard.js
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Animated, ScrollView, StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Button, Card, Subtitle, Title } from "./StyledComponents";

const ProductivityDashboard = ({ weatherData, onPlanDay, onOutfitSuggest }) => {
  const { theme } = useTheme();
  const [productivityScore, setProductivityScore] = useState(85);
  const [outdoorActivities, setOutdoorActivities] = useState([]);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  // Calculate productivity based on weather
  const calculateProductivity = () => {
    let score = 85;
    const temp = weatherData?.main?.temp || 20;
    const condition = weatherData?.weather?.[0]?.main || "Clear";

    // Temperature optimization (ideal: 20-25°C)
    if (temp >= 20 && temp <= 25) score += 10;
    else if (temp < 10 || temp > 30) score -= 15;

    // Weather conditions
    if (condition === "Clear" || condition === "Clouds") score += 5;
    else if (condition === "Rain" || condition === "Snow") score -= 10;

    // Time of day optimization
    const hour = new Date().getHours();
    if (hour >= 9 && hour <= 11) score += 5; // Morning peak
    if (hour >= 14 && hour <= 16) score -= 5; // Afternoon slump

    return Math.max(30, Math.min(100, score));
  };

  // Get outdoor activity suggestions
  const getOutdoorActivities = () => {
    const temp = weatherData?.main?.temp || 20;
    const condition = weatherData?.weather?.[0]?.main || "Clear";

    let activities = [];

    if (condition === "Clear") {
      if (temp > 25) {
        activities = ["🏊‍♂️ Swimming", "🏖️ Beach Day", "🚴 Cycling"];
      } else if (temp >= 15) {
        activities = ["🏃‍♂️ Jogging", "🧘 Yoga in Park", "⚽ Sports"];
      } else {
        activities = ["🚶 Walking", "📸 Photography", "🛝 Playground"];
      }
    } else if (condition === "Clouds") {
      activities = ["🛍️ Shopping", "☕ Outdoor Café", "🎣 Fishing"];
    } else if (condition === "Rain") {
      activities = ["📚 Library", "🎬 Movie Theater", "🛋️ Indoor Games"];
    }

    return activities;
  };

  // Get outfit suggestion
  const getOutfitSuggestion = () => {
    const temp = weatherData?.main?.temp || 20;
    const condition = weatherData?.weather?.[0]?.main || "Clear";

    if (temp > 28) return "👕 Light T-shirt, 🩳 Shorts, 🧢 Hat";
    if (temp > 20) return "👕 T-shirt, 👖 Jeans, 🧥 Light Jacket";
    if (temp > 10) return "🧥 Jacket, 👖 Pants, 🧣 Scarf";
    return "🧥 Coat, 🧤 Gloves, 🧣 Scarf, 🧢 Beanie";
  };

  // Get best work time
  const getBestWorkTime = () => {
    const score = calculateProductivity();
    if (score > 80) return "🟢 Excellent focus time!";
    if (score > 60) return "🟡 Good for moderate tasks";
    return "🔴 Better for creative/relaxing tasks";
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Card style={styles.dashboardCard}>
        <View style={styles.header}>
          <View>
            <Title style={styles.dashboardTitle}>Productivity Dashboard</Title>
            <Subtitle style={styles.subtitle}>
              Optimized for today's weather
            </Subtitle>
          </View>
          <MaterialCommunityIcons
            name="chart-line"
            size={28}
            color={theme.colors.primary}
          />
        </View>

        {/* Productivity Score */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreHeader}>
            <Subtitle style={styles.scoreLabel}>
              Today's Productivity Score
            </Subtitle>
            <View
              style={[
                styles.scoreBadge,
                {
                  backgroundColor:
                    productivityScore > 70 ? "#10B981" : "#F59E0B",
                },
              ]}
            >
              <Title style={styles.scoreValue}>{productivityScore}/100</Title>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${productivityScore}%`,
                    backgroundColor:
                      productivityScore > 70 ? "#10B981" : "#F59E0B",
                  },
                ]}
              />
            </View>
            <Subtitle style={styles.progressText}>{getBestWorkTime()}</Subtitle>
          </View>
        </View>

        {/* Activity Grid */}
        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <View
              style={[
                styles.gridIcon,
                { backgroundColor: theme.colors.primary + "20" },
              ]}
            >
              <MaterialCommunityIcons
                name="run"
                size={24}
                color={theme.colors.primary}
              />
            </View>
            <Subtitle style={styles.gridTitle}>Outdoor Activities</Subtitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {getOutdoorActivities().map((activity, index) => (
                <View key={index} style={styles.activityTag}>
                  <Subtitle style={styles.activityText}>{activity}</Subtitle>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.gridItem}>
            <View
              style={[
                styles.gridIcon,
                { backgroundColor: theme.colors.secondary + "20" },
              ]}
            >
              <MaterialCommunityIcons
                name="tshirt-crew"
                size={24}
                color={theme.colors.secondary}
              />
            </View>
            <Subtitle style={styles.gridTitle}>Outfit Suggestion</Subtitle>
            <Subtitle style={styles.outfitText}>
              {getOutfitSuggestion()}
            </Subtitle>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Plan My Day"
            onPress={() => onPlanDay && onPlanDay()}
            variant="outline"
            icon={
              <MaterialCommunityIcons
                name="calendar-clock"
                size={20}
                color={theme.colors.primary}
              />
            }
            style={styles.actionButton}
          />
          <Button
            title="More Suggestions"
            onPress={() => onOutfitSuggest && onOutfitSuggest()}
            variant="ghost"
            icon={
              <MaterialCommunityIcons
                name="lightbulb-on"
                size={20}
                color={theme.colors.textSecondary}
              />
            }
            style={styles.actionButton}
          />
        </View>

        {/* Weather Tips */}
        <View style={styles.tipsContainer}>
          <MaterialCommunityIcons
            name="weather-partly-cloudy"
            size={20}
            color={theme.colors.warning}
          />
          <Subtitle style={styles.tipsText}>
            {productivityScore > 80
              ? "Perfect weather for focused work! 🎯"
              : "Take regular breaks and stay hydrated ☕"}
          </Subtitle>
        </View>
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  dashboardCard: {
    borderRadius: 24,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  dashboardTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    opacity: 0.7,
    marginTop: 4,
  },
  scoreContainer: {
    marginBottom: 24,
  },
  scoreHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  scoreLabel: {
    fontSize: 14,
    opacity: 0.8,
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scoreValue: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 16,
  },
  gridItem: {
    flex: 1,
  },
  gridIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  activityTag: {
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginTop: 4,
  },
  activityText: {
    fontSize: 11,
    opacity: 0.9,
  },
  outfitText: {
    fontSize: 13,
    opacity: 0.8,
    marginTop: 4,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
  },
  tipsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.03)",
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#F59E0B",
  },
  tipsText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    opacity: 0.8,
  },
});

export default ProductivityDashboard;
