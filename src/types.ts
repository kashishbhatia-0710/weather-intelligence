export type UnitSystem = 'metric' | 'imperial';

export interface LocationSearchResult {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string; // State/Region
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone?: string;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  conditionCode: number;
  conditionText: string;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  uvIndex: number;
  visibility: number;
  precipitation: number;
  isDay: boolean;
  tempHigh: number;
  tempLow: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyForecastItem {
  time: string; // ISO string or formatted hour e.g. "14:00"
  timestamp: string;
  temp: number;
  feelsLike: number;
  conditionCode: number;
  conditionText: string;
  pop: number; // Probability of precipitation (%)
  humidity: number;
  windSpeed: number;
  uvIndex: number;
}

export interface DailyForecastItem {
  date: string; // "YYYY-MM-DD"
  dayName: string; // "Mon", "Tue", etc.
  dateFormatted: string; // "Jul 24"
  tempMax: number;
  tempMin: number;
  feelsLikeMax: number;
  feelsLikeMin: number;
  conditionCode: number;
  conditionText: string;
  popMax: number; // Max precipitation probability (%)
  precipitationSum: number; // mm or inches
  uvMax: number;
  windMax: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  location: LocationSearchResult;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  lastUpdated: string;
}

export interface AIInsight {
  summary: string;
  clothingAdvice: string;
  outdoorActivityScore: number; // 1 to 10
  outdoorActivityAdvice: string;
  commuteAdvice: string;
  healthAdvice: string;
  quickActionItems: string[];
}
