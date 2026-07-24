import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { TrendingUp, Clock, Calendar, CloudRain } from 'lucide-react';
import { HourlyForecastItem, DailyForecastItem, UnitSystem } from '../types';
import { convertTemp, convertSpeed } from '../services/weather';

interface TemperatureChartProps {
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
  unit: UnitSystem;
}

type ChartMode = 'hourly' | 'daily' | 'precipitation';

export const TemperatureChart: React.FC<TemperatureChartProps> = ({
  hourly,
  daily,
  unit,
}) => {
  const [mode, setMode] = useState<ChartMode>('hourly');

  if (!hourly || hourly.length === 0) return null;

  // Format hourly data for recharts
  const hourlyChartData = hourly.slice(0, 24).map((item) => ({
    time: item.time,
    temp: convertTemp(item.temp, unit),
    feelsLike: convertTemp(item.feelsLike, unit),
    pop: item.pop,
    wind: convertSpeed(item.windSpeed, unit).val,
    condition: item.conditionText,
  }));

  // Format daily data for recharts
  const dailyChartData = daily.map((item) => ({
    day: item.dayName,
    maxTemp: convertTemp(item.tempMax, unit),
    minTemp: convertTemp(item.tempMin, unit),
    pop: item.popMax,
    precip: item.precipitationSum,
    condition: item.conditionText,
  }));

  const unitLabel = unit === 'metric' ? '°C' : '°F';

  return (
    <div
      id="temperature-chart-container"
      className="rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none p-6 transition-all"
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Weather Trends & Analysis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Interactive hourly & multi-day meteorological visualization
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shrink-0">
          <button
            type="button"
            id="chart-mode-hourly-btn"
            onClick={() => setMode('hourly')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              mode === 'hourly'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> 24-Hour Temp
          </button>
          <button
            type="button"
            id="chart-mode-daily-btn"
            onClick={() => setMode('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              mode === 'daily'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> 7-Day High/Low
          </button>
          <button
            type="button"
            id="chart-mode-precip-btn"
            onClick={() => setMode('precipitation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              mode === 'precipitation'
                ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" /> Rain Chance %
          </button>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="w-full h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          {mode === 'hourly' ? (
            <AreaChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="feelsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} unit={unitLabel} />
              <Tooltip content={<CustomTooltip unitLabel={unitLabel} />} />
              <Area
                type="monotone"
                dataKey="temp"
                name="Temperature"
                stroke="#3b82f6"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                type="monotone"
                dataKey="feelsLike"
                name="Feels Like"
                stroke="#8b5cf6"
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#feelsGradient)"
              />
            </AreaChart>
          ) : mode === 'daily' ? (
            <BarChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} unit={unitLabel} />
              <Tooltip content={<CustomTooltip unitLabel={unitLabel} />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="maxTemp" name={`Max Temp (${unitLabel})`} fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="minTemp" name={`Min Temp (${unitLabel})`} fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <BarChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} unit="%" domain={[0, 100]} />
              <Tooltip content={<CustomTooltip unitLabel="%" />} />
              <Bar dataKey="pop" name="Rain Chance (%)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Custom Chart Tooltip
const CustomTooltip = ({ active, payload, label, unitLabel }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 text-slate-100 p-3 rounded-2xl border border-slate-700 shadow-xl text-xs space-y-1 backdrop-blur-md">
        <div className="font-bold text-slate-300 border-b border-slate-800 pb-1 mb-1">
          {label || data.time || data.day} {data.condition ? `• ${data.condition}` : ''}
        </div>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}:
            </span>
            <span className="font-semibold text-slate-100">
              {entry.value}
              {unitLabel}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};
