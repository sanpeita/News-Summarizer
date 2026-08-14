import { Shield, Moon, Sun, Coffee, Eye, Trash2, Type } from 'lucide-react';
import { ThemeMode, FontSize } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  eyeCareTint: boolean;
  onToggleEyeCare: () => void;
  fontSize: FontSize;
  onToggleFontSize: () => void;
  onInstantPurge: () => void;
  onOpenPrivacyModal: () => void;
  hasActiveData: boolean;
}

export function Header({
  theme,
  onThemeChange,
  eyeCareTint,
  onToggleEyeCare,
  fontSize,
  onToggleFontSize,
  onInstantPurge,
  onOpenPrivacyModal,
  hasActiveData,
}: HeaderProps) {
  const isDark = theme === 'oled';
  const isSepia = theme === 'sepia';

  return (
    <header
      id="main-app-header"
      className={`sticky top-0 z-40 transition-colors backdrop-blur-xl border-b ${
        isDark
          ? 'bg-[#0c0c0c]/80 border-white/5 text-white'
          : isSepia
          ? 'bg-[#181512]/85 border-amber-900/30 text-amber-50'
          : 'bg-slate-900/85 border-white/10 text-slate-100'
      }`}
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-2 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Logo & Privacy Badge */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-2 h-2 rounded-full ${
                  isDark
                    ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                    : isSepia
                    ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]'
                    : 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                } animate-soft-pulse`}
              />
              <span className="font-semibold text-sm tracking-tight text-white">
                Private News
              </span>
            </div>

            <button
              id="btn-privacy-badge"
              type="button"
              onClick={onOpenPrivacyModal}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium border transition-all ${
                isDark
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20'
                  : isSepia
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
              }`}
              title="プライバシー完全保護の詳細"
            >
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>履歴ゼロ保護</span>
            </button>
          </div>

          {/* Quick Toolbar */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Eye-care Tint filter */}
            <button
              id="btn-toggle-eyecare"
              type="button"
              onClick={onToggleEyeCare}
              className={`p-1.5 rounded-xl text-xs font-medium transition-all ${
                eyeCareTint
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
              title={eyeCareTint ? 'アイケア（暖色フィルター）ON' : 'アイケア（暖色フィルター）OFF'}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            {/* Font size toggle */}
            <button
              id="btn-toggle-fontsize"
              type="button"
              onClick={onToggleFontSize}
              className="flex items-center gap-0.5 px-2 py-1 rounded-xl text-xs font-mono transition-colors bg-white/5 border border-white/5 text-neutral-300 hover:text-white hover:bg-white/10"
              title={`文字サイズ切替 (現在: ${
                fontSize === 'normal' ? '標準' : fontSize === 'large' ? '大' : '特大'
              })`}
            >
              <Type className="w-3 h-3" />
              <span className="text-[10px] font-semibold">
                {fontSize === 'normal' ? '標準' : fontSize === 'large' ? '大' : '特大'}
              </span>
            </button>

            {/* Theme switcher */}
            <div className="flex items-center p-0.5 rounded-xl border border-white/5 bg-[#141414]">
              <button
                id="btn-theme-oled"
                type="button"
                onClick={() => onThemeChange('oled')}
                className={`p-1.5 rounded-lg transition-all ${
                  theme === 'oled'
                    ? 'bg-white/10 text-emerald-400 shadow-sm shadow-emerald-500/20'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
                title="OLED トゥルーダーク (黒基調・省電力)"
              >
                <Moon className="w-3 h-3" />
              </button>
              <button
                id="btn-theme-sepia"
                type="button"
                onClick={() => onThemeChange('sepia')}
                className={`p-1.5 rounded-lg transition-all ${
                  theme === 'sepia'
                    ? 'bg-amber-500/20 text-amber-300 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
                title="夜間ウォーム (低ブルーライト・紙質感)"
              >
                <Coffee className="w-3 h-3" />
              </button>
              <button
                id="btn-theme-light"
                type="button"
                onClick={() => onThemeChange('light')}
                className={`p-1.5 rounded-lg transition-all ${
                  theme === 'light'
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
                title="ソフトライト"
              >
                <Sun className="w-3 h-3" />
              </button>
            </div>

            {/* Instant Purge Button */}
            <button
              id="btn-instant-purge-header"
              type="button"
              onClick={onInstantPurge}
              className={`p-1.5 rounded-xl transition-all ${
                hasActiveData
                  ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'
              }`}
              title="メモリ上の全データを今すぐ消去"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
