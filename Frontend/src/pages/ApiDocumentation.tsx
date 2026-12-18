import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const ENDPOINTS = [
  {
    method: "POST",
    path: "/detect-corners",
    summary: "Detects normalized four-point document corners [[x, y], ...] from an uploaded image.",
    request: "multipart/form-data: file (image/jpeg, image/png, image/bmp, image/webp)",
    response: `{
  "points": [[0.12, 0.14], [0.88, 0.13], [0.90, 0.87], [0.10, 0.88]]
}`,
  },
  {
    method: "POST",
    path: "/predict",
    summary: "Runs perspective crop, YOLOv2 + CRNN OCR, SymSpell/KenLM correction, and NLLB-200 translation.",
    request: "multipart/form-data: file (image), crop_points (optional JSON string)",
    response: `{
  "original_text": "സ്വാതന്ത്രം തന്നെ അമൃതം",
  "corrected_text": "സ്വാതന്ത്ര്യം തന്നെ അമൃതം",
  "translated_text": "Freedom itself is nectar"
}`,
  },
  {
    method: "POST",
    path: "/translate",
    summary: "Spell-corrects and translates Malayalam text to English. The frontend falls back to Gemini if this fails.",
    request: `application/json: { "text": "സ്വാതന്ത്ര്യം തന്നെ അമൃതം" }`,
    response: `{
  "status": "success",
  "original_input": "സ്വാതന്ത്ര്യം തന്നെ അമൃതം",
  "corrected_text": "സ്വാതന്ത്ര്യം തന്നെ അമൃതം",
  "translation": "Freedom itself is nectar"
}`,
  },
  {
    method: "POST",
    path: "/tts",
    summary: "Streams MP3 audio for Malayalam ('ml') or English ('en') text.",
    request: `application/json: { "text": "Freedom itself is nectar", "lang": "en" }`,
    response: "audio/mp3 binary stream",
  },
  {
    method: "POST",
    path: "/generate-pdf",
    summary: "Generates a downloadable PDF document from the provided text.",
    request: `application/json: { "text": "Freedom itself is nectar" }`,
    response: "application/pdf binary stream",
  },
];

export default function ApiDocumentation() {
  return (
    <div className="min-h-screen pt-16 bg-background text-foreground">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-10">
        <div className="space-y-3 border-b border-border pb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Backend API Reference
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            The frontend wraps the existing FastAPI server contract unchanged. Set{" "}
            <code className="font-mono text-xs bg-secondary px-1.5 py-0.5 rounded">
              VITE_API_URL
            </code>{" "}
            to point at your running backend, or leave it empty to use the Vite dev proxy.
          </p>
        </div>

        <div className="space-y-5">
          {ENDPOINTS.map((ep) => (
            <section
              key={ep.path}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-border bg-secondary/40 flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-primary text-primary-foreground">
                  {ep.method}
                </span>
                <code className="font-mono text-sm font-semibold text-foreground">
                  {ep.path}
                </code>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-sm text-muted-foreground">{ep.summary}</p>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-foreground">Request</div>
                  <pre className="rounded-lg border border-border bg-background p-3 text-xs font-mono text-foreground overflow-x-auto">
                    {ep.request}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-foreground">Response</div>
                  <pre className="rounded-lg border border-border bg-background p-3 text-xs font-mono text-foreground overflow-x-auto">
                    {ep.response}
                  </pre>
                </div>
              </div>
            </section>
          ))}
        </div>

        <div className="flex justify-end">
          <Button asChild size="sm" className="gap-1.5">
            <Link to="/scanner">
              Open Scanner
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
