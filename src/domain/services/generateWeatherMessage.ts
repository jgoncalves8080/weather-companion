/**
 * Domain Service: Weather Message Generator
 * 
 * This service contains business logic for generating contextual weather messages
 * based on weather conditions. It's pure business logic without external dependencies.
 */

import { ForecastItem, Weather } from '../entities/Weather';

export type WeatherMessageType = 'rain' | 'cold' | 'hot' | 'windy' | 'sunny' | 'snow' | 'cloudy';

export interface WeatherMessage {
  type: WeatherMessageType;
  title: string;
  message: string;
  emoji: string;
  priority: 'low' | 'medium' | 'high';
  actionRequired: boolean;
}

export class WeatherMessageGenerator {
  static generateMessage(weather: Weather): WeatherMessage {
    const temp = weather.temperatureCelsius;
    const condition = weather.primaryCondition.main.toLowerCase();
    const description = weather.primaryCondition.description.toLowerCase();

    // High priority conditions
    if (weather.isRaining || condition.includes('rain') || description.includes('rain')) {
      return this.generateRainMessage();
    }

    if (weather.isSnowing || condition.includes('snow') || description.includes('snow')) {
      return this.generateSnowMessage();
    }

    // Temperature-based messages
    if (temp <= 5) {
      return this.generateColdMessage(temp);
    }

    if (temp >= 35) {
      return this.generateHotMessage(temp);
    }

    // Wind-based messages
    if (weather.wind.speed > 15) {
      return this.generateWindyMessage(weather.wind.speed);
    }

    // Condition-based messages
    if (weather.isSunny || condition.includes('clear')) {
      return this.generateSunnyMessage();
    }

    if (weather.isCloudy || condition.includes('cloud')) {
      return this.generateCloudyMessage();
    }

    // Default message
    return this.generateDefaultMessage(temp);
  }

  static generateForecastMessage(forecast: ForecastItem): WeatherMessage | null {
    const temp = forecast.temperatureCelsius;
    const condition = forecast.primaryCondition.main.toLowerCase();
    const description = forecast.primaryCondition.description.toLowerCase();

    // Only generate messages for significant weather changes
    if (forecast.isRaining || condition.includes('rain') || description.includes('rain')) {
      return this.generateRainMessage();
    }

    if (temp <= 5) {
      return this.generateColdMessage(temp);
    }

    if (temp >= 35) {
      return this.generateHotMessage(temp);
    }

    if (forecast.wind.speed > 15) {
      return this.generateWindyMessage(forecast.wind.speed);
    }

    return null;
  }

  private static generateRainMessage(): WeatherMessage {
    return {
      type: 'rain',
      title: 'Chuva prevista!',
      message: 'Vai chover hoje! Não se esqueça do guarda-chuva ☔.',
      emoji: '☔',
      priority: 'high',
      actionRequired: true
    };
  }

  private static generateSnowMessage(): WeatherMessage {
    return {
      type: 'snow',
      title: 'Neve prevista!',
      message: 'Vai nevar hoje! Vista-se bem e tenha cuidado na estrada ❄️.',
      emoji: '❄️',
      priority: 'high',
      actionRequired: true
    };
  }

  private static generateColdMessage(temp: number): WeatherMessage {
    const messages = [
      {
        title: 'Muito frio!',
        message: 'Está muito frio! Leve um casaco bem quente 🧥.',
        priority: 'high' as const
      },
      {
        title: 'Tempo frio',
        message: 'A manhã está fria, leve um casaco 🧥.',
        priority: 'medium' as const
      },
      {
        title: 'Fresquinho',
        message: 'Tempo fresco hoje, leve uma blusa leve 🧥.',
        priority: 'low' as const
      }
    ];

    const index = temp <= 0 ? 0 : temp <= 10 ? 1 : 2;
    
    return {
      type: 'cold',
      ...messages[index],
      emoji: '🧥',
      actionRequired: temp <= 10
    };
  }

  private static generateHotMessage(temp: number): WeatherMessage {
    const messages = [
      {
        title: 'Calor extremo!',
        message: 'Temperatura muito alta! Beba muita água e evite exposição ao sol 🌡️.',
        priority: 'high' as const
      },
      {
        title: 'Dia quente',
        message: 'Dia ensolarado e quente, use protetor solar ☀️.',
        priority: 'medium' as const
      }
    ];

    const index = temp >= 40 ? 0 : 1;
    
    return {
      type: 'hot',
      ...messages[index],
      emoji: temp >= 40 ? '🌡️' : '☀️',
      actionRequired: true
    };
  }

  private static generateWindyMessage(speed: number): WeatherMessage {
    const messages = [
      {
        title: 'Vento forte!',
        message: 'Vento muito forte previsto! Cuidado ao andar na rua 💨.',
        priority: 'high' as const
      },
      {
        title: 'Dia ventoso',
        message: 'Vento moderado hoje, segure bem os objetos 💨.',
        priority: 'medium' as const
      }
    ];

    const index = speed > 25 ? 0 : 1;
    
    return {
      type: 'windy',
      ...messages[index],
      emoji: '💨',
      actionRequired: speed > 20
    };
  }

  private static generateSunnyMessage(): WeatherMessage {
    return {
      type: 'sunny',
      title: 'Dia ensolarado',
      message: 'Dia ensolarado, aproveite ☀️.',
      emoji: '☀️',
      priority: 'low',
      actionRequired: false
    };
  }

  private static generateCloudyMessage(): WeatherMessage {
    return {
      type: 'cloudy',
      title: 'Dia nublado',
      message: 'Dia nublado, mas sem previsão de chuva ☁️.',
      emoji: '☁️',
      priority: 'low',
      actionRequired: false
    };
  }

  private static generateDefaultMessage(temp: number): WeatherMessage {
    const timeOfDay = new Date().getHours();
    const greeting = timeOfDay < 12 ? 'Bom dia' : timeOfDay < 18 ? 'Boa tarde' : 'Boa noite';
    
    return {
      type: 'cloudy',
      title: `${greeting}!`,
      message: `Temperatura agradável de ${temp}°C hoje 🌤️.`,
      emoji: '🌤️',
      priority: 'low',
      actionRequired: false
    };
  }
  static getMessageTypes(): WeatherMessageType[] {
    return ['rain', 'snow', 'cold', 'hot', 'windy', 'sunny', 'cloudy'];
  }

  static getMessageTypeInfo(type: WeatherMessageType): { 
    label: string; 
    description: string; 
    emoji: string 
  } {
    const types = {
      rain: { label: 'Chuva', description: 'Alertas de chuva', emoji: '☔' },
      snow: { label: 'Neve', description: 'Alertas de neve', emoji: '❄️' },
      cold: { label: 'Frio', description: 'Temperaturas baixas', emoji: '🧥' },
      hot: { label: 'Calor', description: 'Temperaturas altas', emoji: '🌡️' },
      windy: { label: 'Vento', description: 'Vento forte', emoji: '💨' },
      sunny: { label: 'Sol', description: 'Dias ensolarados', emoji: '☀️' },
      cloudy: { label: 'Nublado', description: 'Dias nublados', emoji: '☁️' }
    };

    return types[type];
  }
}
