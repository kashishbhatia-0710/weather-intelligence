import React from 'react';
import { MapPin, Plus, Trash2, Bookmark } from 'lucide-react';
import { LocationSearchResult } from '../types';
import { POPULAR_CITIES } from '../services/weather';

interface FavoriteCitiesBarProps {
  favorites: LocationSearchResult[];
  selectedCityId: number;
  onSelectCity: (location: LocationSearchResult) => void;
  onRemoveFavorite: (id: number) => void;
}

export const FavoriteCitiesBar: React.FC<FavoriteCitiesBarProps> = ({
  favorites,
  selectedCityId,
  onSelectCity,
  onRemoveFavorite,
}) => {
  // Combine popular default list with user favorites
  const displayCities = favorites.length > 0 ? favorites : POPULAR_CITIES.slice(0, 5);

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar my-2">
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1 mr-1">
        <Bookmark className="w-3.5 h-3.5" />
        {favorites.length > 0 ? 'Saved:' : 'Quick Select:'}
      </span>

      {displayCities.map((city) => {
        const isSelected = city.id === selectedCityId;
        const isUserFavorite = favorites.some((f) => f.id === city.id);

        return (
          <div
            key={city.id}
            className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all shrink-0 ${
              isSelected
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
            }`}
          >
            <button
              type="button"
              id={`quick-city-select-${city.id}`}
              onClick={() => onSelectCity(city)}
              className="flex items-center gap-1.5 focus:outline-none"
            >
              <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
              <span>{city.name}</span>
            </button>

            {isUserFavorite && (
              <button
                type="button"
                id={`remove-favorite-${city.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(city.id);
                }}
                className={`p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${
                  isSelected ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-rose-500'
                }`}
                title="Remove favorite"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
