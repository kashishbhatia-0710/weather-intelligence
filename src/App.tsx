import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, RefreshCw, Sparkles, MapPin, ShieldCheck, Heart } from 'lucide-react';
import { LocationSearchResult, WeatherData, UnitSystem } from './types';
import {
  POPULAR_CITIES,
  fetchWeatherData,
  getLocationByCoords,
} from './services/weather';
import { Header } from './components/Header';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastSection } from './components/ForecastSection';
import { TemperatureChart } from './components/TemperatureChart';
import { AIRecommendations } from './components/AIRecommendations';
import { ErrorState } from './components/ErrorState';

const FAVORITES_KEY = 'weather_favorite_cities_v1';
const UNIT_KEY = 'weather_unit_preference_v1';
const THEME_KEY = 'weather_theme_preference_v1';

export default function App() {
  // Unit & Theme Preference
  const [unit, setUnit] = useState<UnitSystem>(() => {
    try {
      const stored = localStorage.getItem(UNIT_KEY);
      return stored === 'imperial' ? 'imperial' : 'metric';
    } catch {
      return 'metric';
    }
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored !== null) return stored === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });

  // Location & Weather state
  const [selectedCity, setSelectedCity] = useState<LocationSearchResult>(POPULAR_CITIES[0]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Favorites list
  const [favorites, setFavorites] = useState<LocationSearchResult[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Could not read saved favorites', e);
    }
    return [POPULAR_CITIES[0], POPULAR_CITIES[1], POPULAR_CITIES[2]];
  });

  // Apply dark mode class to root HTML
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, String(isDarkMode));
    } catch (e) {
      console.warn('Could not save theme', e);
    }
  }, [isDarkMode]);

  // Load weather for selected city
  const loadWeather = useCallback(async (location: LocationSearchResult) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(location);
      setWeatherData(data);
    } catch (err: any) {
      console.error('Failed to load weather data:', err);
      setError(err.message || 'Could not retrieve weather details for this location.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadWeather(selectedCity);
  }, [selectedCity, loadWeather]);

  // Toggle unit
  const handleToggleUnit = () => {
    const nextUnit = unit === 'metric' ? 'imperial' : 'metric';
    setUnit(nextUnit);
    try {
      localStorage.setItem(UNIT_KEY, nextUnit);
    } catch (e) {
      console.warn('Could not save unit preference', e);
    }
  };

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // City selection
  const handleSelectCity = (location: LocationSearchResult) => {
    setSelectedCity(location);
  };

  // Toggle Favorite City
  const handleToggleFavorite = () => {
    const exists = favorites.some((f) => f.id === selectedCity.id);
    let updated: LocationSearchResult[];
    if (exists) {
      updated = favorites.filter((f) => f.id !== selectedCity.id);
    } else {
      updated = [...favorites, selectedCity];
    }
    setFavorites(updated);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save favorites', e);
    }
  };

  const handleRemoveFavorite = (id: number) => {
    const updated = favorites.filter((f) => f.id !== id);
    setFavorites(updated);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not update favorites', e);
    }
  };

  // Browser Geolocation Trigger
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const userLocation = await getLocationByCoords(lat, lon);
          setSelectedCity(userLocation);
        } catch (err) {
          console.error('Error fetching position location:', err);
          setError('Could not convert your coordinates to a location name.');
        } finally {
          setIsLocating(false);
        }
      },
      (geoErr) => {
        console.warn('Geolocation permission denied or failed:', geoErr);
        setIsLocating(false);
        setError('Location access was denied or timed out. Please search for your city manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const isFavorite = favorites.some((f) => f.id === selectedCity.id);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-blue-500 selection:text-white">
      {/* Container constraint */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Navigation & Header */}
        <Header
          unit={unit}
          onToggleUnit={handleToggleUnit}
          isDarkMode={isDarkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onSelectCity={handleSelectCity}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLocating={isLocating}
          favorites={favorites}
          selectedCityId={selectedCity.id}
          onRemoveFavorite={handleRemoveFavorite}
        />

        {/* Loading Spinner Screen */}
        {loading && !weatherData && (
          <div className="flex flex-col items-center justify-center min-h-[450px] space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-3xl bg-blue-500/10 dark:bg-blue-500/20 animate-ping absolute" />
              <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-10">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
              Fetching atmospheric data for {selectedCity.name}...
            </p>
          </div>
        )}

        {/* Error Screen */}
        {error && !weatherData && (
          <ErrorState
            message={error}
            onRetry={() => loadWeather(selectedCity)}
            onDefaultCity={() => setSelectedCity(POPULAR_CITIES[0])}
          />
        )}

        {/* Main Dashboard Layout */}
        {weatherData && (
          <main className="space-y-6 animate-fade-in">
            {/* Top Grid: Hero Weather Card + AI Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Primary Current Weather Display */}
              <div className="lg:col-span-7 xl:col-span-8">
                <CurrentWeatherCard
                  weather={weatherData}
                  unit={unit}
                  isFavorite={isFavorite}
                  onToggleFavorite={handleToggleFavorite}
                />
              </div>

              {/* Gemini AI Recommendations Section */}
              <div className="lg:col-span-5 xl:col-span-4">
                <AIRecommendations weather={weatherData} />
              </div>
            </div>

            {/* Middle Row: Recharts Temperature Trend Visualizer */}
            <div>
              <TemperatureChart
                hourly={weatherData.hourly}
                daily={weatherData.daily}
                unit={unit}
              />
            </div>

            {/* Bottom Row: 7-Day Forecast */}
            <div>
              <ForecastSection daily={weatherData.daily} unit={unit} />
            </div>
          </main>
        )}

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>
              Powered by <strong className="text-slate-700 dark:text-slate-300">Open-Meteo API</strong> & <strong className="text-blue-600 dark:text-blue-400">Gemini 3.6 Flash AI</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {weatherData && (
              <span>
                Last Synced: {weatherData.lastUpdated}
              </span>
            )}
            <button
              type="button"
              id="footer-refresh-btn"
              onClick={() => loadWeather(selectedCity)}
              className="hover:text-blue-600 dark:hover:text-blue-400 underline font-medium transition-colors"
            >
              Refresh Forecast
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
