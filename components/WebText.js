import React from "react";
import { Platform, Text as RNText } from "react-native";

export const WebText = ({ children, style, ...props }) => {
  if (Platform.OS === "web") {
    // Use div instead of span for better compatibility
    return React.createElement(
      "div",
      {
        style: {
          display: "inline",
          fontFamily: "system-ui, sans-serif",
          ...(style || {}),
        },
        ...props,
      },
      children,
    );
  }

  return (
    <RNText style={style} {...props}>
      {children}
    </RNText>
  );
};

export default WebText;
