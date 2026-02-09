// /**
//  * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
//  * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
//  */

// import { Platform } from 'react-native';

// const tintColorLight = '#0a7ea4';
// const tintColorDark = '#fff';

// export const Colors = {
//   light: {
//     text: '#11181C',
//     background: '#fff',
//     tint: tintColorLight,
//     icon: '#687076',
//     tabIconDefault: '#687076',
//     tabIconSelected: tintColorLight,
//   },
//   dark: {
//     text: '#ECEDEE',
//     background: '#151718',
//     tint: tintColorDark,
//     icon: '#9BA1A6',
//     tabIconDefault: '#9BA1A6',
//     tabIconSelected: tintColorDark,
//   },
// };

// export const Fonts = Platform.select({
//   ios: {
//     /** iOS `UIFontDescriptorSystemDesignDefault` */
//     sans: 'system-ui',
//     /** iOS `UIFontDescriptorSystemDesignSerif` */
//     serif: 'ui-serif',
//     /** iOS `UIFontDescriptorSystemDesignRounded` */
//     rounded: 'ui-rounded',
//     /** iOS `UIFontDescriptorSystemDesignMonospaced` */
//     mono: 'ui-monospace',
//   },
//   default: {
//     sans: 'normal',
//     serif: 'serif',
//     rounded: 'normal',
//     mono: 'monospace',
//   },
//   web: {
//     sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
//     serif: "Georgia, 'Times New Roman', serif",
//     rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
//     mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
//   },
// });
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SystemUI from "expo-system-ui";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";

export const themes = {
  light: {
    name: "light",
    colors: {
      primary: "#3B82F6",
      secondary: "#10B981",
      background: "#F8FAFC",
      card: "#FFFFFF",
      text: "#1E293B",
      textSecondary: "#64748B",
      border: "#E2E8F0",
      success: "#10B981",
      warning: "#F59E0B",
      danger: "#EF4444",
      info: "#3B82F6",
      gradientStart: "#4F46E5",
      gradientEnd: "#3B82F6",
      overlay: "rgba(0,0,0,0.1)",
      chartLine: "#3B82F6",
      aqiGood: "#10B981",
      aqiModerate: "#F59E0B",
      aqiPoor: "#EF4444",
    },
    gradients: {
      primary: ["#4F46E5", "#3B82F6"],
      secondary: ["#10B981", "#34D399"],
      danger: ["#EF4444", "#F87171"],
      dark: ["#1E293B", "#334155"],
    },
  },
  dark: {
    name: "dark",
    colors: {
      primary: "#60A5FA",
      secondary: "#34D399",
      background: "#0F172A",
      card: "#1E293B",
      text: "#F1F5F9",
      textSecondary: "#94A3B8",
      border: "#334155",
      success: "#10B981",
      warning: "#F59E0B",
      danger: "#EF4444",
      info: "#60A5FA",
      gradientStart: "#6366F1",
      gradientEnd: "#3B82F6",
      overlay: "rgba(255,255,255,0.1)",
      chartLine: "#60A5FA",
      aqiGood: "#10B981",
      aqiModerate: "#F59E0B",
      aqiPoor: "#EF4444",
    },
    gradients: {
      primary: ["#6366F1", "#3B82F6"],
      secondary: ["#10B981", "#34D399"],
      danger: ["#EF4444", "#F87171"],
      dark: ["#0F172A", "#1E293B"],
    },
  },
  ocean: {
    name: "ocean",
    colors: {
      primary: "#06B6D4",
      secondary: "#8B5CF6",
      background: "#0C4A6E",
      card: "#164E63",
      text: "#F0F9FF",
      textSecondary: "#BAE6FD",
      border: "#0E7490",
      success: "#10B981",
      warning: "#F59E0B",
      danger: "#EF4444",
      info: "#06B6D4",
      gradientStart: "#0891B2",
      gradientEnd: "#06B6D4",
      overlay: "rgba(255,255,255,0.1)",
      chartLine: "#22D3EE",
      aqiGood: "#10B981",
      aqiModerate: "#F59E0B",
      aqiPoor: "#EF4444",
    },
    gradients: {
      primary: ["#0891B2", "#06B6D4"],
      secondary: ["#8B5CF6", "#A78BFA"],
      danger: ["#EF4444", "#F87171"],
      dark: ["#0C4A6E", "#164E63"],
    },
  },
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemTheme = useColorScheme();
  const [theme, setTheme] = useState(themes.dark);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      updateSystemUI();
    }
  }, [theme, isLoading]);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("@skycast_theme");
      if (savedTheme && themes[savedTheme]) {
        setTheme(themes[savedTheme]);
      } else {
        setTheme(themes[systemTheme] || themes.dark);
      }
    } catch (error) {
      console.error("Error loading theme:", error);
      setTheme(themes.dark);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSystemUI = async () => {
    try {
      await SystemUI.setBackgroundColorAsync(theme.colors.background);
    } catch (error) {
      console.error("Error updating system UI:", error);
    }
  };

  const changeTheme = async (themeName) => {
    if (themes[themeName]) {
      setTheme(themes[themeName]);
      await AsyncStorage.setItem("@skycast_theme", themeName);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
