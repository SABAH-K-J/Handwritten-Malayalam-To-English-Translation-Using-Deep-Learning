import { useState, useRef } from "react";
import { CameraCapture } from "@/components/CameraCapture";
import { MalayalamKeyboard } from "@/components/MalayalamKeyboard";
import { CropEditor } from "@/components/CropEditor";
import { Loader } from "@/components/Loader";
import { Button } from "@/components/ui/button";
import {
  Camera,
  ArrowLeft,
  FileText,
  Languages,
  ScanText,
  Copy,
  Check,
  Upload,
  AlertCircle,
  Download,
  RefreshCw,
  Volume2,
  Loader2,
  Sun,
  Maximize2,
  CheckCircle2,
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import {
  detectCorners,
  predictOCR,
  synthesizeSpeech,
  translateText,
} from "@/lib/api";

type TabType = "corrected" | "translation" | "raw";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export default function Scanner() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);
  const [isRetranslating, setIsRetranslating] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [copied, setCopied] = useState(false);

  const [rawText, setRawText] = useState("");
  const [correctedText, setCorrectedText] = useState("");
  const [translation, setTranslation] = useState("");

  const [initialCropPoints, setInitialCropPoints] = useState<number[][] | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("corrected");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCropFlow = async (file: File) => {
    setInitialCropPoints(undefined);
    setPreviewImage(null);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target?.result as string);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);

    const points = await detectCorners(file);
    if (points) {
      setInitialCropPoints(points);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) startCropFlow(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      startCropFlow(file);
    } else if (file) {
      toast.error("Please drop an image file (JPEG, PNG, WebP, or BMP).");
    }
  };

  const handleCameraCapture = (file: File) => {
    setShowCamera(false);
    startCropFlow(file);
  };

  const processImage = async (fileBlob: Blob, previewUrl: string, points?: number[][]) => {
    setShowCropper(false);
    setPreviewImage(previewUrl);
    setIsLoading(true);
    setErrorMsg(null);
    setRawText("");
    setCorrectedText("");
    setTranslation("");

    try {
      const result = await predictOCR(fileBlob, points);
      setRawText(result.original_text);
      setCorrectedText(result.corrected_text);
      setTranslation(result.translated_text);

      if (result.processed_image) {
        setPreviewImage(`data:image/jpeg;base64,${result.processed_image}`);
      }
      setActiveTab("corrected");
    } catch (error: unknown) {
      console.error("OCR Failed:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Unable to process this document. Please try again.";
      setErrorMsg(message);
      setCorrectedText("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetranslate = async () => {
    if (!correctedText.trim()) return;
    setIsRetranslating(true);
    try {
      const result = await translateText(correctedText);
      setTranslation(result.translation);
      setActiveTab("translation");
      toast.success("Translation updated.");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update translation right now."
      );
    } finally {
      setIsRetranslating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!correctedText.trim() || !translation.trim()) return;
    setIsDownloading(true);

    try {
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "fixed";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "-9999px";
      tempContainer.style.width = "800px";
      tempContainer.style.backgroundColor = "#ffffff";
      tempContainer.style.padding = "48px";
      tempContainer.style.fontFamily = "'Plus Jakarta Sans', system-ui, sans-serif";
      tempContainer.style.lineHeight = "1.65";

      tempContainer.innerHTML = `
        <div>
          <h1 style="color: #0F5C4D; font-size: 22px; font-weight: 700; margin-bottom: 24px; border-bottom: 1px solid #E0E0DA; padding-bottom: 12px;">
            Scanned Document Translation
          </h1>
          <div style="margin-bottom: 24px;">
            <h2 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 8px; color: #5C6460;">
              Malayalam Text
            </h2>
            <p style="font-size: 15px; color: #171C19; white-space: pre-wrap; word-break: break-word; font-family: 'Noto Sans Malayalam', system-ui; line-height: 1.8;">${escapeHtml(correctedText)}</p>
          </div>
          <hr style="border: none; border-top: 1px solid #E0E0DA; margin: 24px 0;">
          <div style="margin-bottom: 24px;">
            <h2 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 8px; color: #5C6460;">
              English Translation
            </h2>
            <p style="font-size: 15px; color: #171C19; white-space: pre-wrap; word-break: break-word;">${escapeHtml(translation)}</p>
          </div>
          <p style="font-size: 11px; color: #7A827E; margin-top: 32px;">
            Generated on ${escapeHtml(new Date().toLocaleString())}
          </p>
        </div>
      `;

      document.body.appendChild(tempContainer);
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });
      document.body.removeChild(tempContainer);

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const imgData = canvas.toDataURL("image/png");

      if (imgHeight > pdfHeight - 20) {
        let heightLeft = imgHeight;
        let yPosition = 10;
        while (heightLeft > 0) {
          pdf.addImage(imgData, "PNG", 10, yPosition, imgWidth, imgHeight);
          heightLeft -= pdfHeight - 20;
          if (heightLeft > 0) {
            pdf.addPage();
            yPosition = 10;
          }
        }
      } else {
        pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
      }

      pdf.save("scanned_translation.pdf");
      toast.success("PDF exported.");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePlayAudio = async () => {
    const textToRead = activeTab === "translation" ? translation : correctedText;
    const langCode = activeTab === "translation" ? "en" : "ml";
    if (!textToRead?.trim()) return;

    setIsPlayingAudio(true);
    try {
      const blob = await synthesizeSpeech(textToRead, langCode);
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.onended = () => {
        setIsPlayingAudio(false);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = () => {
        setIsPlayingAudio(false);
        URL.revokeObjectURL(audioUrl);
      };
      await audio.play();
    } catch {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.lang = langCode === "en" ? "en-US" : "ml-IN";
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => {
          setIsPlayingAudio(false);
          toast.error("Audio playback is unavailable.");
        };
        window.speechSynthesis.speak(utterance);
      } else {
        toast.error("Failed to play audio.");
        setIsPlayingAudio(false);
      }
    }
  };

  const resetScanner = () => {
    setUploadedImage(null);
    setPreviewImage(null);
    setErrorMsg(null);
    setRawText("");
    setCorrectedText("");
    setTranslation("");
  };

  const getCurrentText = () => {
    switch (activeTab) {
      case "corrected":
        return correctedText;
      case "translation":
        return translation;
      case "raw":
        return rawText;
      default:
        return "";
    }
  };

  const copyToClipboard = async () => {
    const text = getCurrentText();
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard.");
    setTimeout(() => setCopied(false), 1800);
  };

  const tabs = [
    { id: "corrected" as const, label: "Malayalam Text", icon: FileText },
    { id: "translation" as const, label: "English Translation", icon: Languages },
    { id: "raw" as const, label: "Raw Recognition", icon: ScanText },
  ];

  return (
    <div className="min-h-screen pt-14 bg-background text-foreground">
      {showCamera && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      {showCropper && uploadedImage && (
        <CropEditor
          imageSrc={uploadedImage}
          initialPoints={initialCropPoints}
          onConfirm={processImage}
          onCancel={() => {
            setShowCropper(false);
            setUploadedImage(null);
          }}
        />
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {!uploadedImage || showCropper ? (
          /* --- UPLOAD & CAPTURE HUB --- */
          <div className="max-w-4xl mx-auto space-y-8 py-4">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Document Scanner
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Upload a photo of handwritten Malayalam or capture one with your camera.
                You can adjust the page corners before digitizing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`sm:col-span-3 rounded-xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors min-h-[260px] bg-card ${
                  isDragging
                    ? "border-primary bg-accent/40"
                    : "border-border hover:border-primary/60 hover:bg-secondary/30"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="w-11 h-11 rounded-lg bg-accent flex items-center justify-center mb-4">
                  <Upload className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  Drop a page image here, or click to browse
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  JPEG, PNG, WebP, or BMP up to 10 MB
                </p>
              </div>

              {/* Camera Trigger */}
              <button
                type="button"
                onClick={() => setShowCamera(true)}
                className="sm:col-span-2 rounded-xl border border-border bg-card hover:bg-secondary/40 hover:border-primary/50 p-8 flex flex-col items-center justify-center text-center transition-colors min-h-[260px]"
              >
                <div className="w-11 h-11 rounded-lg bg-accent flex items-center justify-center mb-4">
                  <Camera className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  Take a Photo
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Use your device camera to capture a notebook or letter
                </p>
              </button>
            </div>

            {/* Capture Tips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="rounded-lg border border-border bg-card p-4 flex items-start gap-3">
                <Sun className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">Even lighting</p>
                  <p className="text-xs text-muted-foreground">
                    Avoid harsh shadows across the handwritten lines.
                  </p>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 flex items-start gap-3">
                <Maximize2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">Frame the page</p>
                  <p className="text-xs text-muted-foreground">
                    Keep all four corners visible for clean perspective alignment.
                  </p>
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">Editable results</p>
                  <p className="text-xs text-muted-foreground">
                    Review and refine Malayalam text before exporting to PDF.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* --- DOCUMENT WORKBENCH --- */
          <div className="space-y-5">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetScanner}
                  className="h-8 gap-1.5 text-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  New Scan
                </Button>
                <h1 className="text-base sm:text-lg font-semibold text-foreground">
                  Document Workbench
                </h1>
              </div>

              {!isLoading && !errorMsg && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadPDF}
                    disabled={isDownloading || !correctedText.trim() || !translation.trim()}
                    className="h-8 gap-1.5 text-xs"
                  >
                    {isDownloading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Export PDF
                  </Button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Document Preview */}
              <div className="lg:col-span-5 bg-card border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2.5 border-b border-border bg-secondary/40 flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">
                    Original Page
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Scanned image
                  </span>
                </div>
                <div className="p-4 bg-background/50 flex items-center justify-center min-h-[280px] max-h-[540px]">
                  {previewImage && (
                    <img
                      src={previewImage}
                      alt="Scanned Malayalam document"
                      className="max-h-[500px] w-auto object-contain rounded border border-border"
                    />
                  )}
                </div>
              </div>

              {/* Right: Output & Editor */}
              <div className="lg:col-span-7 bg-card border border-border rounded-xl overflow-hidden flex flex-col">
                {/* Tabs */}
                <div className="px-3 pt-2.5 border-b border-border bg-secondary/40 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1" role="tablist">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors -mb-px ${
                            active
                              ? "border-primary text-foreground bg-card rounded-t-md"
                              : "border-transparent text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {!isLoading && !errorMsg && (
                    <div className="flex items-center gap-1 pb-2">
                      {activeTab !== "raw" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handlePlayAudio}
                          disabled={isPlayingAudio || !getCurrentText().trim()}
                          className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                        >
                          {isPlayingAudio ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          Listen
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={copyToClipboard}
                        disabled={!getCurrentText().trim()}
                        className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="p-5 min-h-[360px] flex flex-col justify-between">
                  {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                      <Loader message="Reading handwriting and translating..." size="md" />
                    </div>
                  ) : errorMsg ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-3">
                      <AlertCircle className="w-8 h-8 text-destructive" />
                      <div className="space-y-1 max-w-md">
                        <p className="text-sm font-semibold text-foreground">
                          Could not process this image
                        </p>
                        <p className="text-xs text-muted-foreground">{errorMsg}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={resetScanner}
                      >
                        Try Another Image
                      </Button>
                    </div>
                  ) : (
                    <>
                      {activeTab === "corrected" && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground">
                              {countWords(correctedText)} words · Edit if needed, then update the translation.
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleRetranslate}
                              disabled={isRetranslating || !correctedText.trim()}
                              className="h-8 text-xs gap-1.5"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 ${isRetranslating ? "animate-spin" : ""}`}
                              />
                              Update Translation
                            </Button>
                          </div>

                          <textarea
                            value={correctedText}
                            onChange={(e) => setCorrectedText(e.target.value)}
                            rows={6}
                            placeholder="Recognized Malayalam text will appear here..."
                            className="w-full rounded-lg border border-border bg-background p-3.5 font-malayalam text-base sm:text-lg leading-[1.8] text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                          />

                          <MalayalamKeyboard
                            onChange={setCorrectedText}
                            inputName="scannerCorrectedInput"
                            inputValue={correctedText}
                          />
                        </div>
                      )}

                      {activeTab === "translation" && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground">
                              {countWords(translation)} words · English translation
                            </p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleRetranslate}
                              disabled={isRetranslating || !correctedText.trim()}
                              className="h-8 text-xs gap-1.5"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 ${isRetranslating ? "animate-spin" : ""}`}
                              />
                              Re-translate
                            </Button>
                          </div>

                          <div className="rounded-lg border border-border bg-background p-4 min-h-[200px]">
                            {isRetranslating ? (
                              <Loader message="Updating translation..." size="sm" />
                            ) : translation ? (
                              <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap">
                                {translation}
                              </p>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                No English translation available yet. Click Re-translate above.
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {activeTab === "raw" && (
                        <div className="space-y-3">
                          <p className="text-xs text-muted-foreground">
                            Unedited character output before spell correction.
                          </p>
                          <div className="rounded-lg border border-border bg-background p-4 min-h-[200px]">
                            <p className="font-malayalam text-base leading-[1.8] text-muted-foreground whitespace-pre-wrap">
                              {rawText || "No raw output."}
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
