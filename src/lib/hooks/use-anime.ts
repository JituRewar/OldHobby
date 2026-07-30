'use client';

import { useEffect, useRef } from 'react';

export function useAnimeStagger(selector: string, deps: any[] = []) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const elements = containerRef.current.querySelectorAll(selector);

    if (elements.length > 0) {
      import('animejs').then(({ animate, stagger }) => {
        animate(elements, {
          opacity: [0, 1],
          translateY: [24, 0],
          scale: [0.97, 1],
          delay: stagger(60, { start: 100 }),
          ease: 'outCubic',
          duration: 550,
        });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return containerRef;
}

export function useAnimeHover() {
  const elementRef = useRef<HTMLElement | null>(null);

  const handleMouseEnter = () => {
    if (!elementRef.current) return;
    import('animejs').then(({ animate, remove }) => {
      if (!elementRef.current) return;
      remove(elementRef.current);
      animate(elementRef.current, {
        scale: 1.03,
        translateY: -4,
        boxShadow: '0px 20px 50px 0px rgba(0, 0, 0, 0.25)',
        duration: 300,
        ease: 'outQuad',
      });
    });
  };

  const handleMouseLeave = () => {
    if (!elementRef.current) return;
    import('animejs').then(({ animate, remove }) => {
      if (!elementRef.current) return;
      remove(elementRef.current);
      animate(elementRef.current, {
        scale: 1,
        translateY: 0,
        boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
        duration: 250,
        ease: 'outQuad',
      });
    });
  };

  return { elementRef, handleMouseEnter, handleMouseLeave };
}

export function animateCartPulse(target: HTMLElement | null) {
  if (!target) return;
  import('animejs').then(({ animate }) => {
    animate(target, {
      scale: [1, 1.25, 0.95, 1],
      rotate: [0, -10, 10, 0],
      duration: 500,
      ease: 'outBack',
    });
  });
}

