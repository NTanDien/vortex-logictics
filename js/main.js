/**
 * VORTEX / LOGISTICS — Editorial Scrollytelling & Multi-Scene Orchestrator
 * Coordinates Preloader, Lenis Smooth Scroll, GSAP 3 + ScrollTrigger,
 * Dark <-> Porcelain Light zone transitions, Liquid/Dot/Halftone canvases,
 * Gallery Split Showcase, 3D Exploded Container, SVG Journey & Port Clocks.
 */
(function (global) {
  'use strict';

  const CORRIDOR_META = {
    'SGN-RTM': {
      code: 'VTX-01 // SGN → RTM',
      meta: 'AIS LIVE • -18.4°C REEFER',
      video: 'https://assets.mixkit.co/videos/35347/35347-720.mp4',
      poster: 'https://images.unsplash.com/photo-1745147878224-2633491d3c07?auto=format&fit=crop&w=1400&q=80',
    },
    'SGN-LAX': {
      code: 'VTX-02 // SGN → LAX',
      meta: 'ADS-B LIVE • NEXT-FLIGHT-OUT',
      video: 'https://assets.mixkit.co/videos/4007/4007-720.mp4',
      poster: 'https://images.unsplash.com/photo-1773212938213-cef406a2dec0?auto=format&fit=crop&w=1400&q=80',
    },
    'HPH-SIN': {
      code: 'VTX-03 // HPH → SIN',
      meta: 'GPS E-SEAL • SEA-ROAD',
      video: 'https://assets.mixkit.co/videos/28787/28787-720.mp4',
      poster: 'https://images.unsplash.com/photo-1473445730015-841f29a9490b?auto=format&fit=crop&w=1400&q=80',
    },
    'SGN-NRT': {
      code: 'VTX-04 // SGN → NRT',
      meta: 'GDP PHARMA • 2°C – 8°C',
      video: 'https://assets.mixkit.co/videos/35869/35869-720.mp4',
      poster: 'https://images.unsplash.com/photo-1644079446600-219068676743?auto=format&fit=crop&w=1400&q=80',
    },
  };

  const TERMINAL_FEEDS = [
    {
      label: 'Cầu cảng container quốc tế',
      video: 'https://assets.mixkit.co/videos/30090/30090-720.mp4',
      poster: 'https://images.unsplash.com/photo-1745147878224-2633491d3c07?auto=format&fit=crop&w=1800&q=92',
    },
    {
      label: 'Bãi container tự động ban đêm',
      video: 'https://assets.mixkit.co/videos/36318/36318-720.mp4',
      poster: 'https://images.unsplash.com/photo-1644079446600-219068676743?auto=format&fit=crop&w=1800&q=92',
    },
    {
      label: 'Cẩu giàn bốc xếp container lên tàu',
      video: 'https://assets.mixkit.co/videos/4450/4450-720.mp4',
      poster: 'https://images.unsplash.com/photo-1745147878224-2633491d3c07?auto=format&fit=crop&w=1800&q=92',
    },
    {
      label: 'Xe đầu kéo & điều phối cửa kho',
      video: 'https://assets.mixkit.co/videos/23011/23011-720.mp4',
      poster: 'https://images.unsplash.com/photo-1473445730015-841f29a9490b?auto=format&fit=crop&w=1800&q=92',
    },
  ];

  function createVideoSwitcher(videoEl, initialUrl) {
    if (!videoEl) return () => {};
    videoEl.dataset.activeUrl = initialUrl || '';
    const clearSwitch = () => videoEl.classList.remove('is-switching');
    videoEl.addEventListener('canplay', clearSwitch);
    videoEl.addEventListener('loadeddata', clearSwitch);
    videoEl.addEventListener('error', clearSwitch);
    videoEl.play().catch(() => {});

    return (url, poster) => {
      if (!url || videoEl.dataset.activeUrl === url) return;
      videoEl.dataset.activeUrl = url;
      videoEl.classList.add('is-switching');
      if (poster) videoEl.poster = poster;
      videoEl.src = url;
      videoEl.load();
      videoEl.play().catch(clearSwitch);
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const App = global.VortexApp || {};

    // 1. Core Interactive Modules & Canvases
    const toast = new App.ToastNotifier(document.getElementById('toastStack'));
    const networkCanvas = new App.FreightNetworkCanvas(document.getElementById('networkCanvas'));
    const liquidBanner = App.LiquidWordmarkCanvas
      ? new App.LiquidWordmarkCanvas(document.getElementById('liquidWordmarkCanvas'))
      : null;

    let lenis = null;
    const toggleModalScrollLock = (isOpen) => {
      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    const trackingManager = new App.TrackingManager(toast, toggleModalScrollLock);
    const quoteSystem = new App.RateEstimatorAndSignature(toast);

    App.instances = {
      toast,
      networkCanvas,
      liquidBanner,
      trackingManager,
      quoteSystem,
    };

    // 2. Corridor Ledger & Real Port Operations / Footer Video Binding
    initCorridorLedger();
    initRealTerminalInspector();
    const footerVideo = document.getElementById('footerCinemaVideo');
    if (footerVideo) footerVideo.play().catch(() => {});

    // 3. Live Port Clocks
    initPortClocks();

    // 4. Navigation & Mobile Drawer
    initNavigation(() => lenis);

    // 6. Split Manifesto Words
    splitManifestoWords();

    // 7. Lenis + GSAP Init
    const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
    const hasLenis = typeof Lenis !== 'undefined';

    if (hasGsap) {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (hasLenis) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      if (hasGsap) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const rafLoop = (time) => {
          lenis.raf(time);
          requestAnimationFrame(rafLoop);
        };
        requestAnimationFrame(rafLoop);
      }
      lenis.stop();
    }

    // 8. Unified Preloader + Hero Reveal -> Scroll Choreography
    runPreloaderAndHero(
      () => {
        document.body.classList.remove('is-loading');
        if (lenis) lenis.start();
      },
      () => {
        if (hasGsap) {
          initScrollChoreography(() => lenis);
          ScrollTrigger.refresh();
        } else {
          revealFallbackStates();
        }
      }
    );
  });

  /* ------------------------------------------------------------------------
     CORRIDOR LEDGER <-> REAL VESSEL & TRANSIT VIDEO BINDING
     ------------------------------------------------------------------------ */
  function initCorridorLedger() {
    const rows = Array.from(document.querySelectorAll('#corridorLedger .ledger-row'));
    const codeEl = document.getElementById('ledgerActiveCode');
    const metaEl = document.getElementById('ledgerActiveMeta');
    const switchVideo = createVideoSwitcher(
      document.getElementById('corridorVideo'),
      CORRIDOR_META['SGN-RTM'].video
    );
    if (!rows.length) return;

    const activateRow = (row) => {
      const id = row.getAttribute('data-corridor');
      rows.forEach((r) => r.classList.toggle('is-active', r === row));
      const info = CORRIDOR_META[id];
      if (!info) return;

      if (codeEl) codeEl.textContent = info.code;
      if (metaEl) metaEl.textContent = info.meta;
      switchVideo(info.video, info.poster);
    };

    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => activateRow(row));
      row.addEventListener('click', () => activateRow(row));
    });
  }

  /* ------------------------------------------------------------------------
     SCENE 4: REAL PORT OPERATIONS FEED & X-RAY SCANNER FILTER
     ------------------------------------------------------------------------ */
  function initRealTerminalInspector() {
    const viewport = document.getElementById('terminalViewport');
    const videoEl = document.getElementById('specimenVideo');
    const codeEl = document.getElementById('terminalFeedCode');
    const xrayBtn = document.getElementById('xrayToggleBtn');
    const chips = Array.from(document.querySelectorAll('#containerLayerLegend .layer-chip'));
    if (!viewport || !videoEl) return;

    const switchVideo = createVideoSwitcher(videoEl, TERMINAL_FEEDS[0].video);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const idx = parseInt(chip.getAttribute('data-layer') || '0', 10);
        const feed = TERMINAL_FEEDS[idx];
        if (!feed) return;
        chips.forEach((c) => c.classList.toggle('is-active', c === chip));
        if (codeEl) codeEl.textContent = feed.label;
        switchVideo(feed.video, feed.poster);
      });
    });

    if (xrayBtn) {
      xrayBtn.addEventListener('click', () => {
        const active = viewport.classList.toggle('is-xray');
        xrayBtn.textContent = active ? 'CHẾ ĐỘ: X-RAY' : 'CHẾ ĐỘ: TRỰC TIẾP';
      });
    }

    if (window.matchMedia('(pointer: fine)').matches) {
      viewport.addEventListener('mousemove', (e) => {
        const rect = viewport.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        videoEl.style.setProperty('--pan-x', `${(-nx * 14).toFixed(1)}px`);
        videoEl.style.setProperty('--pan-y', `${(-ny * 10).toFixed(1)}px`);
      });
      viewport.addEventListener('mouseleave', () => {
        videoEl.style.setProperty('--pan-x', '0px');
        videoEl.style.setProperty('--pan-y', '0px');
      });
    }
  }

  /* ------------------------------------------------------------------------
     UNIFIED PRELOADER + HERO ENTRANCE
     ------------------------------------------------------------------------ */
  function runPreloaderAndHero(onCurtainLift, onAllDone) {
    const preloader = document.getElementById('preloader');
    const counterEl = document.getElementById('preloaderCounter');
    const barEl = document.getElementById('preloaderBar');
    const statusEl = document.getElementById('preloaderStatus');

    const instantFinish = () => {
      if (counterEl) counterEl.textContent = '100';
      if (barEl) barEl.style.width = '100%';
      if (preloader) preloader.classList.add('is-done');
      onCurtainLift();
      onAllDone();
    };

    if (!preloader) {
      onCurtainLift();
      onAllDone();
      return;
    }

    if (typeof gsap === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      instantFinish();
      return;
    }

    gsap.set('#heroTitle .line-inner', { yPercent: 145 });
    gsap.set('#heroSubtitle, #trackingBar', { opacity: 0, y: 18 });

    const state = { val: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        preloader.classList.add('is-done');
        onAllDone();
      },
    });

    tl.to(state, {
      val: 100,
      duration: 0.85,
      ease: 'power2.inOut',
      onUpdate: () => {
        const pct = Math.round(state.val);
        if (counterEl) counterEl.textContent = String(pct).padStart(2, '0');
        if (barEl) barEl.style.width = `${pct}%`;
        if (statusEl) {
          if (pct > 75) statusEl.textContent = 'READY';
          else if (pct > 35) statusEl.textContent = 'CALIBRATING NODES';
        }
      },
    })
      .to(
        preloader,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.72,
          ease: 'power4.inOut',
          onComplete: () => {
            preloader.classList.add('is-done');
            onCurtainLift();
          },
        },
        '+=0.05'
      )
      .fromTo(
        '#heroTitle .line-inner',
        { yPercent: 145 },
        { yPercent: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out' },
        '-=0.42'
      )
      .fromTo(
        '#heroSubtitle',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
        '-=0.55'
      )
      .fromTo(
        '#trackingBar',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
        '-=0.55'
      );
  }

  /* ------------------------------------------------------------------------
     SCROLL CHOREOGRAPHY (DARK <-> PORCELAIN LIGHT MULTI-SCENE TRANSITIONS)
     ------------------------------------------------------------------------ */
  function initScrollChoreography(getLenis) {
    const navbar = document.getElementById('navbar');
    const lightZone = document.getElementById('lightZone');
    const quoteZone = document.getElementById('quote');

    // Navbar scrolled glass
    ScrollTrigger.create({
      start: 40,
      end: 'max',
      onToggle: (self) => {
        if (navbar) navbar.classList.toggle('is-scrolled', self.isActive);
      },
    });

    // Navbar adaptive contrast across both Light Zones (#lightZone and #quote)
    let inZone1 = false;
    let inZone2 = false;
    const syncNavContrast = () => {
      if (navbar) navbar.classList.toggle('is-light-theme', inZone1 || inZone2);
    };

    if (lightZone) {
      ScrollTrigger.create({
        trigger: lightZone,
        start: 'top 64px',
        end: 'bottom 64px',
        onToggle: (self) => {
          inZone1 = self.isActive;
          syncNavContrast();
        },
      });
    }

    if (quoteZone) {
      ScrollTrigger.create({
        trigger: quoteZone,
        start: 'top 64px',
        end: 'bottom 64px',
        onToggle: (self) => {
          inZone2 = self.isActive;
          syncNavContrast();
        },
      });
    }

    // Smooth Canvas Background Transitions (#09090B <-> #F5F5F3)
    const setCanvasLightness = (ratio) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      const color = gsap.utils.interpolate('#09090B', '#F5F5F3', clamped);
      document.body.style.backgroundColor = color;
      document.documentElement.style.backgroundColor = color;
    };

    // Enter Light Zone (Scene 1 -> Scene 2)
    ScrollTrigger.create({
      trigger: '#manifesto',
      start: 'top 95%',
      end: 'top 40%',
      scrub: true,
      onUpdate: (self) => setCanvasLightness(self.progress),
      onLeaveBack: () => setCanvasLightness(0),
      onLeave: () => setCanvasLightness(1),
    });

    // Return to Obsidian (Scene 3 -> Scene 4)
    ScrollTrigger.create({
      trigger: '#journey',
      start: 'top 92%',
      end: 'top 38%',
      scrub: true,
      onUpdate: (self) => setCanvasLightness(1 - self.progress),
      onLeaveBack: () => setCanvasLightness(1),
      onLeave: () => setCanvasLightness(0),
    });

    // Scene 2: Word-by-word Manifesto Scrub
    const words = document.querySelectorAll('#manifestoText .manifesto-word');
    if (words.length) {
      gsap.to(words, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: '#manifestoText',
          start: 'top 82%',
          end: 'bottom 58%',
          scrub: 1,
        },
      });
    }

    // Scene 2: KPI Count-Up
    const kpiNumbers = document.querySelectorAll('.kpi-number[data-target]');
    if (kpiNumbers.length) {
      ScrollTrigger.create({
        trigger: '#kpiGrid',
        start: 'top 84%',
        once: true,
        onEnter: () => {
          kpiNumbers.forEach((el) => {
            const target = parseFloat(el.getAttribute('data-target') || '0');
            const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const counter = { val: 0 };
            gsap.to(counter, {
              val: target,
              duration: 1.4,
              ease: 'power3.out',
              onUpdate: () => {
                el.textContent = `${counter.val.toFixed(decimals)}${suffix}`;
              },
            });
          });
        },
      });
    }

    // Scene 3: Gallery Split Showcase
    initServicesShowcase(getLenis);

    // Scene 4: SVG Path Drawing + Subtle Optical Depth on Live Port Video
    initJourneySvgScrollytelling();
    const specimenVideo = document.getElementById('specimenVideo');
    if (specimenVideo) {
      gsap.fromTo(
        specimenVideo,
        { '--opt-scale': 1.08 },
        {
          '--opt-scale': 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: '#container3dStage',
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: true,
          },
        }
      );
    }

    // Scene 5: Bento Gallery Parallax & Reveal
    gsap.utils.toArray('.bento-card').forEach((card, i) => {
      gsap.from(card, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        delay: (i % 3) * 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true,
        },
      });

      const img = card.querySelector('.bento-card__media img');
      const shift = parseFloat(card.getAttribute('data-parallax') || '0');
      if (img && shift) {
        gsap.fromTo(
          img,
          { y: -shift, scale: 1.08 },
          {
            y: shift,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    });

    // Scene 7: Footer Night Terminal Parallax
    const footerVideo = document.getElementById('footerCinemaVideo');
    if (footerVideo) {
      gsap.fromTo(
        footerVideo,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '#footerCinemaWrap',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );
    }
  }

  /* ------------------------------------------------------------------------
     SCENE 3: EDITORIAL GALLERY SPLIT SHOWCASE
     ------------------------------------------------------------------------ */
  function initServicesShowcase(getLenis) {
    const stage = document.getElementById('servicesStage');
    const items = Array.from(document.querySelectorAll('.service-item'));
    const medias = Array.from(document.querySelectorAll('.service-media'));
    const thumbs = Array.from(document.querySelectorAll('.service-thumb'));
    const progressFill = document.getElementById('servicesProgressFill');

    if (!stage || !items.length || !medias.length) return;

    const setActiveIndex = (idx) => {
      items.forEach((item, i) => item.classList.toggle('is-active', i === idx));
      medias.forEach((media, i) => media.classList.toggle('is-active', i === idx));
      thumbs.forEach((thumb, i) => thumb.classList.toggle('is-active', i === idx));
    };

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      medias.forEach((m, idx) => {
        gsap.set(m, {
          clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
          zIndex: idx + 1,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 96px',
          end: '+=2000',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const activeIdx = Math.min(3, Math.floor(p * 3.99));
            setActiveIndex(activeIdx);
            if (progressFill) {
              progressFill.style.width = `${25 + p * 75}%`;
            }
          },
        },
      });

      tl.to(medias[1], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'none' })
        .to(medias[2], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'none' })
        .to(medias[3], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'none' });

      const jumpToIndex = (idx) => {
        const st = tl.scrollTrigger;
        if (!st) return;
        const targetScroll = st.start + (st.end - st.start) * (idx / 3);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(targetScroll, { duration: 0.9 });
        else window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      };

      const itemHandlers = items.map((item, idx) => {
        const fn = () => jumpToIndex(idx);
        item.addEventListener('click', fn);
        return { el: item, fn };
      });
      const thumbHandlers = thumbs.map((thumb, idx) => {
        const fn = () => jumpToIndex(idx);
        thumb.addEventListener('click', fn);
        return { el: thumb, fn };
      });

      return () => {
        itemHandlers.concat(thumbHandlers).forEach(({ el, fn }) => el.removeEventListener('click', fn));
      };
    });

    mm.add('(max-width: 768px)', () => {
      items.forEach((item) => {
        item.classList.add('is-active');
        gsap.from(item, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: { trigger: item, start: 'top 88%', once: true },
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     SCENE 4: SVG PATH DRAWING THROUGH 5 STATIONS
     ------------------------------------------------------------------------ */
  function initJourneySvgScrollytelling() {
    const timeline = document.getElementById('journeyTimeline');
    const svg = document.getElementById('journeySvg');
    const pathBg = document.getElementById('journeyPathBg');
    const pathDraw = document.getElementById('journeyPathDraw');
    const steps = Array.from(document.querySelectorAll('.journey-step'));

    if (!timeline || !svg || !pathBg || !pathDraw || !steps.length) return;

    let pathLength = 0;
    let nodeRatios = [];

    const updateGeometry = () => {
      const containerRect = timeline.getBoundingClientRect();
      if (!containerRect.width || !containerRect.height) return;

      svg.setAttribute('viewBox', `0 0 ${containerRect.width} ${containerRect.height}`);

      const points = steps.map((step) => {
        const node = step.querySelector('.journey-node');
        const r = node.getBoundingClientRect();
        return {
          x: r.left - containerRect.left + r.width / 2,
          y: r.top - containerRect.top + r.height / 2,
        };
      });

      if (points.length < 2) return;

      let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const midY = (p0.y + p1.y) * 0.5;
        d += ` C ${p0.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${midY.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }

      pathBg.setAttribute('d', d);
      pathDraw.setAttribute('d', d);

      pathLength = pathDraw.getTotalLength();
      pathDraw.style.strokeDasharray = `${pathLength}`;
      pathDraw.style.strokeDashoffset = `${pathLength}`;

      const firstY = points[0].y;
      const spanY = Math.max(1, points[points.length - 1].y - firstY);
      nodeRatios = points.map((pt) => (pt.y - firstY) / spanY);
    };

    updateGeometry();
    window.addEventListener('resize', updateGeometry, { passive: true });
    ScrollTrigger.addEventListener('refreshInit', updateGeometry);

    ScrollTrigger.create({
      trigger: timeline,
      start: 'top 68%',
      end: 'bottom 68%',
      scrub: 1,
      onUpdate: (self) => {
        if (!pathLength) updateGeometry();
        const p = self.progress;
        pathDraw.style.strokeDashoffset = `${pathLength * (1 - p)}`;

        steps.forEach((step, idx) => {
          const threshold = (nodeRatios[idx] || 0) * 0.94;
          step.classList.toggle('is-lit', p >= threshold);
        });
      },
    });
  }

  /* ------------------------------------------------------------------------
     UTILITIES
     ------------------------------------------------------------------------ */
  function splitManifestoWords() {
    const el = document.getElementById('manifestoText');
    if (!el) return;
    const tokens = el.textContent.trim().replace(/\s+/g, ' ').split(' ');
    el.innerHTML = tokens.map((word) => `<span class="manifesto-word">${word}</span>`).join(' ');
  }

  function initPortClocks() {
    const clockEls = Array.from(document.querySelectorAll('[data-clock-tz]'));
    if (!clockEls.length) return;

    const formatters = clockEls.map((el) => ({
      el,
      fmt: new Intl.DateTimeFormat('en-GB', {
        timeZone: el.getAttribute('data-clock-tz'),
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }),
    }));

    const tick = () => {
      const now = new Date();
      formatters.forEach(({ el, fmt }) => {
        el.textContent = fmt.format(now);
      });
    };

    tick();
    setInterval(tick, 1000);
  }

  function initNavigation(getLenis) {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const drawer = document.getElementById('mobileDrawer');

    const closeDrawer = () => {
      if (!drawer || !toggleBtn) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    };

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const opening = !drawer.classList.contains('is-open');
        drawer.classList.toggle('is-open', opening);
        drawer.setAttribute('aria-hidden', String(!opening));
        toggleBtn.classList.toggle('is-open', opening);
        toggleBtn.setAttribute('aria-expanded', String(opening));
      });
    }

    document.querySelectorAll('[data-scroll-to]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const selector = link.getAttribute('data-scroll-to');
        const target = selector ? document.querySelector(selector) : null;
        if (!target) return;

        e.preventDefault();
        closeDrawer();

        const lenis = getLenis();
        const offset = selector === '#trackingBar' ? -140 : -64;
        if (lenis) {
          lenis.scrollTo(target, { offset, duration: 1.05 });
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }

  function revealFallbackStates() {
    document.querySelectorAll('.manifesto-word').forEach((w) => {
      w.style.opacity = '1';
    });
    document.querySelectorAll('.journey-step').forEach((s) => {
      s.classList.add('is-lit');
    });
    document.querySelectorAll('.kpi-number[data-target]').forEach((el) => {
      el.textContent = `${el.getAttribute('data-target') || ''}${el.getAttribute('data-suffix') || ''}`;
    });
  }
})(window);
