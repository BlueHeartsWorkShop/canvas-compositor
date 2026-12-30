export type CompositorSurface = HTMLCanvasElement | OffscreenCanvas;
export type CompositorContext2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface CompositorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Structurally compatible with `canvas-viewport-cropper` `CropState`. */
export interface CompositorCropTransform {
  rect: CompositorRect;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

/** Structurally compatible with `@blueheartsworkshop/editable-text-core` `EditableTextSnapshot`. */
export interface CompositorTextPayload {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  fill: string;
  align: 'left' | 'center' | 'right';
  lineHeight: number;
  padding: number;
  rotation: number;
}

export interface CompositorImageLayer {
  kind: 'image' | 'raster';
  source: CanvasImageSource;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  blendMode?: GlobalCompositeOperation;
  visible?: boolean;
}

export interface CompositorTextLayer {
  kind: 'text';
  textData: CompositorTextPayload;
  opacity?: number;
  blendMode?: GlobalCompositeOperation;
  visible?: boolean;
}

export interface CompositorMaskLayer {
  kind: 'mask';
  data: Uint8Array;
  width: number;
  height: number;
  /** True if data holds 0/1 binary values instead of 0..255 alpha. */
  isBinary?: boolean;
  tintColor?: [number, number, number];
  opacity?: number;
  blendMode?: GlobalCompositeOperation;
  visible?: boolean;
}

export type CompositorLayer = CompositorImageLayer | CompositorTextLayer | CompositorMaskLayer;

export interface CompositeOptions {
  width: number;
  height: number;
  backgroundColor?: string;
  crop?: CompositorCropTransform;
  scale?: number;
  includeMasks?: boolean;
  smoothing?: boolean;
  preferOffscreen?: boolean;
}

export interface CompositeResult {
  canvas: CompositorSurface;
  width: number;
  height: number;
}

export interface ExportBlobOptions extends CompositeOptions {
  mimeType?: 'image/png' | 'image/webp' | 'image/jpeg';
  quality?: number;
}

export interface OutpaintPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface InpaintBundleOptions {
  width: number;
  height: number;
  mask: Uint8Array;
  maskThreshold?: number;
  maskIsBinary?: boolean;
  backgroundColor?: string;
  crop?: CompositorCropTransform;
  outpaintPadding?: OutpaintPadding;
  mimeType?: 'image/png' | 'image/webp' | 'image/jpeg';
  quality?: number;
  preferOffscreen?: boolean;
}

export interface InpaintBundleResult {
  imageCanvas: CompositorSurface;
  maskCanvas: CompositorSurface;
  imageBlob: Blob;
  maskBlob: Blob;
  width: number;
  height: number;
  maskedPixelCount: number;
  totalPixelCount: number;
  alphaRatio: number;
}

export function createSurface(width: number, height: number, preferOffscreen = true): CompositorSurface {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (preferOffscreen && typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }
  throw new Error('No canvas surface implementation available in this environment');
}

function get2DContext(surface: CompositorSurface): CompositorContext2D {
  const ctx = surface.getContext('2d');
  if (!ctx) throw new Error('Unable to acquire 2D rendering context');
  return ctx as CompositorContext2D;
}

function parseFontStyle(fontStyle: string): { style: string; weight: string } {
  const tokens = fontStyle.trim().split(/\s+/).filter(Boolean);
  const style = tokens.find((token) => token === 'italic' || token === 'oblique') ?? 'normal';
  const weight =
    tokens.find((token) => token === 'bold' || token === 'bolder' || token === 'lighter' || /^\d+$/.test(token)) ??
    'normal';
  return { style, weight };
}

export function renderTextToContext(ctx: CompositorContext2D, textData: CompositorTextPayload): void {
  const { style, weight } = parseFontStyle(textData.fontStyle);
  const lineHeightPx = textData.fontSize * (Number.isFinite(textData.lineHeight) ? textData.lineHeight : 1.2);
  const lines = textData.text.split(/\r?\n/);

  ctx.save();
  ctx.translate(textData.x, textData.y);
  ctx.rotate((textData.rotation * Math.PI) / 180);
  ctx.font = `${style} ${weight} ${textData.fontSize}px ${textData.fontFamily}`;
  ctx.fillStyle = textData.fill;
  ctx.textAlign = textData.align;
  ctx.textBaseline = 'middle';

  const anchorX =
    textData.align === 'center'
      ? textData.width / 2
      : textData.align === 'right'
        ? textData.width - textData.padding
        : textData.padding;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    const lineY = textData.padding + lineHeightPx * (i + 0.5);
    ctx.fillText(line, anchorX, lineY);
  }
  ctx.restore();
}

export function renderMaskOverlay(
  ctx: CompositorContext2D,
  mask: Uint8Array,
  width: number,
  height: number,
  options: { isBinary?: boolean; tintColor?: [number, number, number]; opacity?: number } = {},
): void {
  const w = Math.max(1, Math.trunc(width));
  const h = Math.max(1, Math.trunc(height));
  const [r, g, b] = options.tintColor ?? [255, 64, 128];
  const opacity = Math.max(0, Math.min(1, options.opacity ?? 0.5));
  const imgData = ctx.createImageData(w, h);
  const out = imgData.data;

  const count = Math.min(w * h, mask.length);
  for (let i = 0; i < count; i++) {
    const raw = mask[i] ?? 0;
    const alpha = options.isBinary ? (raw !== 0 ? 255 : 0) : raw;
    const o = i * 4;
    out[o] = r;
    out[o + 1] = g;
    out[o + 2] = b;
    out[o + 3] = Math.round(alpha * opacity);
  }
  ctx.putImageData(imgData, 0, 0);
}

function applyCropTransform(
  source: CompositorSurface,
  crop: CompositorCropTransform,
  backgroundColor?: string,
  smoothing = true,
  preferOffscreen = true,
): CompositeResult {
  const outW = Math.max(1, Math.round(crop.rect.width));
  const outH = Math.max(1, Math.round(crop.rect.height));
  const out = createSurface(outW, outH, preferOffscreen);
  const ctx = get2DContext(out);
  ctx.imageSmoothingEnabled = smoothing;

  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  ctx.translate(-crop.rect.x, -crop.rect.y);
  ctx.translate(source.width / 2, source.height / 2);
  ctx.rotate((crop.rotation * Math.PI) / 180);
  ctx.scale(crop.flipX ? -1 : 1, crop.flipY ? -1 : 1);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  ctx.restore();

  return { canvas: out, width: outW, height: outH };
}

export function compositeLayers(layers: readonly CompositorLayer[], options: CompositeOptions): CompositeResult {
  const docW = Math.max(1, Math.round(options.width));
  const docH = Math.max(1, Math.round(options.height));
  const scale = Number.isFinite(options.scale) && (options.scale ?? 1) > 0 ? (options.scale as number) : 1;
  const includeMasks = options.includeMasks ?? true;
  const smoothing = options.smoothing ?? true;
  const preferOffscreen = options.preferOffscreen ?? true;

  const base = createSurface(docW, docH, preferOffscreen);
  const ctx = get2DContext(base);
  ctx.imageSmoothingEnabled = smoothing;

  if (options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, docW, docH);
  }

  for (const layer of layers) {
    if (layer.visible === false) continue;
    const opacity = Math.max(0, Math.min(1, layer.opacity ?? 1));
    if (opacity <= 0) continue;

    if (layer.kind === 'mask') {
      if (!includeMasks) continue;
      const overlay = createSurface(layer.width, layer.height, preferOffscreen);
      const overlayCtx = get2DContext(overlay);
      renderMaskOverlay(overlayCtx, layer.data, layer.width, layer.height, {
        isBinary: layer.isBinary,
        tintColor: layer.tintColor,
        opacity: 1,
      });
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = layer.blendMode ?? 'source-over';
      ctx.drawImage(overlay, 0, 0, docW, docH);
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = layer.blendMode ?? 'source-over';
    if (layer.kind === 'text') {
      renderTextToContext(ctx, layer.textData);
    } else {
      ctx.translate(layer.x, layer.y);
      if (layer.rotation) ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.drawImage(layer.source, 0, 0, layer.width, layer.height);
    }
    ctx.restore();
  }

  const cropped = options.crop
    ? applyCropTransform(base, options.crop, options.backgroundColor, smoothing, preferOffscreen)
    : { canvas: base, width: docW, height: docH };

  if (scale === 1) return cropped;

  const finalW = Math.max(1, Math.round(cropped.width * scale));
  const finalH = Math.max(1, Math.round(cropped.height * scale));
  const scaled = createSurface(finalW, finalH, preferOffscreen);
  const sctx = get2DContext(scaled);
  sctx.imageSmoothingEnabled = smoothing;
  sctx.drawImage(cropped.canvas, 0, 0, finalW, finalH);
  return { canvas: scaled, width: finalW, height: finalH };
}

export async function surfaceToBlob(
  surface: CompositorSurface,
  mimeType: 'image/png' | 'image/webp' | 'image/jpeg' = 'image/png',
  quality?: number,
): Promise<Blob> {
  if ('convertToBlob' in surface && typeof surface.convertToBlob === 'function') {
    return surface.convertToBlob({ type: mimeType, quality });
  }
  return new Promise<Blob>((resolve, reject) => {
    (surface as HTMLCanvasElement).toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export canvas to Blob'));
      },
      mimeType,
      quality,
    );
  });
}

export async function exportCompositeBlob(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<Blob> {
  const { canvas } = compositeLayers(layers, options);
  return surfaceToBlob(canvas, options.mimeType, options.quality);
}

export async function exportCompositeDataURL(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<string> {
  const { canvas } = compositeLayers(layers, options);
  if ('toDataURL' in canvas && typeof canvas.toDataURL === 'function') {
    return canvas.toDataURL(options.mimeType ?? 'image/png', options.quality);
  }
  const blob = await surfaceToBlob(canvas, options.mimeType, options.quality);
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to convert Blob to data URL'));
    reader.readAsDataURL(blob);
  });
}

export async function buildInpaintBundle(
  layers: readonly CompositorLayer[],
  options: InpaintBundleOptions,
): Promise<InpaintBundleResult> {
  const preferOffscreen = options.preferOffscreen ?? true;
  const threshold = options.maskThreshold ?? 128;
  const padTop = Math.max(0, Math.round(options.outpaintPadding?.top ?? 0));
  const padRight = Math.max(0, Math.round(options.outpaintPadding?.right ?? 0));
  const padBottom = Math.max(0, Math.round(options.outpaintPadding?.bottom ?? 0));
  const padLeft = Math.max(0, Math.round(options.outpaintPadding?.left ?? 0));

  const clean = compositeLayers(layers, {
    width: options.width,
    height: options.height,
    backgroundColor: options.backgroundColor ?? '#ffffff',
    crop: options.crop,
    includeMasks: false,
    preferOffscreen,
  });

  // Render raw mask into a doc-sized surface so crop transform matches 1:1 with the image.
  const rawMaskSurface = createSurface(options.width, options.height, preferOffscreen);
  const rawMaskCtx = get2DContext(rawMaskSurface);
  const rawMaskImage = rawMaskCtx.createImageData(rawMaskSurface.width, rawMaskSurface.height);
  const rawPixels = rawMaskImage.data;
  const count = Math.min(rawMaskSurface.width * rawMaskSurface.height, options.mask.length);
  for (let i = 0; i < count; i++) {
    const v = options.mask[i] ?? 0;
    const isMasked = options.maskIsBinary ? v !== 0 : v >= threshold;
    const byte = isMasked ? 255 : 0;
    const o = i * 4;
    rawPixels[o] = byte;
    rawPixels[o + 1] = byte;
    rawPixels[o + 2] = byte;
    rawPixels[o + 3] = 255;
  }
  rawMaskCtx.putImageData(rawMaskImage, 0, 0);

  const croppedMask = options.crop
    ? applyCropTransform(rawMaskSurface, options.crop, '#000000', false, preferOffscreen)
    : { canvas: rawMaskSurface, width: rawMaskSurface.width, height: rawMaskSurface.height };

  const outW = clean.width + padLeft + padRight;
  const outH = clean.height + padTop + padBottom;

  const imageCanvas = createSurface(outW, outH, preferOffscreen);
  const imageCtx = get2DContext(imageCanvas);
  imageCtx.fillStyle = options.backgroundColor ?? '#ffffff';
  imageCtx.fillRect(0, 0, outW, outH);
  imageCtx.drawImage(clean.canvas, padLeft, padTop);

  const maskCanvas = createSurface(outW, outH, preferOffscreen);
  const maskCtx = get2DContext(maskCanvas);
  // Expanded outpaint border is masked (white = generate here)
  maskCtx.fillStyle = '#ffffff';
  maskCtx.fillRect(0, 0, outW, outH);
  maskCtx.drawImage(croppedMask.canvas, padLeft, padTop);

  const stats = maskCtx.getImageData(0, 0, outW, outH).data;
  const totalPixelCount = outW * outH;
  let maskedPixelCount = 0;
  for (let i = 0; i < totalPixelCount; i++) {
    if ((stats[i * 4] ?? 0) >= 128) maskedPixelCount++;
  }
  const alphaRatio = totalPixelCount > 0 ? maskedPixelCount / totalPixelCount : 0;

  const [imageBlob, maskBlob] = await Promise.all([
    surfaceToBlob(imageCanvas, options.mimeType ?? 'image/png', options.quality),
    surfaceToBlob(maskCanvas, 'image/png'),
  ]);

  return {
    imageCanvas,
    maskCanvas,
    imageBlob,
    maskBlob,
    width: outW,
    height: outH,
    maskedPixelCount,
    totalPixelCount,
    alphaRatio,
  };
}
