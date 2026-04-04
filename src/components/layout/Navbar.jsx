'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '../../lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const Navbar = () => {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
      try {
        const { data: prof, error: profError } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', user.id)
          .single();
        
        if (profError) {
          console.warn('[Navbar] Profile fetch error (expected if table is empty):', profError.message);
          setProfile(null);
        } else {
          setProfile(prof);
        }
      } catch (err) {
        console.error('[Navbar] Unexpected error loading profile:', err);
        setProfile(null);
      }
      }
    };
    loadUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const displayName = profile?.username || user?.email?.split('@')[0] || '';

  const navLinks = [
    { label: 'The Experience', href: '#demo' },
    { label: 'Mentors', href: '#mentors' },
    { label: 'Architecture', href: '#architecture' },
  ];

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled ? 'py-3 border-b border-white/[0.06]' : 'py-5 border-b border-transparent'
      }`}
      style={{ background: scrolled ? 'rgba(4,4,8,0.85)' : 'transparent', backdropFilter: scrolled ? 'blur(20px) saturate(1.5)' : 'none' }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative w-8 h-8 flex items-center justify-center">
            <motion.div
              className="absolute inset-0 rounded-full border border-amber-500/50"
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          </div>
          <span className="font-display font-bold text-[17px] text-white tracking-wide group-hover:text-amber-300 transition-colors duration-300">
            KAIROS
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map(({ label, href }) => (
            <a key={label} href={href}
              className="relative text-[13px] font-medium text-white/45 hover:text-white transition-colors duration-200 group">
              {label}
              <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-amber-400/60 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full" />
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {/* Dashboard link */}
              <Link href="/dashboard"
                className="flex items-center gap-2 text-[13px] font-medium text-white/50 hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/8">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                </svg>
                Dashboard
              </Link>

              {/* User avatar + name */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/8 bg-white/3">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                  style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>
                  {displayName?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-white/60 text-[13px] font-medium">{displayName}</span>
              </div>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                className="text-[13px] font-medium text-white/30 hover:text-white/60 transition-colors px-3 py-2 rounded-xl hover:bg-white/5">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/sign-in"
                className="text-[13px] font-semibold text-white/40 hover:text-white/80 transition-colors px-4 py-2 rounded-xl hover:bg-white/5">
                Log In
              </Link>
              <Link href="/sign-up"
                className="relative group px-5 py-2.5 rounded-xl text-[13px] font-bold text-black overflow-hidden transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', boxShadow: '0 0 20px rgba(245,158,11,0.3)' }}>
                <span className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-in-out" />
                <span className="relative">Start Session</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="md:hidden flex flex-col gap-1.5 p-1" onClick={() => setMobileOpen(v => !v)}>
          <span className={`block w-5 h-0.5 bg-white/60 rounded transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white/60 rounded transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white/60 rounded transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-white/5"
            style={{ background: 'rgba(4,4,8,0.96)', backdropFilter: 'blur(20px)' }}
          >
            <div className="flex flex-col gap-1 p-4">
              {navLinks.map(({ label, href }) => (
                <a key={label} href={href} onClick={() => setMobileOpen(false)}
                  className="text-sm text-white/50 hover:text-white px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                  {label}
                </a>
              ))}
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}
                    className="text-sm text-white/50 hover:text-white px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                    Dashboard
                  </Link>
                  <button onClick={() => { handleSignOut(); setMobileOpen(false); }}
                    className="mt-2 px-5 py-3 rounded-xl text-sm font-bold text-white/50 border border-white/10 hover:text-white transition-colors">
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/sign-in" onClick={() => setMobileOpen(false)}
                    className="text-sm text-white/50 hover:text-white px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
                    Log In
                  </Link>
                  <Link href="/sign-up" onClick={() => setMobileOpen(false)}
                    className="mt-2 px-5 py-3 rounded-xl text-sm font-bold text-black text-center"
                    style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }}>
                    Start Session
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
