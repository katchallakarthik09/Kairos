'use client';
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';

/* Load 3D logo client-side only (no SSR — Three.js is browser-only) */
const KairosLogo3D = dynamic(
  () => import('../ui/KairosLogo3D').then((m) => m.KairosLogo3D),
  { ssr: false, loading: () => <div style={{ width: 440, height: 440, maxWidth: '90vw', maxHeight: '90vw' }} /> }
);

export const HeroSection = () => {
  const scrollToMentors = () =>
    document.getElementById('mentors')?.scrollIntoView({ behavior: 'smooth' });

  /* ── Star canvas ── */
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let id;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(canvas);
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 0.9 + 0.2,
      o: Math.random() * 0.45 + 0.08,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.014 + 0.004,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(p => {
        p.t += p.s;
        ctx.beginPath();
        ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,245,215,${p.o * (0.5 + 0.5 * Math.sin(p.t))})`;
        ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(id); obs.disconnect(); };
  }, []);

  const mentors = [
    { name: 'Abdul Kalam', img: '/kalam_portrait.png',   color: '#F59E0B' },
    { name: 'Feynman',     img: '/feynman_portrait.png',  color: '#60A5FA' },
    { name: 'Aurelius',    img: '/aurelius_portrait.png', color: '#A78BFA' },
    { name: 'Socrates',    img: '/socrates_portrait.png', color: '#34D399' },
  ];

  return (
    <section
      className="relative overflow-hidden"
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse 90% 60% at 50% 0%, #1a1000 0%, #08070d 55%, #020204 100%)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Star canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />

      {/* Top golden glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none" style={{
        width: 900, height: 400, zIndex: 0,
        background: 'radial-gradient(ellipse at top, rgba(245,158,11,0.14) 0%, transparent 65%)',
      }} />

      {/* Subtle grid floor */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none" style={{ height: '36%', zIndex: 0, opacity: 0.14 }}>
        <div style={{
          position: 'absolute', bottom: 0, left: '-40%', right: '-40%', height: '100%',
          backgroundImage: 'linear-gradient(rgba(245,166,35,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,166,35,0.3) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          transform: 'perspective(450px) rotateX(70deg)',
          transformOrigin: 'bottom center',
          maskImage: 'linear-gradient(to top, black 0%, transparent 72%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, transparent 72%)',
        }} />
      </div>

      {/* ══ CONTENT ══ */}
      <div
        className="relative flex flex-col items-center justify-center text-center px-6 flex-1"
        style={{ zIndex: 10, paddingTop: 80, paddingBottom: 48 }}
      >

        {/* ── 3D LOGO ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <KairosLogo3D size={420} />

          {/* KAIROS wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{ marginTop: '-18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}
          >
            <span
              style={{
                fontSize: 'clamp(2.4rem, 6vw, 4.2rem)',
                fontWeight: 900,
                letterSpacing: '0.28em',
                background: 'linear-gradient(135deg, #fde68a 0%, #f59e0b 35%, #fb923c 65%, #fcd34d 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 28px rgba(245,158,11,0.55))',
                fontFamily: 'Outfit, sans-serif',
                lineHeight: 1,
              }}
            >
              KAIROS
            </span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.32em',
                color: 'rgba(255,255,255,0.28)',
                textTransform: 'uppercase',
              }}
            >
              Adversarial Intellectual Mentorship
            </span>
          </motion.div>
        </motion.div>

        {/* ── SUBTITLE ── */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.7 }}
          style={{
            fontSize: 'clamp(1rem, 2vw, 1.15rem)',
            color: 'rgba(255,255,255,0.48)',
            lineHeight: 1.7,
            maxWidth: 460,
            marginTop: '2rem',
            marginBottom: '2.5rem',
          }}
        >
          Primary source texts. Adversarial dialogue.{' '}
          <strong style={{ color: 'rgba(255,255,255,0.80)', fontWeight: 600 }}>Zero flattery.</strong>
        </motion.p>

        {/* ── CTAs ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '2.5rem' }}
        >
          {/* Primary */}
          <button
            onClick={scrollToMentors}
            className="group relative overflow-hidden rounded-2xl font-bold text-black transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              padding: '14px 36px',
              fontSize: '15px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #f59e0b 100%)',
              boxShadow: '0 0 40px rgba(245,158,11,0.42), 0 4px 20px rgba(0,0,0,0.5)',
            }}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative flex items-center gap-2.5">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/>
                <path d="M19 10a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.93V19H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.07A7 7 0 0 0 19 10z"/>
              </svg>
              Start a Session
            </span>
          </button>

          {/* Secondary */}
          <button
            onClick={scrollToMentors}
            className="rounded-2xl font-semibold transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] backdrop-blur-sm"
            style={{
              padding: '14px 36px',
              fontSize: '15px',
              color: 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.05)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(245,166,35,0.35)';
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.background = 'rgba(245,166,35,0.08)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            }}
          >
            Meet the Faculty →
          </button>
        </motion.div>

        {/* ── Mentor chips ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.6 }}
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.6rem', marginBottom: '2.5rem' }}
        >
          {mentors.map((m, i) => (
            <motion.button
              key={m.name}
              onClick={scrollToMentors}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 14px', borderRadius: 999,
                fontSize: '12px', fontWeight: 600,
                color: m.color,
                border: `1px solid ${m.color}28`,
                background: `${m.color}0c`,
                backdropFilter: 'blur(8px)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = `${m.color}1e`; e.currentTarget.style.borderColor = `${m.color}50`; }}
              onMouseLeave={e => { e.currentTarget.style.background = `${m.color}0c`; e.currentTarget.style.borderColor = `${m.color}28`; }}
            >
              <div style={{ width: 20, height: 20, borderRadius: '50%', overflow: 'hidden', border: `1px solid ${m.color}44`, flexShrink: 0 }}>
                <img src={m.img} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
              </div>
              {m.name}
            </motion.button>
          ))}
        </motion.div>

        {/* Divider */}
        <div style={{ width: 80, height: 1, marginBottom: '1.75rem', background: 'linear-gradient(90deg, transparent, rgba(245,166,35,0.32), transparent)' }} />

        {/* ── Stats ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.7 }}
          style={{ display: 'flex', alignItems: 'stretch' }}
        >
          {[['4', 'Legendary Mentors'], ['∞', 'Conversations'], ['0', 'Empty Validation']].map(([n, l], i) => (
            <div key={l} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '0 28px',
              borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            }}>
              <span style={{ fontSize: 'clamp(1.1rem, 2.2vw, 1.4rem)', fontWeight: 700, color: '#fbbf24', lineHeight: 1 }}>{n}</span>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: 4, whiteSpace: 'nowrap' }}>{l}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: 120, zIndex: 10, background: 'linear-gradient(to top, #040406, transparent)' }} />
    </section>
  );
};
