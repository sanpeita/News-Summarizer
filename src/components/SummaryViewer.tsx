import { useState } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Clock,
  BookOpen,
  Share2,
  Copy,
  Check,
  TrendingUp,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { NewsResult, ThemeMode, FontSize } from '../types';
import { AudioPlayer } from './AudioPlayer';

interface SummaryViewerProps {
  result: NewsResult;
  theme: ThemeMode;
  fontSize: FontSize;
  onInstantPurge: () => void;
}

export function SummaryViewer({
  result,
  theme,
  fontSize,
  onInstantPurge,
}: SummaryViewerProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const { data, sources, readingTimeMinutes, generatedAt, keyword } = result;
  const isDark = theme === 'oled';
  const isSepia = theme === 'sepia';

  // Font size classes
  const bodyTextClass =
    fontSize === 'xl'
      ? 'text-lg leading-relaxed'
      : fontSize === 'large'
      ? 'text-base leading-relaxed'
      : 'text-sm leading-normal';

  const headingTextClass =
    fontSize === 'xl'
      ? 'text-xl sm:text-2xl font-bold'
      : fontSize === 'large'
      ? 'text-lg sm:text-xl font-bold'
      : 'text-base sm:text-lg font-bold';

  // Construct plain text version for copying / sharing
  const getShareableText = () => {
    let text = `【ニュース要約: ${data.headline}】\n\n`;
    text += `■ 30秒要点:\n${data.quickTakeaways.map((t) => `・${t}`).join('\n')}\n\n`;
    text += `■ 概要:\n${data.overview}\n\n`;
    if (data.detailedPoints?.length) {
      text += `■ 詳細ポイント:\n${data.detailedPoints
        .map((p) => `・${p.title}: ${p.detail}`)
        .join('\n')}\n\n`;
    }
    if (data.impactAndOutlook) {
      text += `■ 今後の展望・影響:\n${data.impactAndOutlook}\n\n`;
    }
    if (sources?.length) {
      text += `■ 参照ソース:\n${sources.map((s) => `・${s.title}: ${s.url}`).join('\n')}\n\n`;
    }
    text += `(Private News Summarizer による要約 - 履歴非保持)`;
    return text;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareableText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleShare = async () => {
    const text = getShareableText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: data.headline,
          text: text,
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      } catch (err) {
        // cancelled by user
      }
    } else {
      handleCopy();
    }
  };

  // Full speech text combining overview + points
  const fullSpeechContent = `${data.headline}。${data.quickTakeaways.join('。')}。${
    data.overview
  }。${data.impactAndOutlook || ''}`;

  return (
    <article
      id="news-summary-article"
      className="rounded-3xl p-4 sm:p-6 transition-all border border-white/10 bg-[#121212]/95 text-white shadow-[0_0_50px_rgba(0,0,0,0.7)] backdrop-blur-xl relative"
    >
      {/* Meta header info */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/5 text-xs">
        <div className="flex items-center gap-2">
          {data.topicCategory && (
            <span className="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[11px]">
              {data.topicCategory}
            </span>
          )}
          <span className="text-neutral-400 text-[11px]">キーワード: 「{keyword}」</span>
        </div>

        <div className="flex items-center gap-3 text-neutral-400 text-[11px]">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-neutral-400" />
            <span>読了目安 約{readingTimeMinutes}分</span>
          </div>
          <span>{data.lastUpdated || '最新'}</span>
        </div>
      </div>

      {/* Main Headline */}
      <h1 className={`${headingTextClass} tracking-tight leading-snug mb-4 text-white`}>
        {data.headline}
      </h1>

      {/* Audio Player Bar */}
      <div className="mb-5">
        <AudioPlayer text={fullSpeechContent} theme={theme} />
      </div>

      {/* Section 1: Quick Takeaways (30-second bullet summary) */}
      {data.quickTakeaways && data.quickTakeaways.length > 0 && (
        <section
          id="section-quick-takeaways"
          className="p-4 sm:p-5 rounded-2xl mb-5 border border-white/5 bg-[#1a1a1a]/40 relative overflow-hidden"
        >
          <div className="flex items-center gap-2 mb-3 font-bold text-xs sm:text-sm text-emerald-400">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>30秒でわかる重要ポイント</span>
          </div>
          <ul className="space-y-2.5">
            {data.quickTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold shrink-0 mt-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {idx + 1}
                </span>
                <span className={`${bodyTextClass} font-medium leading-normal text-neutral-200`}>
                  {takeaway}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section 2: Comprehensive Overview */}
      {data.overview && (
        <section id="section-overview" className="mb-5">
          <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">
            全体概要
          </h2>
          <p className={`${bodyTextClass} leading-relaxed text-neutral-300`}>
            {data.overview}
          </p>
        </section>
      )}

      {/* Section 3: Detailed Points */}
      {data.detailedPoints && data.detailedPoints.length > 0 && (
        <section id="section-detailed-points" className="mb-5 space-y-3">
          <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">
            主要トピック詳細
          </h2>
          <div className="grid gap-2.5">
            {data.detailedPoints.map((point, idx) => (
              <div
                key={idx}
                className="p-3.5 sm:p-4 rounded-2xl border border-white/5 bg-[#181818]/60 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  <h3 className="font-semibold text-xs sm:text-sm text-white">{point.title}</h3>
                </div>
                <p className={`${bodyTextClass} pl-5 text-neutral-300`}>
                  {point.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 4: Timeline (if available) */}
      {data.timeline && data.timeline.length > 0 && (
        <section id="section-timeline" className="mb-5">
          <h2 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2.5">
            時系列・今後の予定
          </h2>
          <div className="relative pl-4 sm:pl-6 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
            {data.timeline.map((item, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-4 sm:-left-6 top-1 w-2.5 h-2.5 rounded-full border border-black bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                <span className="text-[11px] font-mono font-bold text-neutral-400 block mb-0.5">
                  {item.time}
                </span>
                <p className={`${bodyTextClass} font-medium text-neutral-200`}>{item.event}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 5: Impact and Outlook */}
      {data.impactAndOutlook && (
        <section
          id="section-impact"
          className="p-4 rounded-2xl mb-5 border border-emerald-500/20 bg-emerald-500/5 relative"
        >
          <div className="flex items-center gap-1.5 mb-1.5 font-bold text-xs sm:text-sm text-emerald-400">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>社会的影響・今後の展望</span>
          </div>
          <p className={`${bodyTextClass} text-neutral-200`}>
            {data.impactAndOutlook}
          </p>
        </section>
      )}

      {/* Section 6: Key Terms & Glossary (if available) */}
      {data.keyTerms && data.keyTerms.length > 0 && (
        <section id="section-key-terms" className="mb-5">
          <div className="flex items-center gap-1 mb-2 text-xs font-bold text-neutral-400">
            <HelpCircle className="w-3.5 h-3.5 text-neutral-400" />
            <span>用語・背景のミニ解説</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {data.keyTerms.map((term, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-white/5 bg-[#161616] text-xs"
              >
                <span className="font-semibold block text-emerald-400 mb-0.5">
                  {term.term}
                </span>
                <span className="text-neutral-400 leading-snug">
                  {term.explanation}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 7: Grounded News Sources (Google Search Grounding) */}
      {sources && sources.length > 0 && (
        <section id="section-sources" className="pt-3 border-t border-white/5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-neutral-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-neutral-400" />
              <span>参照ニュースソース (Google検索グラウンディング)</span>
            </h3>
            {data.reliabilityNote && (
              <span className="text-[10px] text-neutral-500 font-medium">
                {data.reliabilityNote}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sources.map((src, idx) => {
              let domain = '';
              try {
                domain = new URL(src.url).hostname.replace(/^www\./, '');
              } catch {
                domain = 'ニュース元';
              }
              return (
                <a
                  key={idx}
                  id={`link-source-${idx}`}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border border-white/5 bg-[#181818] text-neutral-300 hover:bg-white/10 hover:border-white/20 hover:text-white transition-all shadow-xs"
                  title={src.title}
                >
                  <span className="font-semibold text-[11px] truncate max-w-[180px]">
                    {domain}
                  </span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom Action Sheet: Copy / Share / Purge */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-5 border-t border-white/5">
        <div className="flex items-center gap-2">
          {/* Copy Button */}
          <button
            id="btn-copy-summary"
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
              copied
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'bg-white/5 hover:bg-white/10 text-neutral-200 border-white/5 hover:border-white/15'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>コピー完了</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-neutral-400" />
                <span>要約をコピー</span>
              </>
            )}
          </button>

          {/* Share Button */}
          <button
            id="btn-share-summary"
            type="button"
            onClick={handleShare}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
              shared
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-white/5 hover:bg-white/10 text-neutral-200 border-white/5 hover:border-white/15'
            }`}
          >
            <Share2 className="w-3.5 h-3.5 text-neutral-400" />
            <span>共有</span>
          </button>
        </div>

        {/* Purge button */}
        <button
          id="btn-purge-bottom"
          type="button"
          onClick={onInstantPurge}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
          title="表示データを即時破棄してリセット"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
          <span>画面をリセット (消去)</span>
        </button>
      </div>
    </article>
  );
}
