# @blueheartsworkshop/canvas-compositor

[![CI](https://github.com/BlueHeartsWorkShop/canvas-compositor/actions/workflows/ci.yml/badge.svg)](https://github.com/BlueHeartsWorkShop/canvas-compositor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/LICENSE)

순수 Canvas 2D / OffscreenCanvas 기반의 다중 레이어 합성 및 AI 인페인팅/아웃페인팅 Export 번들 생성 엔진입니다.

## 기능

- **Zero Dependencies**: 경량하고 견고한 순수 TypeScript 라이브러리.
- **이중 서피스 지원**: `HTMLCanvasElement` 및 `OffscreenCanvas`와 원활히 작동.
- **다중 레이어 합성**: `CompositorImageLayer`, `CompositorTextLayer`, `CompositorMaskLayer`의 이미지/래스터 레이어, 풍부한 텍스트 레이어(블렌드 모드 및 투명도 지원).
- **변환 & 크롭**: 통합 크롭 변환, 회전, 플리핑, 배경 색상, 스케일링.
- **AI 인페인팅/아웃페인팅 번들**: `buildInpaintBundle`을 사용한 준비된 이미지 및 마스크 캔버스/블롭 번들(아웃페인트 패딩 및 픽셀 통계 포함).

## 설치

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

// 레이어를 서피스로 합성
const { canvas, width, height } = compositeLayers(layers, {
  width: 512,
  height: 512,
  backgroundColor: '#1a1a1a',
});

// 또는 Blob 직접 내보내기
const blob = await exportCompositeBlob(layers, {
  width: 512,
  height: 512,
  backgroundColor: '#1a1a1a',
  mimeType: 'image/png',
});
```

## 문서

- [API Reference (English)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/docs/api.md)
- [API Reference (Korean)](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/docs/api.ko.md)
- [Contributing Guide](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/CONTRIBUTING.md)
- [Security Policy](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/SECURITY.md)

## 라이선스

[MIT](https://github.com/BlueHeartsWorkShop/canvas-compositor/blob/main/LICENSE)
