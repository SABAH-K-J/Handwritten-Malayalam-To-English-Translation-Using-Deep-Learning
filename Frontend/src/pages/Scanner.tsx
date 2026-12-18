import { useEffect, useRef, useState } from "react";
import { CameraCapture } from "@/components/CameraCapture";
import { CropEditor } from "@/components/CropEditor";
import { ScanStart } from "@/components/ScanStart";
import { ScanResults, type DocumentResult } from "@/components/ScanResults";
import { detectCorners, predictOCR } from "@/lib/api";
import { AlertCircle, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

type Source = { file: File; url: string; photo: boolean };
type Selection = { preview: string; points?: number[][] };

export default function Scanner() {
  const [source, setSource] = useState<Source>();
  const [selection, setSelection] = useState<Selection>();
  const [result, setResult] = useState<DocumentResult>();
  const [corners, setCorners] = useState<number[][]>();
  const [detecting, setDetecting] = useState(false);
  const [camera, setCamera] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>();
  const status = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source.url);
    request.current?.abort();
  }, [source]);

  useEffect(() => {
    if (!source) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => { controller.abort(); setDetecting(false); }, 12000);
    detectCorners(source.file, controller.signal).then(points => {
      clearTimeout(timeout);
      if (controller.signal.aborted) return;
      if (Array.isArray(points)) setCorners(points);
      setDetecting(false);
    });
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [source]);

  useEffect(() => {
    if (selection && !result) status.current?.focus();
  }, [selection, result, error]);

  function open(file: File, photo = false) {
    setCamera(false);
    setDragging(false);
    if (!/^image\/(jpeg|png|webp|bmp|x-ms-bmp)$/i.test(file.type) || !file.size) {
      setError("Choose a non-empty JPG, PNG, WebP or BMP file.");
      return;
    }
    setError("");
    setDetecting(true);
    setCorners(undefined);
    setSource({ file, url: URL.createObjectURL(file), photo });
  }

  function reset() {
    request.current?.abort();
    setResult(undefined);
    setSource(undefined);
    setSelection(undefined);
    setError("");
    setDragging(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".drop-area button")?.focus({preventScroll: true}));
  }

  async function scan(file: File, preview: string, points?: number[][]) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSelection({ preview, points });
    setError("");
    const timer = window.setTimeout(() => {
      controller.abort();
      setError("Recognition took too long. Check your connection and retry.");
    }, 90000);
    controller.signal.addEventListener("abort", () => window.clearTimeout(timer));
    try {
      const data = await predictOCR(file, points, controller.signal);
      if (controller.signal.aborted) return;
      const text = data.corrected_text.trim() || data.original_text.trim();
      if (!text) {
        setError("No handwriting found. Try a tighter crop or a clearer photo.");
        return;
      }
      setResult({
        text, raw: data.original_text, english: data.translated_text,
        image: data.processed_image ? `data:image/jpeg;base64,${data.processed_image}` : preview,
      });
    } catch {
      if (!controller.signal.aborted) setError("We couldn’t read the page. Check your connection or adjust the crop and try again.");
    } finally {
      window.clearTimeout(timer);
    }
  }

  function adjust() {
    request.current?.abort();
    if (selection.points) setCorners(selection.points);
    setSelection(undefined);
    setError("");
  }

  return (
    <main className="min-h-screen pt-16">
      <input hidden ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/bmp"
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) open(file);
          event.target.value = "";
        }} />
      {result ? <ScanResults document={result} onReset={reset} /> : selection ? (
        <section className="scan-progress">
          <div className={error ? "" : "reading-page"}><img alt="Selected page" src={selection.preview} /></div>
          {error ? <AlertCircle size={30} /> : <ScanLine size={30} />}
          <h1 ref={status} tabIndex={-1}>{error ? "Scan incomplete" : "Reading your page…"}</h1>
          <p role={error ? "alert" : "status"}>{error || "Recognizing Malayalam handwriting and preparing the English translation."}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={reset}>New scan</Button>
            <Button variant="outline" onClick={adjust}>{error ? "Adjust crop" : "Cancel scan"}</Button>
            {error && <Button onClick={() => scan(source.file, selection.preview, selection.points)}>Retry</Button>}
          </div>
        </section>
      ) : (
        <>
          {error && <p className="p-4 text-center text-destructive" role="alert">{error}</p>}
          <ScanStart dragging={dragging} onDragChange={setDragging}
            onDrop={event => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer.files[0];
              if (file) open(file);
            }}
            onUpload={() => fileInput.current.click()}
            onCamera={() => setCamera(true)}
            onSample={sample => setResult({ sample, text: sample.malayalam, english: sample.english })} />
          {camera && <CameraCapture onClose={() => setCamera(false)}
            onUpload={() => { setCamera(false); fileInput.current.click(); }}
            onCapture={file => open(file, true)} />}
          {source && <CropEditor file={source.file} imageSrc={source.url} initialPoints={corners}
            detecting={detecting} onCancel={reset} onConfirm={scan}
            onRetake={source.photo ? () => { setSource(undefined); setCamera(true); } : undefined} />}
        </>
      )}
    </main>
  );
}
