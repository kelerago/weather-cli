export interface Weather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  code: number;
  tempUnit: string;
  humidityUnit: string;
  windUnit: string;
}

export interface ForecastDay {
  date: string;
  code: number;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
  maxWindSpeed: number;
}

export interface DailyForecast {
  days: ForecastDay[];
  tempUnit: string;
  windUnit: string;
}
