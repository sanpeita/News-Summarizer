import React from 'react';
import { Search, Sparkles, Clock, X, Zap, FileText, Calendar, BookOpen, ArrowRight } from 'lucide-react';
import { SummaryMode, Timeframe, ThemeMode } from '../types';

interface SearchControlsProps {
  keyword: string;
  onKeywordChange: (val: string) => void;
  onSearch: (customKeyword?: string) => void;
  isLoading: boolean;
  mode: SummaryMode;
  onModeChange: (mode: SummaryMode) => void;
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  theme: ThemeMode;
}

const TRENDING_TOPICS = [
  '生成AI 最新動向',
  '日銀 金利為替動向',
  'iPhone 次世代新機能',
  'SpaceX 宇宙探査最新情報',
  '全固体電池 実用化ニュース',
  '気候変動・再エネ最新報道',
];

export function SearchControls({
  keyword,
  onKeywordChange,
  onSearch,
  isLoading,
  mode,
  onModeChange,
  timeframe,
  onTimeframeChange,
  theme,
}: SearchControlsProps) {
  const isDark = theme === 'oled';
  const isSepia = theme === 'sepia';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim() && !isLoading) {
      onSearch();
    }
  };

  const handleTopicClick = (topic: string) => {
    onKeywordChange(topic);
    onSearch(topic);
  };

  const modeOptions: { id: SummaryMode; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'quick',
      label: '要点3行',
      icon: <Zap className="w-3.5 h-3.5 text-amber-400" />,
      desc: '30秒で把握',
    },
    {
      id: 'standard',
      label: '包括サマリー',
      icon: <FileText className="w-3.5 h-3.5 text-emerald-400" />,
      desc: '背景・影響も網羅',
    },
    {
      id: 'timeline',
      label: 'タイムライン',
      icon: <Calendar className="w-3.5 h-3.5 text-sky-400" />,
      desc: '時系列と日程',
    },
    {
      id: 'beginner',
      label: 'やさしい解説',
      icon: <BookOpen className="w-3.5 h-3.5 text-indigo-400" />,
      desc: '用語解説つき',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Search Input Box with Glow Effect */}
      <form onSubmit={handleSubmit} className="relative">
        <div
          className={`flex items-center rounded-2xl border transition-all shadow-sm ${
            isDark
              ? 'bg-[#141414] border-white/10 focus-within:border-emerald-500/70 focus-within:shadow-[0_0_20px_rgba(16,185,129,0.18)]'
              : isSepia
              ? 'bg-stone-900/90 border-amber-900/40 focus-within:border-amber-500/70 focus-within:shadow-[0_0_20px_rgba(245,158,11,0.18)]'
              : 'bg-slate-800 border-white/10 focus-within:border-emerald-500/70'
          }`}
        >
          <div className="pl-3.5 pr-2 py-3 text-neutral-400">
            <Search className="w-4 h-4 text-neutral-400" />
          </div>

          <input
            id="input-news-keyword"
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="知りたいニュースを入力 (例: AI、為替、半導体)"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            className="w-full bg-transparent py-3 pr-2 text-sm sm:text-base outline-none font-medium placeholder:font-normal text-white placeholder:text-neutral-500"
          />

          {keyword && !isLoading && (
            <button
              id="btn-clear-keyword"
              type="button"
              onClick={() => onKeywordChange('')}
              className="p-2 mr-1 text-neutral-400 hover:text-white transition-colors"
              title="入力をクリア"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="pr-1.5">
            <button
              id="btn-submit-search"
              type="submit"
              disabled={!keyword.trim() || isLoading}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-md ${
                !keyword.trim() || isLoading
                  ? 'opacity-40 cursor-not-allowed bg-white/5 text-neutral-500 border border-white/5'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(16,185,129,0.35)]'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  <span className="hidden sm:inline">調査中</span>
                </>
              ) : (
                <>
                  <span>要約する</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Mode & Timeframe options */}
      <div className="space-y-2.5">
        {/* Summary Mode Pill Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {modeOptions.map((opt) => {
            const isSelected = mode === opt.id;
            return (
              <button
                key={opt.id}
                id={`btn-mode-${opt.id}`}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`flex flex-col items-start p-2.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-white shadow-[0_0_15px_rgba(16,185,129,0.12)]'
                    : 'bg-[#141414] border-white/5 text-neutral-400 hover:border-white/15 hover:text-neutral-200'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                )}
                <div className="flex items-center gap-1.5 mb-0.5">
                  {opt.icon}
                  <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                </div>
                <span className="text-[10px] text-neutral-400 font-normal">
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <Clock className="w-3.5 h-3.5 text-neutral-400" />
            <span>対象期間:</span>
          </div>

          <div className="flex items-center p-0.5 rounded-xl border border-white/5 bg-[#141414] text-xs">
            {[
              { id: 'latest' as Timeframe, label: '最新すべて' },
              { id: '24h' as Timeframe, label: '24時間以内' },
              { id: 'week' as Timeframe, label: '今週' },
            ].map((tf) => (
              <button
                key={tf.id}
                id={`btn-timeframe-${tf.id}`}
                type="button"
                onClick={() => onTimeframeChange(tf.id)}
                className={`px-2.5 py-1 rounded-lg transition-all font-medium ${
                  timeframe === tf.id
                    ? 'bg-white/10 text-emerald-300 shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Suggested Quick Topics (Ephemeral) */}
      <div className="pt-1">
        <div className="flex items-center gap-1.5 mb-2 text-xs font-medium text-neutral-400 px-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>今注目のトピック (タップで即時調査)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TRENDING_TOPICS.map((topic, idx) => (
            <button
              key={idx}
              id={`btn-trend-topic-${idx}`}
              type="button"
              onClick={() => handleTopicClick(topic)}
              className="px-3 py-1 rounded-full text-xs font-medium border border-white/5 bg-[#141414] text-neutral-300 hover:bg-white/10 hover:border-white/15 hover:text-white transition-all shadow-xs"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
