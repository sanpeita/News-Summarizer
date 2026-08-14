import { Sparkles, Globe2, FileSearch, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ThemeMode } from '../types';

interface LoadingSkeletonProps {
  keyword: string;
  theme: ThemeMode;
}

export function LoadingSkeleton({ keyword, theme }: LoadingSkeletonProps) {
  const [step, setStep] = useState(0);

  const steps = [
    { text: `「${keyword}」の最新報道をGoogle検索で収集中...`, icon: <Globe2 className="w-4 h-4 text-sky-400" /> },
    { text: '主要メディアや公式発表から最新の事実関係を抽出中...', icon: <FileSearch className="w-4 h-4 text-amber-400" /> },
    { text: '目に優しいフォーマットで要点・解説サマリーを構築中...', icon: <Sparkles className="w-4 h-4 text-emerald-400" /> },
  ];

  useEffect(() => {
    const timer1 = setTimeout(() => setStep(1), 1800);
    const timer2 = setTimeout(() => setStep(2), 3800);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div
      id="loading-skeleton-card"
      className="rounded-3xl p-5 sm:p-6 border border-white/5 bg-[#121212] text-white shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin shadow-[0_0_12px_rgba(16,185,129,0.3)]" />
        </div>
        <div>
          <h3 className="font-semibold text-sm sm:text-base text-white">リアルタイム・ニュース要約中</h3>
          <p className="text-xs text-neutral-400">Google Search Grounding & Gemini 3.7 Flash</p>
        </div>
      </div>

      {/* Progress steps */}
      <div className="space-y-2.5 mb-6">
        {steps.map((s, idx) => {
          const isCurrent = step === idx;
          const isDone = step > idx;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 text-xs sm:text-sm p-3 rounded-2xl transition-all ${
                isCurrent
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-white shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                  : isDone
                  ? 'opacity-60 text-neutral-400 bg-white/[0.02] border border-white/5'
                  : 'opacity-30 text-neutral-500 bg-transparent'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <div className="shrink-0">{s.icon}</div>
              )}
              <span className="font-medium">{s.text}</span>
            </div>
          );
        })}
      </div>

      {/* Skeleton placeholders */}
      <div className="space-y-3 animate-pulse">
        <div className="h-6 bg-white/[0.05] rounded-xl w-3/4" />
        <div className="h-4 bg-white/[0.03] rounded-xl w-full" />
        <div className="h-4 bg-white/[0.03] rounded-xl w-5/6" />
        <div className="h-16 bg-white/[0.02] rounded-2xl w-full mt-4" />
      </div>
    </div>
  );
}
