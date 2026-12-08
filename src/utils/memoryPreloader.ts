const preloadedUrls = new Set<string>();
const inflightPromises = new Map<string, Promise<void>>();

export function preloadMemoryImage(src: string): Promise<void> {
  if (!src || preloadedUrls.has(src)) {
    return Promise.resolve();
  }

  const existing = inflightPromises.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = () => {
      preloadedUrls.add(src);
      inflightPromises.delete(src);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onerror = finish;
    img.src = src;
  });

  inflightPromises.set(src, promise);
  return promise;
}

export function syncMemoryPreload(
  progress: number,
  srcs: string[],
  startProgress = 0.2,
  endProgress = 0.72
): void {
  if (srcs.length === 0) return;

  if (progress < startProgress) {
    if (progress >= startProgress - 0.12) {
      void preloadMemoryImage(srcs[0]);
    }
    return;
  }

  if (progress > endProgress) return;

  const span = Math.max(endProgress - startProgress, 0.001);
  const ratio = Math.min(Math.max((progress - startProgress) / span, 0), 0.999);
  const currentIdx = Math.min(Math.floor(ratio * srcs.length), srcs.length - 1);

  void preloadMemoryImage(srcs[currentIdx]);

  if (currentIdx + 1 < srcs.length) {
    void preloadMemoryImage(srcs[currentIdx + 1]);
  }
}