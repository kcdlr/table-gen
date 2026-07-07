import { useLayoutEffect, useState, type RefObject } from 'react';

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

export const usePreviewScale = (containerRef: RefObject<HTMLElement>) => {
  const [scale, setScale] = useState(0.42);

  useLayoutEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return undefined;
    }

    const update = () => {
      const bounds = element.getBoundingClientRect();
      const nextScale = Math.min((bounds.width - 32) / CANVAS_WIDTH, (bounds.height - 92) / CANVAS_HEIGHT, 0.58);
      setScale(Math.max(0.22, Number(nextScale.toFixed(3))));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => observer.disconnect();
  }, [containerRef]);

  return scale;
};
