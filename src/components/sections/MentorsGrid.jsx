'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatSession } from '../ui/ChatSession';

const mentors = [
  {
    name: 'Dr. A.P.J. Abdul Kalam',
    domain: 'Aerospace & Visionary Leadership',
    style: 'Inspiring and uplifting. Challenges you to dream bigger.',
    dialogue: 'You must dream before your dreams can come true. What is the fundamental innovation in this idea?',
    image: '/kalam_portrait.png',
    accent: 'from-amber-400 to-orange-400',
    hexAccent: '#F5A623',
    glow: 'rgba(245,166,35,0.35)',
    voicePrefs: { lang: 'en-in', srLang: 'en-IN', pitch: 0.78, rate: 0.84, nameHint: 'india', genderHint: 'male' },
  },
  {
    name: 'Richard Feynman',
    domain: 'Physics & First Principles',
    style: 'Socratic reduction. Rejects jargon.',
    dialogue: "You used the word 'synergy'. The word is meaningless. Tell me what actually happens when thing A touches thing B.",
    image: '/feynman_portrait.png',
    accent: 'from-blue-400 to-cyan-400',
    hexAccent: '#60A5FA',
    glow: 'rgba(96,165,250,0.35)',
    voicePrefs: { lang: 'en-us', srLang: 'en-US', pitch: 1.0, rate: 1.05, nameHint: 'david', genderHint: 'male' },
  },
  {
    name: 'Marcus Aurelius',
    domain: 'Stoicism & Leadership',
    style: 'Internal locus of control. Detached analysis.',
    dialogue: 'You control the decision, not the outcome. Why are you borrowing anxiety from a future you do not own?',
    image: '/aurelius_portrait.png',
    accent: 'from-purple-400 to-violet-400',
    hexAccent: '#A78BFA',
    glow: 'rgba(167,139,250,0.35)',
    voicePrefs: { lang: 'en-gb', srLang: 'en-GB', pitch: 0.7, rate: 0.80, nameHint: 'male', genderHint: 'male' },
  },
  {
    name: 'Socrates',
    domain: 'Epistemology',
    style: 'Relentless questioning. Exposes contradictions.',
    dialogue: 'You say justice is helping a friend. But what if the friend intends harm? Is it still just to help them?',
    image: '/socrates_portrait.png',
    accent: 'from-emerald-400 to-teal-400',
    hexAccent: '#34D399',
    glow: 'rgba(52,211,153,0.35)',
    voicePrefs: { lang: 'en-au', srLang: 'en-US', pitch: 0.85, rate: 0.88, nameHint: 'james', genderHint: 'male' },
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

export const MentorsGrid = () => {
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <section id="mentors" className="py-28 bg-[#040406] relative overflow-hidden">
      {/* Subtle section glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[1px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-amber-400 text-[11px] font-bold uppercase tracking-[0.2em] mb-4">The Faculty</p>
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">
            History's Greatest Minds
          </h2>
          <p className="text-white/35 text-base max-w-md mx-auto leading-relaxed">
            Fully modeled epistemic profiles. Primary source texts. Real-time dialogue.
          </p>
        </motion.div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {mentors.map((mentor, idx) => (
            <motion.div
              key={idx}
              variants={cardVariants}
              onHoverStart={() => setHoveredIdx(idx)}
              onHoverEnd={() => setHoveredIdx(null)}
              onClick={() => setSelectedMentor(mentor)}
              className="relative group cursor-pointer rounded-3xl overflow-hidden border border-white/8 bg-[#0c0c10]"
              style={{
                boxShadow: hoveredIdx === idx ? `0 0 40px ${mentor.glow}` : '0 0 0px transparent',
                transition: 'box-shadow 0.4s ease',
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Portrait image — balanced height */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={mentor.image}
                  alt={mentor.name}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c10] via-[#0c0c10]/30 to-transparent" />
                <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${mentor.accent}`} />
              </div>

              {/* Card body */}
              <div className="px-4 pb-5 pt-3">
                <h3 className="text-white font-bold text-[15px] leading-snug mb-1">{mentor.name}</h3>
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-3 bg-gradient-to-r ${mentor.accent} bg-clip-text text-transparent`}>
                  {mentor.domain}
                </p>
                <p className="text-white/35 text-[13px] leading-relaxed">{mentor.style}</p>

                <div className="mt-4 flex items-center gap-2">
                  <div className={`h-px flex-1 bg-gradient-to-r ${mentor.accent} opacity-25`} />
                  <span className={`text-[10px] font-bold uppercase tracking-widest bg-gradient-to-r ${mentor.accent} bg-clip-text text-transparent`}>
                    Start Session →
                  </span>
                </div>
              </div>

              {/* Hover quote overlay */}
              <AnimatePresence>
                {hoveredIdx === idx && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-0 flex items-center justify-center p-6 text-center"
                    style={{ background: 'rgba(4,4,6,0.92)', backdropFilter: 'blur(8px)' }}
                  >
                    <div>
                      <p className="text-white/80 text-sm font-serif italic leading-relaxed mb-4">"{mentor.dialogue}"</p>
                      <span className={`text-xs font-bold uppercase tracking-widest bg-gradient-to-r ${mentor.accent} bg-clip-text text-transparent`}>
                        Click to begin →
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Chat Session Overlay */}
      <AnimatePresence>
        {selectedMentor && (
          <ChatSession
            mentor={selectedMentor}
            onClose={() => setSelectedMentor(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
