import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MalayalamKeyboard } from "@/components/MalayalamKeyboard";
import { Loader } from "@/components/Loader";
import {
  Languages,
  Copy,
  Check,
  Volume2,
  Loader2,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { synthesizeSpeech, translateText } from "@/lib/api";

const QUICK_SAMPLES = [
  { label: "Greeting", text: "സുഖമാണോ? എല്ലാവർക്കും നന്മകൾ നേരുന്നു." },
  { label: "Travel", text: "രാവിലെ എട്ട് മണിക്ക് ബസ് സ്റ്റാൻഡിൽ എത്തണം." },
  { label: "Poetry", text: "സ്വാതന്ത്ര്യം തന്നെ അമൃതം, സ്വാതന്ത്ര്യം തന്നെ ജീവനം." },
];

export default function Translation() {
  const [malayalamText, setMalayalamText] = useState("");
  const [englishText, setEnglishText] = useState("");

  const [isTranslating, setIsTranslating] = useState(false);
  const [playingLang, setPlayingLang] = useState<"ml" | "en" | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = async () => {
    if (!malayalamText.trim()) {
      setError("Enter Malayalam text to translate.");
      return;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const result = await translateText(malayalamText);
      setEnglishText(result.translation);
    } catch (err: unknown) {
      console.error("Translation error:", err);
      setError(
        err instanceof Error ? err.message : "Translation service is temporarily unavailable."
      );
      setEnglishText("");
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePlayAudio = async (lang: "ml" | "en") => {
    const text = lang === "ml" ? malayalamText : englishText;
    if (!text.trim()) return;

    setPlayingLang(lang);
    try {
      const blob = await synthesizeSpeech(text, lang);
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.onended = () => {
        setPlayingLang(null);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = () => {
        setPlayingLang(null);
        URL.revokeObjectURL(audioUrl);
      };
      await audio.play();
    } catch {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang === "en" ? "en-US" : "ml-IN";
        utterance.onend = () => setPlayingLang(null);
        utterance.onerror = () => {
          setPlayingLang(null);
          toast.error("Audio playback is unavailable.");
        };
        window.speechSynthesis.speak(utterance);
      } else {
        toast.error("Failed to play audio.");
        setPlayingLang(null);
      }
    }
  };

  const copyToClipboard = async () => {
    if (!englishText.trim()) return;
    await navigator.clipboard.writeText(englishText);
    setCopied(true);
    toast.success("Copied to clipboard.");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleReset = () => {
    setMalayalamText("");
    setEnglishText("");
    setError(null);
  };

  return (
    <div className="min-h-screen pt-16 bg-background text-foreground">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Text translator
            </h1>
            <p className="text-sm text-muted-foreground">
              Translate Malayalam to English using pasted text or the Malayalam keyboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Try a sample</span>
            {QUICK_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setMalayalamText(sample.text);
                  setEnglishText("");
                  setError(null);
                }}
                className="px-2.5 py-1 rounded-md border border-border bg-card hover:bg-secondary text-xs font-medium text-foreground transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Pane Translator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-border rounded-xl overflow-hidden bg-card">
          {/* Left: Malayalam Input */}
          <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-border">
            <div className="px-4 py-3 border-b border-border bg-secondary/40 flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Malayalam
              </span>
              <div className="flex items-center gap-2">
                {malayalamText.trim() && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePlayAudio("ml")}
                    disabled={playingLang !== null}
                    className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  >
                    {playingLang === "ml" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    Listen
                  </Button>
                )}
                <span className="text-xs text-muted-foreground">
                  {malayalamText.length} chars
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-4">
              <textarea id="malayalamTranslationInput" aria-label="Malayalam text" lang="ml"
                value={malayalamText}
                onChange={(e) => setMalayalamText(e.target.value)}
                placeholder="നിങ്ങളുടെ മലയാളം വാചകം ഇവിടെ നൽകുക..."
                rows={7}
                className="w-full flex-1 bg-transparent border-0 resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md font-malayalam text-lg leading-[1.8] text-foreground placeholder:text-muted-foreground/50"
              />

              <div className="pt-3 border-t border-border">
                <MalayalamKeyboard
                  onChange={setMalayalamText}
                  inputName="malayalamTranslationInput"
                  inputValue={malayalamText}
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="px-4 py-3 border-t border-border bg-secondary/20 flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={!malayalamText && !englishText && !error}
                className="h-8 text-xs gap-1.5 text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleTranslate}
                disabled={isTranslating || !malayalamText.trim()}
                className="h-9 px-4 text-xs font-medium gap-1.5"
              >
                <Languages className="w-3.5 h-3.5" />
                {isTranslating ? "Translating..." : "Translate to English"}
              </Button>
            </div>
          </div>

          {/* Right: English Output */}
          <div className="flex flex-col bg-background/40">
            <div className="px-4 py-3 border-b border-border bg-secondary/40 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                English
              </span>

              {englishText && !isTranslating && (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePlayAudio("en")}
                    disabled={playingLang !== null}
                    className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  >
                    {playingLang === "en" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    Listen
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={copyToClipboard}
                    className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              )}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between min-h-[280px]">
              {isTranslating ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader message="Translating..." size="md" />
                </div>
              ) : error ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-6">
                  <AlertCircle className="w-7 h-7 text-destructive" />
                  <div className="space-y-1 max-w-sm">
                    <p className="text-sm font-semibold text-foreground">
                      Could not complete translation
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {error}
                    </p>
                  </div>
                </div>
              ) : englishText ? (
                <p className="text-base sm:text-lg leading-relaxed text-foreground whitespace-pre-wrap">
                  {englishText}
                </p>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center">
                  <p className="text-sm text-muted-foreground">
                    Your English translation will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
