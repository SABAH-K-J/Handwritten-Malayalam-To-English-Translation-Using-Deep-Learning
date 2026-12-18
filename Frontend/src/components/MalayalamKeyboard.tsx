import { useId, useState } from "react";
import { ChevronUp, Delete, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MalayalamKeyboardProps {
  onChange: (input: string) => void;
  inputName: string;
  inputValue: string;
}

const letters = Array.from("അആഇഈഉഊഋഌഎഏഐഒഓഔകഖഗഘങചഛജഝഞടഠഡഢണതഥദധനപഫബഭമയരറലളഴവശഷസഹൺൻർൽൾൿ");
const marks = Array.from("ാിീുൂൃൄെേൈൊോൌ്ൗംഃഽൠൡ");

export function MalayalamKeyboard({ onChange, inputName, inputValue }: MalayalamKeyboardProps) {
  const [open, setOpen] = useState(false);
  const [symbols, setSymbols] = useState(false);
  const [focus, setFocus] = useState(0);
  const id = useId();
  const keys = symbols ? marks : letters;

  function insert(value: string) {
    const field = document.getElementById(inputName) as HTMLTextAreaElement;
    const end = field.selectionEnd;
    let start = field.selectionStart;
    if (!value && start === end && start) {
      const previous = Array.from(inputValue.slice(0, start)).pop();
      start -= previous.length;
    }
    onChange(inputValue.slice(0, start) + value + inputValue.slice(end));
    const caret = start + value.length;
    requestAnimationFrame(() => field.setSelectionRange(caret, caret));
  }

  return (
    <div>
      <div className="flex justify-end">
        <Button type="button" variant="outline" className="min-h-11 text-[13px]"
          aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? <><ChevronUp />Hide keyboard</> : <><Keyboard />Malayalam keyboard</>}
        </Button>
      </div>
      <div id={id} hidden={!open} className="ml-keyboard mt-3 rounded-xl border bg-secondary/40 p-2">
        <div className="flex flex-wrap gap-1 pb-2">
          <Button className="min-h-11 flex-1 px-2 text-xs" variant="outline" onClick={() => { setFocus(0); setSymbols(!symbols); }}>
            {symbols ? "Letters" : "Vowel signs"}
          </Button>
          <Button className="min-h-11 flex-1 px-2 text-xs" variant="outline" onClick={() => insert(" ")}>Space</Button>
          <Button className="min-h-11 px-3" variant="outline" aria-label="Backspace" onClick={() => insert("")}><Delete /></Button>
        </div>
        <div className="grid max-h-[min(42dvh,22rem)] grid-cols-[repeat(auto-fit,minmax(44px,1fr))] gap-1 overflow-y-auto p-1"
          role="toolbar" aria-label="Malayalam characters, use arrow keys to move">
          {keys.map((key, index) => (
            <button key={key} type="button" lang="ml" className="min-h-11 rounded-lg border bg-card font-malayalam text-base hover:bg-accent"
              tabIndex={focus === index ? 0 : -1} onFocus={() => setFocus(index)}
              onClick={() => insert(key)}
              onKeyDown={event => {
                const parent = event.currentTarget.parentElement;
                const cols = getComputedStyle(parent).gridTemplateColumns.split(" ").length;
                const offsets = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -cols, ArrowDown: cols };
                if (!(event.key in offsets)) return;
                event.preventDefault();
                const next = (index + offsets[event.key as keyof typeof offsets] + keys.length) % keys.length;
                (parent.children[next] as HTMLButtonElement).focus();
              }}>
              {symbols && /\p{Mark}/u.test(key) ? "◌" + key : key}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
