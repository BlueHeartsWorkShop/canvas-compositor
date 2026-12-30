# @blueheartsworkshop/canvas-compositor

[![CI](https://github.com/BlueHeartsWorkShop/canvas-compositor/actions/workflows/ci.yml/badge.svg)](https://github.com/BlueHeartsWorkShop/canvas-compositor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/LICENSE)

Zero-dependency pure Canvas 2D / OffscreenCanvas multi-layer compositor and AI inpainting/outpainting export bundle builder.

## Features

- **Zero Dependencies**: Lightweight and robust pure TypeScript library.
- **Dual Surface Support**: Seamlessly works with `HTMLCanvasElement` and `OffscreenCanvas`.
- **Multi-Layer Compositing**: Image/raster layers, multi-line rich text layers (`CompositorTextPayload`), and mask layers (`CompositorMaskLayer`) with blend modes and opacity.
- **Transform & Crop**: Integrated crop transform, rotation, flipping, background color, and scaling.
- **AI Inpainting & Outpainting Bundles**: Build ready-to-use image and mask canvas/blob bundles with outpaint padding and pixel statistics (`buildInpaintBundle`).

## Install

```bash
pnpm add @blueheartsworkshop/canvas-compositor
```

## Quick Start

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
  {
    kind: 'text',
    textData: {
      text: 'Hello Canvas',
      x: 32,
      y: 32,
      width: 448,
      height: 80,
      fontSize: 32,
      fontFamily: 'sans-serif',
      fontStyle: 'normal',
      fill: '#ffffff',
      align: 'left',
      lineHeight: 1.2,
      padding: 0,
      rotation: 0,
    },
  },
];

// Composite layers into a surface
const { canvas, width, height } = compositeLayers(layers, {
  width: 512,
  height: 512,
  backgroundColor: '#1a1a1a',
});

// Or export directly to a Blob
const blob = await exportCompositeBlob(layers, {
  width: 512,
  height: 512,
  backgroundColor: '#1a1a1a',
  mimeType: 'image/png',
});
```

## Documentation

- [API Reference (English)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/docs/api.md)
- [API Reference (Korean)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/docs/api.ko.md)
- [Contributing Guide](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/CONTRIBUTING.md)
- [Security Policy](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/SECURITY.md)

## License

[MIT](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/LICENSE)
