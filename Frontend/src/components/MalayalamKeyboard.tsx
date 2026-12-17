import { useEffect, useRef, useState } from "react";
import Keyboard from "react-simple-keyboard";
import "react-simple-keyboard/build/css/index.css";
import { Button } from "@/components/ui/button";
import { Keyboard as KeyboardIcon, ChevronUp } from "lucide-react";

interface MalayalamKeyboardProps {
  onChange: (input: string) => void;
  inputName?: string;
  inputValue: string;
}

export function MalayalamKeyboard({ onChange, inputName, inputValue }: MalayalamKeyboardProps) {
  const [layoutName, setLayoutName] = useState("default");
  const [isVisible, setIsVisible] = useState(false);

  const keyboard = useRef<any>(null);

  useEffect(() => {
    if (keyboard.current) {
      keyboard.current.setInput(inputValue);
    }
  }, [inputValue]);

  const onKeyPress = (button: string) => {
    if (button === "{shift}" || button === "{default}") {
      setLayoutName(layoutName === "default" ? "shift" : "default");
    }
  };

  const malayalamLayout = {
    default: [
      "ൊ ോ ൌ ാ ി ീ ു ൂ ൃ െ േ ൈ",
      "് അ ആ ഇ ഈ ഉ ഊ ഋ ഌ എ ഏ",
      "ഐ ഒ ഓ ഔ ക ഖ ഗ ഘ ങ ച ഛ",
      "ജ ഝ ഞ ട ഠ ഡ ഢ ണ ത ഥ ദ",
      "ധ ന പ ഫ ബ ഭ മ യ ര റ",
      "ല ള ഴ വ ശ ഷ സ ഹ ള ഴ റ",
      "{shift} {space} {bksp}",
    ],
    shift: [
      "ൃ ൄ ൌ ാ ി ീ ു ൂ ൃ െ േ ൈ",
      "് അ ആ ഇ ഈ ഉ ഊ ഋ ൠ എ ഏ",
      "ഐ ഒ ഓ ഔ ക ഖ ഗ ഘ ങ ച ഛ",
      "ജ ഝ ഞ ട ഠ ഡ ഢ ണ ത ഥ ദ",
      "ധ ന പ ഫ ബ ഭ മ യ ര റ",
      "ല ള ഴ വ ശ ഷ സ ഹ ള ഴ റ",
      "{default} {space} {bksp}",
    ],
  };

  return (
    <div className="relative">
      <style>{`
        .hg-theme-default {
          background-color: transparent !important;
          padding: 4px;
        }
        .hg-button {
          background-color: hsl(var(--card)) !important;
          border: 1px solid hsl(var(--border)) !important;
          border-bottom: 2px solid hsl(var(--border)) !important;
          border-radius: 6px !important;
          color: hsl(var(--foreground)) !important;
          font-family: 'Noto Sans Malayalam', system-ui, sans-serif !important;
          font-size: 1rem !important;
          font-weight: 500 !important;
          height: 38px !important;
          box-shadow: none !important;
          transition: background-color 120ms ease, transform 80ms ease;
        }
        .hg-button:hover {
          background-color: hsl(var(--secondary)) !important;
        }
        .hg-button:active {
          transform: translateY(1px);
          background-color: hsl(var(--accent)) !important;
        }
        .hg-functionBtn {
          background-color: hsl(var(--secondary)) !important;
          color: hsl(var(--muted-foreground)) !important;
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
          font-size: 0.78rem !important;
        }
        .hg-button span {
          pointer-events: none;
        }
      `}</style>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsVisible((prev) => !prev)}
          className="h-8 text-xs gap-1.5"
        >
          {isVisible ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Hide Malayalam Keyboard
            </>
          ) : (
            <>
              <KeyboardIcon className="w-3.5 h-3.5" />
              Malayalam Keyboard
            </>
          )}
        </Button>
      </div>

      {isVisible && (
        <div className="mt-3 border border-border rounded-lg p-2 bg-secondary/40">
          <Keyboard
            keyboardRef={(r) => {
              keyboard.current = r;
              if (r && inputValue) {
                r.setInput(inputValue);
              }
            }}
            layoutName={layoutName}
            layout={malayalamLayout}
            onChange={(input) => onChange(input)}
            onKeyPress={onKeyPress}
            inputName={inputName}
            display={{
              "{bksp}": "⌫",
              "{space}": "Space",
              "{shift}": "⇧ Shift",
              "{default}": "⇩ Normal",
            }}
            theme="hg-theme-default"
          />
        </div>
      )}
    </div>
  );
}
