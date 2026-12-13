/**
 * Boot smoke test setup: a jsdom page with the game's markup, a stand-in WebGL renderer, and fetch served
 * from public/. It checks that the engine and its modules wire up and run frames, not how anything looks.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');

// The page's markup without its scripts.
const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? '';
document.body.innerHTML = body.replace(/<script[\s\S]*?<\/script>/g, '');

// A 2D canvas that accepts every call.
const ctx2d: unknown = new Proxy(
  {},
  {
    get: (t: Record<string | symbol, unknown>, k) =>
      k === 'measureText'
        ? (s: string) => ({ width: String(s).length * 20 })
        : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern'
          ? () => ({ addColorStop() {} })
          : k === 'getImageData'
            ? (_x: number, _y: number, w: number, h: number) => ({
                data: new Uint8ClampedArray(w * h * 4),
                width: w,
                height: h
              })
            : k in t
              ? t[k]
              : () => {},
    set: (t, k, v) => {
      t[k] = v;
      return true;
    }
  }
);
HTMLCanvasElement.prototype.getContext = (() => ctx2d) as never;
HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
HTMLCanvasElement.prototype.toBlob = (cb: BlobCallback) => cb(new Blob());

const w = window as unknown as Record<string, unknown>;
w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
w.ResizeObserver = class {
  observe() {}
  disconnect() {}
};
w.IntersectionObserver = class {
  constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.cb([{ isIntersecting: true }]);
  }
  disconnect() {}
};
Object.defineProperty(document, 'fonts', { value: { load: async () => [], ready: Promise.resolve() } });
window.scrollTo = () => {};
HTMLElement.prototype.scrollTo = () => {};
HTMLElement.prototype.scrollIntoView = () => {};
Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => 1400 });
Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => 860 });
Object.defineProperty(window, 'devicePixelRatio', { value: 2, configurable: true });

// Assets from public/, as the dev server would serve them.
// three's FileLoader builds a Request from a relative path, which Node's Request does not accept on its own.
const NodeRequest = globalThis.Request;
globalThis.Request = class extends NodeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(typeof input === 'string' ? new URL(input, 'http://localhost/') : input, init);
  }
} as typeof Request;
globalThis.fetch = (async (input: RequestInfo | URL) => {
  const url = input instanceof Request ? input.url : String(input);
  const path = url
    .replace(/^https?:\/\/[^/]+\//, '')
    .replace(/^\//, '')
    .split('?')[0];
  try {
    const buf = readFileSync(resolve(ROOT, 'public', path!));
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return new Response(ab, { status: 200 });
  } catch {
    return new Response('', { status: 404 });
  }
}) as typeof fetch;

// No WebGL in jsdom: count frames instead of drawing them.
export const frames = { count: 0, loop: null as null | (() => void) };
vi.mock('three', async importOriginal => {
  const T = await importOriginal<typeof import('three')>();
  class FakeRenderer {
    capabilities = { getMaxAnisotropy: () => 8, isWebGL2: true };
    shadowMap = { enabled: false };
    debug = { checkShaderErrors: true, onShaderError: null };
    info = { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 }, programs: [] };
    domElement = document.createElement('canvas');
    outputColorSpace = '';
    toneMapping = 0;
    toneMappingExposure = 1;
    private rt: unknown = null;
    private pr = 1;
    setPixelRatio(p: number) {
      this.pr = p;
    }
    getPixelRatio() {
      return this.pr;
    }
    setSize() {}
    getSize(v: { set: (a: number, b: number) => unknown }) {
      return v.set(1400, 860);
    }
    getDrawingBufferSize(v: { set: (a: number, b: number) => unknown }) {
      return v.set(2800, 1720);
    }
    setRenderTarget(t: unknown) {
      this.rt = t;
    }
    getRenderTarget() {
      return this.rt;
    }
    setClearColor() {}
    clear() {}
    compile() {}
    compileAsync() {
      return Promise.resolve();
    }
    initTexture() {}
    dispose() {}
    getContext() {
      return { getExtension: () => null, getParameter: () => 0 };
    }
    setAnimationLoop(f: (() => void) | null) {
      frames.loop = f;
    }
    render(scene: InstanceType<typeof T.Object3D>, cam: InstanceType<typeof T.Object3D>) {
      frames.count++;
      scene.updateMatrixWorld();
      cam.updateMatrixWorld();
    }
  }
  class FakePMREM {
    fromScene() {
      return { texture: new T.Texture(), dispose() {} };
    }
    dispose() {}
  }
  class FakeTextureLoader {
    load() {
      return new T.Texture();
    }
    async loadAsync() {
      return new T.Texture();
    }
  }
  return { ...T, WebGLRenderer: FakeRenderer, PMREMGenerator: FakePMREM, TextureLoader: FakeTextureLoader };
});
