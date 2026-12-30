import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildInpaintBundle, compositeLayers, renderMaskOverlay, renderTextToContext } from '../src/index';

function makeMockCanvas(width = 100, height = 100) {
  let storedImageData: ImageData | null = null;
  const ctx = {
    imageSmoothingEnabled: true,
    fillStyle: '',
    strokeStyle: '',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    fillText: vi.fn(),
    createImageData: (w: number, h: number) => ({
      width: w,
      height: h,
      data: new Uint8ClampedArray(w * h * 4),
    }),
    putImageData: (img: ImageData) => {
      storedImageData = img;
    },
    getImageData: (x: number, y: number, w: number, h: number) => {
      if (storedImageData && storedImageData.width === w && storedImageData.height === h) {
        return storedImageData;
      }
      return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
    },
  };
  return {
    width,
    height,
    getContext: () => ctx,
    toBlob: (cb: (blob: Blob | null) => void, type?: string) => cb(new Blob(['ok'], { type: type ?? 'image/png' })),
    toDataURL: () => 'data:image/png;base64,b2s=',
  };
}

describe('canvas-compositor', () => {
  beforeEach(() => {
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') return makeMockCanvas() as unknown as HTMLCanvasElement;
      return document.createElement(tag);
    });
  });

  it('composites visible layers respecting crop and scale', () => {
    const result = compositeLayers(
      [
        {
          kind: 'text',
          visible: true,
          opacity: 0.8,
          blendMode: 'multiply',
          textData: {
            text: 'Hi',
            x: 10,
            y: 10,
            width: 40,
            height: 20,
            fontSize: 16,
            fontFamily: 'sans-serif',
            fontStyle: 'bold',
            fill: '#000',
            align: 'center',
            lineHeight: 1.2,
            padding: 2,
            rotation: 0,
          },
        },
        {
          kind: 'mask',
          visible: false,
          data: new Uint8Array(100),
          width: 10,
          height: 10,
        },
      ],
      {
        width: 200,
        height: 150,
        backgroundColor: '#fff',
        crop: { rect: { x: 10, y: 10, width: 100, height: 80 }, rotation: 0, flipX: false, flipY: false },
        scale: 2,
        preferOffscreen: false,
      },
    );

    expect(result.width).toBe(200);
    expect(result.height).toBe(160);
  });

  it('renders mask overlay and text helpers cleanly', () => {
    const canvas = makeMockCanvas(2, 2);
    const ctx = canvas.getContext() as unknown as CanvasRenderingContext2D;
    const putSpy = vi.spyOn(ctx, 'putImageData');
    renderMaskOverlay(ctx, new Uint8Array([0, 1, 0, 1]), 2, 2, { isBinary: true, opacity: 0.5 });
    expect(putSpy).toHaveBeenCalledTimes(1);

    renderTextToContext(ctx, {
      text: 'Line 1\nLine 2',
      x: 0,
      y: 0,
      width: 100,
      height: 50,
      fontSize: 16,
      fontFamily: 'sans-serif',
      fontStyle: 'italic bold',
      fill: '#111',
      align: 'left',
      lineHeight: 1.2,
      padding: 4,
      rotation: 15,
    });
    expect(ctx.fillText).toHaveBeenCalledTimes(2);
  });

  it('builds an inpainting bundle with outpaint padding dimensions', async () => {
    const mask = new Uint8Array(10 * 10);
    mask.fill(1, 0, 25); // 25% masked
    const bundle = await buildInpaintBundle([], {
      width: 10,
      height: 10,
      mask,
      maskIsBinary: true,
      outpaintPadding: { top: 2, right: 4, bottom: 2, left: 4 },
      preferOffscreen: false,
    });

    expect(bundle.width).toBe(18);
    expect(bundle.height).toBe(14);
    expect(bundle.totalPixelCount).toBe(252);
    expect(bundle.imageBlob).toBeInstanceOf(Blob);
    expect(bundle.maskBlob).toBeInstanceOf(Blob);
  });
});
