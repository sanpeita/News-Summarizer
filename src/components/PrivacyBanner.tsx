import { ShieldCheck, EyeOff, Trash2, Cpu } from 'lucide-react';
import { ThemeMode } from '../types';

interface PrivacyBannerProps {
  theme: ThemeMode;
  onOpenPrivacyModal: () => void;
  onInstantPurge: () => void;
  hasActiveData: boolean;
}

export function PrivacyBanner({
  theme,
  onOpenPrivacyModal,
  onInstantPurge,
  hasActiveData,
}: PrivacyBannerProps) {
  const isDark = theme === 'oled';
  const isSepia = theme === 'sepia';

  return (
    <div
      id="privacy-status-banner"
      className="rounded-2xl p-3.5 border border-white/5 bg-[#141414]/80 backdrop-blur-md text-xs relative overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.15)] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white">完全プライベート保証 (Zero Logs)</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]" />
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              検索語・結果は一切保存されず、ブラウザを閉じるとメモリから即時消滅します。
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            id="btn-learn-privacy"
            type="button"
            onClick={onOpenPrivacyModal}
            className="px-2.5 py-1 rounded-xl font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-[11px] transition-all"
          >
            詳細を見る
          </button>

          {hasActiveData && (
            <button
              id="btn-purge-quick-banner"
              type="button"
              onClick={onInstantPurge}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-[11px] transition-all shadow-[0_0_10px_rgba(244,63,94,0.2)]"
            >
              <Trash2 className="w-3 h-3" />
              <span>即時消去</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
