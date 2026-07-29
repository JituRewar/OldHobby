'use client';

import { useEffect } from 'react';

export function LandingAnimations({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Reveal hero content smoothly on load
    const timer = setTimeout(() => {
      const hero = document.getElementById('hero-content');
      if (hero) {
        hero.classList.remove('opacity-0', 'translate-y-8');
        hero.classList.add('opacity-100', 'translate-y-0');
      }
    }, 300);

    // Scroll reveal observer for sections
    const observerOptions = { threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('section > div');
    animatedElements.forEach((el) => {
      if (el.id !== 'hero-content') {
        el.classList.add('transition-all', 'duration-1000', 'opacity-0', 'translate-y-12');
        observer.observe(el);
      }
    });

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return <>{children}</>;
}
