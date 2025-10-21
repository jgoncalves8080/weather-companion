/**
 * Infrastructure: Local Storage Repository
 * 
 * This file handles local storage operations for persisting user preferences,
 * cached weather data, and notification settings.
 */

export const STORAGE_KEYS = {
  WEATHER_CACHE: 'weather_companion_cache',
  USER_PREFERENCES: 'weather_companion_preferences',
  NOTIFICATION_SETTINGS: 'weather_companion_notification_settings',
  LAST_SEARCH: 'weather_companion_last_search',
  FAVORITE_CITIES: 'weather_companion_favorite_cities',
  THEME: 'weather_companion_theme',
  LOCATION_PERMISSION: 'weather_companion_location_permission'
} as const;

export interface UserPreferences {
  temperatureUnit: 'celsius' | 'fahrenheit';
  windSpeedUnit: 'kmh' | 'mph' | 'ms';
  pressureUnit: 'hPa' | 'inHg';
  language: 'pt' | 'en' | 'es';
  defaultCity: string;
  autoLocation: boolean;
}

export interface CachedWeatherData {
  data: any;
  timestamp: number;
  city: string;
  expiresAt: number;
}

export interface FavoriteCity {
  name: string;
  country: string;
  coord: {
    lat: number;
    lon: number;
  };
  addedAt: number;
}

export class LocalStorageRepository {
  private static instance: LocalStorageRepository;

  private constructor() {}

  static getInstance(): LocalStorageRepository {
    if (!LocalStorageRepository.instance) {
      LocalStorageRepository.instance = new LocalStorageRepository();
    }
    return LocalStorageRepository.instance;
  }

  private isAvailable(): boolean {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }


  private setItem(key: string, value: any): boolean {
    if (!this.isAvailable()) {
      console.warn('localStorage is not available');
      return false;
    }

    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Failed to set localStorage item ${key}:`, error);
      return false;
    }
  }

  private getItem<T>(key: string, defaultValue?: T): T | null {
    if (!this.isAvailable()) {
      console.warn('localStorage is not available');
      return defaultValue || null;
    }

    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : (defaultValue || null);
    } catch (error) {
      console.error(`Failed to get localStorage item ${key}:`, error);
      return defaultValue || null;
    }
  }

  private removeItem(key: string): boolean {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Failed to remove localStorage item ${key}:`, error);
      return false;
    }
  }

  cacheWeatherData(city: string, data: any, ttlMinutes: number = 10): boolean {
    const now = Date.now();
    const expiresAt = now + (ttlMinutes * 60 * 1000);
    
    const cacheData: CachedWeatherData = {
      data,
      timestamp: now,
      city,
      expiresAt
    };

    return this.setItem(STORAGE_KEYS.WEATHER_CACHE, cacheData);
  }

  getCachedWeatherData(): CachedWeatherData | null {
    const cached = this.getItem<CachedWeatherData>(STORAGE_KEYS.WEATHER_CACHE);
    
    if (!cached) {
      return null;
    }

    if (Date.now() > cached.expiresAt) {
      this.removeCachedWeatherData();
      return null;
    }

    return cached;
  }

  removeCachedWeatherData(): boolean {
    return this.removeItem(STORAGE_KEYS.WEATHER_CACHE);
  }

  saveUserPreferences(preferences: Partial<UserPreferences>): boolean {
    const current = this.getUserPreferences();
    const updated = { ...current, ...preferences };
    return this.setItem(STORAGE_KEYS.USER_PREFERENCES, updated);
  }

  getUserPreferences(): UserPreferences {
    const defaultPreferences: UserPreferences = {
      temperatureUnit: 'celsius',
      windSpeedUnit: 'kmh',
      pressureUnit: 'hPa',
      language: 'pt',
      defaultCity: '',
      autoLocation: true
    };

    return this.getItem<UserPreferences>(
      STORAGE_KEYS.USER_PREFERENCES, 
      defaultPreferences
    ) || defaultPreferences;
  }

  saveNotificationSettings(settings: any): boolean {
    return this.setItem(STORAGE_KEYS.NOTIFICATION_SETTINGS, settings);
  }

  getNotificationSettings(): any {
    const defaultSettings = {
      enabled: false,
      types: ['rain', 'snow', 'cold', 'hot', 'windy'],
      frequency: 'immediate',
      quietHours: {
        enabled: true,
        start: '22:00',
        end: '08:00'
      }
    };

    return this.getItem(STORAGE_KEYS.NOTIFICATION_SETTINGS, defaultSettings);
  }

  saveLastSearch(city: string): boolean {
    return this.setItem(STORAGE_KEYS.LAST_SEARCH, {
      city,
      timestamp: Date.now()
    });
  }

  getLastSearch(): { city: string; timestamp: number } | null {
    return this.getItem(STORAGE_KEYS.LAST_SEARCH);
  }

  addFavoriteCity(city: FavoriteCity): boolean {
    const favorites = this.getFavoriteCities();
    const exists = favorites.some(fav => 
      fav.name === city.name && fav.country === city.country
    );

    if (!exists) {
      favorites.push(city);
      return this.setItem(STORAGE_KEYS.FAVORITE_CITIES, favorites);
    }

    return true;
  }

  removeFavoriteCity(cityName: string, country: string): boolean {
    const favorites = this.getFavoriteCities();
    const filtered = favorites.filter(fav => 
      !(fav.name === cityName && fav.country === country)
    );
    return this.setItem(STORAGE_KEYS.FAVORITE_CITIES, filtered);
  }

  getFavoriteCities(): FavoriteCity[] {
    return this.getItem<FavoriteCity[]>(STORAGE_KEYS.FAVORITE_CITIES, []) || [];
  }

  saveTheme(theme: 'light' | 'dark' | 'system'): boolean {
    return this.setItem(STORAGE_KEYS.THEME, theme);
  }

  getTheme(): 'light' | 'dark' | 'system' {
    return this.getItem<'light' | 'dark' | 'system'>(STORAGE_KEYS.THEME, 'system') || 'system';
  }

  saveLocationPermission(granted: boolean): boolean {
    return this.setItem(STORAGE_KEYS.LOCATION_PERMISSION, {
      granted,
      timestamp: Date.now()
    });
  }

  getLocationPermission(): { granted: boolean; timestamp: number } | null {
    return this.getItem(STORAGE_KEYS.LOCATION_PERMISSION);
  }

  clearAll(): boolean {
    const keys = Object.values(STORAGE_KEYS);
    let allSuccess = true;

    keys.forEach(key => {
      if (!this.removeItem(key)) {
        allSuccess = false;
      }
    });

    return allSuccess;
  }

  getStorageInfo(): {
    used: number;
    available: boolean;
    keys: string[];
  } {
    if (!this.isAvailable()) {
      return {
        used: 0,
        available: false,
        keys: []
      };
    }

    let used = 0;
    const keys: string[] = [];

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('weather_companion_')) {
          keys.push(key);
          const value = localStorage.getItem(key);
          if (value) {
            used += value.length;
          }
        }
      }
    } catch (error) {
      console.error('Failed to calculate storage usage:', error);
    }

    return {
      used,
      available: true,
      keys
    };
  }
}

export function getStorageRepository(): LocalStorageRepository {
  return LocalStorageRepository.getInstance();
}
