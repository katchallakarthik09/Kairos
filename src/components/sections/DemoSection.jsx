'use client';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const messages = [
  { sender: 'user', text: "I want to build a startup to disrupt education." },
  { sender: 'mentor', text: "That is not an idea. That is an ego trip. Explain your idea so simply a child understands it, or we have nothing to talk about." }
];

export const DemoSection = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => setStep(1), 1000); // User message appears
    const timer2 = setTimeout(() => setStep(2), 2500); // Mentor typing appears
    const timer3 = setTimeout(() => setStep(3), 4500); // Mentor message appears
    
    // reset loop
    const timer4 = setInterval(() => {
      setStep(0);
      setTimeout(() => setStep(1), 1000);
      setTimeout(() => setStep(2), 2500);
      setTimeout(() => setStep(3), 4500);
    }, 10000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearInterval(timer4);
    };
  }, []);

  return (
    <section id="demo" className="py-24 bg-bg-secondary/30 border-y border-white/5 relative">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-sm font-bold tracking-widest text-accent uppercase mb-3">Live Simulation</h2>
            <h3 className="text-3xl font-display font-medium">No empty validation. Only rigorous logic.</h3>
          </div>

          <div className="glass-card p-4 md:p-8 rounded-3xl min-h-[400px] flex flex-col justify-end md:justify-center">
            <div className="space-y-6">
              <AnimatePresence mode="sync">
                {step >= 1 && (
                  <motion.div
                    key="user-msg"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-end"
                  >
                    <div className="bg-white/10 text-white rounded-2xl rounded-tr-sm px-6 py-4 max-w-[80%]">
                      <p className="text-lg">{messages[0].text}</p>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/50 flex items-center justify-center">
                        <span className="text-accent font-display font-bold">RF</span>
                      </div>
                      <div className="bg-bg-primary text-text-secondary rounded-2xl rounded-tl-sm px-6 py-4 flex items-center gap-1">
                        <motion.span animate={{ opacity: [0,1,0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} className="w-2 h-2 bg-text-secondary rounded-full inline-block"></motion.span>
                        <motion.span animate={{ opacity: [0,1,0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-text-secondary rounded-full inline-block"></motion.span>
                        <motion.span animate={{ opacity: [0,1,0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-text-secondary rounded-full inline-block"></motion.span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step >= 3 && (
                  <motion.div
                    key="mentor-msg"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex gap-4 max-w-[90%]">
                      <div className="w-10 h-10 shrink-0 rounded-full bg-accent/20 border border-accent flex items-center justify-center mt-2 shadow-[0_0_10px_rgba(245,166,35,0.3)]">
                        <span className="text-accent font-display font-bold">RF</span>
                      </div>
                      <div className="bg-bg-primary text-white border border-border rounded-2xl rounded-tl-sm px-6 py-4">
                        <p className="text-lg leading-relaxed">{messages[1].text}</p>
                        <div className="mt-3 flex items-center gap-2 text-xs text-accent">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>Challenge Mode Activated</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
