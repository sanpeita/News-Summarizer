import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Volume2, FastForward } from 'lucide-react';
import { ThemeMode } from '../types';

interface AudioPlayerProps {
  text: string;
  theme: ThemeMode;
}

export function AudioPlayer({ text, theme }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState<number>(1.0);
  const [supported, setSupported] = useState(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // When text changes, stop any previous utterance
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, [text]);

  if (!supported || !text.trim()) {
    return null;
  }

  const handlePlay = () => {
    if (!window.speechSynthesis) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean markdown or bullet artifacts for smooth speech
    const cleanText = text
      .replace(/[#*`_>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ja-JP';
    utterance.rate = rate;

    // Pick best Japanese voice if available
    const voices = window.speechSynthesis.getVoices();
    const jaVoice =
      voices.find((v) => v.lang.includes('ja') && (v.name.includes('Kyoko') || v.name.includes('Otoya') || v.name.includes('Google') || v.name.includes('Siri'))) ||
      voices.find((v) => v.lang.includes('ja'));
    if (jaVoice) {
      utterance.voice = jaVoice;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    setIsPlaying(false);
  };

  const handleStop = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const toggleRate = () => {
    const rates = [1.0, 1.25, 1.5];
    const currentIndex = rates.indexOf(rate);
    const nextRate = rates[(currentIndex + 1) % rates.length];
    setRate(nextRate);

    // If currently playing, restart with new rate smoothly
    if (isPlaying && utteranceRef.current) {
      handlePlay();
    }
  };

  const isDark = theme === 'oled';
  const isSepia = theme === 'sepia';

  return (
    <div
      id="audio-reader-bar"
      className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all border border-white/5 bg-[#161616] text-neutral-200"
    >
      <div className="flex items-center gap-2">
        <Volume2
          className={`w-4 h-4 ${
            isPlaying
              ? 'text-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]'
              : 'text-neutral-400'
          }`}
        />
        <span className="font-medium tracking-tight text-white">音声読み上げ</span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Speed toggle */}
        <button
          id="btn-tts-speed"
          type="button"
          onClick={toggleRate}
          className="px-2 py-1 rounded-lg text-xs font-mono transition-colors bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/5"
          title="再生速度を変更"
        >
          {rate.toFixed(2)}x
        </button>

        {/* Play/Pause Button */}
        {!isPlaying ? (
          <button
            id="btn-tts-play"
            type="button"
            onClick={handlePlay}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_12px_rgba(16,185,129,0.25)]"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>再生</span>
          </button>
        ) : (
          <button
            id="btn-tts-pause"
            type="button"
            onClick={handlePause}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_12px_rgba(245,158,11,0.25)]"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>一時停止</span>
          </button>
        )}

        {/* Stop Button */}
        {(isPlaying || isPaused) && (
          <button
            id="btn-tts-stop"
            type="button"
            onClick={handleStop}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/10 text-neutral-400 hover:text-white"
            title="停止"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        )}
      </div>
    </div>
  );
}
