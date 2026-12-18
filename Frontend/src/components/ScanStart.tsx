import "./scanner.css";
import { ArrowUpRight, Camera, Lightbulb, Upload } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { SPECIMENS } from "@/lib/specimens";

export type Specimen = (typeof SPECIMENS)[number];

export function SamplePage({ sample }: { sample: Specimen }) {
  return (
    <div className={`paper ${sample.id}`} lang="ml">
      <p>{sample.malayalam}</p>
    </div>
  );
}

function ScanIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 120" width="112" className="scan-graphic">
      <rect x="43" y="17" width="77" height="92" rx="9" fill="#eda456" transform="rotate(12 80 64)" />
      <rect x="39" y="14" width="77" height="92" rx="9" fill="#b2ded1" stroke="#65a296" transform="rotate(-11 80 64)" />
      <g stroke="#529389" strokeWidth="1.3">
        <path d="M52 10H99L116 27V95Q116 103 108 103H52Q44 103 44 95V18Q44 10 52 10Z" fill="white"/>
        <path d="M99 10V21Q99 27 105 27H116" fill="#cfebe4"/>
      </g>
      <text x="80" y="52" textAnchor="middle" fontSize="29" fontWeight="600" fill="#005954" className="font-malayalam">അ</text>
      <path d="M61 68H99M61 77H99M61 86H84" stroke="#90c5bd" strokeWidth="4" strokeLinecap="round"/>
      <path d="M27 46V34Q27 30 31 30H40M120 30H129Q133 30 133 34V46M27 72V84Q27 88 31 88H40M120 88H129Q133 88 133 84V72" fill="none" stroke="#00605e" strokeWidth="3" strokeLinecap="round"/>
      <g className="scan-beam">
      <path d="M22 59H138" stroke="#088e83" strokeOpacity=".14" strokeWidth="9"/>
      <path d="M22 59H138" stroke="#088e83" strokeWidth="2.5" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

type Props = {
  dragging: boolean;
  onDragChange: (value: boolean) => void;
  onDrop: React.DragEventHandler<HTMLDivElement>;
  onUpload: () => void;
  onCamera: () => void;
  onSample: (sample: Specimen) => void;
};

export function ScanStart({ dragging, onDragChange, onDrop, onUpload, onCamera, onSample }: Props) {
  return (
    <div className="studio">
      <section className="backwaters">
        <div className="landscape" aria-hidden="true">
          <div className="flock">
            {[0, 1, 2, 3, 4].map(i => (
              <svg key={i} viewBox="0 0 32 14">
                <path fill="currentColor" d="M0 1Q11 1 16 9Q24 2 32 4Q23 5 16 13Q10 5 0 1Z"/>
              </svg>
            ))}
          </div>
          <div className="ripples" />
        </div>
        <div className="studio-heading">
          <h1>Malayalam to English</h1>
          <p>Scan handwritten Malayalam, edit the text and translate it into English.</p>
        </div>
        <div className="capture">
        <div className={`drop-area ${dragging ? "dragging" : ""}`}
          onDragOver={(event) => { event.preventDefault(); onDragChange(true); }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node)) onDragChange(false);
          }}
          onDrop={onDrop}
          onClick={onUpload}>
          <ScanIllustration />
          <h2 className="text-xl font-semibold tracking-tight">{dragging ? "Drop to upload" : <><span className="sm:hidden">Scan a page</span><span className="hidden sm:inline">Drag & drop your image</span></>}</h2>
          <p className="mt-2 text-sm text-muted-foreground">JPG, PNG, WebP or BMP</p>
          <div className="mt-5 grid w-full max-w-[320px] grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:gap-3">
            <Button className="h-11 rounded-full px-2 max-sm:text-[13px]" onClick={(event) => { event.stopPropagation(); onUpload(); }}>
              <Upload />Upload image
            </Button>
            <Button variant="outline" className="h-11 rounded-full px-2 max-sm:text-[13px]" onClick={(event) => { event.stopPropagation(); onCamera(); }}>
              <Camera />Use camera
            </Button>
          </div>
        </div>
      </div>
      </section>
      <section className="samples">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Try a sample</h2>
          <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 px-1 text-muted-foreground">
              <Lightbulb />Scan tips
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="space-y-2 text-sm leading-6">
            <strong>For clearer scans</strong>
            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
              <li>Use even light and avoid shadows.</li>
              <li>Keep the camera parallel to the page.</li>
              <li>Include all four corners. You can adjust the crop after uploading.</li>
            </ul>
          </PopoverContent>
        </Popover>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
          {SPECIMENS.map(sample => (
            <button key={sample.id} onClick={() => onSample(sample)} className="sample-link">
              <span className="stationery" aria-hidden="true" />
              <span className="min-w-0">
                <strong>{sample.label}</strong>
                <span lang="ml" className="block truncate font-malayalam text-sm text-muted-foreground">{sample.malayalam}</span>
              </span>
              <ArrowUpRight size={19} className="shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
