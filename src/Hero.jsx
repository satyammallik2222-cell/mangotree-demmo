import { useRef, useState } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP } from './motion.js';

const scenes = [
  { at: 0, label: 'Bhubaneswar · Odisha', text: 'The Mango Tree', title: 'The Mango Tree', tagline: 'Eat beneath the canopy' },
  { at: .23, label: 'Come closer', text: 'Where Nature Meets Flavour.', title: <>Where Nature<br /><em>Meets Flavour.</em></> },
  { at: .45, label: 'A little escape', text: 'Step away from the city.', title: <>Step away<br />from the city.</>, alignment: 'hero-left' },
  { at: .67, label: 'Stay awhile', text: 'Good food. Calm vibes. Open skies.', title: <>Good food.<br />Calm vibes.<br /><em>Open skies.</em></>, alignment: 'hero-right' },
  { at: .90, label: 'Open daily · 11 AM–11 PM', text: 'Your table is waiting.', title: <>Your table<br /><em>is waiting.</em></>, invitation: true },
];
const fade = .105;
const enterAt = scenes.map(scene => scene.at - fade / 2);

function sceneAt(progress) {
  let current = 0;
  enterAt.forEach((point, index) => { if (progress >= point) current = index; });
  return current;
}

export function Hero({ onReserve }) {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const sceneRefs = useRef([]);
  const [activeScene, setActiveScene] = useState(0);
  const [showHint, setShowHint] = useState(true);

  useGSAP(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const q = gsap.utils.selector(stage);
    const sceneEls = sceneRefs.current;
    // State only changes when the scene or hint really changes, so React does
    // not re-render on every scroll frame; GSAP writes the frame values.
    const sync = ({ progress }) => {
      setActiveScene(sceneAt(progress));
      setShowHint(progress < .07);
    };
    const trigger = { trigger: hero, start: 'top top', end: 'bottom bottom', onUpdate: sync, onRefresh: sync };
    const mm = gsap.matchMedia();

    mm.add({ motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, context => {
      if (context.conditions.still) {
        // Reduced motion: no scrubbing. The current scene shows at full
        // opacity, and the backdrop switches to night late in the scroll.
        ScrollTrigger.create({
          ...trigger,
          onUpdate: self => {
            sync(self);
            const current = sceneAt(self.progress);
            sceneEls.forEach((element, index) => gsap.set(element, { opacity: Number(index === current) }));
            gsap.set(q('#hero-night'), { opacity: self.progress > .75 ? 1 : 0 });
            gsap.set(q('.scroll-hint'), { opacity: self.progress < .07 ? 1 : 0 });
          },
        });
        return;
      }

      // One scrubbed timeline, 0 → 1 across the hero's scroll distance.
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { ...trigger, scrub: .6 },
      });
      timeline
        .fromTo(q('.hero-backdrop'), { scale: 1 }, { scale: 1.19, duration: 1 }, 0)
        .fromTo(q('#hero-night'), { opacity: 0 }, { opacity: 1, duration: .29, ease: 'power1.inOut' }, .59)
        .fromTo(q('.hero-progress'), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .fromTo(q('.scroll-hint'), { opacity: 1 }, { opacity: 0, duration: .09, ease: 'power1.inOut' }, 0);
      scenes.forEach((scene, index) => {
        const element = sceneEls[index];
        if (index > 0) {
          timeline.fromTo(element, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: fade, ease: 'power1.inOut' }, scene.at - fade);
        }
        const next = scenes[index + 1];
        if (next) {
          timeline.fromTo(element, { opacity: 1, y: 0 }, { opacity: 0, y: 18, duration: fade, ease: 'power1.inOut', immediateRender: false }, next.at - fade);
        }
      });

      // Opening sequence for the first scene, split by word and masked.
      const title = new SplitText(q('.is-first .hero-title'), { type: 'words', mask: 'words' });
      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .from(q('.is-first .eyebrow'), { opacity: 0, y: 14, duration: .9 }, .15)
        .from(title.words, { yPercent: 110, duration: 1.2, stagger: .12 }, .1)
        .from(q('.hero-tagline'), { opacity: 0, y: 14, duration: 1 }, .75)
        .from(q('.scroll-hint'), { opacity: 0, duration: 1 }, 1.2);
    });
  }, { scope: stageRef });

  function goToFirstScene(event) {
    event.preventDefault();
    const hero = heroRef.current;
    const distance = hero.offsetHeight - stageRef.current.offsetHeight;
    const top = window.scrollY + hero.getBoundingClientRect().top + distance * .23 + 2;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(window, { scrollTo: top, duration: still ? 0 : 1.4, ease: 'power2.inOut' });
  }

  return (
    <section className="hero" id="hero" ref={heroRef} aria-label="The Mango Tree introduction">
      <span className="hero-waypoint" id="come-closer" aria-hidden="true" />
      {/* Every scene's words stay available to assistive technology, whichever scene is on screen. */}
      <div className="sr-only">
        <h1>The Mango Tree, Bhubaneswar</h1>
        {scenes.slice(0, -1).map(scene => <p key={scene.label}>{scene.text}</p>)}
      </div>
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-backdrop" aria-hidden="true">
          <img id="hero-day" src="./assets/canopy-day.webp" alt="" fetchPriority="high" width="1460" height="830" />
          <img id="hero-night" src="./assets/canopy-night.webp" alt="" width="1323" height="750" decoding="async" />
        </div>
        <div className="hero-vignette" />
        {scenes.map((scene, index) => {
          const current = index === activeScene;
          const classes = ['hero-scene', index === 0 && 'is-first', scene.alignment, current && 'is-current'].filter(Boolean).join(' ');
          // Plain scenes are duplicated in the hidden block above. Only the
          // invitation holds controls, so only it is exposed while current.
          const hidden = scene.invitation ? !current : true;
          return (
            <div key={scene.label} className={classes} id={scene.invitation ? 'hero-invitation' : undefined}
              ref={element => { sceneRefs.current[index] = element; }} inert={!current} aria-hidden={hidden}>
              <p className="eyebrow">{scene.label}</p>
              <p className="hero-title">{scene.title}</p>
              {scene.tagline && <p className="hero-tagline">{scene.tagline}</p>}
              {scene.invitation && (
                <div className="hero-actions">
                  <button className="button button-gold" type="button" onClick={() => onReserve()}>
                    Reserve a table <span className="arrow" aria-hidden="true">→</span>
                  </button>
                  <a className="button button-ghost" href="#flavours">Explore the menu</a>
                </div>
              )}
            </div>
          );
        })}
        <a className="scroll-hint" href="#come-closer" tabIndex={showHint ? 0 : -1} aria-hidden={!showHint} onClick={goToFirstScene}>
          Scroll to enter <span aria-hidden="true">↓</span>
        </a>
        <div className="hero-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
