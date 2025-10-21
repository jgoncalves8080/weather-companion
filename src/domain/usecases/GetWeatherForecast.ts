/**
 * Domain Use Case: Get Weather Forecast
 * 
 * This use case defines the business logic for retrieving weather forecasts.
 * It follows the Clean Architecture principles by defining the interface
 * without implementation details.
 */

import { Weather, WeatherForecast } from '../entities/Weather';

export interface WeatherRepository {
  getCurrentWeather(city: string): Promise<Weather>;
  getWeatherForecast(city: string, days?: number): Promise<WeatherForecast>;
  getWeatherByCoordinates(lat: number, lon: number): Promise<Weather>;
  getForecastByCoordinates(lat: number, lon: number, days?: number): Promise<WeatherForecast>;
}

export class GetWeatherForecast {
  constructor(private weatherRepository: WeatherRepository) {}

  async execute(city: string): Promise<Weather> {
    if (!city || city.trim().length === 0) {
      throw new Error('City name is required');
    }

    if (city.length > 100) {
      throw new Error('City name is too long');
    }

    try {
      const weather = await this.weatherRepository.getCurrentWeather(city.trim());
      
      this.validateWeatherData(weather);
      
      return weather;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('404') || error.message.includes('not found')) {
          throw new Error('Cidade não encontrada. Verifique o nome e tente novamente.');
        }
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          throw new Error('Erro de autenticação. Tente novamente mais tarde.');
        }
        if (error.message.includes('429') || error.message.includes('rate limit')) {
          throw new Error('Muitas requisições. Aguarde um momento e tente novamente.');
        }
        throw new Error('Erro ao buscar dados do clima. Tente novamente mais tarde.');
      }
      throw error;
    }
  }

  async executeForecast(city: string, days: number = 5): Promise<WeatherForecast> {
    if (!city || city.trim().length === 0) {
      throw new Error('City name is required');
    }

    if (days < 1 || days > 16) {
      throw new Error('Number of days must be between 1 and 16');
    }

    try {
      const forecast = await this.weatherRepository.getWeatherForecast(city.trim(), days);
      
      this.validateForecastData(forecast);
      
      return forecast;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('404') || error.message.includes('not found')) {
          throw new Error('Cidade não encontrada. Verifique o nome e tente novamente.');
        }
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          throw new Error('Erro de autenticação. Tente novamente mais tarde.');
        }
        if (error.message.includes('429') || error.message.includes('rate limit')) {
          throw new Error('Muitas requisições. Aguarde um momento e tente novamente.');
        }
        throw new Error('Erro ao buscar previsão do tempo. Tente novamente mais tarde.');
      }
      throw error;
    }
  }

  async executeByCoordinates(lat: number, lon: number): Promise<Weather> {
    this.validateCoordinates(lat, lon);

    try {
      const weather = await this.weatherRepository.getWeatherByCoordinates(lat, lon);
      
      this.validateWeatherData(weather);
      
      return weather;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('404') || error.message.includes('not found')) {
          throw new Error('Localização não encontrada. Verifique as coordenadas.');
        }
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          throw new Error('Erro de autenticação. Tente novamente mais tarde.');
        }
        if (error.message.includes('429') || error.message.includes('rate limit')) {
          throw new Error('Muitas requisições. Aguarde um momento e tente novamente.');
        }
        throw new Error('Erro ao buscar dados do clima. Tente novamente mais tarde.');
      }
      throw error;
    }
  }

  async executeForecastByCoordinates(lat: number, lon: number, days: number = 5): Promise<WeatherForecast> {
    this.validateCoordinates(lat, lon);

    if (days < 1 || days > 16) {
      throw new Error('Number of days must be between 1 and 16');
    }

    try {
      const forecast = await this.weatherRepository.getForecastByCoordinates(lat, lon, days);
      
      this.validateForecastData(forecast);
      
      return forecast;
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('404') || error.message.includes('not found')) {
          throw new Error('Localização não encontrada. Verifique as coordenadas.');
        }
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          throw new Error('Erro de autenticação. Tente novamente mais tarde.');
        }
        if (error.message.includes('429') || error.message.includes('rate limit')) {
          throw new Error('Muitas requisições. Aguarde um momento e tente novamente.');
        }
        throw new Error('Erro ao buscar previsão do tempo. Tente novamente mais tarde.');
      }
      throw error;
    }
  }

  private validateWeatherData(weather: Weather): void {
    if (!weather.name || weather.name.trim().length === 0) {
      throw new Error('Invalid weather data: missing city name');
    }

    if (weather.main.temp < -100 || weather.main.temp > 100) {
      throw new Error('Invalid weather data: temperature out of range');
    }

    if (weather.main.humidity < 0 || weather.main.humidity > 100) {
      throw new Error('Invalid weather data: humidity out of range');
    }

    if (weather.wind.speed < 0 || weather.wind.speed > 200) {
      throw new Error('Invalid weather data: wind speed out of range');
    }

    if (!weather.weather || weather.weather.length === 0) {
      throw new Error('Invalid weather data: missing weather conditions');
    }
  }

  private validateForecastData(forecast: WeatherForecast): void {
    if (!forecast.city || !forecast.city.name) {
      throw new Error('Invalid forecast data: missing city information');
    }

    if (!forecast.list || forecast.list.length === 0) {
      throw new Error('Invalid forecast data: missing forecast list');
    }

    forecast.list.forEach((item, index) => {
      if (item.main.temp < -100 || item.main.temp > 100) {
        throw new Error(`Invalid forecast data: temperature out of range at index ${index}`);
      }
    });
  }

  private validateCoordinates(lat: number, lon: number): void {
    if (typeof lat !== 'number' || typeof lon !== 'number') {
      throw new Error('Coordinates must be numbers');
    }

    if (isNaN(lat) || isNaN(lon)) {
      throw new Error('Coordinates cannot be NaN');
    }

    if (lat < -90 || lat > 90) {
      throw new Error('Latitude must be between -90 and 90 degrees');
    }

    if (lon < -180 || lon > 180) {
      throw new Error('Longitude must be between -180 and 180 degrees');
    }
  }
}
