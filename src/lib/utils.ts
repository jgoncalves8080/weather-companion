
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTemperature(
  temp: number, 
  unit: 'celsius' | 'fahrenheit' = 'celsius'
): string {
  if (unit === 'fahrenheit') {
    const fahrenheit = Math.round((temp * 9/5) + 32);
    return `${fahrenheit}°F`;
  }
  return `${Math.round(temp)}°C`;
}

export function formatWindSpeed(
  speed: number, 
  unit: 'kmh' | 'mph' | 'ms' = 'kmh'
): string {
  switch (unit) {
    case 'mph':
      return `${Math.round(speed * 2.237)} mph`;
    case 'ms':
      return `${speed.toFixed(1)} m/s`;
    default:
      return `${Math.round(speed * 3.6)} km/h`;
  }
}

export function formatPressure(
  pressure: number, 
  unit: 'hPa' | 'inHg' = 'hPa'
): string {
  if (unit === 'inHg') {
    return `${(pressure * 0.02953).toFixed(2)} inHg`;
  }
  return `${pressure} hPa`;
}

export function formatHumidity(humidity: number): string {
  return `${humidity}%`;
}

export function formatVisibility(visibility: number): string {
  if (visibility >= 1000) {
    return `${(visibility / 1000).toFixed(1)} km`;
  }
  return `${visibility} m`;
}

export function formatTime(
  timestamp: number, 
  locale: string = 'pt-BR',
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(timestamp * 1000);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    ...options
  };
  return date.toLocaleTimeString(locale, defaultOptions);
}

export function formatDate(
  timestamp: number, 
  locale: string = 'pt-BR',
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(timestamp * 1000);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  };
  return date.toLocaleDateString(locale, defaultOptions);
}

export function getWeatherEmoji(condition: string): string {
  const conditionMap: { [key: string]: string } = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️',
    'Dust': '🌪️',
    'Sand': '🌪️',
    'Ash': '🌋',
    'Squall': '💨',
    'Tornado': '🌪️'
  };

  return conditionMap[condition] || '🌤️';
}

export function getWeatherIconUrl(
  iconCode: string, 
  size: '1x' | '2x' | '4x' = '2x'
): string {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
}

export function getTemperatureColor(temp: number): string {
  if (temp <= 0) return 'text-blue-600 dark:text-blue-400';
  if (temp <= 10) return 'text-blue-500 dark:text-blue-300';
  if (temp <= 20) return 'text-green-500 dark:text-green-400';
  if (temp <= 30) return 'text-yellow-500 dark:text-yellow-400';
  if (temp <= 40) return 'text-orange-500 dark:text-orange-400';
  return 'text-red-500 dark:text-red-400';
}

export function getWeatherGradient(condition: string): string {
  const gradientMap: { [key: string]: string } = {
    'Clear': 'from-yellow-400 via-orange-300 to-yellow-500',
    'Clouds': 'from-gray-300 via-gray-400 to-gray-500',
    'Rain': 'from-blue-400 via-blue-500 to-blue-600',
    'Drizzle': 'from-blue-300 via-blue-400 to-blue-500',
    'Thunderstorm': 'from-purple-600 via-gray-700 to-purple-800',
    'Snow': 'from-blue-200 via-blue-300 to-white',
    'Mist': 'from-gray-200 via-gray-300 to-gray-400',
    'Fog': 'from-gray-200 via-gray-300 to-gray-400',
    'Haze': 'from-yellow-200 via-orange-200 to-yellow-300'
  };

  return gradientMap[condition] || 'from-blue-300 via-blue-400 to-blue-500';
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

export function getUserAgent(): {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isTouch: false
    };
  }

  const userAgent = navigator.userAgent;
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const isTablet = /iPad|Android(?=.*Tablet)/i.test(userAgent);
  const isDesktop = !isMobile && !isTablet;
  const isTouch = isTouchDevice();

  return {
    isMobile,
    isTablet,
    isDesktop,
    isTouch
  };
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const result = document.execCommand('copy');
      document.body.removeChild(textArea);
      return result;
    }
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}

export async function shareContent(data: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<boolean> {
  try {
    if (navigator.share) {
      await navigator.share(data);
      return true;
    } else {
      // Fallback: copy URL to clipboard
      const shareText = `${data.title || ''} ${data.text || ''} ${data.url || ''}`.trim();
      return await copyToClipboard(shareText);
    }
  } catch (error) {
    console.error('Failed to share content:', error);
    return false;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function getRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days} dia${days > 1 ? 's' : ''} atrás`;
  if (hours > 0) return `${hours} hora${hours > 1 ? 's' : ''} atrás`;
  if (minutes > 0) return `${minutes} minuto${minutes > 1 ? 's' : ''} atrás`;
  return 'Agora';
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxAttempts) {
        throw lastError;
      }
      
      await sleep(delay * Math.pow(2, attempt - 1));
    }
  }
  
  throw lastError!;
}

export function parseQueryString(query: string): Record<string, string> {
  const params = new URLSearchParams(query);
  const result: Record<string, string> = {};
  
  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  
  return result;
}

export function buildQueryString(params: Record<string, string | number | boolean>): string {
  const searchParams = new URLSearchParams();
  
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  }
  
  return searchParams.toString();
}
