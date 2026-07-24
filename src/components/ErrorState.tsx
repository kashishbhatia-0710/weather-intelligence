import React from 'react';
import { CloudOff, RefreshCw, Compass, AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  onDefaultCity?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message,
  onRetry,
  onDefaultCity,
}) => {
  return (
    <div
      id="weather-error-state"
      className="p-8 sm:p-12 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-rose-200/80 dark:border-rose-950 shadow-xl text-center max-w-xl mx-auto my-8"
    >
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-500">
        <CloudOff className="w-8 h-8 animate-bounce" />
      </div>

      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">
        Unable to Load Weather Data
      </h3>

      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
        {message || 'We encountered an issue fetching weather information. Please check your network connection or search for another city.'}
      </p>

      <div className="flex items-center justify-center gap-3">
        {onRetry && (
          <button
            type="button"
            id="error-retry-btn"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm shadow-md shadow-blue-500/20 transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        )}

        {onDefaultCity && (
          <button
            type="button"
            id="error-default-city-btn"
            onClick={onDefaultCity}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-sm transition-all"
          >
            <Compass className="w-4 h-4 text-blue-500" /> Default City (New York)
          </button>
        )}
      </div>
    </div>
  );
};
