import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";
import { useTheme } from "../constants/theme";
import { Card, Title } from "./StyledComponents";

const SimpleChart = ({ forecast, unit }) => {
  const { theme } = useTheme();

  if (!forecast || forecast.length === 0) {
    return (
      <Card>
        <Title>Temperature Trend</Title>
        <View style={styles.noDataContainer}>
          <Text style={{ color: theme.colors.textSecondary }}>
            No forecast data available
          </Text>
        </View>
      </Card>
    );
  }

  const temperatures = forecast.map((item) => Math.round(item.main.temp));
  const labels = forecast.map((item, index) => {
    const date = new Date(item.dt * 1000);
    return index === 0 ? "Now" : `${date.getHours()}:00`;
  });

  const chartWidth = Dimensions.get("window").width - 80;
  const chartHeight = 180;
  const padding = 40;
  const innerWidth = chartWidth - padding * 2;
  const innerHeight = chartHeight - padding * 2;

  const maxTemp = Math.max(...temperatures);
  const minTemp = Math.min(...temperatures);
  const tempRange = maxTemp - minTemp || 1;

  // Generate points for the line
  const points = temperatures
    .map((temp, index) => {
      const x = padding + (index / (temperatures.length - 1)) * innerWidth;
      const y = padding + ((maxTemp - temp) / tempRange) * innerHeight;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <Card>
      <Title>Temperature Trend (°{unit === "metric" ? "C" : "F"})</Title>

      <View style={styles.chartContainer}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          <Text
            style={[styles.axisLabel, { color: theme.colors.textSecondary }]}
          >
            {maxTemp}°
          </Text>
          <Text
            style={[styles.axisLabel, { color: theme.colors.textSecondary }]}
          >
            {Math.round((maxTemp + minTemp) / 2)}°
          </Text>
          <Text
            style={[styles.axisLabel, { color: theme.colors.textSecondary }]}
          >
            {minTemp}°
          </Text>
        </View>

        {/* SVG Chart */}
        <View style={styles.chart}>
          <Svg width={chartWidth} height={chartHeight}>
            {/* Grid lines */}
            <Line
              x1={padding}
              y1={padding + innerHeight / 2}
              x2={padding + innerWidth}
              y2={padding + innerHeight / 2}
              stroke="rgba(0,0,0,0.1)"
              strokeWidth="1"
              strokeDasharray="5,5"
            />
            <Line
              x1={padding}
              y1={padding + innerHeight}
              x2={padding + innerWidth}
              y2={padding + innerHeight}
              stroke="rgba(0,0,0,0.1)"
              strokeWidth="1"
            />

            {/* Data line */}
            <Polyline
              points={points}
              fill="none"
              stroke={theme.colors.primary}
              strokeWidth="2"
            />

            {/* Data points */}
            {temperatures.map((temp, index) => {
              const x =
                padding + (index / (temperatures.length - 1)) * innerWidth;
              const y = padding + ((maxTemp - temp) / tempRange) * innerHeight;

              return (
                <Circle
                  key={index}
                  cx={x}
                  cy={y}
                  r="4"
                  fill={theme.colors.primary}
                  stroke="#fff"
                  strokeWidth="2"
                />
              );
            })}
          </Svg>
        </View>
      </View>

      {/* X-axis labels */}
      <View style={styles.xAxis}>
        {labels.map((label, index) => (
          <Text
            key={index}
            style={[
              styles.axisLabel,
              styles.xAxisLabel,
              { color: theme.colors.textSecondary },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  chartContainer: {
    flexDirection: "row",
    marginTop: 16,
  },
  yAxis: {
    width: 40,
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: 8,
  },
  chart: {
    flex: 1,
  },
  xAxis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingHorizontal: 20,
  },
  axisLabel: {
    fontSize: 12,
  },
  xAxisLabel: {
    textAlign: "center",
    flex: 1,
  },
  noDataContainer: {
    height: 150,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default SimpleChart;
