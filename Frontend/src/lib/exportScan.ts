function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function exportScan(correctedText: string, translation: string) {
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"),
    import("html2canvas"),
  ]);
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
      <h1 style="color: #075655; font-size: 22px; font-weight: 700; margin-bottom: 24px; border-bottom: 1px solid #E0E0DA; padding-bottom: 12px;">
        Scanned Document Translation
      </h1>
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 8px; color: #5C6460;">
          Malayalam
        </h2>
        <p style="font-size: 15px; color: #171C19; white-space: pre-wrap; word-break: break-word; font-family: 'Noto Sans Malayalam', system-ui; line-height: 1.8;">${escapeHtml(correctedText)}</p>
      </div>
      <hr style="border: none; border-top: 1px solid #E0E0DA; margin: 24px 0;">
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 8px; color: #5C6460;">
          English
        </h2>
        <p style="font-size: 15px; color: #171C19; white-space: pre-wrap; word-break: break-word;">${escapeHtml(translation)}</p>
      </div>
      <p style="font-size: 11px; color: #7A827E; margin-top: 32px;">
        Generated on ${escapeHtml(new Date().toLocaleString())}
      </p>
    </div>
  `;

  tempContainer.setAttribute("aria-hidden", "true");
  document.body.appendChild(tempContainer);
  const canvas = await html2canvas(tempContainer, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
  }).finally(() => tempContainer.remove());

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pdfWidth - 20;
  const pixelsPerMm = canvas.width / imgWidth;
  const pageHeight = Math.floor((pdfHeight - 20) * pixelsPerMm);
  const slice = document.createElement("canvas");
  slice.width = canvas.width;
  for (let top = 0; top < canvas.height; top += pageHeight) {
    if (top) pdf.addPage();
    slice.height = Math.min(pageHeight, canvas.height - top);
    const ctx = slice.getContext("2d");
    if (!ctx) throw new Error("PDF rendering failed");
    ctx.drawImage(canvas, 0, -top);
    pdf.addImage(slice, "PNG", 10, 10, imgWidth, slice.height / pixelsPerMm);
  }
  pdf.save("scanned_translation.pdf");
}
