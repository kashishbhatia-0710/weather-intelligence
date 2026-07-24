import React, { useState } from 'react';
import {
  Calendar,
  CloudRain,
  Sun,
  Wind,
  Sunrise,
  Sunset,
  X,
  ChevronRight,
  Droplets,
} from 'lucide-react';
import { DailyForecastItem, UnitSystem } from '../types';
import { WeatherIcon } from './WeatherIcon';
import { convertTemp, convertSpeed } from '../services/weather';

interface ForecastSectionProps {
  daily: DailyForecastItem[];
  unit: UnitSystem;
}

export const ForecastSection: React.FC<ForecastSectionProps> = ({ daily, unit }) => {
  const [selectedDay, setSelectedDay] = useState<DailyForecastItem | null>(null);

  if (!daily || daily.length === 0) return null;

  // Calculate global min and max temperature across all 7 days for relative bar visual
  const globalMin = Math.min(...daily.map((d) => convertTemp(d.tempMin, unit)));
  const globalMax = Math.max(...daily.map((d) => convertTemp(d.tempMax, unit)));
  const tempSpan = Math.max(1, globalMax - globalMin);

  return (
    <div
      id="forecast-section"
      className="rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none p-6 transition-all"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              7-Day Forecast
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Temperature trends & weather conditions for the week ahead
            </p>
          </div>
        </div>
      </div>

      {/* 7-day List Cards */}
      <div className="space-y-2.5">
        {daily.map((day, idx) => {
          const minVal = convertTemp(day.tempMin, unit);
          const maxVal = convertTemp(day.tempMax, unit);
          const windMaxInfo = convertSpeed(day.windMax, unit);

          // Calculate bar offsets (%)
          const leftPercent = Math.max(0, Math.min(100, ((minVal - globalMin) / tempSpan) * 100));
          const rightPercent = Math.max(0, Math.min(100, ((globalMax - maxVal) / tempSpan) * 100));
          const widthPercent = Math.max(10, 100 - leftPercent - rightPercent);

          return (
            <div
              key={day.date}
              id={`forecast-day-card-${idx}`}
              onClick={() => setSelectedDay(day)}
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:px-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 border border-slate-200/60 dark:border-slate-800/80 transition-all cursor-pointer gap-3 sm:gap-4"
            >
              {/* Left: Day & Date & Condition */}
              <div className="flex items-center gap-3.5 sm:w-52 shrink-0">
                <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shrink-0">
                  <WeatherIcon code={day.conditionCode} size={28} className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base">
                      {day.dayName}
                    </span>
                    <span className="text-xs text-slate-400">{day.dateFormatted}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {day.conditionText}
                  </div>
                </div>
              </div>

              {/* Rain Probability Pill */}
              <div className="flex items-center gap-2 shrink-0 sm:w-28">
                {day.popMax > 0 ? (
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-800/60 text-xs font-medium">
                    <CloudRain className="w-3.5 h-3.5 text-cyan-500" />
                    <span>{day.popMax}%</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>0%</span>
                  </div>
                )}
              </div>

              {/* Relative Temperature Range Bar */}
              <div className="flex items-center gap-3 flex-1 max-w-md w-full">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 w-8 text-right shrink-0">
                  {minVal}°
                </span>

                <div className="relative flex-1 h-2.5 bg-slate-200/80 dark:bg-slate-700/80 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-amber-500 transition-all duration-300"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 w-8 text-left shrink-0">
                  {maxVal}°
                </span>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all hidden sm:block shrink-0" />
            </div>
          );
        })}
      </div>

      {/* Day Detail Modal */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div
            id="day-detail-modal"
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden p-6 relative"
          >
            <button
              type="button"
              id="close-day-modal-btn"
              onClick={() => setSelectedDay(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 bg-blue-50 dark:bg-blue-950/60 rounded-2xl border border-blue-100 dark:border-blue-900/50">
                <WeatherIcon code={selectedDay.conditionCode} size={36} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {selectedDay.dayName}, {selectedDay.dateFormatted}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedDay.conditionText}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="text-xs text-slate-500">High / Low Temp</div>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  {convertTemp(selectedDay.tempMax, unit)}° / {convertTemp(selectedDay.tempMin, unit)}°
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="text-xs text-slate-500">Rain Chance</div>
                <div className="text-lg font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
                  {selectedDay.popMax}% ({selectedDay.precipitationSum} mm)
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="text-xs text-slate-500">Max UV Index</div>
                <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                  {selectedDay.uvMax}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="text-xs text-slate-500">Max Wind Speed</div>
                <div className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                  {convertSpeed(selectedDay.windMax, unit).val} {convertSpeed(selectedDay.windMax, unit).label}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="flex items-center gap-1">
                <Sunrise className="w-4 h-4 text-amber-500" /> Sunrise: {selectedDay.sunrise}
              </span>
              <span className="flex items-center gap-1">
                <Sunset className="w-4 h-4 text-indigo-400" /> Sunset: {selectedDay.sunset}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
