import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Switch, View } from "react-native";
import {
  Button,
  Card,
  Divider,
  Subtitle,
  Title,
} from "../components/StyledComponents";
import { useTheme } from "../constants/theme";

export default function SettingsScreen() {
  const { theme, changeTheme } = useTheme();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [units, setUnits] = useState({
    temperature: "celsius",
    wind: "kmh",
    pressure: "hPa",
  });

  const themes = [
    { key: "light", name: "Light Mode", icon: "sunny" },
    { key: "dark", name: "Dark Mode", icon: "moon" },
    { key: "ocean", name: "Ocean Blue", icon: "water" },
  ];

  const temperatureUnits = [
    { key: "celsius", name: "Celsius (°C)", icon: "thermometer" },
    { key: "fahrenheit", name: "Fahrenheit (°F)", icon: "thermometer" },
    { key: "kelvin", name: "Kelvin (K)", icon: "thermometer" },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Theme Selection */}
      <Card>
        <Title>Theme</Title>
        {themes.map((t, index) => (
          <React.Fragment key={t.key}>
            <Button
              variant="ghost"
              onPress={() => changeTheme(t.key)}
              icon={
                <Ionicons
                  name={t.icon}
                  size={20}
                  color={
                    theme.name === t.key
                      ? theme.colors.primary
                      : theme.colors.textSecondary
                  }
                />
              }
              style={[
                styles.themeButton,
                theme.name === t.key && {
                  backgroundColor: theme.colors.overlay,
                },
              ]}
              fullWidth
            >
              <Subtitle
                style={[
                  styles.themeText,
                  theme.name === t.key && { color: theme.colors.primary },
                ]}
              >
                {t.name}
              </Subtitle>
              {theme.name === t.key && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={theme.colors.primary}
                />
              )}
            </Button>
            {index < themes.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </Card>

      {/* Notifications */}
      <Card>
        <Title>Notifications</Title>
        <View style={styles.settingRow}>
          <View>
            <Subtitle>Push Notifications</Subtitle>
            <Subtitle style={styles.settingDescription}>
              Receive weather updates
            </Subtitle>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary,
            }}
            thumbColor="#fff"
          />
        </View>
        <Divider />
        <View style={styles.settingRow}>
          <View>
            <Subtitle>Weather Alerts</Subtitle>
            <Subtitle style={styles.settingDescription}>
              Severe weather warnings
            </Subtitle>
          </View>
          <Switch
            value={weatherAlerts}
            onValueChange={setWeatherAlerts}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary,
            }}
            thumbColor="#fff"
          />
        </View>
      </Card>

      {/* Units */}
      <Card>
        <Title>Units</Title>
        {temperatureUnits.map((unit, index) => (
          <React.Fragment key={unit.key}>
            <Button
              variant="ghost"
              onPress={() => setUnits({ ...units, temperature: unit.key })}
              icon={
                <Ionicons
                  name={unit.icon}
                  size={20}
                  color={
                    units.temperature === unit.key
                      ? theme.colors.primary
                      : theme.colors.textSecondary
                  }
                />
              }
              style={[
                styles.unitButton,
                units.temperature === unit.key && {
                  backgroundColor: theme.colors.overlay,
                },
              ]}
              fullWidth
            >
              <Subtitle
                style={[
                  styles.unitText,
                  units.temperature === unit.key && {
                    color: theme.colors.primary,
                  },
                ]}
              >
                {unit.name}
              </Subtitle>
              {units.temperature === unit.key && (
                <Ionicons
                  name="checkmark"
                  size={20}
                  color={theme.colors.primary}
                />
              )}
            </Button>
            {index < temperatureUnits.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </Card>

      {/* App Info */}
      <Card>
        <Title>About</Title>
        <Button
          variant="ghost"
          onPress={() =>
            Alert.alert(
              "About SkyCast",
              "Version 1.0.0\n\nA beautiful weather app built with Expo.",
            )
          }
          icon={
            <Ionicons
              name="information-circle"
              size={20}
              color={theme.colors.textSecondary}
            />
          }
          style={styles.infoButton}
          fullWidth
        >
          <Subtitle>About SkyCast</Subtitle>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.textSecondary}
          />
        </Button>
        <Divider />
        <Button
          variant="ghost"
          onPress={() =>
            Alert.alert("Privacy Policy", "Your data is secure with us.")
          }
          icon={
            <Ionicons
              name="shield-checkmark"
              size={20}
              color={theme.colors.textSecondary}
            />
          }
          style={styles.infoButton}
          fullWidth
        >
          <Subtitle>Privacy Policy</Subtitle>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.textSecondary}
          />
        </Button>
        <Divider />
        <Button
          variant="ghost"
          onPress={() =>
            Alert.alert("Rate App", "Thank you for using SkyCast!")
          }
          icon={
            <Ionicons
              name="star"
              size={20}
              color={theme.colors.textSecondary}
            />
          }
          style={styles.infoButton}
          fullWidth
        >
          <Subtitle>Rate App</Subtitle>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.textSecondary}
          />
        </Button>
      </Card>

      {/* Reset Button */}
      <Button
        title="Reset to Defaults"
        onPress={() => {
          changeTheme("dark");
          setNotifications(true);
          setWeatherAlerts(true);
          setUnits({ temperature: "celsius", wind: "kmh", pressure: "hPa" });
          Alert.alert("Reset", "Settings have been reset to defaults.");
        }}
        variant="outline"
        style={styles.resetButton}
        fullWidth
      />
    </ScrollView>
  );
}

import { Alert } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  themeButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  themeText: {
    flex: 1,
    marginLeft: 12,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  settingDescription: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  unitButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  unitText: {
    flex: 1,
    marginLeft: 12,
  },
  infoButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  resetButton: {
    marginTop: 20,
    borderColor: "#EF4444",
  },
});
