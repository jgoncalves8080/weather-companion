'use client';

import { createContext, ReactNode, useContext, useEffect, useReducer } from 'react';
import { Weather, WeatherForecast } from '../../domain/entities/Weather';
import { WeatherMessage } from '../../domain/services/generateWeatherMessage';
import { GetWeatherForecast } from '../../domain/usecases/GetWeatherForecast';
import { WeatherApiClient } from '../../infrastructure/api/weatherClient';
import { getPushManager } from '../../infrastructure/notifications/pushManager';
import { getStorageRepository } from '../../infrastructure/persistence/localStorageRepo';

interface WeatherState {
  currentWeather: Weather | null;
  forecast: WeatherForecast | null;
  lastSearch: string;
  
  isLoading: boolean;
  isLoadingForecast: boolean;
  
  error: string | null;
  forecastError: string | null;
  
  selectedCity: string;
  isLocationEnabled: boolean;
  userLocation: { lat: number; lon: number } | null;
  
  notificationMessage: WeatherMessage | null;
  notificationsEnabled: boolean;
  
  lastUpdate: number | null;
  cacheExpired: boolean;
}

type WeatherAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_FORECAST_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_FORECAST_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_WEATHER'; payload: Weather }
  | { type: 'SET_FORECAST'; payload: WeatherForecast }
  | { type: 'SET_SELECTED_CITY'; payload: string }
  | { type: 'SET_USER_LOCATION'; payload: { lat: number; lon: number } | null }
  | { type: 'SET_LOCATION_ENABLED'; payload: boolean }
  | { type: 'SET_NOTIFICATION_MESSAGE'; payload: WeatherMessage | null }
  | { type: 'SET_NOTIFICATIONS_ENABLED'; payload: boolean }
  | { type: 'SET_LAST_UPDATE'; payload: number }
  | { type: 'CLEAR_DATA' }
  | { type: 'CLEAR_ERRORS' };

const initialState: WeatherState = {
  currentWeather: null,
  forecast: null,
  lastSearch: '',
  isLoading: false,
  isLoadingForecast: false,
  error: null,
  forecastError: null,
  selectedCity: '',
  isLocationEnabled: false,
  userLocation: null,
  notificationMessage: null,
  notificationsEnabled: false,
  lastUpdate: null,
  cacheExpired: false
};

function weatherReducer(state: WeatherState, action: WeatherAction): WeatherState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_FORECAST_LOADING':
      return { ...state, isLoadingForecast: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_FORECAST_ERROR':
      return { ...state, forecastError: action.payload };
    
    case 'SET_CURRENT_WEATHER':
      return { 
        ...state, 
        currentWeather: action.payload,
        error: null,
        lastUpdate: Date.now()
      };
    
    case 'SET_FORECAST':
      return { 
        ...state, 
        forecast: action.payload,
        forecastError: null
      };
    
    case 'SET_SELECTED_CITY':
      return { ...state, selectedCity: action.payload };
    
    case 'SET_USER_LOCATION':
      return { ...state, userLocation: action.payload };
    
    case 'SET_LOCATION_ENABLED':
      return { ...state, isLocationEnabled: action.payload };
    
    case 'SET_NOTIFICATION_MESSAGE':
      return { ...state, notificationMessage: action.payload };
    
    case 'SET_NOTIFICATIONS_ENABLED':
      return { ...state, notificationsEnabled: action.payload };
    
    case 'SET_LAST_UPDATE':
      return { ...state, lastUpdate: action.payload };
    
    case 'CLEAR_DATA':
      return {
        ...state,
        currentWeather: null,
        forecast: null,
        error: null,
        forecastError: null,
        notificationMessage: null
      };
    
    case 'CLEAR_ERRORS':
      return {
        ...state,
        error: null,
        forecastError: null
      };
    
    default:
      return state;
  }
}

interface WeatherContextType {
  state: WeatherState;
  
  searchWeather: (city: string) => Promise<void>;
  searchWeatherByLocation: (lat: number, lon: number) => Promise<void>;
  getCurrentLocation: () => Promise<void>;
  refreshWeather: () => Promise<void>;
  clearData: () => void;
  clearErrors: () => void;
  
  enableNotifications: () => Promise<void>;
  disableNotifications: () => Promise<void>;
  sendTestNotification: () => Promise<void>;
  
  checkCacheValidity: () => boolean;
  clearCache: () => void;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

interface WeatherProviderProps {
  children: ReactNode;
}

export function WeatherProvider({ children }: WeatherProviderProps) {
  const [state, dispatch] = useReducer(weatherReducer, initialState);
  
  const weatherClient = new WeatherApiClient();
  const weatherUseCase = new GetWeatherForecast(weatherClient);
  const pushManager = getPushManager();
  const storage = getStorageRepository();

  useEffect(() => {
    const initialize = async () => {
      try {
        const preferences = storage.getUserPreferences();
        const notificationSettings = storage.getNotificationSettings();
        const lastSearch = storage.getLastSearch();
        const locationPermission = storage.getLocationPermission();

        if (lastSearch) {
          dispatch({ type: 'SET_SELECTED_CITY', payload: lastSearch.city });
        }

        dispatch({ 
          type: 'SET_NOTIFICATIONS_ENABLED', 
          payload: notificationSettings.enabled 
        });

        if (locationPermission?.granted) {
          dispatch({ type: 'SET_LOCATION_ENABLED', payload: true });
          await getCurrentLocation();
        }

        const cachedData = storage.getCachedWeatherData();
        if (cachedData && !checkCacheValidity()) {
          dispatch({ type: 'SET_CURRENT_WEATHER', payload: cachedData.data });
          dispatch({ type: 'SET_LAST_UPDATE', payload: cachedData.timestamp });
        } else if (lastSearch) {
          await searchWeather(lastSearch.city);
        }

        if (notificationSettings.enabled) {
          try {
            await pushManager.initialize();
            const isSubscribed = await pushManager.isSubscribed();
            dispatch({ 
              type: 'SET_NOTIFICATIONS_ENABLED', 
              payload: isSubscribed 
            });
          } catch (error) {
            console.error('Failed to initialize push notifications:', error);
          }
        }
      } catch (error) {
        console.error('Failed to initialize weather context:', error);
      }
    };

    initialize();
  }, []);

  const searchWeather = async (city: string): Promise<void> => {
    if (!city.trim()) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_SELECTED_CITY', payload: city });

    try {
      const weather = await weatherUseCase.execute(city);
      dispatch({ type: 'SET_CURRENT_WEATHER', payload: weather });

      storage.cacheWeatherData(city, weather);
      storage.saveLastSearch(city);

      const { WeatherMessageGenerator } = await import('../../domain/services/generateWeatherMessage');
      const message = WeatherMessageGenerator.generateMessage(weather);
      dispatch({ type: 'SET_NOTIFICATION_MESSAGE', payload: message });

      if (state.notificationsEnabled && message.priority !== 'low') {
        try {
          await pushManager.sendWeatherNotification(message);
        } catch (error) {
          console.error('Failed to send notification:', error);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const searchWeatherByLocation = async (lat: number, lon: number): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_USER_LOCATION', payload: { lat, lon } });

    try {
      const weather = await weatherUseCase.executeByCoordinates(lat, lon);
      dispatch({ type: 'SET_CURRENT_WEATHER', payload: weather });
      dispatch({ type: 'SET_SELECTED_CITY', payload: weather.name });

      storage.cacheWeatherData(weather.name, weather);
      storage.saveLastSearch(weather.name);

      const { WeatherMessageGenerator } = await import('../../domain/services/generateWeatherMessage');
      const message = WeatherMessageGenerator.generateMessage(weather);
      dispatch({ type: 'SET_NOTIFICATION_MESSAGE', payload: message });

      if (state.notificationsEnabled && message.priority !== 'low') {
        try {
          await pushManager.sendWeatherNotification(message);
        } catch (error) {
          console.error('Failed to send notification:', error);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const getCurrentLocation = async (): Promise<void> => {
    if (!navigator.geolocation) {
      dispatch({ type: 'SET_ERROR', payload: 'Geolocalização não suportada' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        });
      });

      const { latitude, longitude } = position.coords;
      dispatch({ type: 'SET_LOCATION_ENABLED', payload: true });
      storage.saveLocationPermission(true);
      
      await searchWeatherByLocation(latitude, longitude);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao obter localização';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      dispatch({ type: 'SET_LOCATION_ENABLED', payload: false });
      storage.saveLocationPermission(false);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const refreshWeather = async (): Promise<void> => {
    if (state.selectedCity) {
      await searchWeather(state.selectedCity);
    } else if (state.userLocation) {
      await searchWeatherByLocation(state.userLocation.lat, state.userLocation.lon);
    }
  };

  const clearData = (): void => {
    dispatch({ type: 'CLEAR_DATA' });
    storage.clearAll();
  };

  const clearErrors = (): void => {
    dispatch({ type: 'CLEAR_ERRORS' });
  };

  const enableNotifications = async (): Promise<void> => {
    try {
      await pushManager.initialize();
      const permission = await pushManager.requestPermission();
      
      if (permission === 'granted') {
        await pushManager.subscribe();
        dispatch({ type: 'SET_NOTIFICATIONS_ENABLED', payload: true });
        
        const settings = storage.getNotificationSettings();
        settings.enabled = true;
        storage.saveNotificationSettings(settings);
      } else {
        throw new Error('Permissão de notificação negada');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao habilitar notificações';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const disableNotifications = async (): Promise<void> => {
    try {
      await pushManager.unsubscribe();
      dispatch({ type: 'SET_NOTIFICATIONS_ENABLED', payload: false });
      
      const settings = storage.getNotificationSettings();
      settings.enabled = false;
      storage.saveNotificationSettings(settings);
    } catch (error) {
      console.error('Failed to disable notifications:', error);
    }
  };

  const sendTestNotification = async (): Promise<void> => {
    try {
      const testMessage: WeatherMessage = {
        type: 'sunny',
        title: 'Teste de Notificação',
        message: 'Esta é uma notificação de teste do Weather Companion! 🌤️',
        emoji: '🌤️',
        priority: 'low',
        actionRequired: false
      };

      await pushManager.sendWeatherNotification(testMessage);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao enviar notificação de teste';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const checkCacheValidity = (): boolean => {
    if (!state.lastUpdate) return false;
    const now = Date.now();
    const cacheAge = now - state.lastUpdate;
    const maxAge = 10 * 60 * 1000; // 10 minutes
    return cacheAge < maxAge;
  };

  const clearCache = (): void => {
    storage.removeCachedWeatherData();
    dispatch({ type: 'SET_LAST_UPDATE', payload: 0 });
  };

  const contextValue: WeatherContextType = {
    state,
    searchWeather,
    searchWeatherByLocation,
    getCurrentLocation,
    refreshWeather,
    clearData,
    clearErrors,
    enableNotifications,
    disableNotifications,
    sendTestNotification,
    checkCacheValidity,
    clearCache
  };

  return (
    <WeatherContext.Provider value={contextValue}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather(): WeatherContextType {
  const context = useContext(WeatherContext);
  if (context === undefined) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
}
