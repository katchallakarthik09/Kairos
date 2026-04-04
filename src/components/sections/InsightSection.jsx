'use client';
import React from 'react';
import { motion } from 'framer-motion';

export const InsightSection = () => {
  return (
    <section className="py-24 bg-[#0A0A0B] relative flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-accent/5 via-transparent to-transparent pointer-events-none" />
      <div className="container mx-auto px-6 relative z-10">
        
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="w-full relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-accent/50 to-amber-700/50 rounded-3xl blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
            <div className="bg-bg-secondary/80 backdrop-blur-xl border border-white/10 p-12 md:p-20 rounded-3xl relative">
              <span className="absolute top-8 left-1/2 -translate-x-1/2 text-xs font-bold tracking-widest text-accent uppercase">Session Insight Card</span>
              
              <h3 className="text-3xl md:text-5xl font-serif text-white italic mt-6 leading-tight">
                "You’re not stuck.<br />You’re avoiding clarity."
              </h3>
              
              <div className="mt-12 flex justify-center">
                 <p className="text-sm text-text-secondary max-w-sm">
                   Every session ends with three sharp lines written in the mentor's voice, distilling what the conversation actually revealed—not what you said, but what your answers showed.
                 </p>
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
};
