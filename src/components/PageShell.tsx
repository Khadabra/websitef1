import { ReactNode, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
    if (reducedMotion || !mainRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
      );
    }, mainRef);

    return () => ctx.revert();
  }, [pathname, reducedMotion]);

  return (
    <div className="flex min-h-screen flex-col bg-[#000000] text-[#F2F4F8]">
      <Navbar />
      <main ref={mainRef} className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
