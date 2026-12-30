# API Reference (한국어)

`@blueheartsworkshop/canvas-compositor`는 순수 Canvas 2D / OffscreenCanvas 기반의 다중 레이어 합성 및 AI 인페인팅/아웃페인팅 Export 번들 생성 엔진입니다.

## 설치

```bash
pnpm add @blueheartsworkshop/canvas-compositor
```

---

## 핵심 타입

### `CompositorSurface`
```ts
export type CompositorSurface = HTMLCanvasElement | OffscreenCanvas;
```
HTML `<canvas>` 엘리먼트 또는 `OffscreenCanvas`를 나타냅니다.

### `CompositorContext2D`
```ts
export type CompositorContext2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
```
일반 또는 오프스크린 캔버스 서피스용 2D 렌더링 컨텍스트를 나타냅니다.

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
`canvas-viewport-cropper`의 `CropState`와 구조적으로 호환됩니다.
```ts
export interface CompositorCropTransform {
  rect: CompositorRect;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}
```

### `CompositorTextPayload`
`@blueheartsworkshop/editable-text-core`의 `EditableTextSnapshot`과 구조적으로 호환됩니다.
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

### 레이어 타입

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

### 옵션 및 결과 타입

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

## 함수

### `createSurface`
```ts
export function createSurface(width: number, height: number, preferOffscreen = true): CompositorSurface
```
사용 가능한 경우 `OffscreenCanvas`를, 그렇지 않은 경우 HTML `<canvas>` 엘리먼트를 생성합니다.

### `renderTextToContext`
```ts
export function renderTextToContext(ctx: CompositorContext2D, textData: CompositorTextPayload): void
```
서식, 정렬, 패딩, 회전이 적용된 다중 행 텍스트를 2D 렌더링 컨텍스트에 렌더링합니다.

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
원시 `Uint8Array` 마스크를 색상 틴트 및 투명도 조절과 함께 2D 렌더링 컨텍스트에 렌더링합니다.

### `compositeLayers`
```ts
export function compositeLayers(layers: readonly CompositorLayer[], options: CompositeOptions): CompositeResult
```
여러 레이어(이미지, 텍스트, 마스크)를 순서대로 합성하며 배경색, 크롭 변환, 스케일링, 스무딩을 적용합니다.

### `surfaceToBlob`
```ts
export async function surfaceToBlob(
  surface: CompositorSurface,
  mimeType: 'image/png' | 'image/webp' | 'image/jpeg' = 'image/png',
  quality?: number,
): Promise<Blob>
```
컴포지터 서피스(`OffscreenCanvas` 또는 HTMLCanvasElement)를 `Blob`으로 변환합니다.

### `exportCompositeBlob`
```ts
export async function exportCompositeBlob(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<Blob>
```
레이어를 합성하고 결과를 즉시 `Blob`으로 내보냅니다.

### `exportCompositeDataURL`
```ts
export async function exportCompositeDataURL(
  layers: readonly CompositorLayer[],
  options: ExportBlobOptions,
): Promise<string>
```
레이어를 합성하고 결과를 데이터 URL 문자열로 내보냅니다.

### `buildInpaintBundle`
```ts
export async function buildInpaintBundle(
  layers: readonly CompositorLayer[],
  options: InpaintBundleOptions,
): Promise<InpaintBundleResult>
```
이미지 캔버스, 마스크 캔버스, 각각의 블롭, 크기, 픽셀/알파 통계를 포함하는 AI 인페인팅/아웃페인팅 번들을 생성합니다.

---

## 사용 예제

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
