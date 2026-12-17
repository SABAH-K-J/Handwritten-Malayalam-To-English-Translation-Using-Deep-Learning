import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Languages,
  FileText,
  Volume2,
  Download,
  Crop,
  CheckCircle2,
  Keyboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const SPECIMENS = [
  {
    id: "notes",
    label: "Class Notes",
    context: "Handwritten notebook page",
    malayalam: "കേരളത്തിലെ നദികളും കായലുകളും കൃഷിക്കും ഗതാഗതത്തിനും പ്രധാന പങ്കുവഹിക്കുന്നു.",
    english:
      "The rivers and backwaters of Kerala play a vital role in agriculture and transportation.",
  },
  {
    id: "letter",
    label: "Personal Letter",
    context: "Cursive correspondence",
    malayalam: "എല്ലാവർക്കും സുഖമാണെന്ന് കരുതുന്നു. അടുത്ത ആഴ്ച വീട്ടിൽ വരാം.",
    english:
      "I hope everyone is doing well. I will come home next week.",
  },
  {
    id: "poetry",
    label: "Literature",
    context: "Handwritten verse",
    malayalam: "സ്വാതന്ത്ര്യം തന്നെ അമൃതം\nസ്വാതന്ത്ര്യം തന്നെ ജീവനം",
    english: "Freedom itself is nectar;\nFreedom itself is life.",
  },
];

const CAPABILITIES = [
  {
    icon: Crop,
    title: "Perspective Auto-Crop",
    description:
      "Automatically detects page boundaries from tilted phone photos, with four-corner manual adjustment.",
  },
  {
    icon: FileText,
    title: "Handwriting Recognition",
    description:
      "Reads cursive and block Malayalam handwriting, including conjuncts, chillu letters, and vowel signs.",
  },
  {
    icon: CheckCircle2,
    title: "Contextual Spell Correction",
    description:
      "Refines raw character recognition using Malayalam vocabulary and context before you edit or translate.",
  },
  {
    icon: Languages,
    title: "Natural English Translation",
    description:
      "Converts digitized Malayalam paragraphs into clear, readable English while preserving line structure.",
  },
  {
    icon: Volume2,
    title: "Bilingual Read-Aloud",
    description:
      "Listen to natural pronunciation in both Malayalam and English directly inside the document workbench.",
  },
  {
    icon: Download,
    title: "One-Click PDF Export",
    description:
      "Download a clean, formatted bilingual PDF containing both the Malayalam script and English translation.",
  },
];

const WORKFLOW = [
  {
    step: "1",
    title: "Capture or upload a page",
    description:
      "Take a photo with your camera or drop an image file. Adjust the four corner handles to isolate the text area.",
  },
  {
    step: "2",
    title: "Review and refine Malayalam",
    description:
      "Inspect the spell-corrected Malayalam output alongside the original page, and make quick edits with the built-in Malayalam keyboard.",
  },
  {
    step: "3",
    title: "Translate, listen, and export",
    description:
      "Read the English translation, play back audio in either language, copy to clipboard, or export a bilingual PDF.",
  },
];

const USE_CASES = [
  {
    audience: "Students & Researchers",
    detail:
      "Digitize handwritten Malayalam lecture notes, field interviews, and study summaries into searchable text and English notes.",
  },
  {
    audience: "Families & Personal Archives",
    detail:
      "Preserve old handwritten letters, diaries, and recipes in digital Unicode Malayalam and share English translations with relatives.",
  },
  {
    audience: "Offices & Record Keeping",
    detail:
      "Convert handwritten Malayalam applications, registers, and forms into clean digital records and printable bilingual PDFs.",
  },
];

export default function Landing() {
  const [selectedSpecimen, setSelectedSpecimen] = useState(0);
  const [specimenView, setSpecimenView] = useState<"split" | "malayalam" | "english">("split");

  const active = SPECIMENS[selectedSpecimen];

  return (
    <div className="min-h-screen pt-14 bg-background text-foreground">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-foreground">
              Turn handwritten Malayalam into editable, translated text.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
              Upload a photo of handwritten notes, letters, or forms. Automatically crop
              the page, digitize Malayalam script with spell correction, and translate
              into natural English in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="h-11 px-5 text-sm font-medium gap-2">
                <Link to="/scanner">
                  <Camera className="w-4 h-4" />
                  Scan a Document
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 px-5 text-sm font-medium gap-2 bg-card"
              >
                <Link to="/translation">
                  <Languages className="w-4 h-4" />
                  Open Text Translator
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-primary" />
                Built-in Malayalam Keyboard
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-primary" />
                Voice Read-Aloud
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-primary" />
                Bilingual PDF Export
              </span>
            </div>
          </div>

          {/* Interactive Product Preview */}
          <div className="lg:col-span-6">
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
              {/* Preview Toolbar */}
              <div className="px-4 py-3 border-b border-border bg-secondary/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {SPECIMENS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedSpecimen(idx)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        selectedSpecimen === idx
                          ? "bg-card text-foreground border border-border"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex rounded-md border border-border bg-background p-0.5">
                  {(["split", "malayalam", "english"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSpecimenView(mode)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize transition-colors ${
                        specimenView === mode
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Body */}
              <div className="p-5 space-y-4">
                <div className="text-xs text-muted-foreground flex items-center justify-between">
                  <span>Sample: {active.context}</span>
                  <span className="text-primary font-medium">Digitized &amp; Translated</span>
                </div>

                <div
                  className={`grid gap-3 ${
                    specimenView === "split" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {specimenView !== "english" && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-1.5 min-h-[130px]">
                      <div className="text-[11px] font-medium text-muted-foreground">
                        Malayalam Text
                      </div>
                      <p className="font-malayalam text-base sm:text-lg text-foreground whitespace-pre-line">
                        {active.malayalam}
                      </p>
                    </div>
                  )}

                  {specimenView !== "malayalam" && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-1.5 min-h-[130px]">
                      <div className="text-[11px] font-medium text-muted-foreground">
                        English Translation
                      </div>
                      <p className="text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-line">
                        {active.english}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Matrix */}
      <section className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Everything needed to digitize handwritten pages
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2">
              Designed for messy real-world photos, tilted pages, and everyday Malayalam handwriting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border rounded-xl overflow-hidden">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 border-r border-b border-border bg-background/60 space-y-2.5"
                >
                  <div className="w-8 h-8 rounded-md bg-accent flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three-Step Workflow */}
      <section className="border-t border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                From paper to English in three steps
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground mt-1.5">
                No formatting setup required—upload a page and review the results side by side.
              </p>
            </div>
            <Link
              to="/learn-more"
              className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              Learn how it works
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-border bg-card p-6 space-y-3"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  {item.step}
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              Built for everyday documents
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {USE_CASES.map((useCase) => (
              <div key={useCase.audience} className="space-y-2 border-l-2 border-primary/40 pl-4">
                <h3 className="text-sm font-semibold text-foreground">
                  {useCase.audience}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {useCase.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="rounded-xl border border-border bg-card p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                Ready to digitize your first page?
              </h2>
              <p className="text-sm text-muted-foreground">
                Start with a handwritten photo in the Scanner or type Malayalam directly in the Translator.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button asChild variant="outline" size="default">
                <Link to="/translation">Open Translator</Link>
              </Button>
              <Button asChild size="default" className="gap-1.5">
                <Link to="/scanner">
                  Scan Document
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <span>മലയാളം OCR — Handwritten Malayalam Digitization &amp; Translation</span>
          <div className="flex items-center gap-6">
            <Link to="/scanner" className="hover:text-foreground transition-colors">
              Scanner
            </Link>
            <Link to="/translation" className="hover:text-foreground transition-colors">
              Translator
            </Link>
            <Link to="/learn-more" className="hover:text-foreground transition-colors">
              How it Works
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
