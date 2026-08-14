import { ShieldCheck, Lock, Trash2, EyeOff, HardDriveDownload, Server, X } from 'lucide-react';
import { ThemeMode } from '../types';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onInstantPurge: () => void;
}

export function PrivacyModal({ isOpen, onClose, theme, onInstantPurge }: PrivacyModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div
        id="privacy-modal-card"
        className="w-full max-w-md rounded-3xl p-6 shadow-[0_0_60px_rgba(0,0,0,0.9)] transition-all border border-white/10 bg-[#121212] text-white"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight text-white">完全プライベート設計の保証</h2>
              <p className="text-xs text-neutral-400">Zero-Log & Ephemeral Memory Policy</p>
            </div>
          </div>
          <button
            id="btn-close-privacy-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-3 text-xs sm:text-sm">
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <EyeOff className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-white">検索履歴・キーワード非保持</span>
              <span className="text-neutral-400 leading-relaxed text-xs">
                入力された単語や要約結果はブラウザのLocalStorageやIndexedDBに一切保存されません。
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <Server className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-white">サーバーログ・Cookie完全不使用</span>
              <span className="text-neutral-400 leading-relaxed text-xs">
                サーバー側でも検索語のデータベース保存やアクセスログ解析を行わず、キャッシュ無効（no-store）で即時破棄されます。
              </span>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/5">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-white">揮発性メモリ（RAM）上でのみ実行</span>
              <span className="text-neutral-400 leading-relaxed text-xs">
                画面を閉じるかリロードするだけで、メモリ上の表示データは完全に消滅します。
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
          <button
            id="btn-modal-purge-now"
            type="button"
            onClick={() => {
              onInstantPurge();
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600/90 hover:bg-rose-600 text-white flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(225,29,72,0.3)]"
          >
            <Trash2 className="w-4 h-4" />
            <span>今すぐ表示中データを全消去する</span>
          </button>
          
          <button
            id="btn-modal-dismiss"
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
