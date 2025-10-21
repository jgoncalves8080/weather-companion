/**
 * Infrastructure: Weather API Client
 * 
 * This file contains the implementation of the weather API client.
 * It handles communication with external weather services.
 */

import { ForecastItem, Weather, WeatherForecast } from '../../domain/entities/Weather';
import { WeatherRepository } from '../../domain/usecases/GetWeatherForecast';

interface OpenWeatherResponse {
  coord: {
    lon: number;
    lat: number;
  };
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
  clouds: {
    all: number;
  };
  rain?: {
    '1h'?: number;
    '3h'?: number;
  };
  snow?: {
    '1h'?: number;
    '3h'?: number;
  };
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
    clouds: {
      all: number;
    };
    wind: {
      speed: number;
      deg: number;
      gust?: number;
    };
    visibility: number;
    pop: number;
    rain?: {
      '1h'?: number;
      '3h'?: number;
    };
    snow?: {
      '1h'?: number;
      '3h'?: number;
    };
    sys: {
      pod: string;
    };
    dt_txt: string;
  }>;
  city: {
    id: number;
    name: string;
    coord: {
      lon: number;
      lat: number;
    };
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

interface OneCallResponse {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  current: {
    dt: number;
    sunrise: number;
    sunset: number;
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
    dew_point: number;
    uvi: number;
    clouds: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    wind_gust?: number;
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    rain?: { '1h': number };
    snow?: { '1h': number };
  };
  hourly: Array<{
    dt: number;
    temp: number;
    feels_like: number;
    pressure: number;
    humidity: number;
    dew_point: number;
    uvi: number;
    clouds: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    wind_gust?: number;
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    pop: number;
    rain?: { '1h': number };
    snow?: { '1h': number };
  }>;
  daily: Array<{
    dt: number;
    sunrise: number;
    sunset: number;
    moonrise: number;
    moonset: number;
    moon_phase: number;
    temp: {
      day: number;
      min: number;
      max: number;
      night: number;
      eve: number;
      morn: number;
    };
    feels_like: {
      day: number;
      night: number;
      eve: number;
      morn: number;
    };
    pressure: number;
    humidity: number;
    dew_point: number;
    wind_speed: number;
    wind_deg: number;
    wind_gust?: number;
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: number;
    pop: number;
    rain?: number;
    snow?: number;
    uvi: number;
  }>;
}

export class WeatherApiClient implements WeatherRepository {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(baseUrl: string = '/api/weather', apiKey?: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey || process.env.NEXT_PUBLIC_OPENWEATHER_KEY || '';
  }

  async getCurrentWeather(city: string): Promise<Weather> {
    const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&type=current`;
    const response = await this.makeRequest<OpenWeatherResponse>(url);
    return this.mapToWeather(response);
  }

  async getWeatherForecast(city: string, days: number = 5): Promise<WeatherForecast> {
    const url = `${this.baseUrl}?city=${encodeURIComponent(city)}&type=forecast&days=${days}`;
    const response = await this.makeRequest<OpenWeatherForecastResponse>(url);
    return this.mapToWeatherForecast(response);
  }

  async getWeatherByCoordinates(lat: number, lon: number): Promise<Weather> {
    const url = `${this.baseUrl}?lat=${lat}&lon=${lon}&type=current`;
    const response = await this.makeRequest<OpenWeatherResponse>(url);
    return this.mapToWeather(response);
  }

  async getForecastByCoordinates(lat: number, lon: number, days: number = 5): Promise<WeatherForecast> {
    const url = `${this.baseUrl}?lat=${lat}&lon=${lon}&type=forecast&days=${days}`;
    const response = await this.makeRequest<OpenWeatherForecastResponse>(url);
    return this.mapToWeatherForecast(response);
  }

  private async makeRequest<T>(url: string): Promise<T> {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add cache control for better performance
        cache: 'no-store',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || 
          `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          throw new Error('Erro de conexão. Verifique sua internet e tente novamente.');
        }
        throw error;
      }
      throw new Error('Erro inesperado ao buscar dados do clima.');
    }
  }

  private mapToWeather(response: OpenWeatherResponse | OneCallResponse): Weather {
    if ('current' in response) {
      const oneCallResponse = response as OneCallResponse;
      const current = oneCallResponse.current;
      
      return new Weather(
        { lon: oneCallResponse.lon, lat: oneCallResponse.lat },
        current.weather,
        {
          temp: Math.round(current.temp),
          feels_like: Math.round(current.feels_like),
          temp_min: Math.round(current.temp - 5),
          temp_max: Math.round(current.temp + 5),
          pressure: current.pressure,
          humidity: current.humidity
        },
        current.visibility,
        {
          speed: current.wind_speed,
          deg: current.wind_deg,
          gust: current.wind_gust
        },
        { all: current.clouds },
        current.dt,
        {
          country: oneCallResponse.timezone.split('/')[0] || 'BR',
          sunrise: current.sunrise,
          sunset: current.sunset
        },
        oneCallResponse.timezone_offset,
        0,
        oneCallResponse.timezone,
        200,
        current.rain,
        current.snow
      );
    }
    
    const traditionalResponse = response as OpenWeatherResponse;
    return new Weather(
      traditionalResponse.coord,
      traditionalResponse.weather,
      traditionalResponse.main,
      traditionalResponse.visibility,
      traditionalResponse.wind,
      traditionalResponse.clouds,
      traditionalResponse.dt,
      traditionalResponse.sys,
      traditionalResponse.timezone,
      traditionalResponse.id,
      traditionalResponse.name,
      traditionalResponse.cod,
      traditionalResponse.rain,
      traditionalResponse.snow
    );
  }

  private mapToWeatherForecast(response: OpenWeatherForecastResponse | OneCallResponse): WeatherForecast {
    if ('daily' in response) {
      const oneCallResponse = response as OneCallResponse;
      const forecastItems: ForecastItem[] = [];
      
      const current = oneCallResponse.current;
      forecastItems.push(new ForecastItem(
        current.dt,
        {
          temp: Math.round(current.temp),
          feels_like: Math.round(current.feels_like),
          temp_min: Math.round(current.temp - 5),
          temp_max: Math.round(current.temp + 5),
          pressure: current.pressure,
          humidity: current.humidity
        },
        current.weather,
        { all: current.clouds },
        {
          speed: current.wind_speed,
          deg: current.wind_deg,
          gust: current.wind_gust
        },
        current.visibility,
        0,
        { pod: 'd' },
        new Date(current.dt * 1000).toISOString(),
        current.rain,
        current.snow
      ));

      oneCallResponse.daily.slice(0, 5).forEach((day) => {
        forecastItems.push(new ForecastItem(
          day.dt,
          {
            temp: Math.round(day.temp.day),
            feels_like: Math.round(day.feels_like.day),
            temp_min: Math.round(day.temp.min),
            temp_max: Math.round(day.temp.max),
            pressure: day.pressure,
            humidity: day.humidity
          },
          day.weather,
          { all: day.clouds },
          {
            speed: day.wind_speed,
            deg: day.wind_deg,
            gust: day.wind_gust
          },
          10000,
          day.pop,
          { pod: 'd' },
          new Date(day.dt * 1000).toISOString(),
          day.rain ? { '1h': day.rain } : undefined,
          day.snow ? { '1h': day.snow } : undefined
        ));
      });

      return new WeatherForecast(
        "200",
        0,
        forecastItems.length,
        forecastItems,
        {
          id: 0,
          name: oneCallResponse.timezone,
          coord: { lon: oneCallResponse.lon, lat: oneCallResponse.lat },
          country: oneCallResponse.timezone.split('/')[0] || 'BR',
          population: 0,
          timezone: oneCallResponse.timezone_offset,
          sunrise: oneCallResponse.current.sunrise,
          sunset: oneCallResponse.current.sunset
        }
      );
    }
    
    const traditionalResponse = response as OpenWeatherForecastResponse;
    
    const forecastItems = traditionalResponse.list.map(item => new ForecastItem(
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
      traditionalResponse.cod,
      traditionalResponse.message,
      traditionalResponse.cnt,
      forecastItems,
      traditionalResponse.city
    );
  }

  private mapOneCallToWeather(response: OneCallResponse, locationName: string): Weather {
    const current = response.current;
    
    return new Weather(
      { lon: response.lon, lat: response.lat },
      current.weather,
      {
        temp: Math.round(current.temp),
        feels_like: Math.round(current.feels_like),
        temp_min: Math.round(current.temp - 5), // Estimate min temp
        temp_max: Math.round(current.temp + 5), // Estimate max temp
        pressure: current.pressure,
        humidity: current.humidity
      },
      current.visibility,
      {
        speed: current.wind_speed,
        deg: current.wind_deg,
        gust: current.wind_gust
      },
      { all: current.clouds },
      current.dt,
      {
        country: response.timezone.split('/')[0] || 'BR',
        sunrise: current.sunrise,
        sunset: current.sunset
      },
      response.timezone_offset,
      0, // id
      locationName,
      200, // cod
      current.rain,
      current.snow
    );
  }

  private mapOneCallToWeatherForecast(response: OneCallResponse, locationName: string): WeatherForecast {
    const forecastItems: ForecastItem[] = [];
    
    const current = response.current;
    forecastItems.push(new ForecastItem(
      current.dt,
      {
        temp: Math.round(current.temp),
        feels_like: Math.round(current.feels_like),
        temp_min: Math.round(current.temp - 5),
        temp_max: Math.round(current.temp + 5),
        pressure: current.pressure,
        humidity: current.humidity
      },
      current.weather,
      { all: current.clouds },
      {
        speed: current.wind_speed,
        deg: current.wind_deg,
        gust: current.wind_gust
      },
      current.visibility,
      0, // pop for current weather
      { pod: 'd' }, // sys
      new Date(current.dt * 1000).toISOString(),
      current.rain,
      current.snow
    ));

    response.daily.slice(0, 5).forEach((day) => {
      forecastItems.push(new ForecastItem(
        day.dt,
        {
          temp: Math.round(day.temp.day),
          feels_like: Math.round(day.feels_like.day),
          temp_min: Math.round(day.temp.min),
          temp_max: Math.round(day.temp.max),
          pressure: day.pressure,
          humidity: day.humidity
        },
        day.weather,
        { all: day.clouds },
        {
          speed: day.wind_speed,
          deg: day.wind_deg,
          gust: day.wind_gust
        },
        10000, // visibility
        day.pop,
        { pod: 'd' },
        new Date(day.dt * 1000).toISOString(),
        day.rain ? { '1h': day.rain } : undefined,
        day.snow ? { '1h': day.snow } : undefined
      ));
    });

    return new WeatherForecast(
      "200",
      0,
      forecastItems.length,
      forecastItems,
      {
        id: 0,
        name: locationName,
        coord: { lon: response.lon, lat: response.lat },
        country: response.timezone.split('/')[0] || 'BR',
        population: 0,
        timezone: response.timezone_offset,
        sunrise: response.current.sunrise,
        sunset: response.current.sunset
      }
    );
  }
}

export function createWeatherClient(): WeatherApiClient {
  return new WeatherApiClient();
}

export class MockWeatherClient implements WeatherRepository {
  private mockWeather: Weather;
  private mockForecast: WeatherForecast;

  constructor() {
    this.mockWeather = new Weather(
      { lon: -46.6333, lat: -23.5505 },
      [{ id: 800, main: 'Clear', description: 'céu limpo', icon: '01d' }],
      {
        temp: 25,
        feels_like: 27,
        temp_min: 20,
        temp_max: 30,
        pressure: 1013,
        humidity: 60
      },
      10000,
      { speed: 5, deg: 180 },
      { all: 0 },
      Math.floor(Date.now() / 1000),
      { country: 'BR', sunrise: 1670000000, sunset: 1670040000 },
      3600,
      3448439,
      'São Paulo',
      200,
      undefined,
      undefined
    );

    const mockForecastItems = Array.from({ length: 40 }, (_, i) => {
      const { ForecastItem } = require('../../domain/entities/Weather');
      return new ForecastItem(
        Math.floor(Date.now() / 1000) + (i * 3600 * 3), // Every 3 hours
        {
          temp: 20 + Math.random() * 15,
          feels_like: 22 + Math.random() * 15,
          temp_min: 18 + Math.random() * 10,
          temp_max: 25 + Math.random() * 15,
          pressure: 1010 + Math.random() * 20,
          humidity: 40 + Math.random() * 40
        },
        [{ id: 800, main: 'Clear', description: 'céu limpo', icon: '01d' }],
        { all: Math.random() * 100 },
        { speed: Math.random() * 10, deg: Math.random() * 360 },
        10000,
        Math.random() * 0.5,
        undefined,
        undefined,
        { pod: 'd' },
        new Date(Date.now() + (i * 3600 * 3 * 1000)).toISOString()
      );
    });

    this.mockForecast = new WeatherForecast(
      '200',
      0,
      40,
      mockForecastItems,
      {
        id: 3448439,
        name: 'São Paulo',
        coord: { lon: -46.6333, lat: -23.5505 },
        country: 'BR',
        population: 12000000,
        timezone: 3600,
        sunrise: 1670000000,
        sunset: 1670040000
      }
    );
  }

  async getCurrentWeather(city: string): Promise<Weather> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
      return new Weather(
        this.mockWeather.coord,
        this.mockWeather.weather,
        this.mockWeather.main,
        this.mockWeather.visibility,
        this.mockWeather.wind,
        this.mockWeather.clouds,
        this.mockWeather.dt,
        this.mockWeather.sys,
        this.mockWeather.timezone,
        this.mockWeather.id,
        city,
        this.mockWeather.cod,
        this.mockWeather.rain,
        this.mockWeather.snow
      );
  }

  async getWeatherForecast(city: string, days: number = 5): Promise<WeatherForecast> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return new WeatherForecast(
      this.mockForecast.cod,
      this.mockForecast.message,
      this.mockForecast.cnt,
      this.mockForecast.list,
      { ...this.mockForecast.city, name: city }
    );
  }

  async getWeatherByCoordinates(lat: number, lon: number): Promise<Weather> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.mockWeather;
  }

  async getForecastByCoordinates(lat: number, lon: number, days: number = 5): Promise<WeatherForecast> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return this.mockForecast;
  }
}
