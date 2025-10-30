"use client";
import React, { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface StatWithTTSProps {
  label: string;
  hindiLabel?: string;
  value: string | number;
  iconSrc?: string;
  lang?: "hi-IN" | "en-IN";
  description?: string;
}

const StatWithTTS: React.FC<StatWithTTSProps> = ({
  label,
  hindiLabel,
  value,
  lang = "hi-IN",
  description,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Convert safely to number if possible
  const numericValue =
    typeof value === "number"
      ? value
      : parseFloat(String(value).replace(/,/g, "")); // remove any commas if present

  const isNumeric = !isNaN(numericValue);

  // Format with commas and up to 2 decimals
  const formattedValue = isNumeric
    ? numericValue % 1 === 0
      ? numericValue.toLocaleString("en-IN") // whole number
      : numericValue.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
    : value.toString();

  // Split integer and decimal for styling
  const [integerPart, decimalPart] = formattedValue.split(".");

  const speak = () => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      `${description || hindiLabel || label}: ${formattedValue}`
    );
    utterance.lang = lang;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-600" aria-hidden />
      <div className="flex items-center justify-between gap-4">
        {/* LEFT: Labels */}
        <div className="flex flex-col justify-center text-left min-w-0">
          <p className="text-sm font-semibold text-white/90 truncate">{label}</p>
          {hindiLabel && (
            <span className="mt-0.5 inline-flex max-w-full items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/70 ring-1 ring-white/10 truncate">
              {hindiLabel}
            </span>
          )}
        </div>

        {/* RIGHT: Value + Speak button */}
        <div className="flex items-center gap-3 shrink-0">
          <p className="text-2xl font-mono font-semibold text-white">
            <span className="align-baseline">{integerPart}</span>
            {decimalPart && (
              <span className="text-sm align-baseline text-white/70 ml-0.5 relative bottom-px">.{decimalPart}</span>
            )}
          </p>
          <button
            onClick={speak}
            aria-label={`Listen ${label}`}
            aria-pressed={isSpeaking}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition ${
              isSpeaking
                ? "border-emerald-400 bg-emerald-500 text-black animate-pulse"
                : "border-white/20 bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatWithTTS;
