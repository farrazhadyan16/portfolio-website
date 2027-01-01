import { useEffect, useRef } from 'react';

export function useScrollReveal({
  threshold = 0.1,
  rootMargin = '0px',
  duration = '0.6s',
  delay = '0s',
} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin }
    );

    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    element.style.transition = `opacity ${duration} ease, transform ${duration} ease`;
    element.style.transitionDelay = delay;

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold, rootMargin, duration, delay]);

  return ref;
}
