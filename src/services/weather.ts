import { LocationSearchResult, WeatherData, UnitSystem } from '../types';

// Default popular cities for quick selection
export const POPULAR_CITIES: LocationSearchResult[] = [
  { id: 5128581, name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7143, longitude: -74.006, countryCode: 'US' },
  { id: 2643743, name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5085, longitude: -0.1257, countryCode: 'GB' },
  { id: 1850147, name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6895, longitude: 139.6917, countryCode: 'JP' },
  { id: 2988507, name: 'Paris', country: 'France', admin1: 'Île-de-France', latitude: 48.8534, longitude: 2.3488, countryCode: 'FR' },
  { id: 2147714, name: 'Sydney', country: 'Australia', admin1: 'New South Wales', latitude: -33.8678, longitude: 151.2073, countryCode: 'AU' },
  { id: 1273294, name: 'Delhi', country: 'India', admin1: 'Delhi', latitude: 28.6519, longitude: 77.2315, countryCode: 'IN' },
  { id: 5368361, name: 'Los Angeles', country: 'United States', admin1: 'California', latitude: 34.0522, longitude: -118.2437, countryCode: 'US' },
];

/**
 * Maps WMO weather code to human-readable condition text & icon category
 */
export function getWmoCondition(code: number, isDay: boolean = true): { text: string; category: string } {
  switch (code) {
    case 0:
      return { text: isDay ? 'Clear Sky' : 'Clear Night', category: isDay ? 'sun' : 'moon' };
    case 1:
      return { text: 'Mainly Clear', category: isDay ? 'sun-cloud' : 'moon-cloud' };
    case 2:
      return { text: 'Partly Cloudy', category: 'partly-cloudy' };
    case 3:
      return { text: 'Overcast', category: 'cloudy' };
    case 45:
    case 48:
      return { text: 'Foggy', category: 'fog' };
    case 51:
    case 53:
    case 55:
      return { text: 'Drizzle', category: 'drizzle' };
    case 56:
    case 57:
      return { text: 'Freezing Drizzle', category: 'freezing-rain' };
    case 61:
      return { text: 'Light Rain', category: 'rain' };
    case 63:
      return { text: 'Moderate Rain', category: 'rain' };
    case 65:
      return { text: 'Heavy Rain', category: 'heavy-rain' };
    case 66:
    case 67:
      return { text: 'Freezing Rain', category: 'freezing-rain' };
    case 71:
      return { text: 'Light Snow', category: 'snow' };
    case 73:
      return { text: 'Moderate Snow', category: 'snow' };
    case 75:
      return { text: 'Heavy Snow', category: 'snow' };
    case 77:
      return { text: 'Snow Grains', category: 'snow' };
    case 80:
    case 81:
    case 82:
      return { text: 'Rain Showers', category: 'rain-showers' };
    case 85:
    case 86:
      return { text: 'Snow Showers', category: 'snow' };
    case 95:
      return { text: 'Thunderstorm', category: 'thunderstorm' };
    case 96:
    case 99:
      return { text: 'Thunderstorm & Hail', category: 'thunderstorm' };
    default:
      return { text: 'Unknown Weather', category: 'cloudy' };
  }
}

/**
 * Search city using Open-Meteo Geocoding API
 */
export async function searchCities(query: string): Promise<LocationSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Geocoding error: ${res.statusText}`);

    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      country: item.country || '',
      countryCode: item.country_code || '',
      admin1: item.admin1 || '',
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation,
      timezone: item.timezone,
    }));
  } catch (err) {
    console.error('Error searching cities:', err);
    throw new Error('Failed to search locations. Please check your internet connection.');
  }
}

/**
 * Reverse geocode latitude and longitude to location details using Open-Meteo or BigDataCloud
 */
export async function getLocationByCoords(lat: number, lon: number): Promise<LocationSearchResult> {
  try {
    // Try Open-Meteo reverse lookup via nearest city or BigDataCloud free API
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    if (res.ok) {
      const data = await res.json();
      const name = data.city || data.locality || data.principalSubdivision || 'Current Location';
      const country = data.countryName || '';
      const admin1 = data.principalSubdivision || '';
      return {
        id: Math.floor(lat * 1000 + lon * 1000),
        name,
        country,
        admin1,
        latitude: lat,
        longitude: lon,
        countryCode: data.countryCode || '',
      };
    }
  } catch (e) {
    console.warn('Reverse geocode failed, using lat/lon fallback:', e);
  }

  return {
    id: Date.now(),
    name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    country: 'Local Coordinates',
    latitude: lat,
    longitude: lon,
  };
}

/**
 * Fetch full weather data from Open-Meteo API for given location coordinates
 */
export async function fetchWeatherData(location: LocationSearchResult): Promise<WeatherData> {
  const { latitude, longitude } = location;

  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index,visibility',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch weather data from server (${res.status})`);
  }

  const raw = await res.json();

  const currentRaw = raw.current || {};
  const dailyRaw = raw.daily || {};
  const hourlyRaw = raw.hourly || {};

  const isDay = currentRaw.is_day === 1;
  const currentCondition = getWmoCondition(currentRaw.weather_code ?? 0, isDay);

  // High/Low for today
  const todayMax = dailyRaw.temperature_2m_max?.[0] ?? currentRaw.temperature_2m ?? 0;
  const todayMin = dailyRaw.temperature_2m_min?.[0] ?? currentRaw.temperature_2m ?? 0;

  // Format Current
  const current = {
    temp: Math.round(currentRaw.temperature_2m ?? 0),
    feelsLike: Math.round(currentRaw.apparent_temperature ?? currentRaw.temperature_2m ?? 0),
    conditionCode: currentRaw.weather_code ?? 0,
    conditionText: currentCondition.text,
    humidity: currentRaw.relative_humidity_2m ?? 0,
    windSpeed: Math.round(currentRaw.wind_speed_10m ?? 0),
    windDirection: currentRaw.wind_direction_10m ?? 0,
    pressure: Math.round(currentRaw.surface_pressure ?? 1013),
    uvIndex: Math.round(dailyRaw.uv_index_max?.[0] ?? 0),
    visibility: hourlyRaw.visibility?.[0] ? Math.round(hourlyRaw.visibility[0] / 1000) : 10, // km
    precipitation: currentRaw.precipitation ?? 0,
    isDay,
    tempHigh: Math.round(todayMax),
    tempLow: Math.round(todayMin),
    sunrise: dailyRaw.sunrise?.[0] ? formatTimeStr(dailyRaw.sunrise[0]) : '06:00',
    sunset: dailyRaw.sunset?.[0] ? formatTimeStr(dailyRaw.sunset[0]) : '18:30',
  };

  // Hourly (next 24 hours)
  const hourlyTimeArr = hourlyRaw.time || [];
  const nowIndex = Math.max(0, hourlyTimeArr.findIndex((t: string) => new Date(t).getTime() >= Date.now() - 3600000));
  const hourlySliceIndices = hourlyTimeArr.slice(nowIndex, nowIndex + 24);

  const hourly = hourlySliceIndices.map((timeISO: string, i: number) => {
    const idx = nowIndex + i;
    const code = hourlyRaw.weather_code?.[idx] ?? 0;
    const cond = getWmoCondition(code, true);
    const dateObj = new Date(timeISO);
    return {
      time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }),
      timestamp: timeISO,
      temp: Math.round(hourlyRaw.temperature_2m?.[idx] ?? 0),
      feelsLike: Math.round(hourlyRaw.apparent_temperature?.[idx] ?? 0),
      conditionCode: code,
      conditionText: cond.text,
      pop: hourlyRaw.precipitation_probability?.[idx] ?? 0,
      humidity: hourlyRaw.relative_humidity_2m?.[idx] ?? 0,
      windSpeed: Math.round(hourlyRaw.wind_speed_10m?.[idx] ?? 0),
      uvIndex: Math.round(hourlyRaw.uv_index?.[idx] ?? 0),
    };
  });

  // Daily (7 days)
  const dailyDates = dailyRaw.time || [];
  const daily = dailyDates.map((dateISO: string, idx: number) => {
    const code = dailyRaw.weather_code?.[idx] ?? 0;
    const cond = getWmoCondition(code, true);
    const dateObj = new Date(dateISO + 'T00:00:00');
    
    // Day name (e.g. "Today", "Tomorrow", "Wed")
    let dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    if (idx === 0) dayName = 'Today';
    if (idx === 1) dayName = 'Tomorrow';

    return {
      date: dateISO,
      dayName,
      dateFormatted: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      tempMax: Math.round(dailyRaw.temperature_2m_max?.[idx] ?? 0),
      tempMin: Math.round(dailyRaw.temperature_2m_min?.[idx] ?? 0),
      feelsLikeMax: Math.round(dailyRaw.apparent_temperature_max?.[idx] ?? 0),
      feelsLikeMin: Math.round(dailyRaw.apparent_temperature_min?.[idx] ?? 0),
      conditionCode: code,
      conditionText: cond.text,
      popMax: dailyRaw.precipitation_probability_max?.[idx] ?? 0,
      precipitationSum: Number((dailyRaw.precipitation_sum?.[idx] ?? 0).toFixed(1)),
      uvMax: Math.round(dailyRaw.uv_index_max?.[idx] ?? 0),
      windMax: Math.round(dailyRaw.wind_speed_10m_max?.[idx] ?? 0),
      sunrise: dailyRaw.sunrise?.[idx] ? formatTimeStr(dailyRaw.sunrise[idx]) : '06:00',
      sunset: dailyRaw.sunset?.[idx] ? formatTimeStr(dailyRaw.sunset[idx]) : '18:30',
    };
  });

  return {
    location,
    current,
    hourly,
    daily,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

function formatTimeStr(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '06:00';
  }
}

/**
 * Unit conversions
 */
export function convertTemp(celsius: number, unit: UnitSystem): number {
  if (unit === 'imperial') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function convertSpeed(kmh: number, unit: UnitSystem): { val: number; label: string } {
  if (unit === 'imperial') {
    return { val: Math.round(kmh * 0.621371), label: 'mph' };
  }
  return { val: Math.round(kmh), label: 'km/h' };
}
