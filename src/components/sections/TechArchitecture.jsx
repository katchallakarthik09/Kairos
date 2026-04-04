'use client';
import React from 'react';
import { motion } from 'framer-motion';

const steps = [
  { id: 1, title: 'Web Speech API', desc: '~300ms Transcribing' },
  { id: 2, title: 'Behavior Tree', desc: 'Rule-based intent router' },
  { id: 3, title: 'Local LLM', desc: 'Schema + Mistral/LLaMA' },
  { id: 4, title: 'ElevenLabs', desc: 'Mentor Voice Synthesis' },
  { id: 5, title: 'Avatar', desc: 'Lip Sync & Gestures' }
];

export const TechArchitecture = () => {
  return (
    <section id="architecture" className="py-24 bg-bg-primary overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-medium text-white mb-4">Inside the Pipeline</h2>
          <p className="text-xl text-text-secondary">Fully deterministic routing. Not just a system prompt.</p>
        </div>

        <div className="relative py-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-[5.5rem] left-0 right-0 h-0.5 bg-white/10 z-0" />
          
          {steps.map((step, index) => (
            <motion.div 
              key={step.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.15 }}
              className="relative z-10 flex flex-col items-center flex-1 w-full"
            >
              <div className="w-16 h-16 rounded-2xl bg-bg-secondary border border-accent/30 flex items-center justify-center text-accent font-display font-bold text-xl mb-6 shadow-[0_0_15px_rgba(245,166,35,0.15)] group-hover:scale-110 transition-transform">
                0{step.id}
              </div>
              <h4 className="text-white font-medium mb-2 text-center">{step.title}</h4>
              <p className="text-xs text-text-secondary text-center tracking-wider uppercase max-w-[120px]">{step.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-text-secondary inline-flex items-center gap-2 bg-white/5 rounded-full px-6 py-2 border border-white/10">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            Total Perceived Latency: <strong className="text-white">~1.1s</strong>
          </p>
        </div>
      </div>
    </section>
  );
};
