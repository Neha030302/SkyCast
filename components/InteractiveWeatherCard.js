// /skycastpro/components/InteractiveWeatherCard.js
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef } from "react";
import {
    Animated,
    Dimensions,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { useTheme } from "../constants/theme";
import { Subtitle, Title } from "./StyledComponents";

const InteractiveWeatherCard = ({
  title,
  value,
  icon,
  color,
  unit = "",
  onPress,
  additionalInfo = "",
  trend = null, // 'up', 'down', 'stable'
}) => {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { width } = Dimensions.get("window");
  const cardWidth = (width - 48) / 2;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return "trending-up";
      case "down":
        return "trending-down";
      case "stable":
        return "trending-neutral";
      default:
        return null;
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        style={[
          styles.container,
          {
            width: cardWidth,
            backgroundColor: theme.colors.card,
            borderLeftColor: color,
          },
        ]}
      >
        {/* Card Header */}
        <View style={styles.header}>
          <View
            style={[styles.iconContainer, { backgroundColor: color + "20" }]}
          >
            <MaterialCommunityIcons name={icon} size={22} color={color} />
          </View>
          {trend && (
            <MaterialCommunityIcons
              name={getTrendIcon()}
              size={16}
              color={color}
              style={styles.trendIcon}
            />
          )}
        </View>

        {/* Card Content */}
        <View style={styles.content}>
          <Subtitle style={styles.title}>{title}</Subtitle>
          <View style={styles.valueContainer}>
            <Title style={[styles.value, { color: theme.colors.text }]}>
              {value}
            </Title>
            {unit && <Subtitle style={styles.unit}>{unit}</Subtitle>}
          </View>

          {additionalInfo && (
            <Subtitle style={styles.additionalInfo}>{additionalInfo}</Subtitle>
          )}
        </View>

        {/* Interactive Indicator */}
        <View style={styles.footer}>
          <View style={styles.indicator}>
            <View style={[styles.indicatorLine, { backgroundColor: color }]} />
          </View>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={theme.colors.textSecondary}
          />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  trendIcon: {
    marginLeft: 8,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    opacity: 0.8,
    marginBottom: 8,
    fontWeight: "500",
  },
  valueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 4,
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
  },
  unit: {
    fontSize: 14,
    marginLeft: 4,
    opacity: 0.7,
  },
  additionalInfo: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 4,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  indicator: {
    flex: 1,
    height: 2,
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 1,
    marginRight: 8,
    overflow: "hidden",
  },
  indicatorLine: {
    height: "100%",
    width: "60%",
    borderRadius: 1,
  },
});

export default InteractiveWeatherCard;
