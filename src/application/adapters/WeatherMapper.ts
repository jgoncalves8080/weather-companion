/**
 * Application: Weather Mapper
 * 
 * This adapter maps between external API data and domain entities.
 * It handles data transformation and validation.
 */

import { ForecastItem, Weather, WeatherForecast } from '../../domain/entities/Weather';
interface OpenWeatherResponse {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: { all: number };
  rain?: { '1h'?: number; '3h'?: number };
  snow?: { '1h'?: number; '3h'?: number };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

interface OpenWeatherForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: { all: number };
    wind: {
      speed: number;
      deg: number;
      gust?: number;
    };
    visibility: number;
    pop: number;
    rain?: { '1h'?: number; '3h'?: number };
    snow?: { '1h'?: number; '3h'?: number };
    sys: { pod: string };
    dt_txt: string;
  }>;
  city: {
    id: number;
    name: string;
    coord: { lon: number; lat: number };
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

export class WeatherMapper {

  static mapToWeather(apiResponse: OpenWeatherResponse): Weather {
    this.validateWeatherResponse(apiResponse);

    return new Weather(
      apiResponse.coord,
      apiResponse.weather,
      apiResponse.main,
      apiResponse.visibility,
      apiResponse.wind,
      apiResponse.clouds,
      apiResponse.dt,
      apiResponse.sys,
      apiResponse.timezone,
      apiResponse.id,
      apiResponse.name,
      apiResponse.cod,
      apiResponse.rain,
      apiResponse.snow
    );
  }

  static mapToWeatherForecast(apiResponse: OpenWeatherForecastResponse): WeatherForecast {
    this.validateForecastResponse(apiResponse);

    const forecastItems = apiResponse.list.map(item => new ForecastItem(
      item.dt,
      item.main,
      item.weather,
      item.clouds,
      item.wind,
      item.visibility,
      item.pop,
      item.sys,
      item.dt_txt,
      item.rain,
      item.snow
    ));

    return new WeatherForecast(
      apiResponse.cod,
      apiResponse.message,
      apiResponse.cnt,
      forecastItems,
      apiResponse.city
    );
  }
  static mapToDisplayFormat(weather: Weather): {
    location: string;
    temperature: string;
    condition: string;
    description: string;
    icon: string;
    feelsLike: string;
    humidity: string;
    windSpeed: string;
    pressure: string;
    visibility: string;
    sunrise: string;
    sunset: string;
    time: string;
    date: string;
  } {
    return {
      location: weather.name,
      temperature: `${weather.temperatureCelsius}°C`,
      condition: weather.primaryCondition.main,
      description: weather.primaryCondition.description,
      icon: weather.primaryCondition.icon,
      feelsLike: `${weather.feelsLikeCelsius}°C`,
      humidity: `${weather.main.humidity}%`,
      windSpeed: `${weather.wind.speed} m/s`,
      pressure: `${weather.main.pressure} hPa`,
      visibility: `${(weather.visibility / 1000).toFixed(1)} km`,
      sunrise: new Date((weather.sys.sunrise + weather.timezone) * 1000)
        .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      sunset: new Date((weather.sys.sunset + weather.timezone) * 1000)
        .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      time: weather.formattedTime,
      date: weather.formattedDate
    };
  }

  static mapForecastToDisplayFormat(forecast: ForecastItem): {
    time: string;
    date: string;
    temperature: string;
    condition: string;
    description: string;
    icon: string;
    precipitation: string;
    humidity: string;
    windSpeed: string;
  } {
    return {
      time: forecast.formattedTime,
      date: forecast.formattedDate,
      temperature: `${forecast.temperatureCelsius}°C`,
      condition: forecast.primaryCondition.main,
      description: forecast.primaryCondition.description,
      icon: forecast.primaryCondition.icon,
      precipitation: `${forecast.precipitationProbability}%`,
      humidity: `${forecast.main.humidity}%`,
      windSpeed: `${forecast.wind.speed} m/s`
    };
  }

  static getWeatherIconUrl(iconCode: string, size: '2x' | '4x' = '2x'): string {
    return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
  }

  static getWeatherEmoji(condition: string): string {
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

  static getTemperatureColor(temp: number): string {
    if (temp <= 0) return 'text-blue-600';
    if (temp <= 10) return 'text-blue-500';
    if (temp <= 20) return 'text-green-500';
    if (temp <= 30) return 'text-yellow-500';
    if (temp <= 40) return 'text-orange-500';
    return 'text-red-500';
  }

  static getWeatherGradient(condition: string): string {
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

  private static validateWeatherResponse(response: OpenWeatherResponse): void {
    if (!response.coord || typeof response.coord.lat !== 'number' || typeof response.coord.lon !== 'number') {
      throw new Error('Invalid coordinates in weather response');
    }

    if (!response.weather || !Array.isArray(response.weather) || response.weather.length === 0) {
      throw new Error('Invalid weather conditions in response');
    }

    if (!response.main || typeof response.main.temp !== 'number') {
      throw new Error('Invalid main weather data in response');
    }

    if (!response.name || typeof response.name !== 'string') {
      throw new Error('Invalid city name in response');
    }

    if (response.cod !== 200) {
      throw new Error(`API returned error code: ${response.cod}`);
    }
  }

  private static validateForecastResponse(response: OpenWeatherForecastResponse): void {
    if (!response.city || !response.city.name) {
      throw new Error('Invalid city data in forecast response');
    }

    if (!response.list || !Array.isArray(response.list) || response.list.length === 0) {
      throw new Error('Invalid forecast list in response');
    }

    if (response.cod !== '200') {
      throw new Error(`API returned error code: ${response.cod}`);
    }

    response.list.forEach((item, index) => {
      if (!item.dt || !item.main || !item.weather) {
        throw new Error(`Invalid forecast item at index ${index}`);
      }
    });
  }

  static formatTemperature(temp: number, unit: 'celsius' | 'fahrenheit' = 'celsius'): string {
    if (unit === 'fahrenheit') {
      const fahrenheit = Math.round((temp * 9/5) + 32);
      return `${fahrenheit}°F`;
    }
    return `${Math.round(temp)}°C`;
  }

  static formatWindSpeed(speed: number, unit: 'kmh' | 'mph' | 'ms' = 'kmh'): string {
    switch (unit) {
      case 'mph':
        return `${Math.round(speed * 2.237)} mph`;
      case 'ms':
        return `${speed.toFixed(1)} m/s`;
      default:
        return `${Math.round(speed * 3.6)} km/h`;
    }
  }

  static formatPressure(pressure: number, unit: 'hPa' | 'inHg' = 'hPa'): string {
    if (unit === 'inHg') {
      return `${(pressure * 0.02953).toFixed(2)} inHg`;
    }
    return `${pressure} hPa`;
  }
}
