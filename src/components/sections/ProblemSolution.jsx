'use client';
import React from 'react';
import { motion } from 'framer-motion';

export const ProblemSolution = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Problem Side */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl font-display font-medium mb-4 text-text-secondary">The Problem:</h2>
              <p className="text-5xl font-display font-medium text-white mb-6">Learning is frozen.</p>
              <p className="text-xl text-text-secondary">
                You've read the books. You've watched the lectures. But none of it talks back. None of it responds to your specific confusion or pushes back on your blind spots. Passive learning creates an illusion of understanding.
              </p>
            </div>
            
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="text-red-400 mt-1">✕</span>
                <span className="text-text-secondary">Standard AI tools are optimized to agree with you and make you feel smart.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 mt-1">✕</span>
                <span className="text-text-secondary">Historical thinkers are trapped in text, unable to challenge your specific, modern context.</span>
              </li>
            </ul>
          </motion.div>

          {/* Solution Side */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="glass-card p-10 border border-accent/20 relative"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
            
            <div className="space-y-8 relative z-10">
              <div>
                <h2 className="text-3xl font-display font-medium mb-4 text-accent">The Solution:</h2>
                <p className="text-4xl font-display font-medium text-white mb-6">Adversarial Mentorship.</p>
                <p className="text-lg text-white/90">
                  Kairos extracts structural reasoning patterns from verified primary sources and encodes them into a deterministic behavioral schema. You interact through live conversation. The mentor pushes back structurally.
                </p>
              </div>

              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <span className="text-accent mt-1">✓</span>
                  <span className="text-white">Structurally enforced persona consistency</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-accent mt-1">✓</span>
                  <span className="text-white">Mandated challenge rate &gt; 60% per session</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-accent mt-1">✓</span>
                  <span className="text-white">Continuous tracking of cognitive blind spots</span>
                </li>
              </ul>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
