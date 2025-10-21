'use client';

import { useCallback, useEffect, useState } from 'react';
import { WeatherForecast } from '../../domain/entities/Weather';
import { getStorageRepository } from '../../infrastructure/persistence/localStorageRepo';
import { useWeather as useWeatherContext } from '../context/WeatherContext';

export function useWeather() {
  return useWeatherContext();
}

export function useWeatherForecast(city?: string) {
  const { state, searchWeather } = useWeather();
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadForecast = useCallback(async (targetCity: string) => {
    if (!targetCity) return;

    setIsLoading(true);
    setError(null);

    try {
      const { WeatherApiClient } = await import('../../infrastructure/api/weatherClient');
      const weatherClient = new WeatherApiClient();
      
      const forecastData = await weatherClient.getWeatherForecast(targetCity, 5);
      setForecast(forecastData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar previsão';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (city) {
      loadForecast(city);
    }
  }, [city, loadForecast]);

  return {
    forecast,
    isLoading,
    error,
    loadForecast
  };
}

export function useLocationWeather() {
  const { state, getCurrentLocation, searchWeatherByLocation } = useWeather();
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const requestLocation = useCallback(async () => {
    setIsRequestingLocation(true);
    setLocationError(null);

    try {
      await getCurrentLocation();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao obter localização';
      setLocationError(errorMessage);
    } finally {
      setIsRequestingLocation(false);
    }
  }, [getCurrentLocation]);

  const searchByCoordinates = useCallback(async (lat: number, lon: number) => {
    try {
      await searchWeatherByLocation(lat, lon);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao buscar clima por localização';
      setLocationError(errorMessage);
    }
  }, [searchWeatherByLocation]);

  return {
    userLocation: state.userLocation,
    isLocationEnabled: state.isLocationEnabled,
    isRequestingLocation,
    locationError,
    requestLocation,
    searchByCoordinates
  };
}

export function useNotifications() {
  const { state, enableNotifications, disableNotifications, sendTestNotification } = useWeather();
  const [isInitializing, setIsInitializing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  const initializeNotifications = useCallback(async () => {
    setIsInitializing(true);
    setInitError(null);

    try {
      await enableNotifications();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao inicializar notificações';
      setInitError(errorMessage);
    } finally {
      setIsInitializing(false);
    }
  }, [enableNotifications]);

  const toggleNotifications = useCallback(async () => {
    if (state.notificationsEnabled) {
      await disableNotifications();
    } else {
      await initializeNotifications();
    }
  }, [state.notificationsEnabled, disableNotifications, initializeNotifications]);

  return {
    isEnabled: state.notificationsEnabled,
    notificationMessage: state.notificationMessage,
    isInitializing,
    initError,
    initializeNotifications,
    toggleNotifications,
    sendTestNotification
  };
}


export function useWeatherCache() {
  const { state, checkCacheValidity, clearCache } = useWeather();
  const [cacheInfo, setCacheInfo] = useState<{
    isValid: boolean;
    lastUpdate: Date | null;
    age: number;
  }>({
    isValid: false,
    lastUpdate: null,
    age: 0
  });

  useEffect(() => {
    const isValid = checkCacheValidity();
    const lastUpdate = state.lastUpdate ? new Date(state.lastUpdate) : null;
    const age = state.lastUpdate ? Date.now() - state.lastUpdate : 0;

    setCacheInfo({
      isValid,
      lastUpdate,
      age
    });
  }, [state.lastUpdate, checkCacheValidity]);

  const formatCacheAge = useCallback((age: number) => {
    const minutes = Math.floor(age / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} dia${days > 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hora${hours > 1 ? 's' : ''}`;
    if (minutes > 0) return `${minutes} minuto${minutes > 1 ? 's' : ''}`;
    return 'Agora';
  }, []);

  return {
    ...cacheInfo,
    clearCache,
    formatCacheAge
  };
}

export function useUserPreferences() {
  const [preferences, setPreferences] = useState(() => {
    const storage = getStorageRepository();
    return storage.getUserPreferences();
  });

  const updatePreferences = useCallback((newPreferences: Partial<typeof preferences>) => {
    const storage = getStorageRepository();
    const updated = { ...preferences, ...newPreferences };
    storage.saveUserPreferences(updated);
    setPreferences(updated);
  }, [preferences]);

  const resetPreferences = useCallback(() => {
    const storage = getStorageRepository();
    const defaultPreferences = storage.getUserPreferences();
    setPreferences(defaultPreferences);
  }, []);

  return {
    preferences,
    updatePreferences,
    resetPreferences
  };
}

export function useFavoriteCities() {
  const [favorites, setFavorites] = useState(() => {
    const storage = getStorageRepository();
    return storage.getFavoriteCities();
  });

  const addFavorite = useCallback((city: { name: string; country: string; coord: { lat: number; lon: number } }) => {
    const storage = getStorageRepository();
    const favoriteCity = {
      ...city,
      addedAt: Date.now()
    };
    
    if (storage.addFavoriteCity(favoriteCity)) {
      setFavorites(storage.getFavoriteCities());
      return true;
    }
    return false;
  }, []);

  const removeFavorite = useCallback((cityName: string, country: string) => {
    const storage = getStorageRepository();
    if (storage.removeFavoriteCity(cityName, country)) {
      setFavorites(storage.getFavoriteCities());
      return true;
    }
    return false;
  }, []);

  const isFavorite = useCallback((cityName: string, country: string) => {
    return favorites.some(fav => fav.name === cityName && fav.country === country);
  }, [favorites]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite
  };
}

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    const storage = getStorageRepository();
    return storage.getTheme();
  });

  const updateTheme = useCallback((newTheme: 'light' | 'dark' | 'system') => {
    const storage = getStorageRepository();
    storage.saveTheme(newTheme);
    setTheme(newTheme);

    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (newTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(newTheme);
    }
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        updateTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, updateTheme]);

  return {
    theme,
    updateTheme
  };
}

export function useAutoRefresh(intervalMinutes: number = 10) {
  const { refreshWeather } = useWeather();
  const [isEnabled, setIsEnabled] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  useEffect(() => {
    if (!isEnabled) return;

    const interval = setInterval(async () => {
      try {
        await refreshWeather();
        setLastRefresh(new Date());
      } catch (error) {
        console.error('Auto-refresh failed:', error);
      }
    }, intervalMinutes * 60 * 1000);

    return () => clearInterval(interval);
  }, [isEnabled, intervalMinutes, refreshWeather]);

  const toggleAutoRefresh = useCallback(() => {
    setIsEnabled(prev => !prev);
  }, []);

  const manualRefresh = useCallback(async () => {
    try {
      await refreshWeather();
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Manual refresh failed:', error);
    }
  }, [refreshWeather]);

  return {
    isEnabled,
    lastRefresh,
    toggleAutoRefresh,
    manualRefresh
  };
}
