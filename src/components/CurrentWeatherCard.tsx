import React from 'react';
import {
  Droplets,
  Wind,
  Sun,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  Thermometer,
  Bookmark,
  BookmarkCheck,
  Compass,
} from 'lucide-react';
import { WeatherData, UnitSystem } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { convertTemp, convertSpeed } from '../services/weather';

interface CurrentWeatherCardProps {
  weather: WeatherData;
  unit: UnitSystem;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weather,
  unit,
  isFavorite,
  onToggleFavorite,
}) => {
  const { location, current } = weather;

  const tempVal = convertTemp(current.temp, unit);
  const feelVal = convertTemp(current.feelsLike, unit);
  const highVal = convertTemp(current.tempHigh, unit);
  const lowVal = convertTemp(current.tempLow, unit);
  const windInfo = convertSpeed(current.windSpeed, unit);

  // Helper for UV status text & color
  const getUvBadge = (uv: number) => {
    if (uv <= 2) return { label: 'Low', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
    if (uv <= 5) return { label: 'Moderate', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' };
    if (uv <= 7) return { label: 'High', color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30' };
    if (uv <= 10) return { label: 'Very High', color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30' };
    return { label: 'Extreme', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30' };
  };

  const uvBadge = getUvBadge(current.uvIndex);

  return (
    <div
      id="current-weather-card"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/90 via-slate-50/80 to-blue-50/50 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-blue-950/40 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-6 sm:p-8 transition-all"
    >
      {/* Decorative ambient background glow */}
      <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-400/10 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-amber-400/10 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Card Header: Location & Favorite Toggle */}
      <div className="flex items-start justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {location.name}
            </h1>
            {location.countryCode && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                {location.countryCode}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {[location.admin1, location.country].filter(Boolean).join(', ')} • Updated {weather.lastUpdated}
          </p>
        </div>

        <button
          type="button"
          id="toggle-favorite-city-btn"
          onClick={onToggleFavorite}
          className={`p-2.5 rounded-2xl border transition-all ${
            isFavorite
              ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-500 border-amber-200 dark:border-amber-800 shadow-sm'
              : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700'
          }`}
          title={isFavorite ? 'Remove from favorite cities' : 'Save as favorite city'}
        >
          {isFavorite ? <BookmarkCheck className="w-5 h-5 fill-amber-500 text-amber-500" /> : <Bookmark className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Temp & Condition Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-8 relative z-10">
        {/* Left: Temperature Display */}
        <div className="flex items-baseline gap-4">
          <div className="flex items-start">
            <span className="text-6xl sm:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 font-sans">
              {tempVal}
            </span>
            <span className="text-3xl sm:text-4xl font-light text-blue-600 dark:text-blue-400 ml-1">
              °{unit === 'metric' ? 'C' : 'F'}
            </span>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Thermometer className="w-3.5 h-3.5 text-blue-500" />
              Feels like {feelVal}°
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 pl-1">
              H: <span className="font-semibold text-slate-700 dark:text-slate-200">{highVal}°</span> • L: <span className="font-semibold text-slate-700 dark:text-slate-200">{lowVal}°</span>
            </div>
          </div>
        </div>

        {/* Right: Weather Condition Icon & Badge */}
        <div className="flex items-center gap-4 bg-white/60 dark:bg-slate-800/40 backdrop-blur-md p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/60 rounded-2xl border border-blue-100 dark:border-blue-900/50 shrink-0">
            <WeatherIcon code={current.conditionCode} isDay={current.isDay} size={42} className="w-10 h-10" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {current.conditionText}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {current.precipitation > 0
                ? `Precipitation: ${current.precipitation} mm`
                : current.isDay
                ? 'Daytime visibility conditions'
                : 'Nighttime skies'}
            </p>
          </div>
        </div>
      </div>

      {/* Weather Metrics Grid (6 Grid Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative z-10">
        {/* Metric 1: Humidity */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <Droplets className="w-3.5 h-3.5 text-cyan-500" />
            <span>Humidity</span>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {current.humidity}%
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-cyan-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, current.humidity)}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Wind Speed */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-blue-500" /> Wind
            </span>
            <Compass className="w-3 h-3 text-slate-400" style={{ transform: `rotate(${current.windDirection}deg)` }} />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {windInfo.val} <span className="text-xs font-normal text-slate-500">{windInfo.label}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
            Dir: {current.windDirection}°
          </div>
        </div>

        {/* Metric 3: UV Index */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <Sun className="w-3.5 h-3.5 text-amber-500" />
            <span>UV Index</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{current.uvIndex}</span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${uvBadge.color}`}>
              {uvBadge.label}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (current.uvIndex / 12) * 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 4: Pressure */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <Gauge className="w-3.5 h-3.5 text-indigo-500" />
            <span>Pressure</span>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {current.pressure} <span className="text-xs font-normal text-slate-500">hPa</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {current.pressure > 1013 ? 'High pressure' : 'Low pressure'}
          </div>
        </div>

        {/* Metric 5: Visibility */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <Eye className="w-3.5 h-3.5 text-emerald-500" />
            <span>Visibility</span>
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {current.visibility} <span className="text-xs font-normal text-slate-500">km</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            {current.visibility >= 10 ? 'Clear view' : 'Reduced sight'}
          </div>
        </div>

        {/* Metric 6: Sun Schedule */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Sunrise className="w-3.5 h-3.5 text-amber-500" /> {current.sunrise}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1.5 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60">
            <span className="flex items-center gap-1">
              <Sunset className="w-3.5 h-3.5 text-indigo-400" /> {current.sunset}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
