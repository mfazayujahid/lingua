import React from 'react';
import { ShieldAlert, AlertTriangle, Maximize2, Lock, Loader2 } from 'lucide-react';
import { StrictViolationReason } from '../hooks/useStrictExamLock';

interface StrictViolationModalProps {
  open: boolean;
  strikes: number;
  maxStrikes: number;
  reason: StrictViolationReason | null;
  navLabel?: string;
  autoSubmitting: boolean;
  language: 'en' | 'id';
  onDismiss: () => void;
}

function getReasonCopy(
  reason: StrictViolationReason | null,
  language: 'en' | 'id',
  navLabel?: string
): { title: string; detail: string } {
  if (language === 'id') {
    switch (reason) {
      case 'tab_switch':
        return {
          title: 'Perpindahan Tab Terdeteksi',
          detail: 'Anda meninggalkan tab ujian saat Mode Ketat aktif. Tetap berada di halaman ujian hingga selesai.'
        };
      case 'window_blur':
        return {
          title: 'Jendela Ujian Kehilangan Fokus',
          detail: 'Anda beralih ke aplikasi atau jendela lain. Tetap fokus pada jendela ujian hingga seluruh soal dikumpulkan.'
        };
      case 'cursor_left':
        return {
          title: 'Kursor Keluar dari Area Ujian',
          detail: 'Kursor Anda bergerak keluar dari batas halaman ujian. Mohon jaga kursor tetap di dalam area ujian.'
        };
      case 'fullscreen_exit':
        return {
          title: 'Mode Layar Penuh Dihentikan',
          detail: 'Anda keluar dari tampilan layar penuh selama ujian berlangsung. Kembali ke ujian dan pertahankan fokus Anda.'
        };
      case 'back_button':
        return {
          title: 'Tombol Kembali Browser Diblokir',
          detail: 'Navigasi kembali tidak diperbolehkan selama Mode Ketat. Gunakan tombol Kumpulkan di halaman ujian jika ingin mengakhiri.'
        };
      case 'navigation':
        return {
          title: 'Navigasi Diblokir Saat Ujian',
          detail: navLabel
            ? `Akses ke "${navLabel}" dikunci selama ujian Mode Ketat sedang berjalan.`
            : 'Menu navigasi dan pengaturan dikunci selama ujian Mode Ketat sedang berjalan.'
        };
      default:
        return {
          title: 'Peringatan Pengawasan Ujian',
          detail: 'Aktivitas di luar halaman ujian terdeteksi saat Mode Ketat aktif.'
        };
    }
  }

  switch (reason) {
    case 'tab_switch':
      return {
        title: 'Tab Switch Detected',
        detail: 'You left the exam tab while Strict Mode is active. Stay on this exam page until you submit.'
      };
    case 'window_blur':
      return {
        title: 'Exam Window Lost Focus',
        detail: 'You switched to another app or window. Keep the exam window focused until you finish.'
      };
    case 'cursor_left':
      return {
        title: 'Cursor Left the Exam Page',
        detail: 'Your pointer moved outside the exam window bounds. Please keep your cursor inside the test area.'
      };
    case 'fullscreen_exit':
      return {
        title: 'Fullscreen Mode Exited',
        detail: 'You exited fullscreen while the exam is running. Return to the exam and stay focused.'
      };
    case 'back_button':
      return {
        title: 'Browser Back Blocked',
        detail: 'Going back is blocked during Strict Mode. Use the exam Submit or Exit buttons when you want to finish.'
      };
    case 'navigation':
      return {
        title: 'Navigation Locked During Exam',
        detail: navLabel
          ? `Access to "${navLabel}" is locked while your Strict Mode exam is in progress.`
          : 'Navigation menus and settings are locked while your Strict Mode exam is in progress.'
      };
    default:
      return {
        title: 'Proctoring Integrity Warning',
        detail: 'Activity outside the exam page was detected while Strict Mode is active.'
      };
  }
}

export const StrictViolationModal: React.FC<StrictViolationModalProps> = ({
  open,
  strikes,
  maxStrikes,
  reason,
  navLabel,
  autoSubmitting,
  language,
  onDismiss
}) => {
  if (!open) return null;

  const isFinal = autoSubmitting || strikes >= maxStrikes;
  const copy = getReasonCopy(reason, language, navLabel);
  const remaining = Math.max(0, maxStrikes - strikes);

  return (
    <div
      data-testid="strict-violation-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="strict-violation-title"
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        className={`bg-white dark:bg-sumi-900 border-2 ${
          isFinal ? 'border-red-500' : 'border-amber-500'
        } rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl animate-scaleUp`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isFinal
                ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            {isFinal ? (
              <AlertTriangle className="w-6 h-6" />
            ) : (
              <ShieldAlert className="w-6 h-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id="strict-violation-title"
                className="font-bold text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-snug"
              >
                {isFinal
                  ? language === 'id'
                    ? 'Batas Peringatan Tercapai — Mengumpulkan Otomatis'
                    : 'Strike Limit Reached — Submitting Automatically'
                  : copy.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span
                data-testid="strict-strike-counter"
                className={`text-xs font-mono font-extrabold px-2 py-0.5 rounded-md ${
                  isFinal
                    ? 'bg-red-500 text-white'
                    : 'bg-amber-500 text-white'
                }`}
              >
                {strikes}/{maxStrikes}
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: maxStrikes }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full ${
                      i < strikes
                        ? isFinal
                          ? 'bg-red-500'
                          : 'bg-amber-500'
                        : 'bg-stone-200 dark:bg-sumi-700'
                    }`}
                  />
                ))}
              </div>
              {!isFinal && (
                <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  {language === 'id'
                    ? `Sisa ${remaining} kesempatan`
                    : `${remaining} remaining`}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          {isFinal
            ? language === 'id'
              ? `Anda telah mencapai batas ${maxStrikes}/${maxStrikes} peringatan Mode Ketat. Jawaban Anda yang tersimpan sedang dikumpulkan dan dinilai secara otomatis.`
              : `You have reached the ${maxStrikes}/${maxStrikes} Strict Mode warning limit. Your saved answers are being submitted and scored automatically.`
            : copy.detail}
        </p>

        {!isFinal && (
          <div className="text-[11px] font-medium px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200">
            {language === 'id'
              ? `Pada peringatan ke-${maxStrikes}/${maxStrikes}, ujian akan otomatis dikumpulkan dengan jawaban yang sudah terisi.`
              : `At warning ${maxStrikes}/${maxStrikes}, your exam will be automatically submitted with your current answers.`}
          </div>
        )}

        <div className="pt-1">
          {isFinal ? (
            <div className="w-full py-2.5 rounded-xl bg-red-500/10 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 font-bold text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {language === 'id'
                  ? 'Mengumpulkan ujian secara otomatis...'
                  : 'Submitting your exam automatically...'}
              </span>
            </div>
          ) : (
            <button
              type="button"
              data-testid="strict-warning-return-btn"
              onClick={onDismiss}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm transition-all shadow-sm"
            >
              {language === 'id'
                ? 'Saya Mengerti & Kembali ke Ujian'
                : 'I Understand & Return to Exam'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface StrictLockToastProps {
  message: string | null;
}

export const StrictLockToast: React.FC<StrictLockToastProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      data-testid="strict-lock-toast"
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[95] px-3.5 py-2 rounded-xl bg-stone-900/95 dark:bg-sumi-800/95 text-white border border-amber-500/50 shadow-xl text-xs font-semibold flex items-center gap-2 max-w-[90vw] animate-fadeIn pointer-events-none"
    >
      <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};

interface StrictFullscreenPillProps {
  isFullscreen: boolean;
  onEnterFullscreen: () => void;
  language: 'en' | 'id';
}

export const StrictFullscreenPill: React.FC<StrictFullscreenPillProps> = ({
  isFullscreen,
  onEnterFullscreen,
  language
}) => {
  if (isFullscreen) return null;
  return (
    <button
      type="button"
      data-testid="strict-enter-fullscreen-btn"
      onClick={onEnterFullscreen}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-[11px] font-bold transition-colors whitespace-nowrap"
      title={language === 'id' ? 'Masuk ke mode layar penuh' : 'Enter fullscreen mode'}
    >
      <Maximize2 className="w-3 h-3 shrink-0" />
      <span>{language === 'id' ? 'Layar Penuh' : 'Enter Fullscreen'}</span>
    </button>
  );
};
