import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearGeminiApiKey,
  getGeminiApiKey,
  isEnvGeminiKeyConfigured,
  setGeminiApiKey,
} from "@/lib/gemini";
import { Check, Eye, EyeOff, KeyRound, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface GeminiKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onKeyChanged?: () => void;
}

export function GeminiKeyDialog({
  open,
  onOpenChange,
  onKeyChanged,
}: GeminiKeyDialogProps) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const envConfigured = isEnvGeminiKeyConfigured();

  useEffect(() => {
    if (open) {
      setApiKeyInput(getGeminiApiKey());
      setShowKey(false);
    }
  }, [open]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      clearGeminiApiKey();
      toast.info("Stored Gemini API key cleared.");
    } else {
      setGeminiApiKey(trimmed);
      toast.success("Gemini fallback key saved.");
    }
    onKeyChanged?.();
    onOpenChange(false);
  };

  const handleClear = () => {
    clearGeminiApiKey();
    setApiKeyInput(envConfigured ? getGeminiApiKey() : "");
    toast.info("Cleared browser-stored Gemini API key.");
    onKeyChanged?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <KeyRound className="w-4 h-4 text-primary" />
            Gemini Translation Fallback
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            When the backend NLLB translation endpoint is unavailable or returns empty output,
            the frontend falls back to Gemini (<code className="font-mono text-xs">gemini-2.5-flash</code>).
            Your key stays in this browser&apos;s local storage.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4 pt-1">
          <div className="space-y-2">
            <Label htmlFor="gemini-api-key" className="text-xs font-medium text-foreground">
              Gemini API Key
            </Label>
            <div className="relative">
              <Input
                id="gemini-api-key"
                type={showKey ? "text" : "password"}
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                autoComplete="off"
                spellCheck={false}
                className="pr-10 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Hide API key" : "Show API key"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {envConfigured && (
              <p className="text-xs text-muted-foreground">
                A <code className="font-mono">VITE_GEMINI_API_KEY</code> environment variable is also present.
              </p>
            )}
          </div>

          <DialogFooter className="flex items-center justify-between gap-2 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="text-muted-foreground hover:text-destructive gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Save key
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
