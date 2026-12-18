import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Camera, RotateCcw, ScanLine } from "lucide-react";
import { cropPreview, type Point } from "@/lib/cropPreview";
import { ScanDialog } from "./ScanDialog";

interface CropEditorProps {
  imageSrc: string;
  file: File;
  initialPoints?: number[][];
  detecting: boolean;
  onConfirm: (file: File, preview: string, points?: number[][]) => void;
  onCancel: () => void;
  onRetake?: () => void;
}

const inset = [{x: 4,y: 4}, {x: 96,y: 4}, {x: 96,y: 96}, {x: 4,y: 96}];
const labels = ["Top left", "Top right", "Bottom right", "Bottom left", "Top edge", "Right edge", "Bottom edge", "Left edge"];
const directions = [
  { key: "ArrowLeft", dx: -1, dy: 0, Icon: ArrowLeft },
  { key: "ArrowUp", dx: 0, dy: -1, Icon: ArrowUp },
  { key: "ArrowDown", dx: 0, dy: 1, Icon: ArrowDown },
  { key: "ArrowRight", dx: 1, dy: 0, Icon: ArrowRight },
];

function valid(points: Point[]) {
  return points.length === 4 && points.every(({ x, y }, i) => {
    const b = points[(i + 1) % 4], c = points[(i + 2) % 4];
    return x >= 0 && y >= 0 && x <= 100 && y <= 100 &&
      (b.x - x) * (c.y - y) - (b.y - y) * (c.x - x) > 12;
  });
}

export function CropEditor({ imageSrc, file, initialPoints, detecting, onCancel, onConfirm, onRetake }: CropEditorProps) {
  const image = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState(0);
  const [manual, setManual] = useState<Point[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");
  const detected = initialPoints?.map(p => ({ x: p?.[0] * 100, y: p?.[1] * 100 })) ?? [];
  const points = manual ?? (valid(detected) ? detected : inset);
  const handles = points.concat(points.map((p, i) => {
    const next = points[(i + 1) % 4];
    return { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2 };
  }));
  const path = "M" + points.map(p => p.x + " " + p.y).join("L") + "Z";

  function move(index: number, dx: number, dy: number) {
    const affected = index < 4 ? [index] : [index - 4, (index - 3) % 4];
    const limit = (axis: keyof Point, delta: number) => {
      const values = affected.map(i => points[i][axis]);
      return Math.min(100 - Math.max(...values), Math.max(-Math.min(...values), delta));
    };
    const next = points.map((p, i) => affected.includes(i)
      ? { x: p.x + limit("x", dx), y: p.y + limit("y", dy) } : p);
    if (valid(next)) setManual(next);
  }

  function scan() {
    try {
      const { previewUrl, normalizedPoints } = cropPreview(image.current, points);
      onConfirm(file, previewUrl, normalizedPoints);
    } catch {
      setError("Couldn’t crop this image. Scan the full page or choose a smaller image.");
    }
  }

  const active = handles[selected];
  return (
    <ScanDialog title="Adjust the page" onClose={onCancel}>
      <div className="crop-tools">
        {onRetake && <button onClick={onRetake}><Camera />Retake</button>}
        <p role="status">{manual ? "Custom crop" : detecting ? "Finding page edges…" :
          valid(detected) ? "Page edges detected" : "Adjust the frame to fit your page"}</p>
        <button onClick={() => { setManual(null); setError(""); }} disabled={!manual}><RotateCcw />Reset</button>
      </div>
      <div className="crop-stage">
        <div className="crop-bounds">
          <div className="crop-sheet" style={{ width: `min(100cqw, ${100 * ratio}cqh)`, aspectRatio: ratio || 1 }}>
            <img ref={image} src={imageSrc} alt="Page to crop" draggable={false}
              onLoad={({currentTarget: img}) => setRatio(img.naturalWidth / img.naturalHeight)}
              onError={() => setError("This image could not be opened. Choose a JPG, PNG, WebP or BMP image.")} />
            {!!ratio && <>
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d={"M0 0H100V100H0Z " + path} fill="#00191db0" fillRule="evenodd" />
                <path d={path} stroke="#00bc9f" fill="none" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              </svg>
              {handles.map((p, i) => (
                <button key={i} className="crop-handle" aria-label={labels[i]} aria-pressed={selected === i}
                  aria-describedby="crop-help" style={{ left: p.x + "%", top: p.y + "%" }}
                  onClick={() => setSelected(i)}
                  onPointerDown={event => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setSelected(i);
                    setManual(points);
                    setError("");
                  }}
                  onPointerMove={event => {
                    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                    const rect = image.current.getBoundingClientRect();
                    move(i, (event.clientX - rect.left) * 100 / rect.width - p.x,
                      (event.clientY - rect.top) * 100 / rect.height - p.y);
                  }}
                  onKeyDown={event => {
                    const dir = directions.find(d => d.key === event.key);
                    if (!dir) return;
                    event.preventDefault();
                    setSelected(i);
                    const step = event.shiftKey ? 5 : 1;
                    move(i, dir.dx * step, dir.dy * step);
                  }} />
              ))}
            </>}
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="fine-tune">
        <p id="crop-help">Drag a handle or select one and use the arrows.</p>
        <div>
          <select aria-label="Handle to adjust" value={selected} onChange={e => setSelected(Number(e.target.value))}>
            {labels.map((label, i) => <option key={label} value={i}>{label}</option>)}
          </select>
          {directions.map(({ key, Icon, dx, dy }) =>
            <button key={key} aria-label={"Move " + key.slice(5).toLowerCase()}
              onClick={() => move(selected, dx, dy)}><Icon /></button>)}
          <output className="sr-only">{labels[selected]} at {Math.round(active.x)}% across, {Math.round(active.y)}% down</output>
        </div>
      </div>
      <footer className="crop-actions">
        <button disabled={!ratio} onClick={() => onConfirm(file, imageSrc)}>Scan full image</button>
        <button disabled={!ratio} className="confirm-scan" onClick={scan}><ScanLine />Scan selection</button>
      </footer>
    </ScanDialog>
  );
}
