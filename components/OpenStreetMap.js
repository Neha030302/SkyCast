// /skycastpro/components/OpenStreetMap.js
import { Linking, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { useTheme } from "../constants/theme";
import { Button, Card, Title } from "./StyledComponents";

const OpenStreetMap = ({
  latitude = 40.7128,
  longitude = -74.006,
  markers = [],
}) => {
  const { theme } = useTheme();

  // Create Leaflet map HTML (OpenStreetMap)
  const createLeafletMapHTML = () => {
    let markersHTML = "";

    markers.forEach((marker, index) => {
      markersHTML += `
        L.marker([${marker.latitude}, ${marker.longitude}])
          .addTo(map)
          .bindPopup("${marker.title || `Location ${index + 1}`}");
      `;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossorigin=""/>
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
          integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
          crossorigin=""></script>
        <style>
          * { margin: 0; padding: 0; }
          #map { height: 100%; width: 100%; }
          body, html { height: 100%; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map').setView([${latitude}, ${longitude}], 12);
          
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          }).addTo(map);
          
          // Add current location marker
          L.marker([${latitude}, ${longitude}])
            .addTo(map)
            .bindPopup("Your Location")
            .openPopup();
          
          ${markersHTML}
        </script>
      </body>
      </html>
    `;
  };

  const openInOSM = () => {
    const url = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}&zoom=12`;
    Linking.openURL(url);
  };

  return (
    <Card>
      <View style={styles.header}>
        <Title>OpenStreetMap</Title>
        <Button
          title="Open in Browser"
          onPress={openInOSM}
          variant="outline"
          style={styles.smallButton}
        />
      </View>

      <View style={styles.mapContainer}>
        <WebView
          source={{ html: createLeafletMapHTML() }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          originWhitelist={["*"]}
        />
      </View>

      <View style={styles.info}>
        <Button
          title="About OpenStreetMap"
          onPress={() => Linking.openURL("https://www.openstreetmap.org/about")}
          variant="ghost"
        />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  smallButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
  },
  webview: {
    flex: 1,
  },
  info: {
    alignItems: "center",
  },
});

export default OpenStreetMap;
