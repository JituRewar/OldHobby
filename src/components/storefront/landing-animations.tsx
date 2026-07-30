'use client';

import { useEffect } from 'react';

export function LandingAnimations({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Scroll reveal observer for elements
    // Trigger when 10% of the element is visible in the viewport
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        } else {
          entry.target.classList.remove('active');
        }
      });
    }, observerOptions);

    const elementsToObserve: HTMLElement[] = [];

    // 1. Observe Hero Content
    const hero = document.getElementById('hero-content');
    if (hero) {
      elementsToObserve.push(hero);
    }

    // 2. Observe all elements explicitly marked with .reveal
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach((el) => {
      elementsToObserve.push(el as HTMLElement);
    });

    // 3. Observe section-level divs if they don't contain any inner .reveal elements
    const sectionContainers = document.querySelectorAll('section > div');
    sectionContainers.forEach((el) => {
      if (el.id === 'hero-content' || el.querySelector('#hero-content')) return;
      if (el.classList.contains('reveal') || el.querySelector('.reveal')) return;
      elementsToObserve.push(el as HTMLElement);
    });

    // Initialize all targets with scroll-reveal and start observing
    elementsToObserve.forEach((el) => {
      el.classList.add('scroll-reveal');
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return <>{children}</>;
}

