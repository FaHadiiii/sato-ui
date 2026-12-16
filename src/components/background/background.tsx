import * as React from "react";
import { cn } from "../../lib/cn";
import { backgroundPatterns } from "./patterns";

export interface BackgroundProps extends React.ComponentPropsWithoutRef<"div"> {
  variant?: keyof typeof backgroundPatterns;
}

export const Background = React.forwardRef<HTMLDivElement, BackgroundProps>(function Background(
  { variant = "dither", className, children, ...props }, ref,
) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas?.parentElement || typeof ResizeObserver === "undefined") return;
    const surface = canvas.parentElement;
    const drawingCanvas = canvas;
    let drawingContext: CanvasRenderingContext2D | null | undefined;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | undefined;
    const pixelated = variant === "dither";
    let image: ImageData | undefined;
    let ink = "";
    let hover = false;
    let visible = typeof IntersectionObserver === "undefined";
    let pulseUntil = 0;
    let pointer = { x: 0.5, y: 0.5 };
    let previousTime = 0;
    let phase = 0;

    function draw(now: number, animate: boolean) {
      if (!drawingContext) return;
      if (animate && previousTime) phase += Math.min(now - previousTime, 64) * 0.002;
      previousTime = animate ? now : 0;

      backgroundPatterns[variant]({
        context: drawingContext, image, phase, ink, pointer,
        width: drawingCanvas.width, height: drawingCanvas.height,
        hover: animate && hover,
        pulse: animate ? Math.max(0, (pulseUntil - now) / 900) : 0,
      });
    }

    function tick(now: number) {
      frame = undefined;
      if (motion.matches || !visible || (variant === "dot-grid" && !hover && now >= pulseUntil)) {
        draw(now, false);
        return;
      }
      if (!previousTime || now - previousTime >= 30) draw(now, true);
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (visible && !motion.matches && frame === undefined) frame = requestAnimationFrame(tick);
    }

    function resize() {
      if (!surface.clientWidth || !surface.clientHeight) return;
      if (drawingContext === undefined) drawingContext = drawingCanvas.getContext("2d");
      if (!drawingContext) return;
      const width = pixelated ? Math.min(240, Math.round(surface.clientWidth / 3)) : Math.min(1200, surface.clientWidth);
      const height = pixelated ? Math.min(160, Math.round(surface.clientHeight / 3)) : Math.min(800, surface.clientHeight);
      drawingCanvas.width = Math.max(1, width);
      drawingCanvas.height = Math.max(1, height);
      image = pixelated ? drawingContext.createImageData(drawingCanvas.width, drawingCanvas.height) : undefined;
      recolor();
    }

    function recolor() {
      ink = getComputedStyle(drawingCanvas).color;
      draw(performance.now(), false);
    }

    function track(event: PointerEvent) {
      const bounds = surface.getBoundingClientRect();
      pointer = { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height };
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      track(event);
      hover = true;
      start();
    }

    function leave() {
      hover = false;
    }

    function tap(event: PointerEvent) {
      if (variant === "dither" && event.pointerType !== "touch") return;
      track(event);
      if (event.defaultPrevented) return;
      pulseUntil = performance.now() + 900;
      start();
    }

    const resizeObserver = new ResizeObserver(resize);
    const themeObserver = new MutationObserver(recolor);
    const visibilityObserver = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    visibilityObserver?.observe(surface);
    motion.addEventListener("change", start);
    resizeObserver.observe(surface);
    for (let element: HTMLElement | null = surface; element; element = element.parentElement) {
      themeObserver.observe(element, { attributes: true, attributeFilter: ["data-mode", "data-theme"] });
    }
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", leave);
    surface.addEventListener("pointerup", tap);
    resize();
    start();

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      visibilityObserver?.disconnect();
      motion.removeEventListener("change", start);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("pointerup", tap);
    };
  }, [variant]);

  return (
    <div ref={ref} data-background={variant} className={cn("relative isolate", className)} {...props}>
      <canvas ref={canvasRef} aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 -z-10 size-full rounded-[inherit] text-sato-ink [mask-image:linear-gradient(145deg,black,transparent_90%)]", variant === "dither" && "[image-rendering:pixelated]")} />
      {children}
    </div>
  );
});
