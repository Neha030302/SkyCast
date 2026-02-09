import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../constants/theme";
import { Card, Subtitle, Title } from "./StyledComponents";

const WeatherCard = ({ title, icon, value, color, onPress }) => {
  const { theme } = useTheme();

  return (
    <Card onPress={onPress} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name={icon}
            size={24}
            color={color || theme.colors.primary}
          />
        </View>
        <View style={styles.textContainer}>
          <Subtitle style={styles.label}>{title}</Subtitle>
          <Title size="sm" style={styles.value}>
            {value}
          </Title>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    marginBottom: 2,
  },
  value: {
    fontWeight: "600",
  },
});

export default WeatherCard;
