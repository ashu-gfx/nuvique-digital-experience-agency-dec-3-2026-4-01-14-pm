import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import {
  CAPABILITIES,
  CASE_STUDIES,
  CaseStudy,
  HERO_METRICS,
  PROCESS_STAGES,
  TESTIMONIALS,
  WorkCategory,
} from './data/agencyData';
import {
  NuviqueHeroCanvas,
  SculptureFinish,
} from './components/NuviqueHeroCanvas';
import { Navbar } from './components/Navbar';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ResilientImage } from './components/ResilientImage';
import { StudioClock } from './components/StudioClock';

gsap.registerPlugin(ScrollTrigger);

const WORK_CATEGORIES: WorkCategory[] = [
  'All',
  'Spatial & WebGL',
  'Brand Systems',
  'Digital Products',
];

const FINISH_OPTIONS: { id: SculptureFinish; label: string }[] = [
  { id: 'chrome', label: 'Obsidian Chrome' },
  { id: 'amber', label: 'Amber Alloy' },
  { id: 'glass', label: 'Optical Quartz' },
];

const BUDGET_TIERS = ['$60k–$120k', '$120k–$250k', '$250k+'];
const SCOPE_OPTIONS = [
  'Spatial & WebGL',
  'Brand System',
  'Digital Product',
  'Full Flagship',
];

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroScrollRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [sculptureFinish, setSculptureFinish] =
    useState<SculptureFinish>('chrome');
  const [activeCategory, setActiveCategory] = useState<WorkCategory>('All');
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);
  const [expandedCapability, setExpandedCapability] = useState<string>('01');

  // Inquiry Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formScope, setFormScope] = useState('Full Flagship');
  const [formBudget, setFormBudget] = useState('$120k–$250k');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const filteredStudies = useMemo(() => {
    if (activeCategory === 'All') return CASE_STUDIES;
    return CASE_STUDIES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  // Smooth scroll + GSAP ScrollTrigger integration
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // Hero entrance (compositor-only transforms + opacity)
      if (!prefersReducedMotion) {
        gsap.from('.hero-stagger', {
          y: 26,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // Track hero scroll progress for Three.js camera & sculpture response
        ScrollTrigger.create({
          trigger: '#top',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            heroScrollRef.current = self.progress;
          },
        });

        // Subtle compositor-only reveal for section blocks
        gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((block) => {
          gsap.from(block, {
            y: 28,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: block,
              start: 'top 90%',
              once: true,
            },
          });
        });

        // Subtle image scale parallax inside work cards
        gsap.utils
          .toArray<HTMLElement>('.work-parallax-img')
          .forEach((imgWrapper) => {
            gsap.fromTo(
              imgWrapper,
              { scale: 1.06 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: imgWrapper,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              },
            );
          });
      }
    }, rootRef);

    return () => {
      ctx.revert();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  // Re-refresh ScrollTrigger when category filter changes layout height
  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);
    return () => window.clearTimeout(id);
  }, [activeCategory, expandedCapability]);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleInquireSimilar = (studyTitle: string) => {
    setFormNotes(`Interested in a project scope similar to ${studyTitle}.`);
    setFormSubmitted(false);
    scrollToSection('contact');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedName.length < 2) {
      setFormError('Please enter your name so we know how to address you.');
      return;
    }
    if (!emailPattern.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#08080A] text-[#F3F1EC] relative selection:bg-[#E09F3E] selection:text-[#08080A]"
    >
      {/* Subtle architectural grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 editorial-grain"
      />

      <Navbar
        onStartProject={() => scrollToSection('contact')}
        onNavigate={scrollToSection}
      />

      <main>
        {/* 1. HERO SECTION — Full-Viewport WebGL Sculptural Stage */}
        <section
          id="top"
          className="relative min-h-[760px] lg:min-h-[860px] flex flex-col justify-between pt-[72px] border-b border-white/10 overflow-hidden"
        >
          {/* Interactive Three.js WebGL Background Layer */}
          <div className="absolute inset-0 z-0">
            <NuviqueHeroCanvas
              finish={sculptureFinish}
              scrollProgressRef={heroScrollRef}
            />
            {/* Measured gradient scrim behind left editorial copy for WCAG AA legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08080A]/90 via-[#08080A]/45 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#08080A] via-[#08080A]/60 to-transparent"
            />
          </div>

          {/* Foreground Hero Content */}
          <div className="relative z-10 mx-auto w-full max-w-[1380px] px-6 lg:px-10 pt-14 sm:pt-20 pb-10 flex-1 flex flex-col justify-between pointer-events-none">
            <div className="max-w-2xl space-y-7 pointer-events-auto">
              <p className="hero-stagger text-xs font-mono tracking-wide text-[#9C9A95]">
                Digital Experience Agency · San Francisco · Zurich · Tokyo
              </p>

              <h1
                className="hero-stagger font-display font-semibold tracking-tight text-[#F3F1EC] leading-[1.03]"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}
              >
                Digital experiences engineered for cultural resonance.
              </h1>

              <p className="hero-stagger text-base sm:text-lg leading-relaxed text-[#C4C1BA] max-w-xl">
                Nuvique partners with category-defining technology, automotive,
                and architectural brands to build WebGL spatial interfaces,
                design systems, and flagship digital products.
              </p>

              <div className="hero-stagger flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-[#08080A] bg-[#E09F3E] hover:bg-[#F3F1EC] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Schedule Discovery Call</span>
                  <ArrowUpRight size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#F3F1EC] hover:text-[#E09F3E] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Selected Work</span>
                  <ArrowDownRight size={16} />
                </button>
              </div>
            </div>

            {/* Bottom Controls & Material Switcher for the 3D Artifact (solid surface, zero backdrop-blur) */}
            <div className="hero-stagger mt-12 pt-6 flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
              <span className="text-xs font-mono text-[#9C9A95]">
                Drag 3D sculpture to inspect geometry · Scroll to explore
              </span>

              <div
                role="group"
                aria-label="Sculpture Material Finish"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#111115]/92 border border-white/12"
              >
                {FINISH_OPTIONS.map((option) => {
                  const isActive = sculptureFinish === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSculptureFinish(option.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#F3F1EC] text-[#08080A]'
                          : 'text-[#9C9A95] hover:text-[#F3F1EC]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 2. QUANTIFIED IMPACT & MANIFESTO STRIP */}
        <section className="border-b border-white/10 bg-[#0B0B0E]">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10 py-14 lg:py-20">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 pb-14 border-b border-white/10">
              {HERO_METRICS.map((item) => (
                <div key={item.label} className="reveal-block space-y-2">
                  <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F1EC] tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-sm text-[#9C9A95]">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="reveal-block pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4">
                <h2 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-[#E09F3E]">
                  Architecture before ornament.
                </h2>
              </div>
              <div className="lg:col-span-8">
                <p className="text-xl sm:text-2xl lg:text-3xl font-display leading-[1.32] tracking-tight text-[#F3F1EC]">
                  Most websites treat motion as decoration and speed as an
                  afterthought. We unify brand narrative, physical 3D rendering,
                  and sub-second React engineering so every frame earns
                  conviction.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. SELECTED WORK SHOWCASE */}
        <section id="work" className="py-20 lg:py-28 border-b border-white/10">
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10">
            <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-8 pb-12 border-b border-white/10">
              <div className="space-y-3 max-w-xl">
                <p className="text-xs font-mono text-[#E09F3E]">
                  01. Selected Work
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F1EC]">
                  Flagship launches with measurable commercial lift.
                </h2>
              </div>

              {/* Functional Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter projects by discipline"
                className="flex flex-wrap items-center gap-1 p-1 bg-[#111115] border border-white/10 rounded-lg self-start md:self-auto"
              >
                {WORK_CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#F3F1EC] text-[#08080A]'
                          : 'text-[#9C9A95] hover:text-[#F3F1EC]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric 2-Column Editorial Case Study Grid */}
            <div className="pt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
              {filteredStudies.map((study, idx) => {
                const isMarquee = idx === 0 && activeCategory === 'All';
                return (
                  <article
                    key={study.id}
                    className={`group rounded-xl bg-[#111115] border border-white/10 overflow-hidden flex flex-col transition-colors duration-200 hover:border-white/25 ${
                      isMarquee ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedStudy(study)}
                      className="text-left w-full flex-1 flex flex-col cursor-pointer"
                    >
                      {/* Media Stage */}
                      <div
                        className={`relative w-full overflow-hidden bg-[#0A0A0D] ${
                          isMarquee ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        <div className="work-parallax-img w-full h-full">
                          <ResilientImage
                            src={study.image}
                            alt={study.imageAlt}
                            title={study.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#111115] via-black/20 to-transparent"
                        />
                        <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between gap-4">
                          <span className="font-mono text-xs text-[#F3F1EC]/90 tabular-nums">
                            {study.index} · {study.client} · {study.year}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E09F3E] group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
                            <span>View Case Study</span>
                            <ArrowUpRight size={15} />
                          </span>
                        </div>
                      </div>

                      {/* Card Details (Zero-Pill Metadata) */}
                      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                        <div className="space-y-3">
                          <p className="text-xs text-[#9C9A95]">
                            {study.disciplines.join(' · ')}
                          </p>
                          <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F3F1EC] group-hover:text-[#E09F3E] transition-colors">
                            {study.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#9C9A95] max-w-2xl">
                            {study.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                          <span className="text-sm font-medium text-[#F3F1EC]">
                            {study.outcomeHeadline}
                          </span>
                          <span className="font-mono text-xs text-[#E09F3E] tabular-nums whitespace-nowrap shrink-0">
                            {study.metrics[0]?.value} {study.metrics[0]?.label}
                          </span>
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. CAPABILITIES MATRIX — Interactive Expandable Discipline List */}
        <section
          id="capabilities"
          className="py-20 lg:py-28 border-b border-white/10 bg-[#0B0B0E]"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10">
            <div className="reveal-block grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-mono text-[#E09F3E]">
                  02. Capabilities
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F1EC]">
                  Integrated craft from shader math to design systems.
                </h2>
              </div>
              <div className="lg:col-span-7 flex items-end">
                <p className="text-base leading-relaxed text-[#9C9A95] max-w-2xl">
                  We structure small principal-led squads combining creative
                  direction, WebGL shader engineering, and production frontend
                  architecture under one roof—eliminating agency handoff drift.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              {CAPABILITIES.map((cap) => {
                const isOpen = expandedCapability === cap.index;
                return (
                  <div key={cap.index} className="py-7 lg:py-9">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedCapability(isOpen ? '' : cap.index)
                      }
                      className="w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center cursor-pointer group"
                    >
                      <div className="lg:col-span-5 flex items-baseline gap-5">
                        <span className="font-mono text-sm text-[#E09F3E] tabular-nums shrink-0">
                          {cap.index}.
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F3F1EC] group-hover:text-[#E09F3E] transition-colors">
                          {cap.title}
                        </h3>
                      </div>

                      <div className="lg:col-span-6">
                        <p className="text-sm sm:text-base text-[#9C9A95]">
                          {cap.tagline}
                        </p>
                      </div>

                      <div className="lg:col-span-1 flex lg:justify-end">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 text-[#F3F1EC] group-hover:border-[#E09F3E] group-hover:text-[#E09F3E] transition-colors">
                          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="mt-6 lg:pl-11 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-white/5">
                        <div className="lg:col-span-5 space-y-4">
                          <p className="text-sm leading-relaxed text-[#C4C1BA]">
                            {cap.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-mono text-[#9C9A95] tabular-nums">
                            <span>Cadence: {cap.timeline}</span>
                            <span>Stack: {cap.stack}</span>
                          </div>
                        </div>

                        <div className="lg:col-span-7">
                          <p className="text-xs font-mono text-[#9C9A95] mb-3">
                            Core Deliverables
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {cap.deliverables.map((del) => (
                              <div
                                key={del}
                                className="py-2.5 px-4 rounded-lg bg-[#111115] border border-white/10 text-sm text-[#F3F1EC]"
                              >
                                {del}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. ARCHITECTURAL PROCESS TIMELINE */}
        <section
          id="process"
          className="py-20 lg:py-28 border-b border-white/10"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10">
            <div className="reveal-block space-y-3 max-w-2xl pb-14">
              <p className="text-xs font-mono text-[#E09F3E]">03. Process</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F1EC]">
                A disciplined twelve-week cadence from thesis to global launch.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {PROCESS_STAGES.map((stage) => (
                <div
                  key={stage.index}
                  className="reveal-block pt-6 border-t border-white/15 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                      <span className="text-[#E09F3E]">
                        {stage.index} · {stage.phase}
                      </span>
                      <span className="text-[#9C9A95]">{stage.duration}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold tracking-tight text-[#F3F1EC]">
                      {stage.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#9C9A95]">
                      {stage.description}
                    </p>
                  </div>

                  <p className="pt-4 border-t border-white/8 text-xs text-[#C4C1BA]">
                    Output: {stage.artifact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. STUDIO SPACE & CLIENT VOICES (Balanced 2-Column Split) */}
        <section
          id="studio"
          className="py-20 lg:py-28 border-b border-white/10 bg-[#0B0B0E]"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left: Architectural Studio Photo matching right column height */}
              <div className="lg:col-span-6 reveal-block">
                <div className="relative h-72 sm:h-96 lg:h-full min-h-[420px] rounded-xl overflow-hidden border border-white/10 bg-[#111115]">
                  <ResilientImage
                    src="/src/assets/images/studio_nuvique_space_1796293698098.jpg"
                    alt="Nuvique architectural design studio with board-formed concrete walls and smoked oak worktable"
                    title="Nuvique Studio"
                    className="w-full h-full lg:h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  />
                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="font-mono text-xs text-[#E09F3E]">
                      Nuvique Principal Studio
                    </p>
                    <p className="text-sm text-[#F3F1EC] mt-1">
                      24 designers, shader engineers, and systems architects
                      across three timezones.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Studio Thesis + Attributable Testimonials */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-8 reveal-block">
                <div className="space-y-4">
                  <p className="text-xs font-mono text-[#E09F3E]">
                    04. Client Voices
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F3F1EC]">
                    Trusted by founders and product leaders at inflection points.
                  </h2>
                </div>

                <div className="space-y-6">
                  {TESTIMONIALS.map((t) => (
                    <blockquote
                      key={t.author}
                      className="p-6 sm:p-7 rounded-xl bg-[#111115] border border-white/10 space-y-4"
                    >
                      <p className="text-sm sm:text-base leading-relaxed text-[#F3F1EC]">
                        “{t.quote}”
                      </p>
                      <footer className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-sm font-semibold text-[#F3F1EC]">
                            {t.author}
                          </p>
                          <p className="text-xs text-[#9C9A95]">
                            {t.role}, {t.company}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[#E09F3E] tabular-nums">
                          {t.outcome}
                        </span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. INTERACTIVE PROJECT INQUIRY */}
        <section
          id="contact"
          className="py-20 lg:py-28 border-b border-white/10"
        >
          <div className="mx-auto max-w-[1380px] px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div className="lg:col-span-5 space-y-6 reveal-block">
                <p className="text-xs font-mono text-[#E09F3E]">
                  05. Start a Project
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F3F1EC]">
                  Commission your next flagship experience.
                </h2>
                <p className="text-base leading-relaxed text-[#9C9A95]">
                  We accept three new flagship engagements per quarter so senior
                  principals stay hands-on from initial thesis through launch.
                  Tell us what you are building and our partners will reply
                  within 24 hours.
                </p>
                <div className="pt-4 space-y-2 text-sm text-[#C4C1BA]">
                  <p>Direct Partner Desk: studio@nuvique.design</p>
                  <p>Q2 / Q3 Availability: 2 Partner Slots Open</p>
                </div>
              </div>

              <div className="lg:col-span-7 reveal-block">
                {formSubmitted ? (
                  <div className="p-8 sm:p-10 rounded-xl bg-[#111115] border border-white/12 space-y-6">
                    <div className="w-12 h-12 rounded-lg bg-[#E09F3E]/15 border border-[#E09F3E]/40 flex items-center justify-center text-[#E09F3E]">
                      <Check size={22} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-semibold text-[#F3F1EC]">
                        Discovery brief received, {formName}.
                      </h3>
                      <p className="text-sm leading-relaxed text-[#9C9A95]">
                        We have logged your{' '}
                        <span className="text-[#F3F1EC]">{formScope}</span>{' '}
                        inquiry ({formBudget}) and sent a confirmation note to{' '}
                        <span className="text-[#F3F1EC]">{formEmail}</span>. A
                        partner from our nearest studio will follow up within
                        one business day.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(false);
                        setFormName('');
                        setFormEmail('');
                        setFormNotes('');
                      }}
                      className="px-5 py-2.5 text-sm font-medium text-[#F3F1EC] border border-white/15 hover:border-[#E09F3E] rounded-lg transition-colors cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleFormSubmit}
                    noValidate
                    className="p-6 sm:p-10 rounded-xl bg-[#111115] border border-white/10 space-y-7"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label
                          htmlFor="inquiry-name"
                          className="block text-xs font-medium text-[#C4C1BA]"
                        >
                          Your Name
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="Clara Vance"
                          required
                          className="w-full px-4 py-3 text-sm text-[#F3F1EC] placeholder-[#6B6964] bg-[#08080A] border border-white/12 rounded-lg focus:border-[#E09F3E] focus:outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="inquiry-email"
                          className="block text-xs font-medium text-[#C4C1BA]"
                        >
                          Work Email
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          value={formEmail}
                          onChange={(e) => setFormEmail(e.target.value)}
                          placeholder="clara@company.com"
                          required
                          className="w-full px-4 py-3 text-sm text-[#F3F1EC] placeholder-[#6B6964] bg-[#08080A] border border-white/12 rounded-lg focus:border-[#E09F3E] focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Scope Selector */}
                    <div className="space-y-2.5">
                      <span className="block text-xs font-medium text-[#C4C1BA]">
                        Primary Focus
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {SCOPE_OPTIONS.map((scope) => {
                          const selected = formScope === scope;
                          return (
                            <button
                              key={scope}
                              type="button"
                              onClick={() => setFormScope(scope)}
                              className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                selected
                                  ? 'bg-[#F3F1EC] text-[#08080A] border-[#F3F1EC]'
                                  : 'bg-[#08080A] text-[#9C9A95] border-white/12 hover:text-[#F3F1EC]'
                              }`}
                            >
                              {scope}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Budget Tier Selector */}
                    <div className="space-y-2.5">
                      <span className="block text-xs font-medium text-[#C4C1BA]">
                        Estimated Investment
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {BUDGET_TIERS.map((tier) => {
                          const selected = formBudget === tier;
                          return (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => setFormBudget(tier)}
                              className={`px-4 py-2 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                                selected
                                  ? 'bg-[#E09F3E] text-[#08080A] border-[#E09F3E]'
                                  : 'bg-[#08080A] text-[#9C9A95] border-white/12 hover:text-[#F3F1EC]'
                              }`}
                            >
                              {tier}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="inquiry-notes"
                        className="block text-xs font-medium text-[#C4C1BA]"
                      >
                        Project Context & Timeline
                      </label>
                      <textarea
                        id="inquiry-notes"
                        rows={4}
                        value={formNotes}
                        onChange={(e) => setFormNotes(e.target.value)}
                        placeholder="Share launch window, goals, or existing links..."
                        className="w-full px-4 py-3 text-sm text-[#F3F1EC] placeholder-[#6B6964] bg-[#08080A] border border-white/12 rounded-lg focus:border-[#E09F3E] focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[#F87171]"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      <span className="text-xs text-[#9C9A95]">
                        NDA available prior to technical scoping.
                      </span>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#08080A] bg-[#E09F3E] hover:bg-[#F3F1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Send Project Brief</span>
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. FAT EDITORIAL AGENCY FOOTER */}
      <footer className="bg-[#060608] pt-16 pb-12">
        <div className="mx-auto max-w-[1380px] px-6 lg:px-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-display text-2xl font-semibold tracking-tight text-[#F3F1EC]">
                Nuvique
              </span>
              <p className="text-sm text-[#9C9A95] max-w-sm leading-relaxed">
                Independent digital experience agency crafting WebGL spatial
                interfaces, brand architectures, and high-velocity products.
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-mono text-[#9C9A95] mb-4">
                Global Studios — Local Time
              </p>
              <StudioClock />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#9C9A95]">
            <p>© 2026 Nuvique Studio Inc. All rights reserved.</p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection('work')}
                className="hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Work
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('capabilities')}
                className="hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Capabilities
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('process')}
                className="hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Process
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('studio')}
                className="hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Studio
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="hover:text-[#F3F1EC] transition-colors cursor-pointer"
              >
                Contact
              </button>
            </div>
          </div>
        </div>
      </footer>

      <CaseStudyModal
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onInquireSimilar={handleInquireSimilar}
      />
    </div>
  );
}
