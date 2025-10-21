export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface WeatherMain {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
}

export interface WeatherWind {
  speed: number;
  deg: number;
  gust?: number;
}

export interface WeatherClouds {
  all: number;
}

export interface WeatherRain {
  '1h'?: number;
  '3h'?: number;
}

export interface WeatherSnow {
  '1h'?: number;
  '3h'?: number;
}

export interface WeatherSys {
  type?: number;
  id?: number;
  country: string;
  sunrise: number;
  sunset: number;
}

export interface WeatherCoord {
  lon: number;
  lat: number;
}

export class Weather {
  constructor(
    public readonly coord: WeatherCoord,
    public readonly weather: WeatherCondition[],
    public readonly main: WeatherMain,
    public readonly visibility: number,
    public readonly wind: WeatherWind,
    public readonly clouds: WeatherClouds,
    public readonly dt: number,
    public readonly sys: WeatherSys,
    public readonly timezone: number,
    public readonly id: number,
    public readonly name: string,
    public readonly cod: number,
    public readonly rain?: WeatherRain,
    public readonly snow?: WeatherSnow
  ) {}

  get primaryCondition(): WeatherCondition {
    return this.weather[0];
  }

  get isRaining(): boolean {
    return this.rain !== undefined || 
           this.primaryCondition.main.toLowerCase().includes('rain');
  }

  get isSnowing(): boolean {
    return this.snow !== undefined || 
           this.primaryCondition.main.toLowerCase().includes('snow');
  }

  get isSunny(): boolean {
    return this.primaryCondition.main.toLowerCase().includes('clear') ||
           this.primaryCondition.main.toLowerCase().includes('sun');
  }

  get isCloudy(): boolean {
    return this.primaryCondition.main.toLowerCase().includes('cloud');
  }

  get temperatureCelsius(): number {
    return Math.round(this.main.temp);
  }

  get temperatureFahrenheit(): number {
    return Math.round((this.main.temp * 9/5) + 32);
  }

  get feelsLikeCelsius(): number {
    return Math.round(this.main.feels_like);
  }

  get formattedTime(): string {
    const date = new Date((this.dt + this.timezone) * 1000);
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  get formattedDate(): string {
    const date = new Date((this.dt + this.timezone) * 1000);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

export class ForecastItem {
  constructor(
    public readonly dt: number,
    public readonly main: WeatherMain,
    public readonly weather: WeatherCondition[],
    public readonly clouds: WeatherClouds,
    public readonly wind: WeatherWind,
    public readonly visibility: number,
    public readonly pop: number, // Probability of precipitation
    public readonly sys: { pod: string },
    public readonly dt_txt: string,
    public readonly rain?: WeatherRain,
    public readonly snow?: WeatherSnow
  ) {}

  get primaryCondition(): WeatherCondition {
    return this.weather[0];
  }

  get temperatureCelsius(): number {
    return Math.round(this.main.temp);
  }

  get formattedTime(): string {
    const date = new Date(this.dt * 1000);
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  get formattedDate(): string {
    const date = new Date(this.dt * 1000);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  }

  get isRaining(): boolean {
    return this.rain !== undefined || 
           this.primaryCondition.main.toLowerCase().includes('rain');
  }

  get precipitationProbability(): number {
    return Math.round(this.pop * 100);
  }
}

export class WeatherForecast {
  constructor(
    public readonly cod: string,
    public readonly message: number,
    public readonly cnt: number,
    public readonly list: ForecastItem[],
    public readonly city: {
      id: number;
      name: string;
      coord: WeatherCoord;
      country: string;
      population: number;
      timezone: number;
      sunrise: number;
      sunset: number;
    }
  ) {}

  get dailyForecast(): ForecastItem[][] {
    const dailyGroups: { [key: string]: ForecastItem[] } = {};
    
    this.list.forEach(item => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyGroups[date]) {
        dailyGroups[date] = [];
      }
      dailyGroups[date].push(item);
    });

    return Object.values(dailyGroups).slice(0, 5);
  }

  get todayForecast(): ForecastItem[] {
    const today = new Date().toDateString();
    return this.list.filter(item => 
      new Date(item.dt * 1000).toDateString() === today
    );
  }
}
