import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const STAGES = [
  {
    title: "1. Automatic Page Framing",
    summary:
      "When you upload or photograph a notebook page, the scanner automatically detects the four corners of the sheet and lets you fine-tune the crop handles before reading.",
  },
  {
    title: "2. Handwritten Line & Character Recognition",
    summary:
      "Text regions are isolated from ruled lines and margins, then decoded character by character—preserving Malayalam conjuncts, chillu letters, and vowel signs.",
  },
  {
    title: "3. Contextual Spell Correction",
    summary:
      "Recognized words are checked against a Malayalam dictionary and language model to fix common handwriting ambiguities before you review or edit the text.",
  },
  {
    title: "4. Translation, Audio & PDF Export",
    summary:
      "Once the Malayalam text is ready, you can translate it to natural English, listen to pronunciation in either language, or download a formatted bilingual PDF.",
  },
];

export default function LearnMore() {
  return (
    <div className="min-h-screen pt-14 bg-background text-foreground">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-10">
        <div className="space-y-3 border-b border-border pb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            How It Works
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
            From a phone photo of handwritten Malayalam to clean Unicode text,
            natural English translation, and printable PDFs.
          </p>
        </div>

        <div className="space-y-4">
          {STAGES.map((stage) => (
            <div
              key={stage.title}
              className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-2"
            >
              <h2 className="text-base sm:text-lg font-semibold text-foreground">
                {stage.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {stage.summary}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Try it with your own notes
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Upload a handwritten page or type directly in the translator.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button asChild variant="outline" size="sm">
              <Link to="/translation">Open Translator</Link>
            </Button>
            <Button asChild size="sm" className="gap-1.5">
              <Link to="/scanner">
                Open Scanner
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
