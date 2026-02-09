// /skycastpro/components/FreeMap.js
import { Linking, Platform, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { useTheme } from "../constants/theme";
import { Button, Card, Title } from "./StyledComponents";

const FreeMap = ({ latitude = 40.7128, longitude = -74.006, markers = [] }) => {
  const { theme } = useTheme();

  // Create HTML for embedded Google Maps
  const createMapHTML = () => {
    let markersHTML = "";

    markers.forEach((marker, index) => {
      markersHTML += `
        new google.maps.Marker({
          position: { lat: ${marker.latitude}, lng: ${marker.longitude} },
          map: map,
          title: "${marker.title || `Marker ${index + 1}`}",
          label: "${marker.label || ""}"
        });
      `;
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          * { margin: 0; padding: 0; }
          #map { height: 100%; width: 100%; }
          body, html { height: 100%; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          function initMap() {
            const center = { lat: ${latitude}, lng: ${longitude} };
            const map = new google.maps.Map(document.getElementById('map'), {
              zoom: 12,
              center: center,
              disableDefaultUI: true,
              styles: [
                {
                  "featureType": "all",
                  "elementType": "labels.text.fill",
                  "stylers": [{ "color": "#ffffff" }]
                },
                {
                  "featureType": "all",
                  "elementType": "labels.text.stroke",
                  "stylers": [{ "visibility": "on" }, { "color": "#000000" }]
                }
              ]
            });
            
            ${markersHTML}
            
            // Add current location marker
            new google.maps.Marker({
              position: center,
              map: map,
              title: "Current Location",
              icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 10,
                fillColor: "#4285F4",
                fillOpacity: 1,
                strokeWeight: 2,
                strokeColor: "#FFFFFF"
              }
            });
          }
        </script>
        <script async defer
          src="https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&callback=initMap">
        </script>
      </body>
      </html>
    `;
  };

  const openInBrowser = () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const openInMapsApp = () => {
    const url = Platform.select({
      ios: `maps://?q=${latitude},${longitude}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}`,
      web: `https://www.google.com/maps?q=${latitude},${longitude}`,
    });
    Linking.openURL(url);
  };

  return (
    <Card>
      <View style={styles.header}>
        <Title>Weather Map</Title>
        <View style={styles.buttonContainer}>
          <Button
            title="Open in Maps"
            onPress={openInMapsApp}
            variant="outline"
            style={styles.smallButton}
          />
        </View>
      </View>

      {Platform.OS === "web" ? (
        // For web, use iframe
        <View style={styles.mapContainer}>
          <iframe
            src={`https://www.google.com/maps/embed/v1/view?key=YOUR_GOOGLE_MAPS_API_KEY&center=${latitude},${longitude}&zoom=12&maptype=roadmap`}
            style={styles.webIframe}
            title="Weather Map"
            allowFullScreen
          />
        </View>
      ) : (
        // For native, use WebView
        <View style={styles.mapContainer}>
          <WebView
            source={{ html: createMapHTML() }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={true}
          />
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Google Maps"
          onPress={openInBrowser}
          variant="ghost"
          style={styles.actionButton}
        />
        <Button
          title="Share Location"
          onPress={() => {
            const message = `Check out this location: https://maps.google.com/?q=${latitude},${longitude}`;
            // Implement sharing logic
          }}
          variant="ghost"
          style={styles.actionButton}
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
  buttonContainer: {
    flexDirection: "row",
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
  webIframe: {
    width: "100%",
    height: "100%",
    border: 0,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default FreeMap;
