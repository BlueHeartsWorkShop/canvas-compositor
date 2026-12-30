# API Reference

`@blueheartsworkshop/canvas-compositor` is a zero-dependency pure Canvas 2D / OffscreenCanvas multi-layer compositor and AI inpainting/outpainting export bundle builder.

## Installation

```bash
pnpm add @blueheartsworkshop/canvas-compositor
```

---

## Core Types

### `CompositorSurface`
```ts
export type CompositorSurface = HTMLCanvasElement | OffscreenCanvas;
```
Represents either an HTML `<canvas>` element or an `OffscreenCanvas`.

### `CompositorContext2D`
```ts
export type CompositorContext2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
```
Represents a 2D rendering context for either standard or offscreen canvas surfaces.

### `CompositorRect`
```ts
export interface CompositorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

### `CompositorCropTransform`
Structurally compatible with `canvas-viewport-cropper` `CropState`.
```ts
export interface CompositorCropTransform {
  rect: CompositorRect;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}
```

### `CompositorTextPayload`
Structurally compatible with `@blueheartsworkshop/editable-text-core` `EditableTextSnapshot`.
```ts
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
```

### Layer Types

#### `CompositorImageLayer`
```ts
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
```

#### `CompositorTextLayer`
```ts
export interface CompositorTextLayer {
  kind: 'text';
  textData: CompositorTextPayload;
  opacity?: number;
  blendMode?: GlobalCompositeOperation;
  visible?: boolean;
}
```

#### `CompositorMaskLayer`
```ts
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
```

#### `CompositorLayer`
```ts
export type CompositorLayer = CompositorImageLayer | CompositorTextLayer | CompositorMaskLayer;
```

### Options & Results

#### `CompositeOptions`
```ts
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
```

#### `CompositeResult`
```ts
export interface CompositeResult {
  canvas: CompositorSurface;
  width: number;
  height: number;
}
```

#### `ExportBlobOptions`
```ts
export interface ExportBlobOptions extends CompositeOptions {
  mimeType?: 'image/png' | 'image/webp' | 'image/jpeg';
  quality?: number;
}
```

#### `OutpaintPadding`
```ts
export interface OutpaintPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}
```

#### `InpaintBundleOptions`
```ts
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
```

#### `InpaintBundleResult`
```ts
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
```

---

## Functions

### `createSurface`
```ts
export function createSurface(width: number, height: number, preferOffscreen = true): CompositorSurface
```
Creates an `OffscreenCanvas` (if available and preferred) or an HTML `<canvas>` element.

### `renderTextToContext`
```ts
export function renderTextToContext(ctx: CompositorContext2D, textData: CompositorTextPayload): void
```
Renders multi-line text with formatting, alignment, padding, and rotation onto a 2D rendering context.

### `renderMaskOverlay`
```ts
export function renderMaskOverlay(
  ctx: CompositorContext2D,
  mask: Uint8Array,
  width: number,
  height: number,
  options: { isBinary?: boolean; tintColor?: [number, number, number]; opacity?: number } = {},
): void
```
Renders a raw `Uint8Array` mask into a 2D rendering context with tint and opacity adjustments.

### `compositeLayers`
```ts
export function compositeLayers(layers: readonly CompositorLayer[], options: CompositeOptions): CompositeResult
```
Composes multiple layers (image, text, mask) in order, applying background color, crop transforms, scaling, and smoothing.

### `surfaceToBlob`
```ts
export async function surfaceToBlob(
  surface: CompositorSurface,
  mimeType: 'image/png' | 'image/webp' | 'image/jpeg' = 'image/png',
  quality?: number,
): Promise<Blob>
```
Converts a compositor surface (`OffscreenCanvas` or HTMLCanvasElement) to a `Blob`.

### `exportCompositeBlob`
```ts
export async function exportCompositeBlob(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<Blob>
```
Composes layers and exports the result directly to a `Blob`.

### `exportCompositeDataURL`
```ts
export async function exportCompositeDataURL(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<string>
```
Composes layers and exports the result as a data URL string.

### `buildInpaintBundle`
```ts
export async function buildInpaintBundle(
  layers: readonly CompositorLayer[],
  options: InpaintBundleOptions,
): Promise<InpaintBundleResult>
```
Builds an AI inpainting/outpainting bundle containing image canvas, mask canvas, respective blobs, dimensions, and pixel/alpha statistics.

---

## Usage Example

```ts
import { compositeLayers, exportCompositeBlob } from '@blueheartsworkshop/canvas-compositor';

const layers = [
  {
    kind: 'image',
    source: myImageElement,
    x: 0,
    y: 0,
    width: 512,
    height: 512,
  },
];

const { canvas, width, height } = compositeLayers(layers, {
  width: 512,
  height: 512,
  backgroundColor: '#ffffff',
});

const blob = await exportCompositeBlob(layers, {
  width: 512,
  height: 512,
  mimeType: 'image/png',
});
```
