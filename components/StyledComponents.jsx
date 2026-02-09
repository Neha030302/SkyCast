import { LinearGradient } from "expo-linear-gradient";
import React from "react"; // ये जरूर add करें
import {
  Platform,
  Text as RNText,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../constants/theme";

// Safe Text component that completely avoids DOM Text issues
export const SafeText = ({ children, style, ...props }) => {
  if (Platform.OS === "web") {
    // For web, use a span instead of Text
    const flatStyle = StyleSheet.flatten(style) || {};

    // Convert React Native styles to web styles
    const webStyle = {
      display: "inline",
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: flatStyle.fontSize || 14,
      fontWeight: flatStyle.fontWeight || "normal",
      color: flatStyle.color || "inherit",
      lineHeight: flatStyle.lineHeight || "normal",
      textAlign: flatStyle.textAlign || "left",
      margin: 0,
      padding: 0,
    };

    // Handle specific margin/padding props
    if (flatStyle.marginBottom !== undefined)
      webStyle.marginBottom = flatStyle.marginBottom;
    if (flatStyle.marginTop !== undefined)
      webStyle.marginTop = flatStyle.marginTop;
    if (flatStyle.marginLeft !== undefined)
      webStyle.marginLeft = flatStyle.marginLeft;
    if (flatStyle.marginRight !== undefined)
      webStyle.marginRight = flatStyle.marginRight;

    return React.createElement(
      "span",
      {
        style: webStyle,
        ...props,
      },
      children,
    );
  }

  // For native, use regular Text
  return (
    <RNText style={style} {...props}>
      {children}
    </RNText>
  );
};

export const Card = ({ children, style, gradient, onPress }) => {
  const { theme } = useTheme();

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[styles.cardContainer, style]}
      >
        {gradient ? (
          <LinearGradient
            colors={gradient}
            style={styles.cardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {children}
          </LinearGradient>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
            {children}
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.cardContainer, style]}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {children}
        </LinearGradient>
      ) : (
        <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
          {children}
        </View>
      )}
    </View>
  );
};

export const Title = ({ children, style, size = "md" }) => {
  const { theme } = useTheme();

  const sizes = {
    sm: { fontSize: 14 },
    md: { fontSize: 18 },
    lg: { fontSize: 24 },
    xl: { fontSize: 32 },
  };

  return (
    <SafeText
      style={[styles.title, { color: theme.colors.text }, sizes[size], style]}
    >
      {children}
    </SafeText>
  );
};

export const Subtitle = ({ children, style }) => {
  const { theme } = useTheme();
  return (
    <SafeText
      style={[styles.subtitle, { color: theme.colors.textSecondary }, style]}
    >
      {children}
    </SafeText>
  );
};

export const Button = ({
  title,
  onPress,
  variant = "primary",
  style,
  icon,
  fullWidth = false,
}) => {
  const { theme } = useTheme();

  const variants = {
    primary: {
      backgroundColor: theme.colors.primary,
      textColor: "#fff",
    },
    secondary: {
      backgroundColor: theme.colors.secondary,
      textColor: "#fff",
    },
    outline: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: theme.colors.primary,
      textColor: theme.colors.primary,
    },
    ghost: {
      backgroundColor: "transparent",
      textColor: theme.colors.text,
    },
  };

  const selectedVariant = variants[variant] || variants.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: selectedVariant.backgroundColor,
          borderWidth: selectedVariant.borderWidth || 0,
          borderColor: selectedVariant.borderColor,
          width: fullWidth ? "100%" : "auto",
        },
        style,
      ]}
    >
      {icon && icon}
      <SafeText
        style={[styles.buttonText, { color: selectedVariant.textColor }]}
      >
        {title}
      </SafeText>
    </TouchableOpacity>
  );
};

export const Divider = ({ style }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.divider, { backgroundColor: theme.colors.border }, style]}
    />
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardGradient: {
    padding: 16,
    borderRadius: 16,
  },
  title: {
    fontWeight: "600",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
});
