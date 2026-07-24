import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shirt,
  Activity,
  Car,
  HeartPulse,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { WeatherData, AIInsight } from '../types';

interface AIRecommendationsProps {
  weather: WeatherData;
}

export const AIRecommendations: React.FC<AIRecommendationsProps> = ({ weather }) => {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'clothing' | 'activity' | 'commute' | 'health'>('clothing');

  const fetchInsights = async () => {
    if (!weather) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/weather/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: weather.location,
          current: weather.current,
          daily: weather.daily,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || errData.details || 'Failed to fetch AI insights');
      }

      const data = await res.json();
      if (data.success && data.insight) {
        setInsight(data.insight);
      } else {
        throw new Error('Received invalid insight format from server');
      }
    } catch (err: any) {
      console.error('AI Insights Error:', err);
      setError(err.message || 'Could not load AI recommendations right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [weather.location.id]);

  // Color logic for 1-10 Activity Score
  const getActivityScoreBadge = (score: number = 7) => {
    if (score >= 8) return { label: 'Excellent', color: 'bg-emerald-500 text-white' };
    if (score >= 6) return { label: 'Good', color: 'bg-blue-500 text-white' };
    if (score >= 4) return { label: 'Moderate', color: 'bg-amber-500 text-white' };
    return { label: 'Caution Required', color: 'bg-rose-500 text-white' };
  };

  return (
    <div
      id="ai-recommendations-card"
      className="rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-blue-950 text-white border border-indigo-800/60 shadow-2xl p-6 sm:p-8 relative overflow-hidden"
    >
      {/* Decorative AI Glow Effect */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 text-white shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">
                Gemini AI Weather Intelligence
              </h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                Smart Insights
              </span>
            </div>
            <p className="text-xs text-indigo-200/80">
              Personalized clothing, activity ratings, travel tips & safety precautions
            </p>
          </div>
        </div>

        <button
          type="button"
          id="refresh-ai-insights-btn"
          onClick={fetchInsights}
          disabled={loading}
          className="p-2.5 rounded-2xl bg-indigo-800/40 hover:bg-indigo-700/60 border border-indigo-700/50 text-indigo-200 hover:text-white transition-all disabled:opacity-50 shrink-0"
          title="Regenerate AI recommendations"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4 py-6 relative z-10 animate-pulse">
          <div className="h-12 bg-indigo-950/80 rounded-2xl border border-indigo-800/40 w-full" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 bg-indigo-950/60 rounded-xl" />
            ))}
          </div>
          <div className="h-32 bg-indigo-950/80 rounded-2xl border border-indigo-800/40 w-full" />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-800/60 text-rose-200 text-sm flex items-start gap-3 my-4 relative z-10">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-rose-100">AI Recommendation Notice</div>
            <div className="text-xs text-rose-300/90 mt-0.5">{error}</div>
            <button
              type="button"
              id="retry-ai-insights-btn"
              onClick={fetchInsights}
              className="mt-2 text-xs font-semibold underline text-rose-200 hover:text-white"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* AI Insight Content Display */}
      {insight && !loading && (
        <div className="space-y-6 relative z-10">
          {/* Quick Summary Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-700/50 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Today&apos;s Outlook:</span>
              <p className="text-sm sm:text-base font-medium text-slate-100 mt-0.5">
                {insight.summary}
              </p>
            </div>
          </div>

          {/* Activity Score Widget */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-950/60 border border-indigo-800/60">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-indigo-400" />
              <div>
                <span className="text-xs text-indigo-300">Outdoor Activity Score</span>
                <div className="text-sm font-semibold text-white">
                  {getActivityScoreBadge(insight.outdoorActivityScore).label} Rating
                </div>
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-white">
                {insight.outdoorActivityScore}
              </span>
              <span className="text-sm text-indigo-300">/10</span>
            </div>
          </div>

          {/* Navigation Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-indigo-950/80 rounded-2xl border border-indigo-800/80 overflow-x-auto">
            <button
              type="button"
              id="ai-tab-clothing-btn"
              onClick={() => setActiveTab('clothing')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'clothing'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-indigo-300 hover:text-white'
              }`}
            >
              <Shirt className="w-3.5 h-3.5" /> Outfits & Apparel
            </button>
            <button
              type="button"
              id="ai-tab-activity-btn"
              onClick={() => setActiveTab('activity')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'activity'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-indigo-300 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Outdoor Activities
            </button>
            <button
              type="button"
              id="ai-tab-commute-btn"
              onClick={() => setActiveTab('commute')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'commute'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-indigo-300 hover:text-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" /> Travel & Commute
            </button>
            <button
              type="button"
              id="ai-tab-health-btn"
              onClick={() => setActiveTab('health')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === 'health'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-indigo-300 hover:text-white'
              }`}
            >
              <HeartPulse className="w-3.5 h-3.5" /> Health & UV
            </button>
          </div>

          {/* Active Tab Card Detail */}
          <div className="p-5 rounded-2xl bg-indigo-950/80 border border-indigo-800/80 text-slate-200 text-sm sm:text-base leading-relaxed min-h-28">
            {activeTab === 'clothing' && (
              <div>
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2 text-sm">
                  <Shirt className="w-4 h-4 text-blue-400" /> Apparel & Layering Strategy
                </h4>
                <p className="text-indigo-100/90 text-sm">{insight.clothingAdvice}</p>
              </div>
            )}
            {activeTab === 'activity' && (
              <div>
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2 text-sm">
                  <Activity className="w-4 h-4 text-emerald-400" /> Sports & Leisure Advice
                </h4>
                <p className="text-indigo-100/90 text-sm">{insight.outdoorActivityAdvice}</p>
              </div>
            )}
            {activeTab === 'commute' && (
              <div>
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2 text-sm">
                  <Car className="w-4 h-4 text-amber-400" /> Commute & Transit Guidance
                </h4>
                <p className="text-indigo-100/90 text-sm">{insight.commuteAdvice}</p>
              </div>
            )}
            {activeTab === 'health' && (
              <div>
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2 text-sm">
                  <HeartPulse className="w-4 h-4 text-rose-400" /> Comfort & Hydration Precautions
                </h4>
                <p className="text-indigo-100/90 text-sm">{insight.healthAdvice}</p>
              </div>
            )}
          </div>

          {/* Quick Action Item Checklist */}
          {insight.quickActionItems && insight.quickActionItems.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2">
                Before Stepping Out Checklist:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {insight.quickActionItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-950/60 border border-indigo-800/60 text-xs text-indigo-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
