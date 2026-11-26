import { useEffect, useRef, useState } from 'react';
import { Hero } from './Hero.jsx';
import { Story, Experience, Flavours, Gallery, Celebrate, Visit, Footer } from './Sections.jsx';
import { Menu } from './Menu.jsx';
import { BrandMark } from './Brand.jsx';
import { Reservation } from './Reservation.jsx';
import { gsap, ScrollTrigger, useGSAP, motionOk, refreshWhenSettled } from './motion.js';

const links = [
  ['story', 'Story'],
  ['experience', 'Experience'],
  ['flavours', 'Flavours'],
  ['menu', 'Menu'],
  ['celebrate', 'Celebrate'],
  ['visit', 'Visit'],
];
const mobileMenu = '(max-width: 900px)';

function Header({ headerRef, scrolled, activeSection, menuOpen, setMenuOpen, onReserve }) {
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const header = headerRef.current;
    const focusable = () => [...header.querySelectorAll('a[href], button')].filter(element => element.offsetParent !== null);
    document.body.classList.add('menu-lock');
    header.querySelector('.site-nav a')?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current.focus();
      } else if (event.key === 'Tab') {
        // Keep keyboard focus inside the open menu.
        const items = focusable();
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    const wide = window.matchMedia('(min-width: 901px)');
    const closeWhenWide = () => wide.matches && setMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    wide.addEventListener('change', closeWhenWide);
    return () => {
      document.body.classList.remove('menu-lock');
      document.removeEventListener('keydown', onKeyDown);
      wide.removeEventListener('change', closeWhenWide);
    };
  }, [menuOpen, setMenuOpen, headerRef]);

  // Menu links rise in one after another when the mobile menu opens.
  useGSAP(() => {
    if (!menuOpen) return;
    const mm = gsap.matchMedia();
    mm.add(`${motionOk} and ${mobileMenu}`, () => {
      gsap.from('.site-nav a', { opacity: 0, y: -10, duration: .45, stagger: .06, ease: 'power3.out', clearProps: 'all' });
    });
  }, { dependencies: [menuOpen], scope: headerRef });

  const headerClass = ['site-header', scrolled && 'scrolled', menuOpen && 'menu-open'].filter(Boolean).join(' ');
  return (
    <>
      {menuOpen && <div className="menu-scrim" aria-hidden="true" onClick={() => setMenuOpen(false)} />}
      <header ref={headerRef} className={headerClass} id="header">
        <a className="brand" href="#top" aria-label="The Mango Tree home" onClick={() => setMenuOpen(false)}>
          <BrandMark />The Mango Tree
        </a>
        <nav className="site-nav" id="navigation" aria-label="Main navigation">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={id === activeSection ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="button button-header" type="button" onClick={() => onReserve()}><span>Reserve<span className="button-extra"> a table</span></span></button>
          <button ref={toggleRef} className="nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="navigation"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(open => !open)}>
            <span /><span />
          </button>
        </div>
      </header>
    </>
  );
}

export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reservation, setReservation] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const rootRef = useRef(null);
  const headerRef = useRef(null);
  const celebrationRef = useRef(null);

  useEffect(() => {
    // A direct section link can arrive before React has rendered its target.
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && window.scrollY === 0) {
      target.scrollIntoView({ behavior: 'instant' });
    }
    return refreshWhenSettled();
  }, []);

  // Header state: scroll position and the section in view.
  useGSAP(() => {
    const header = headerRef.current;
    const cutoff = () => Math.max(header.offsetHeight + 30, window.innerHeight * .25);

    ScrollTrigger.create({
      start: 25,
      end: 'max',
      onToggle: self => setScrolled(self.isActive),
      onRefresh: self => setScrolled(self.isActive),
    });

    const mark = (id, active) => setActiveSection(current => active ? id : current === id ? null : current);
    gsap.utils.toArray(':scope > main > section[id]', rootRef.current).forEach(section => {
      ScrollTrigger.create({
        trigger: section,
        start: () => `top ${cutoff()}px`,
        end: () => `bottom ${cutoff()}px`,
        onToggle: self => mark(section.id, self.isActive),
        onRefresh: self => self.isActive && mark(section.id, true),
      });
    });
  }, { scope: rootRef });

  // Reveals and parallax. Under reduced motion none of this runs and
  // everything stays visible.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(motionOk, () => {
      // Elements marked data-stagger reveal their children one by one.
      const targets = gsap.utils.toArray('[data-reveal]').flatMap(element =>
        element.hasAttribute('data-stagger') ? [...element.children] : [element]);
      gsap.set(targets, { opacity: 0, y: 28 });
      ScrollTrigger.batch(targets, {
        start: 'top 90%',
        once: true,
        interval: .1,
        batchMax: 6,
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .12, overwrite: true, clearProps: 'opacity,transform',
        }),
      });

      // Photographs settle from a slight zoom while they scroll into view.
      gsap.utils.toArray('[data-zoom]').forEach(frame => {
        gsap.fromTo(frame, { scale: 1.12 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: frame.parentElement, start: 'top bottom', end: 'bottom 35%', scrub: true },
        });
      });

      // The celebrate photograph drifts slower than the page.
      const photo = celebrationRef.current.querySelector('.celebrate-photo');
      gsap.fromTo(photo, { yPercent: -3.5, scale: 1.09 }, {
        yPercent: 3.5, scale: 1.09, ease: 'none',
        scrollTrigger: { trigger: celebrationRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }, { scope: rootRef });

  function openReservation(kind = 'table') {
    setMenuOpen(false);
    setReservation(kind);
  }

  return (
    <div ref={rootRef}>
      <a className="skip-link" href="#story">Skip to the story</a>
      <Header headerRef={headerRef} scrolled={scrolled} activeSection={activeSection} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onReserve={openReservation} />
      <main id="top">
        <Hero onReserve={openReservation} />
        <Story />
        <Experience />
        <Flavours />
        <Menu />
        <Gallery />
        <Celebrate onReserve={openReservation} sectionRef={celebrationRef} />
        <Visit onReserve={openReservation} />
      </main>
      <Footer onReserve={openReservation} />
      <Reservation kind={reservation} onClose={() => setReservation(null)} />
    </div>
  );
}
