'use client';

import { useEffect, useRef } from 'react';
import { advance, cellCentre, Field } from './field';

import styles from './PointerEffects.module.scss';

/** Largest square, in px. Levels are drawn in four steps, never in between. */
const SQUARE = 14;
const STEPS = 4;
/** Told where the pointer is; what they do with it is CSS, in pointer.scss */
const FOLLOWERS = '.px-btn, .flood, .lean';

/**
 * The page's response to the pointer, mounted once in the root layout.
 * The background dots swell into squares around it and a press sends out a
 * ring. Elements under it get `--px` and `--py`, its position from 0 to 1.
 * Nothing is drawn while the pointer rests.
 */
export default function PointerEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (
      !canvas ||
      !context ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const field: Field = { cells: new Map(), rings: [] };
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      // A frame after a pause must not jump the whole fade at once
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      const { scrollX, scrollY } = window;
      const moving = advance(
        field,
        pointer && { x: pointer.x + scrollX, y: pointer.y + scrollY },
        seconds
      );

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = getComputedStyle(canvas).color;
      for (const [key, level] of field.cells) {
        const centre = cellCentre(key);
        const size = (Math.ceil(level * STEPS) / STEPS) * SQUARE;
        context.fillRect(
          Math.round(centre.x - scrollX - size / 2),
          Math.round(centre.y - scrollY - size / 2),
          Math.round(size),
          Math.round(size)
        );
      }
      frame = moving ? requestAnimationFrame(draw) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      // One canvas pixel per CSS pixel: whole-pixel squares need no more
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      wake();
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer = { x: event.clientX, y: event.clientY };
      wake();

      const follower =
        event.target instanceof Element &&
        event.target.closest<HTMLElement>(FOLLOWERS);
      if (!follower) return;
      const box = follower.getBoundingClientRect();
      const share = (value: number) =>
        Math.min(1, Math.max(0, value)).toFixed(3);
      follower.style.setProperty(
        '--px',
        share((event.clientX - box.left) / box.width)
      );
      follower.style.setProperty(
        '--py',
        share((event.clientY - box.top) / box.height)
      );
    };

    // On release: a touch that turns into a scroll is cancelled, never released
    const handleUp = (event: PointerEvent) => {
      field.rings.push({
        x: event.clientX + window.scrollX,
        y: event.clientY + window.scrollY,
        radius: 0,
      });
      wake();
    };

    const handleLeave = () => {
      pointer = null;
      wake();
    };

    resize();
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    window.addEventListener('resize', resize, options);
    window.addEventListener('scroll', wake, options);
    window.addEventListener('pointermove', handleMove, options);
    window.addEventListener('pointerup', handleUp, options);
    document.documentElement.addEventListener(
      'pointerleave',
      handleLeave,
      options
    );

    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.field} aria-hidden='true' />;
}
