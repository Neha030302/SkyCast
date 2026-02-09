import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AirQualityCard from "../components/AirQualityCard";
import CurrentWeather from "../components/CurrentWeather";
import ForecastList from "../components/ForecastList";
import { Button, Subtitle, Title } from "../components/StyledComponents";
import WeatherCard from "../components/WeatherCard";
import WeatherChart from "../components/WeatherChart";
import { useTheme } from "../constants/theme";
import {
  fetchAirQuality,
  fetchForecast,
  fetchWeatherData,
  searchCity,
} from "../utils/weatherAPI";

export default function HomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [location, setLocation] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [unit, setUnit] = useState("metric");
  const [savedLocations, setSavedLocations] = useState([]);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadSavedLocations();
    requestLocationPermission();
  }, []);

  const loadSavedLocations = async () => {
    try {
      const saved = await AsyncStorage.getItem("@saved_locations");
      if (saved) setSavedLocations(JSON.parse(saved));
    } catch (error) {
      console.error("Error loading saved locations:", error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Location permission is required for accurate weather data.",
        );
        loadLastLocation();
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
      fetchWeather(location.coords.latitude, location.coords.longitude);
    } catch (error) {
      console.error("Error getting location:", error);
      loadLastLocation();
    }
  };

  const loadLastLocation = async () => {
    try {
      const lastLocation = await AsyncStorage.getItem("@last_location");
      if (lastLocation) {
        const { lat, lon, name } = JSON.parse(lastLocation);
        fetchWeather(lat, lon);
      } else {
        fetchWeather(40.7128, -74.006); // NYC
      }
    } catch (error) {
      console.error("Error loading last location:", error);
    }
  };

  const fetchWeather = async (lat, lon) => {
    try {
      const [weather, forecastData, aqi] = await Promise.all([
        fetchWeatherData(lat, lon, unit),
        fetchForecast(lat, lon, unit),
        fetchAirQuality(lat, lon),
      ]);

      setWeatherData(weather);
      setForecast(forecastData.list.slice(0, 8));
      setAirQuality(aqi);

      await AsyncStorage.setItem(
        "@last_location",
        JSON.stringify({
          lat,
          lon,
          name: weather.name,
        }),
      );
    } catch (error) {
      Alert.alert("Error", "Failed to fetch weather data");
      console.error(error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (location) {
      await fetchWeather(location.coords.latitude, location.coords.longitude);
    }
    setRefreshing(false);
  };

  const toggleUnit = () => {
    setUnit((prev) => (prev === "metric" ? "imperial" : "metric"));
  };

  const saveCurrentLocation = async () => {
    if (!weatherData) return;

    const newLocation = {
      name: weatherData.name,
      lat: weatherData.coord.lat,
      lon: weatherData.coord.lon,
      timestamp: Date.now(),
    };

    const updated = [
      newLocation,
      ...savedLocations.filter((loc) => loc.name !== weatherData.name),
    ].slice(0, 5);
    setSavedLocations(updated);
    await AsyncStorage.setItem("@saved_locations", JSON.stringify(updated));
    Alert.alert("Success", "Location saved!");
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const results = await searchCity(searchQuery);
      setSearchResults(results);
    } catch (error) {
      Alert.alert("Error", "Failed to search locations");
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const selectLocation = (city) => {
    setSearchModalVisible(false);
    setSearchQuery("");
    setSearchResults([]);
    fetchWeather(city.lat, city.lon);
  };

  const removeSavedLocation = async (locationName) => {
    Alert.alert(
      "Remove Location",
      `Remove ${locationName} from saved locations?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const updated = savedLocations.filter(
              (loc) => loc.name !== locationName,
            );
            setSavedLocations(updated);
            await AsyncStorage.setItem(
              "@saved_locations",
              JSON.stringify(updated),
            );
          },
        },
      ],
    );
  };

  if (!weatherData) {
    return (
      <LinearGradient
        colors={theme.gradients.primary}
        style={styles.loadingContainer}
      >
        <MaterialCommunityIcons name="weather-cloudy" size={80} color="white" />
        <Title style={{ color: "#fff", marginTop: 20 }}>
          Loading weather data...
        </Title>
      </LinearGradient>
    );
  }

  return (
    <>
      <LinearGradient colors={theme.gradients.primary} style={{ flex: 1 }}>
        <ScrollView
          style={styles.container}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#fff"
              colors={["#fff"]}
            />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setSearchModalVisible(true)}>
              <Ionicons name="search" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(`/details/${weatherData.name}`)}
              style={styles.locationButton}
            >
              <View>
                <Title style={styles.locationText}>{weatherData.name}</Title>
                <Subtitle style={styles.dateText}>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </Subtitle>
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={toggleUnit} style={styles.unitButton}>
              <Title style={styles.unitText}>
                °{unit === "metric" ? "C" : "F"}
              </Title>
            </TouchableOpacity>
          </View>

          {/* Current Weather */}
          <CurrentWeather data={weatherData} unit={unit} />

          {/* Quick Actions */}
          <View style={styles.actionsContainer}>
            <Button
              title="Save Location"
              onPress={saveCurrentLocation}
              variant="outline"
              icon={<Ionicons name="bookmark-outline" size={20} color="#fff" />}
              style={styles.actionButton}
            />
            <Button
              title="Search City"
              onPress={() => setSearchModalVisible(true)}
              variant="outline"
              icon={<Ionicons name="search-outline" size={20} color="#fff" />}
              style={styles.actionButton}
            />
            <Button
              title="View Map"
              onPress={() => router.push("/map")}
              variant="outline"
              icon={<Ionicons name="map-outline" size={20} color="#fff" />}
              style={styles.actionButton}
            />
          </View>

          {/* Forecast Section */}
          <ForecastList forecast={forecast} unit={unit} />

          {/* Weather Chart */}
          <WeatherChart forecast={forecast} unit={unit} />

          {/* Air Quality */}
          {airQuality && <AirQualityCard data={airQuality} />}

          {/* Weather Details */}
          <View style={styles.detailsContainer}>
            <WeatherCard
              title="Sunrise & Sunset"
              icon="weather-sunset"
              value={`${new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} / ${new Date(weatherData.sys.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
              color={theme.colors.warning}
            />

            <WeatherCard
              title="Wind Speed"
              icon="weather-windy"
              value={`${weatherData.wind.speed} m/s`}
              color={theme.colors.info}
              onPress={() =>
                Alert.alert(
                  "Wind Details",
                  `Speed: ${weatherData.wind.speed} m/s\nDirection: ${weatherData.wind.deg}°`,
                )
              }
            />

            <WeatherCard
              title="Humidity"
              icon="water-percent"
              value={`${weatherData.main.humidity}%`}
              color={theme.colors.secondary}
            />

            <WeatherCard
              title="Visibility"
              icon="eye"
              value={`${(weatherData.visibility / 1000).toFixed(1)} km`}
              color={theme.colors.primary}
            />
          </View>

          {/* Saved Locations Preview */}
          {savedLocations.length > 0 && (
            <View style={styles.savedContainer}>
              <View style={styles.savedHeader}>
                <Title style={{ color: "#fff" }}>Saved Locations</Title>
                <TouchableOpacity onPress={() => router.push("/locations")}>
                  <Subtitle style={{ color: "rgba(255,255,255,0.8)" }}>
                    View All
                  </Subtitle>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {savedLocations.slice(0, 3).map((loc, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.savedLocationCard}
                    onPress={() => fetchWeather(loc.lat, loc.lon)}
                    onLongPress={() => removeSavedLocation(loc.name)}
                  >
                    <Ionicons name="location" size={20} color="#fff" />
                    <View style={styles.savedLocationInfo}>
                      <Subtitle style={styles.savedText}>{loc.name}</Subtitle>
                      <Subtitle style={styles.savedTime}>
                        {new Date(loc.timestamp).toLocaleDateString()}
                      </Subtitle>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </LinearGradient>

      {/* Search Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={searchModalVisible}
        onRequestClose={() => {
          setSearchModalVisible(false);
          setSearchQuery("");
          setSearchResults([]);
        }}
      >
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={theme.gradients.dark}
            style={styles.modalContent}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setSearchModalVisible(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
              <Title style={{ color: "#fff", marginLeft: 16 }}>
                Search City
              </Title>
              <View style={{ width: 40 }} />
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <View style={styles.searchInputContainer}>
                <Ionicons
                  name="search"
                  size={20}
                  color="rgba(255,255,255,0.7)"
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Enter city name..."
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onSubmitEditing={handleSearch}
                  autoFocus={true}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")}>
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color="rgba(255,255,255,0.7)"
                    />
                  </TouchableOpacity>
                )}
              </View>
              <Button
                title="Search"
                onPress={handleSearch}
                disabled={isSearching || !searchQuery.trim()}
                style={styles.searchButton}
              />
            </View>

            {/* Search Results */}
            <View style={styles.resultsContainer}>
              {isSearching ? (
                <View style={styles.loadingResults}>
                  <MaterialCommunityIcons
                    name="weather-cloudy"
                    size={40}
                    color="rgba(255,255,255,0.5)"
                  />
                  <Subtitle style={styles.loadingText}>Searching...</Subtitle>
                </View>
              ) : searchResults.length > 0 ? (
                <FlatList
                  data={searchResults}
                  keyExtractor={(item, index) => `${item.name}-${index}`}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.resultItem}
                      onPress={() => selectLocation(item)}
                    >
                      <Ionicons
                        name="location"
                        size={24}
                        color={theme.colors.primary}
                      />
                      <View style={styles.resultInfo}>
                        <Subtitle style={styles.resultName}>
                          {item.name}
                        </Subtitle>
                        <Subtitle style={styles.resultDetails}>
                          {item.state ? `${item.state}, ` : ""}
                          {item.country}
                        </Subtitle>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="rgba(255,255,255,0.5)"
                      />
                    </TouchableOpacity>
                  )}
                  ListHeaderComponent={
                    <Subtitle style={styles.resultsHeader}>
                      Search Results ({searchResults.length})
                    </Subtitle>
                  }
                />
              ) : searchQuery.length > 0 ? (
                <View style={styles.noResults}>
                  <Ionicons
                    name="location-outline"
                    size={50}
                    color="rgba(255,255,255,0.3)"
                  />
                  <Subtitle style={styles.noResultsText}>
                    No results found for "{searchQuery}"
                  </Subtitle>
                  <Subtitle style={styles.noResultsHint}>
                    Try another city name
                  </Subtitle>
                </View>
              ) : (
                <View style={styles.initialState}>
                  <Ionicons
                    name="search"
                    size={60}
                    color="rgba(255,255,255,0.3)"
                  />
                  <Subtitle style={styles.initialText}>
                    Search for any city worldwide
                  </Subtitle>
                  <View style={styles.popularCities}>
                    <Subtitle style={styles.popularTitle}>
                      Popular Cities:
                    </Subtitle>
                    {["Modinagar", "Ghaziabad", "Delhi", "Meerut", "Kajampur"].map(
                      (city) => (
                        <TouchableOpacity
                          key={city}
                          style={styles.popularCity}
                          onPress={() => {
                            setSearchQuery(city);
                            handleSearch();
                          }}
                        >
                          <Ionicons
                            name="location-outline"
                            size={16}
                            color="rgba(255,255,255,0.7)"
                          />
                          <Subtitle style={styles.popularCityText}>
                            {city}
                          </Subtitle>
                        </TouchableOpacity>
                      ),
                    )}
                  </View>
                </View>
              )}
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 8,
  },
  locationButton: {
    alignItems: "center",
  },
  locationText: {
    color: "#fff",
    fontSize: 20,
  },
  dateText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  unitButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  unitText: {
    color: "#fff",
    fontSize: 16,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderColor: "rgba(255,255,255,0.5)",
  },
  detailsContainer: {
    paddingHorizontal: 16,
  },
  savedContainer: {
    marginTop: 20,
    marginBottom: 40,
    paddingHorizontal: 16,
  },
  savedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  savedLocationCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 140,
  },
  savedLocationInfo: {
    marginLeft: 8,
  },
  savedText: {
    color: "#fff",
    fontSize: 14,
  },
  savedTime: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 10,
    marginTop: 2,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    flex: 1,
    marginTop: 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    marginLeft: 8,
    fontSize: 16,
  },
  searchButton: {
    width: "100%",
  },
  resultsContainer: {
    flex: 1,
  },
  loadingResults: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "rgba(255,255,255,0.7)",
    marginTop: 12,
  },
  resultsHeader: {
    color: "rgba(255,255,255,0.7)",
    marginBottom: 12,
    fontSize: 12,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultName: {
    color: "#fff",
    fontSize: 16,
  },
  resultDetails: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 12,
    marginTop: 2,
  },
  noResults: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  noResultsText: {
    color: "rgba(255,255,255,0.7)",
    marginTop: 16,
    textAlign: "center",
  },
  noResultsHint: {
    color: "rgba(255,255,255,0.5)",
    marginTop: 8,
    fontSize: 12,
  },
  initialState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  initialText: {
    color: "rgba(255,255,255,0.7)",
    marginTop: 16,
    textAlign: "center",
  },
  popularCities: {
    marginTop: 24,
    width: "100%",
  },
  popularTitle: {
    color: "rgba(255,255,255,0.5)",
    marginBottom: 12,
    fontSize: 12,
  },
  popularCity: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  popularCityText: {
    color: "rgba(255,255,255,0.8)",
    marginLeft: 8,
    fontSize: 14,
  },
});
