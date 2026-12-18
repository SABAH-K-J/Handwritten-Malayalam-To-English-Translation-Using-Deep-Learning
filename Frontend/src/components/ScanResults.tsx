import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, Download, Expand, Languages, Loader2, Minus, Plus, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { MalayalamKeyboard } from "./MalayalamKeyboard";
import { SamplePage, type Specimen } from "./ScanStart";
import { ScanDialog } from "./ScanDialog";
import { translateText, synthesizeSpeech } from "@/lib/api";
import { exportScan } from "@/lib/exportScan";
import { toast } from "sonner";

export type DocumentResult = {
  text: string;
  raw?: string;
  english: string;
  sample?: Specimen;
  image?: string;
};

function Preview({ src }: { src: string }) {
  const [zoom, setZoom] = useState(100);
  const [open, setOpen] = useState(false);
  return <>
    <button className="preview-button" aria-label="Enlarge scanned page" onClick={() => setOpen(true)}>
      <img src={src} alt="Scanned page" /><span><Expand size={18} />Enlarge</span>
    </button>
    {open && <ScanDialog title="Page preview" onClose={() => setOpen(false)}>
      <div className="zoom-scroll" tabIndex={0} aria-label="Scrollable page" role="region">
        <img alt="Scanned page" src={src} style={{width: zoom + "%"}} />
      </div>
      <footer className="zoom-controls">
        <button aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}><Minus /></button>
        <button aria-label="Reset zoom" onClick={() => setZoom(100)}><output>{zoom}%</output></button>
        <button aria-label="Zoom in" disabled={zoom >= 300} onClick={() => setZoom(zoom + 25)}><Plus /></button>
      </footer>
    </ScanDialog>}
  </>;
}

function Listen({ text, lang }: { text: string; lang: "ml" | "en" }) {
  const [playing, setPlaying] = useState(false);
  const stop = useRef<() => void>();
  useEffect(() => () => stop.current?.(), [text]);

  async function play() {
    if (playing) return stop.current?.();
    setPlaying(true);
    let cancelled = false;
    let audio: HTMLAudioElement;
    let speech: SpeechSynthesisUtterance;
    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      if (audio) {
        audio.pause();
        URL.revokeObjectURL(audio.src);
      }
      if (speech) window.speechSynthesis.cancel();
      setPlaying(false);
    };
    stop.current = finish;
    try {
      const blob = await synthesizeSpeech(text, lang);
      if (cancelled) return;
      audio = new Audio(URL.createObjectURL(blob));
      audio.onended = finish;
      audio.onerror = () => {
        if (!cancelled) toast.error("Audio playback is unavailable.");
        finish();
      };
      await audio.play();
    } catch {
      if (cancelled) return;
      if (!window.speechSynthesis) {
        toast.error("Audio playback is unavailable.");
        return finish();
      }
      speech = new SpeechSynthesisUtterance(text);
      speech.lang = lang === "ml" ? "ml-IN" : "en-US";
      speech.onend = finish;
      speech.onerror = () => {
        if (!cancelled) toast.error("Audio playback is unavailable.");
        finish();
      };
      window.speechSynthesis.speak(speech);
    }
  }
  return <Button variant="ghost" disabled={!text.trim()} onClick={play}>
    {playing ? <><Square />Stop</> : <><Volume2 />Listen</>}
  </Button>;
}

export function ScanResults({ document: doc, onReset }: { document: DocumentResult; onReset: () => void }) {
  const [text, setText] = useState(doc.text);
  const [translated, setTranslated] = useState({ source: doc.text, value: doc.english });
  const [tab, setTab] = useState("ml");
  const [updating, setUpdating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [failure, setFailure] = useState("");
  const exportButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const dirty = text !== translated.source;
  const english = dirty ? "" : translated.value;
  const current = tab === "ml" ? text : tab === "en" ? english : doc.raw;
  const tabs = doc.sample ? ["ml", "en"] : ["ml", "en", "raw"];

  useEffect(() => {
    mounted.current = true;
    window.scrollTo(0, 0);
    heading.current.focus({ preventScroll: true });
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => { setCopied(false); }, [tab, current]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(current);
      setCopied(true);
    } catch { toast.error("Copy unavailable. Select the text and copy it manually."); }
  }

  async function translate() {
    setUpdating(true);
    setFailure("");
    try {
      const result = await translateText(text);
      if (!mounted.current) return;
      setTranslated({ source: text, value: result.translation });
      setTab("en");
      requestAnimationFrame(() => window.document.querySelector<HTMLButtonElement>('[role="tab"][data-state="active"]')?.focus());
      toast.success("Translation updated.");
    } catch {
      setFailure("Translation unavailable. Your edits are still here. Please try again.");
    } finally { setUpdating(false); }
  }

  async function download() {
    setExporting(true);
    try {
      await exportScan(text, english);
      toast.success("PDF exported.");
    } catch { toast.error("Couldn’t export the PDF. Try copying the text instead."); }
    finally {
      setExporting(false);
      requestAnimationFrame(() => {
        if (window.document.activeElement === window.document.body) exportButton.current?.focus();
      });
    }
  }

  function reset() {
    if (text === doc.text || window.confirm("Start a new scan? Your edits on this page will be lost.")) onReset();
  }

  return (
    <section className="results">
      <header className="results-heading">
        <Button variant="ghost" onClick={reset}><ArrowLeft />New scan</Button>
        <h1 ref={heading} tabIndex={-1}>{doc.sample ? "Sample preview" : "Scan results"}</h1>
        <Button ref={exportButton} onClick={download} disabled={!english.trim() || exporting || updating}>
          {exporting ? <Loader2 className="animate-spin" /> : <Download />}{exporting ? "Exporting…" : "Export PDF"}
        </Button>
      </header>
      <div className="review">
        <section className="source-pane">
          <h2>{doc.sample?.label ?? "Scanned page"}</h2>
          <div className="paper-stage">
            {doc.sample ? <SamplePage sample={doc.sample} /> : <Preview src={doc.image} />}
          </div>
        </section>
        <Tabs value={tab} onValueChange={setTab} className="editor-pane">
          <TabsList aria-label="Document text">
            <TabsTrigger value="ml">Malayalam</TabsTrigger>
            <TabsTrigger value="en">English</TabsTrigger>
            {!doc.sample && <TabsTrigger value="raw">Raw text</TabsTrigger>}
          </TabsList>
          {tabs.map(id => <TabsContent value={id} key={id}>
            {id === "ml" ? (
              <fieldset disabled={updating} className="grid min-w-0 gap-3">
                <label htmlFor="scan-text">Review and edit the recognized text</label>
                <textarea id="scan-text" lang="ml" className="font-malayalam" rows={6}
                  value={text} onChange={e => setText(e.target.value)} />
                <MalayalamKeyboard inputValue={text} onChange={setText} inputName="scan-text" />
              </fieldset>
            ) : (
              <>
                <h2>{id === "en" ? "English translation" : "Before spelling corrections"}</h2>
                {current ? <p lang={id === "en" ? "en" : "ml"} className="reading-text">{current}</p>
                  : <p className="reading-text text-muted-foreground">{id === "raw" ? "No raw text was returned." : "Translate the reviewed Malayalam text to see the English version here."}</p>}
              </>
            )}
            <div className="text-tools">
              <span>{current?.trim().split(/\s+/).filter(Boolean).length || 0} words</span>
              {id !== "raw" && <Listen lang={id === "en" ? "en" : "ml"} text={current} />}
              <Button variant="ghost" onClick={copy} disabled={!current?.trim()}>
                {copied ? <Check /> : <Copy />}<span role="status">{copied ? "Copied" : "Copy"}</span>
              </Button>
            </div>
          </TabsContent>)}
          <div className="editor-actions">
            {failure && <p role="alert">{failure}</p>}
            <p role="status">{dirty ? "Text changed. Update the translation before exporting." :
              !english ? "Translate the text to enable PDF export." : ""}</p>
            {text !== doc.text && <Button variant="outline" disabled={updating} onClick={() => setText(doc.text)}>
              <RotateCcw />Restore text
            </Button>}
            <Button disabled={!text.trim() || updating} onClick={translate}>
              {updating ? <Loader2 className="animate-spin" /> : <Languages />}
              {updating ? "Translating…" : "Update translation"}
            </Button>
          </div>
        </Tabs>
      </div>
    </section>
  );
}
