'use client';
import React from 'react';
import { motion } from 'framer-motion';

const comparisons = [
  { feature: "Pushback & Challenge", kairos: "Always (Structurally Enforced)", chatgpt: "Rarely (Trained to agree)" },
  { feature: "Persona Depth", kairos: "Primary Source Epistemology", chatgpt: "Soft prompt instruction" },
  { feature: "Interaction Mode", kairos: "Live Two-Way Voice", chatgpt: "Text-first / Limited voice" },
  { feature: "Hallucination Protection", kairos: "Local Embedding Schema Guard", chatgpt: "None" },
  { feature: "Longitudinal Memory", kairos: "Tracks cognitive flaws over time", chatgpt: "Forgets on new session" }
];

export const ComparisonTable = () => {
  return (
    <section className="py-24 bg-bg-primary">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-display font-medium text-white mb-4">Why This Wins</h2>
          <p className="text-xl text-text-secondary">Kairos vs General LLM Roleplay</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="border border-white/10 rounded-3xl overflow-hidden bg-bg-secondary/30 backdrop-blur-sm"
        >
          <div className="grid grid-cols-3 bg-white/5 border-b border-white/10 p-6">
            <div className="text-text-secondary font-medium uppercase tracking-wider text-sm">Feature</div>
            <div className="text-accent font-display font-bold text-lg">Kairos</div>
            <div className="text-white/50 font-display font-medium text-lg">ChatGPT Roleplay</div>
          </div>
          
          <div className="divide-y divide-white/5">
            {comparisons.map((row, index) => (
              <div key={index} className="grid grid-cols-3 p-6 items-center hover:bg-white/[0.02] transition-colors">
                <div className="text-white font-medium pr-4">{row.feature}</div>
                <div className="flex items-center gap-2">
                   <span className="text-accent">✓</span>
                   <span className="text-white">{row.kairos}</span>
                </div>
                <div className="flex items-center gap-2 opacity-60">
                   <span className="text-red-400">✕</span>
                   <span className="text-text-secondary">{row.chatgpt}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
