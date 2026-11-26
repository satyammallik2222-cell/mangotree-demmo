import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

// Register once, before any component runs GSAP.
gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText);

export const motionOk = '(prefers-reduced-motion: no-preference)';

// Fonts and images change layout after first paint, so measure trigger
// positions again once they have loaded.
export function refreshWhenSettled() {
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  if (document.readyState === 'complete') return () => {};
  window.addEventListener('load', refresh, { once: true });
  return () => window.removeEventListener('load', refresh);
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
