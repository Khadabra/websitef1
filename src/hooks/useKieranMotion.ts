import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let pluginRegistered = false;
export function ensureGsapScrollTrigger() {
  if (!pluginRegistered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    pluginRegistered = true;
  }
}

export const KIERAN_EASE = 'power3.inOut';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useSmoothScroll(
  enabled: boolean,
  onProgress?: (progress: number) => void
) {
  const reduced = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef(0);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    ensureGsapScrollTrigger();

    const pushProgress = (scrollY: number, limitVal?: number) => {
      const limit =
        limitVal && limitVal > 0
          ? limitVal
          : Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / limit));
      progressRef.current = p;
      onProgressRef.current?.(p);
    };

    if (!enabled || reduced || typeof window === 'undefined') {
      const handleScroll = () => pushProgress(window.scrollY);
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll, limit }) => {
      ScrollTrigger.update();
      pushProgress(scroll, limit);
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(500, 33);
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true, force: true });
    pushProgress(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled, reduced]);

  const resetScrollImmediate = useCallback(() => {
    window.scrollTo(0, 0);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    }
    progressRef.current = 0;
    onProgressRef.current?.(0);
  }, []);

  const scrollTo = useCallback(
    (target: string | number) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.1 });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      } else {
        window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
      }
    },
    [reduced]
  );

  const setPaused = useCallback((paused: boolean) => {
    if (lenisRef.current) {
      if (paused) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  }, []);

  return { scrollProgressRef: progressRef, scrollTo, setPaused, resetScrollImmediate };
}

export function useScrollChoreography(depKey: string) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return;
    ensureGsapScrollTrigger();

    const cleanups: Array<() => void> = [];
    const hasFinePointer =
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        const dir = el.dataset.reveal || 'up';
        const delay = parseFloat(el.dataset.revealDelay || '0');
        const fromOffset =
          dir === 'left'
            ? { x: -48 }
            : dir === 'right'
              ? { x: 48 }
              : dir === 'scale'
                ? { scale: 0.94 }
                : { y: 42 };
        gsap.fromTo(
          el,
          { opacity: 0, ...fromOffset },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.95,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const items = group.querySelectorAll('[data-reveal-item]');
        if (!items.length) return;
        const isFade = group.dataset.revealGroup === 'fade';
        gsap.fromTo(
          items,
          { opacity: 0, ...(isFade ? { scale: 0.95 } : { y: 40 }) },
          {
            opacity: 1,
            scale: 1,
            ...(isFade ? {} : { y: 0 }),
            duration: 0.85,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-clip-reveal]').forEach((el) => {
        const img = el.querySelector('img');
        const delay = parseFloat(el.dataset.revealDelay || '0');
        const tl = gsap.timeline({
          delay,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
        tl.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.05,
            ease: 'power4.inOut',
            clearProps: 'clipPath',
          },
          0
        );
        if (img) {
          tl.fromTo(img, { scale: 1.24 }, { scale: 1, duration: 1.45, ease: 'power3.out' }, 0);
        }
      });

      // Lenis already eases scroll position, so scrub: true locks parallax 1:1 without rubbery double-lag
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const factor = parseFloat(el.dataset.parallax || '0.1');
        const triggerEl = el.closest('section') ?? el;
        gsap.fromTo(
          el,
          { yPercent: factor * 100 },
          {
            yPercent: -factor * 100,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-scroll-zoom]').forEach((el) => {
        const fromScale = parseFloat(el.dataset.scrollZoom || '0.92');
        const triggerEl = el.closest('section') ?? el;
        gsap.fromTo(
          el,
          { scale: fromScale },
          {
            scale: 1.03,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-line]').forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1.1,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-countup]').forEach((el) => {
        const targetVal = parseFloat(el.dataset.value || '0');
        if (!Number.isFinite(targetVal)) return;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const counter = { v: 0 };
        el.textContent = `${prefix}0${suffix}`;
        gsap.to(counter, {
          v: targetVal,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(counter.v)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = `${prefix}${targetVal}${suffix}`;
          },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    });

    if (hasFinePointer) {
      document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
        const qRx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
        const qRy = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
        gsap.set(el, { transformPerspective: 900 });
        const onMove = (e: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          const u = (e.clientX - rect.left) / rect.width;
          const v = (e.clientY - rect.top) / rect.height;
          qRy((u - 0.5) * 12);
          qRx(-(v - 0.5) * 12);
          el.style.setProperty('--gx', `${(u * 100).toFixed(1)}%`);
          el.style.setProperty('--gy', `${(v * 100).toFixed(1)}%`);
        };
        const onLeave = () => {
          qRx(0);
          qRy(0);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          gsap.set(el, { rotationX: 0, rotationY: 0 });
        });
      });

      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
        const qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          qx((e.clientX - (rect.left + rect.width / 2)) * 0.28);
          qy((e.clientY - (rect.top + rect.height / 2)) * 0.4);
        };
        const onLeave = () => {
          qx(0);
          qy(0);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          gsap.set(el, { x: 0, y: 0 });
        });
      });

      document.querySelectorAll<HTMLElement>('[data-depth-scene]').forEach((scene) => {
        const nodes = Array.from(scene.querySelectorAll<HTMLElement>('[data-depth]'));
        const tracks = nodes.map((node) => ({
          qx: gsap.quickTo(node, 'x', { duration: 0.9, ease: 'power3.out' }),
          qr: gsap.quickTo(node, 'rotation', { duration: 0.9, ease: 'power3.out' }),
          depth: parseFloat(node.dataset.depth || '1'),
        }));
        const onMove = (e: PointerEvent) => {
          const rect = scene.getBoundingClientRect();
          const nx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
          tracks.forEach(({ qx, qr, depth }) => {
            qx(nx * 46 * depth);
            qr(nx * 2.2 * depth);
          });
        };
        const onLeave = () => {
          tracks.forEach(({ qx, qr }) => {
            qx(0);
            qr(0);
          });
        };
        scene.addEventListener('pointermove', onMove);
        scene.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          scene.removeEventListener('pointermove', onMove);
          scene.removeEventListener('pointerleave', onLeave);
          nodes.forEach((n) => gsap.set(n, { x: 0, rotation: 0 }));
        });
      });
    }

    let refreshTimer = 0;
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };

    const mainEl = document.getElementById('main-content');
    const resizeObs =
      mainEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleRefresh())
        : null;
    if (mainEl && resizeObs) resizeObs.observe(mainEl);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    window.addEventListener('load', scheduleRefresh);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(refreshTimer);
      resizeObs?.disconnect();
      window.removeEventListener('load', scheduleRefresh);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [depKey, reduced]);
}
