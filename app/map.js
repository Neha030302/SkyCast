import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, StyleSheet, View } from "react-native";
import { Button, Card, Subtitle, Title } from "../components/StyledComponents";
import { useTheme } from "../constants/theme";

const map = ({ latitude = 28.6139, longitude = 77.2090, markers = [], locationName = "Location" }) => {
  const { theme } = useTheme();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [apiValid, setApiValid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [useOpenStreetMap, setUseOpenStreetMap] = useState(false);
  const [webViewAvailable, setWebViewAvailable] = useState(true);

  // Check if platform supports WebView
  useEffect(() => {
    // WebView is not supported on web platform
    if (Platform.OS === 'web') {
      setWebViewAvailable(false);
    }
  }, []);

  // Get API key from constants or environment
  const GOOGLE_MAPS_API_KEY = Constants.expoConfig?.extra?.googleMapsApiKey ||
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
    "YOUR_GOOGLE_MAPS_API_KEY_HERE";

  // Check if API key is valid
  const isValidApiKey = GOOGLE_MAPS_API_KEY && 
                       GOOGLE_MAPS_API_KEY.startsWith("AIza") && 
                       GOOGLE_MAPS_API_KEY.length > 30;

  useEffect(() => {
    // Simple API test
    const testApiKey = async () => {
      if (!isValidApiKey) {
        setApiValid(false);
        setLoading(false);
        return;
      }

      try {
        // Test the API key
        const testUrl = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=test`;
        const response = await fetch(testUrl);
        setApiValid(response.ok);
      } catch (error) {
        console.log("Google Maps API test failed");
        setApiValid(false);
      } finally {
        setLoading(false);
      }
    };

    testApiKey();
  }, []);

  // Generate OpenStreetMap URL
  const getOpenStreetMapURL = () => {
    const bbox = `${longitude-0.1},${latitude-0.1},${longitude+0.1},${latitude+0.1}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
  };

  // Generate Google Maps embed URL
  const getGoogleMapsEmbedURL = () => {
    return `https://www.google.com/maps/embed/v1/view?key=${GOOGLE_MAPS_API_KEY}&center=${latitude},${longitude}&zoom=12&maptype=roadmap`;
  };

  const openInBrowser = () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url).catch(err => {
      Alert.alert("Error", "Could not open maps");
    });
  };

  const openInMapsApp = () => {
    let url;
    if (Platform.OS === 'ios') {
      url = `maps://?q=${latitude},${longitude}`;
    } else if (Platform.OS === 'android') {
      url = `geo:${latitude},${longitude}?q=${latitude},${longitude}`;
    } else {
      url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    }

    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        openInBrowser();
      }
    }).catch(() => openInBrowser());
  };

  const openSetupGuide = () => {
    Linking.openURL("https://console.cloud.google.com/apis/library?filter=category:maps");
  };

  const shareLocation = () => {
    const message = `Location: ${locationName} - https://maps.google.com/?q=${latitude},${longitude}`;
    
    if (Platform.OS === 'web') {
      if (navigator.share) {
        navigator.share({
          title: 'Weather Location',
          text: message,
        });
      } else {
        navigator.clipboard.writeText(message);
        alert('Location copied to clipboard!');
      }
    } else {
      Alert.alert("Location", message, [
        { text: "Copy", onPress: () => {
          // Implement clipboard copy
        }},
        { text: "Cancel", style: "cancel" }
      ]);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <Card>
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Title style={{ marginTop: 16 }}>Checking Maps API...</Title>
        </View>
      </Card>
    );
  }

  // Render error state if API is not valid
  if (!apiValid && !useOpenStreetMap) {
    return (
      <Card>
        <View style={styles.errorContainer}>
          <Title style={styles.errorTitle}>⚠️ Google Maps API Not Configured</Title>
          <Subtitle style={styles.errorText}>
            Please set up Google Maps API in Google Cloud Console
          </Subtitle>
          
          <View style={styles.errorButtons}>
            <Button
              title="Setup Guide"
              onPress={openSetupGuide}
              style={styles.setupButton}
            />
            <Button
              title="Use OpenStreetMap"
              onPress={() => setUseOpenStreetMap(true)}
              variant="outline"
              style={styles.osmButton}
            />
          </View>
          
          <Subtitle style={styles.stepsTitle}>Quick Setup Steps:</Subtitle>
          <View style={styles.stepsList}>
            <Subtitle style={styles.step}>1. Go to Google Cloud Console</Subtitle>
            <Subtitle style={styles.step}>2. Enable Maps JavaScript API</Subtitle>
            <Subtitle style={styles.step}>3. Enable Maps Static API</Subtitle>
            <Subtitle style={styles.step}>4. Set up billing account</Subtitle>
          </View>
        </View>
      </Card>
    );
  }

  // Determine which map to use
  const useOSM = useOpenStreetMap || !apiValid;

  // Render web platform map
  const renderWebMap = () => {
    if (useOSM) {
      return (
        <iframe
          src={getOpenStreetMapURL()}
          style={styles.mapIframe}
          title="OpenStreetMap"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      );
    } else {
      return (
        <iframe
          src={getGoogleMapsEmbedURL()}
          style={styles.mapIframe}
          title="Google Maps"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      );
    }
  };

  // Render native platform map
  const renderNativeMap = () => {
    // For native platforms, we'll use a simplified approach
    // You can install react-native-maps for better native experience
    return (
      <View style={styles.nativeMapContainer}>
        <View style={styles.nativeMapPlaceholder}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Title style={{ marginTop: 16, textAlign: 'center' }}>
            {useOSM ? 'OpenStreetMap' : 'Google Maps'}
          </Title>
          <Subtitle style={styles.coordinatesText}>
            📍 {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </Subtitle>
          <Subtitle style={styles.locationText}>
            {locationName}
          </Subtitle>
          
          <View style={styles.markersContainer}>
            {markers.map((marker, index) => (
              <View key={index} style={styles.markerItem}>
                <View style={styles.markerDot} />
                <Subtitle style={styles.markerText}>
                  {marker.title || `Marker ${index + 1}`}
                </Subtitle>
              </View>
            ))}
          </View>
          
          <Button
            title="Open in Maps App"
            onPress={openInMapsApp}
            style={styles.nativeMapButton}
          />
        </View>
      </View>
    );
  };

  // Static map image as fallback
  const renderStaticMap = () => {
    if (useOSM) {
      const staticOSMUrl = `https://static-maps.yandex.ru/1.x/?ll=${longitude},${latitude}&z=12&l=map&size=400,300`;
      return (
        <View style={styles.staticMapContainer}>
          <img 
            src={staticOSMUrl} 
            alt="OpenStreetMap"
            style={styles.staticMapImage}
            onLoad={() => setMapLoaded(true)}
          />
          <View style={styles.mapOverlay}>
            <Subtitle style={styles.overlayText}>OpenStreetMap</Subtitle>
          </View>
        </View>
      );
    } else if (apiValid) {
      const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=12&size=400x300&markers=color:red%7C${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;
      return (
        <View style={styles.staticMapContainer}>
          <img 
            src={staticMapUrl} 
            alt="Google Maps"
            style={styles.staticMapImage}
            onLoad={() => setMapLoaded(true)}
          />
          <View style={styles.mapOverlay}>
            <Subtitle style={styles.overlayText}>Google Maps</Subtitle>
          </View>
        </View>
      );
    }
    
    return renderNativeMap();
  };

  return (
    <Card>
      <View style={styles.header}>
        <View>
          <Title>Weather Map</Title>
          <Subtitle style={styles.mapType}>
            {useOSM ? "OpenStreetMap" : "Google Maps"}
          </Subtitle>
        </View>
        <View style={styles.buttonContainer}>
          <Button
            title="Open in Maps"
            onPress={openInMapsApp}
            variant="outline"
            style={styles.smallButton}
          />
        </View>
      </View>

      {/* Map Display */}
      <View style={styles.mapContainer}>
        {Platform.OS === 'web' ? renderWebMap() : renderStaticMap()}
      </View>

      {!apiValid && !useOSM && (
        <View style={styles.apiWarning}>
          <Subtitle style={styles.warningText}>
            ⚠️ Using test mode. Set up Google Maps API for full features.
          </Subtitle>
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Open in Browser"
          onPress={openInBrowser}
          variant="ghost"
          style={styles.actionButton}
        />
        <Button
          title="Share Location"
          onPress={shareLocation}
          variant="ghost"
          style={styles.actionButton}
        />
        {apiValid && !useOSM && (
          <Button
            title="Switch to OSM"
            onPress={() => setUseOpenStreetMap(true)}
            variant="ghost"
            style={styles.actionButton}
          />
        )}
      </View>

      <View style={styles.coordinates}>
        <Subtitle style={styles.coordText}>
          📍 {latitude.toFixed(4)}, {longitude.toFixed(4)}
        </Subtitle>
        {locationName && (
          <Subtitle style={styles.locationName}>{locationName}</Subtitle>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  mapType: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  buttonContainer: {
    flexDirection: "row",
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 120,
  },
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: "#f5f5f5",
  },
  mapIframe: {
    width: "100%",
    height: "100%",
    border: 0,
    borderRadius: 12,
  },
  nativeMapContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e9ecef",
  },
  nativeMapPlaceholder: {
    alignItems: "center",
    padding: 20,
  },
  coordinatesText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
  },
  locationText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#4285F4",
    marginTop: 4,
  },
  markersContainer: {
    marginTop: 20,
    width: "100%",
  },
  markerItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    padding: 8,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 6,
  },
  markerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#FF0000",
    marginRight: 10,
  },
  markerText: {
    fontSize: 12,
    color: "#333",
  },
  nativeMapButton: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  staticMapContainer: {
    flex: 1,
    position: "relative",
  },
  staticMapImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  mapOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  overlayText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#333",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 10,
  },
  loadingState: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    padding: 24,
    alignItems: "center",
  },
  errorTitle: {
    color: "#d32f2f",
    marginBottom: 12,
    textAlign: "center",
  },
  errorText: {
    textAlign: "center",
    marginBottom: 20,
    color: "#666",
  },
  errorButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  setupButton: {
    backgroundColor: "#4285F4",
  },
  osmButton: {
    borderColor: "#4285F4",
  },
  stepsTitle: {
    fontWeight: "bold",
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  stepsList: {
    alignSelf: "flex-start",
    marginLeft: 16,
  },
  step: {
    fontSize: 12,
    marginBottom: 4,
    color: "#666",
  },
  apiWarning: {
    backgroundColor: "#FFF3CD",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FFEAA7",
  },
  warningText: {
    color: "#856404",
    textAlign: "center",
    fontSize: 12,
  },
  coordinates: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  coordText: {
    fontSize: 12,
    color: "#666",
  },
  locationName: {
    fontSize: 12,
    fontWeight: "500",
    color: "#4285F4",
  },
});

export default map;