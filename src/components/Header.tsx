import React from 'react';
import { CloudSun, Sun, Moon, Thermometer } from 'lucide-react';
import { UnitSystem, LocationSearchResult } from '../types';
import { CitySearch } from './CitySearch';
import { FavoriteCitiesBar } from './FavoriteCitiesBar';

interface HeaderProps {
  unit: UnitSystem;
  onToggleUnit: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSelectCity: (location: LocationSearchResult) => void;
  onUseCurrentLocation: () => void;
  isLocating: boolean;
  favorites: LocationSearchResult[];
  selectedCityId: number;
  onRemoveFavorite: (id: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  unit,
  onToggleUnit,
  isDarkMode,
  onToggleDarkMode,
  onSelectCity,
  onUseCurrentLocation,
  isLocating,
  favorites,
  selectedCityId,
  onRemoveFavorite,
}) => {
  return (
    <header className="w-full space-y-4 mb-6">
      {/* Top Navbar */}
      <div className="flex items-center justify-between gap-4 py-2">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-blue-500/25">
            <CloudSun className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl text-slate-900 dark:text-slate-50 tracking-tight">
                Weather<span className="text-blue-600 dark:text-blue-400">Intelligence</span>
              </span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
              AI-driven meteorological forecast & insights
            </p>
          </div>
        </div>

        {/* Control Toggles: Unit (°C/°F) and Dark/Light Mode */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Unit Switcher */}
          <button
            type="button"
            id="unit-toggle-btn"
            onClick={onToggleUnit}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all"
            title="Toggle Temperature Unit (°C / °F)"
          >
            <Thermometer className="w-3.5 h-3.5 text-blue-500" />
            <span>°{unit === 'metric' ? 'C' : 'F'}</span>
            <span className="text-[10px] text-slate-400 font-normal">
              ({unit === 'metric' ? 'km/h' : 'mph'})
            </span>
          </button>

          {/* Dark / Light Theme Switcher */}
          <button
            type="button"
            id="theme-toggle-btn"
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm transition-all"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>

      {/* City Search Bar */}
      <CitySearch
        onSelectCity={onSelectCity}
        onUseCurrentLocation={onUseCurrentLocation}
        isLocating={isLocating}
      />

      {/* Favorite Cities Quick Selection Bar */}
      <FavoriteCitiesBar
        favorites={favorites}
        selectedCityId={selectedCityId}
        onSelectCity={onSelectCity}
        onRemoveFavorite={onRemoveFavorite}
      />
    </header>
  );
};
