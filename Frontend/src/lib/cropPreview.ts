export type Point = { x: number; y: number };

export function cropPreview(img: HTMLImageElement, points: Point[]) {
    const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
    // Create Visual Preview (Canvas)
    const srcPoints = points.map(p => ({
        x: (p.x / 100) * img.naturalWidth,
        y: (p.y / 100) * img.naturalHeight
    }));

    const widthTop = distance(srcPoints[0], srcPoints[1]);
    const widthBottom = distance(srcPoints[3], srcPoints[2]);
    const finalWidth = Math.max(widthTop, widthBottom);
    const heightLeft = distance(srcPoints[0], srcPoints[3]);
    const heightRight = distance(srcPoints[1], srcPoints[2]);
    const finalHeight = Math.max(heightLeft, heightRight);

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1800 / Math.max(finalWidth, finalHeight));
    canvas.width = finalWidth * scale;
    canvas.height = finalHeight * scale;
    const ctx = canvas.getContext("2d");

    if (!ctx) throw new Error();
    ctx.scale(scale, scale);
    {
        const drawTriangle = (src: Point[], dst: Point[]) => {
            const x0 = src[0].x, y0 = src[0].y;
            const x1 = src[1].x, y1 = src[1].y;
            const x2 = src[2].x, y2 = src[2].y;
            const u0 = dst[0].x, v0 = dst[0].y;
            const u1 = dst[1].x, v1 = dst[1].y;
            const u2 = dst[2].x, v2 = dst[2].y;

            const det = (x0 * (y1 - y2)) - (x1 * (y0 - y2)) + (x2 * (y0 - y1));
            if (det === 0) return;

            const a = ((u0 * (y1 - y2)) - (u1 * (y0 - y2)) + (u2 * (y0 - y1))) / det;
            const b = ((u1 * (x0 - x2)) - (u0 * (x1 - x2)) - (u2 * (x0 - x1))) / det;
            const c = u0 - a * x0 - b * y0;
            const d = ((v0 * (y1 - y2)) - (v1 * (y0 - y2)) + (v2 * (y0 - y1))) / det;
            const e = ((v1 * (x0 - x2)) - (v0 * (x1 - x2)) - (v2 * (x0 - x1))) / det;
            const f = v0 - d * x0 - e * y0;

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(u0, v0); ctx.lineTo(u1, v1); ctx.lineTo(u2, v2); ctx.closePath();
            // Paint the first triangle under the seam to avoid a dark antialiased diagonal.
            if (u0 !== 0) ctx.clip();
            ctx.transform(a, d, b, e, c, f);
            ctx.drawImage(img, 0, 0);
            ctx.restore();
        };

        drawTriangle([srcPoints[0], srcPoints[1], srcPoints[3]], [{x:0, y:0}, {x:finalWidth, y:0}, {x:0, y:finalHeight}]);
        drawTriangle([srcPoints[2], srcPoints[1], srcPoints[3]], [{x:finalWidth, y:finalHeight}, {x:finalWidth, y:0}, {x:0, y:finalHeight}]);
    }

    const previewUrl = canvas.toDataURL("image/jpeg", 0.8);
    const normalizedPoints = points.map(p => [p.x / 100, p.y / 100]);

    return { previewUrl, normalizedPoints };
}
