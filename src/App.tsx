import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchControls } from './components/SearchControls';
import { SummaryViewer } from './components/SummaryViewer';
import { PrivacyBanner } from './components/PrivacyBanner';
import { PrivacyModal } from './components/PrivacyModal';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { SummaryMode, Timeframe, ThemeMode, FontSize, NewsResult } from './types';
import { ShieldCheck, Smartphone, Monitor, AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  // Pure in-memory state (Strictly ephemeral: NO localStorage, NO cookies)
  const [keyword, setKeyword] = useState<string>('');
  const [summaryMode, setSummaryMode] = useState<SummaryMode>('standard');
  const [timeframe, setTimeframe] = useState<Timeframe>('latest');
  const [theme, setTheme] = useState<ThemeMode>('oled');
  const [eyeCareTint, setEyeCareTint] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<FontSize>('normal');
  const [isIPhoneFrame, setIsIPhoneFrame] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<NewsResult | null>(null);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-purge memory on beforeunload or visibility hidden to ensure zero trace
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Clear memory references
      setCurrentResult(null);
      setKeyword('');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Show temporary toast message
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Instant Purge Handler: clears all in-memory state completely
  const handleInstantPurge = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setKeyword('');
    setCurrentResult(null);
    setError(null);
    showToast('すべてのデータと検索内容をメモリから完全消去しました (履歴0件)');
  }, []);

  // Font size toggle cycle
  const handleToggleFontSize = () => {
    if (fontSize === 'normal') setFontSize('large');
    else if (fontSize === 'large') setFontSize('xl');
    else setFontSize('normal');
  };

  // Execute news summarization
  const handleSearch = async (overrideKeyword?: string) => {
    const query = (overrideKeyword || keyword).trim();
    if (!query) return;

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/news-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify({
          keyword: query,
          mode: summaryMode,
          timeframe: timeframe,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'ニュースの取得・要約に失敗しました。');
      }

      setCurrentResult({
        keyword: data.keyword,
        mode: data.mode,
        timeframe: data.timeframe,
        data: data.data,
        sources: data.sources || [],
        readingTimeMinutes: data.readingTimeMinutes || 2,
        generatedAt: data.generatedAt,
      });
    } catch (err: any) {
      console.error('Search error:', err);
      setError(
        err.message || '通信エラーが発生しました。ネットワーク接続を確認してください。'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Theme root classes
  const getThemeBackground = () => {
    if (theme === 'oled') return 'bg-[#050505] text-white';
    if (theme === 'sepia') return 'bg-[#14120e] text-[#fbf1c7]';
    return 'bg-slate-900 text-slate-100';
  };

  return (
    <div
      id="app-root"
      className={`min-h-screen transition-colors duration-200 font-sans ${getThemeBackground()} ${
        eyeCareTint ? 'eyecare-tint' : ''
      }`}
    >
      {/* Toast Alert */}
      {toastMessage && (
        <div
          id="toast-notification"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#141414]/95 text-emerald-300 border border-emerald-500/30 text-xs sm:text-sm font-medium shadow-[0_0_24px_rgba(0,0,0,0.8)] flex items-center gap-2 backdrop-blur-xl animate-fade-in"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Outer wrapper with centering for iPhone view */}
      <div className="w-full flex items-center justify-center min-h-screen p-0 sm:p-4 md:p-6 bg-[#050505]">
        {/* Main Layout Container */}
        <div
          className={`w-full transition-all flex flex-col ${
            isIPhoneFrame
              ? 'max-w-[400px] min-h-[820px] bg-[#0c0c0c] rounded-[55px] border-[8px] border-[#1a1a1a] shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-hidden relative'
              : 'max-w-3xl min-h-screen bg-[#080808]/90 sm:rounded-[36px] sm:border sm:border-white/5 sm:shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden relative'
          }`}
        >
          {/* iPhone 16 Dynamic Island aesthetic */}
          <div className="w-full h-8 pt-2 flex justify-center items-center shrink-0 z-50">
            <div className="w-28 h-6 bg-black border border-white/10 rounded-full flex items-center justify-between px-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse" />
              <div className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
            </div>
          </div>

          {/* Global Header */}
          <Header
            theme={theme}
            onThemeChange={setTheme}
            eyeCareTint={eyeCareTint}
            onToggleEyeCare={() => setEyeCareTint(!eyeCareTint)}
            fontSize={fontSize}
            onToggleFontSize={handleToggleFontSize}
            onInstantPurge={handleInstantPurge}
            onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
            hasActiveData={Boolean(currentResult || keyword)}
          />

          {/* Main Content Area */}
          <main className="flex-1 px-4 sm:px-6 py-4 space-y-5 overflow-y-auto">
            {/* Immersive Brand Title Header */}
            <header className="pt-2 pb-1">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] sm:text-xs font-bold tracking-widest text-emerald-500 uppercase flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                  Incognito Mode Active
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">Zero Log</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-white">
                AI News <span className="font-bold text-emerald-400">Brief.</span>
              </h1>
            </header>

            {/* Top Privacy Assurance Banner */}
            <PrivacyBanner
              theme={theme}
              onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
              onInstantPurge={handleInstantPurge}
              hasActiveData={Boolean(currentResult || keyword)}
            />

            {/* Search and Filter Section */}
            <SearchControls
              keyword={keyword}
              onKeywordChange={setKeyword}
              onSearch={handleSearch}
              isLoading={isLoading}
              mode={summaryMode}
              onModeChange={setSummaryMode}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              theme={theme}
            />

            {/* Error Message if any */}
            {error && (
              <div
                id="search-error-box"
                className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-start gap-3 backdrop-blur-md"
              >
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block">要約の取得に失敗しました</span>
                  <span className="text-rose-200/80 text-xs">{error}</span>
                </div>
              </div>
            )}

            {/* Loading Skeleton */}
            {isLoading && <LoadingSkeleton keyword={keyword} theme={theme} />}

            {/* Summary Article Result */}
            {!isLoading && currentResult && (
              <SummaryViewer
                result={currentResult}
                theme={theme}
                fontSize={fontSize}
                onInstantPurge={handleInstantPurge}
              />
            )}

            {/* Empty / Intro state */}
            {!isLoading && !currentResult && !error && (
              <div
                id="empty-welcome-card"
                className="rounded-3xl p-6 text-center border border-white/5 bg-[#161616]/60 backdrop-blur-md transition-all shadow-inner"
              >
                <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="text-base font-semibold text-white mb-1 tracking-tight">
                  完全プライベート・即時要約
                </h2>
                <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
                  任意のキーワードを入力すると、Google検索で最新ニュースを調査し、30秒要点・詳細・用語解説を自動生成します。履歴やログは一切保存されません。
                </p>
              </div>
            )}
          </main>

          {/* Immersive Footer with Zero-Data Status */}
          <footer className="px-6 pt-4 pb-6 border-t border-white/5 flex flex-col items-center gap-3 shrink-0">
            <div className="flex gap-2 items-center text-xs">
              <div className="w-3.5 h-3.5 text-emerald-500">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] text-neutral-400 tracking-wider font-semibold uppercase">
                Zero Data Persistence Enabled
              </span>
            </div>

            {/* Mini Progress Status Pill */}
            <div className="w-28 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="w-full h-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
            </div>

            {/* Desktop Frame Switcher Toggle */}
            <div className="hidden sm:flex items-center justify-center pt-1">
              <button
                id="btn-toggle-frame-mode"
                type="button"
                onClick={() => setIsIPhoneFrame(!isIPhoneFrame)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-[#161616] text-[10px] font-medium text-neutral-400 hover:text-white hover:border-white/20 transition-all"
              >
                {isIPhoneFrame ? (
                  <>
                    <Monitor className="w-3 h-3 text-emerald-400" />
                    <span>ワイド表示に切替</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-3 h-3 text-emerald-400" />
                    <span>iPhone 16 フレームプレビュー</span>
                  </>
                )}
              </button>
            </div>
          </footer>

          {/* iPhone Home Indicator bar */}
          <div className="pb-2 flex justify-center">
            <div className="w-32 h-1 bg-white/20 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Privacy Guarantee Modal */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        theme={theme}
        onInstantPurge={handleInstantPurge}
      />
    </div>
  );
}
