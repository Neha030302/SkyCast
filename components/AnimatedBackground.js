// /skycastpro/components/AnimatedBackground.js
import { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet } from "react-native";

const AnimatedBackground = ({ children, colors, startColor }) => {
  const colorAnim = useRef(new Animated.Value(0)).current;
  const { width, height } = Dimensions.get("window");

  useEffect(() => {
    const animateColors = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnim, {
            toValue: 1,
            duration: 15000,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnim, {
            toValue: 0,
            duration: 15000,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    };
    animateColors();
  }, []);

  const gradientColors = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: colors,
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: gradientColors,
          width,
          height,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});

export default AnimatedBackground;
