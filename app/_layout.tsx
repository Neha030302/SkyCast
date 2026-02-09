import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider, useTheme } from "../constants/theme";

function HeaderRight() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View
      style={{ flexDirection: "row", alignItems: "center", marginRight: 16 }}
    >
      <Ionicons
        name="settings-outline"
        size={24}
        color={theme.colors.text}
        onPress={() => router.push("/settings")}
        style={{ marginLeft: 16 }}
      />
    </View>
  );
}

function RootLayoutNav() {
  const { theme, isLoading } = useTheme();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.card,
            },
            headerTintColor: theme.colors.text,
            headerTitleStyle: {
              fontWeight: "600",
            },
            contentStyle: {
              backgroundColor: theme.colors.background,
            },
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: "SkyCast Pro",
              headerRight: () => <HeaderRight />,
            }}
          />
          <Stack.Screen
            name="settings"
            options={{
              title: "Settings",
              presentation: "modal",
            }}
          />

          <Stack.Screen
            name="details/[city]"
            options={{
              title: "Weather Details",
            }}
          />
          <Stack.Screen
            name="map"
            options={{
              title: "Weather Map",
            }}
          />

          <Stack.Screen
            name="city/[name]"
            options={{
              title: "City Weather",
              presentation: "modal",
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutNav />
    </ThemeProvider>
  );
}
