'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AvatarCanvas } from '../3d/AvatarCanvas';
import { useVoiceInterface } from '../../hooks/useVoiceInterface';
import { createClient } from '../../lib/supabase';

/* ── Waveform bar ── */
function WaveBar({ delay, active }) {
  return (
    <motion.div
      className="w-[3px] rounded-full bg-current"
      style={{ height: 22 }}
      animate={{ scaleY: active ? 1 : 0.15, opacity: active ? 1 : 0.2 }}
      transition={active
        ? { duration: 0.4 + delay * 0.3, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay }
        : { duration: 0.3 }}
    />
  );
}

/* ── Pulse rings ── */
function PulseRings({ color }) {
  return (
    <>
      {[0, 0.45, 0.9].map((d, i) => (
        <motion.div key={i}
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: color }}
          initial={{ scale: 1, opacity: 0.5 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, delay: d, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

const phaseLabel = {
  idle:         'Tap mic or type below',
  listening:    'Recording — tap again to stop',
  transcribing: 'Transcribing with Whisper…',
  processing:   'Thinking…',
  speaking:     'Speaking — tap to stop',
};

export const ChatSession = ({ mentor, onClose, resumeConversationId = null, initialMessages = [] }) => {
  const voicePrefs = mentor.voicePrefs || {};
  const {
    phase, isSpeaking, isListening, isProcessing, isTranscribing,
    lastUserText, lastMentorText, interimText, messages, voiceToast,
    startListening, stopRecording, stopAll, sendMessage,
  } = useVoiceInterface(voicePrefs, mentor.name, initialMessages);

  const chatScrollRef     = useRef(null);
  const inputRef          = useRef(null);
  const conversationIdRef = useRef(resumeConversationId); // pre-fill if resuming
  const [inputText, setInputText] = useState('');

  /* ── Create conversation row in Supabase when session starts (skip if resuming) ── */
  useEffect(() => {
    if (resumeConversationId) return; // already have a conversation ID

    const init = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.from('conversations').insert({
        user_id: user.id,
        mentor_name: mentor.name,
        mentor_domain: mentor.domain,
        mentor_image: mentor.image || null,
        mentor_accent: mentor.hexAccent || null,
      }).select('id').single();

      if (!error && data) conversationIdRef.current = data.id;
    };
    init();
  }, [mentor, resumeConversationId]);

  useEffect(() => () => stopAll(), [stopAll]);

  useEffect(() => {
    if (chatScrollRef.current)
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [messages, phase]);

  /* ── Persist a single message to Supabase ── */
  const saveMessage = useCallback(async (role, content) => {
    if (!conversationIdRef.current) return;
    const supabase = createClient();
    await supabase.from('messages').insert({
      conversation_id: conversationIdRef.current,
      role,
      content,
    });
    // Update conversation metadata
    await supabase.from('conversations')
      .update({ last_message_at: new Date().toISOString(), message_count: messages.length + 1 })
      .eq('id', conversationIdRef.current);
  }, [messages.length]);

  /* ── Watch messages and save new ones ── */
  const savedCountRef = useRef(0);
  useEffect(() => {
    const newMsgs = messages.slice(savedCountRef.current);
    newMsgs.forEach(msg => saveMessage(msg.role, msg.content));
    savedCountRef.current = messages.length;
  }, [messages, saveMessage]);

  const handleOrbClick = () => {
    if (phase === 'idle')      return startListening();
    if (phase === 'listening') return stopRecording();
    if (isSpeaking)            return stopAll();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const t = inputText.trim();
    if (!t || phase === 'processing') return;
    stopAll();
    sendMessage(t);
    setInputText('');
    inputRef.current?.focus();
  };

  const orbColor = isListening
    ? '#ef4444'
    : isTranscribing
    ? '#8b5cf6'
    : isSpeaking
    ? '#10b981'
    : mentor.hexAccent || '#F5A623';
  const waveActive = isListening || isSpeaking || isTranscribing;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col md:flex-row overflow-hidden"
      style={{ background: '#030305' }}
    >
      {/* ════════════ LEFT — Avatar pane ════════════ */}
      <div className="relative w-full md:w-[52%] h-[44vh] md:h-full overflow-hidden">
        {/* Gradient backdrop reacts to phase */}
        <div className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: isSpeaking
              ? `radial-gradient(ellipse 60% 60% at 50% 50%, ${mentor.hexAccent}18 0%, transparent 70%)`
              : isListening
              ? 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(239,68,68,0.1) 0%, transparent 70%)'
              : 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(20,20,30,0.8) 0%, transparent 70%)',
          }} />

        {/* Back button */}
        <button onClick={onClose}
          className="absolute top-4 left-4 z-20 flex items-center gap-1.5 text-white/30 hover:text-white text-xs font-medium transition-colors bg-black/40 hover:bg-black/60 px-3 py-1.5 rounded-full border border-white/8 backdrop-blur-md">
          ← Back
        </button>

        {/* Speaking badge */}
        <AnimatePresence>
          {isSpeaking && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute top-4 right-4 z-20 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border backdrop-blur-md"
              style={{ background: `${mentor.hexAccent}18`, borderColor: `${mentor.hexAccent}40`, color: mentor.hexAccent }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: mentor.hexAccent }} />
              Speaking
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3D Canvas — uses this mentor's image */}
        <AvatarCanvas isSpeaking={isSpeaking} imageUrl={mentor.image} accentColor={mentor.hexAccent} />

        {/* Name plate */}
        <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-lg border border-white/8 px-4 py-2.5 rounded-xl">
            <p className="text-white font-bold text-base leading-tight">{mentor.name}</p>
            <p className="text-xs font-medium tracking-wide mt-0.5" style={{ color: mentor.hexAccent }}>{mentor.domain}</p>
          </div>
        </div>
      </div>

      {/* ════════════ RIGHT — Chat pane ════════════ */}
      <div className="w-full md:flex-1 h-[56vh] md:h-full flex flex-col"
        style={{ background: '#09090d', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>

        {/* Chat header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/5 shrink-0">
          <div>
            <p className="text-white font-semibold text-sm">{mentor.name}</p>
            <p className="text-white/30 text-[11px] uppercase tracking-wider">{mentor.domain}</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: phase === 'idle' ? 'rgba(255,255,255,0.25)' : mentor.hexAccent }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: phase === 'idle' ? '#444' : mentor.hexAccent }} />
            {phaseLabel[phase]}
          </div>
        </div>

        {/* Messages */}
        <div ref={chatScrollRef} className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
          <p className="text-center text-white/15 text-[11px] uppercase tracking-widest pb-4 border-b border-white/5">
            Session started
          </p>
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div key={idx}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'mentor' && (
                  <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mr-2 mt-1 border"
                    style={{ borderColor: `${mentor.hexAccent}50` }}>
                    <img src={mentor.image} alt="" className="w-full h-full object-cover object-top" />
                  </div>
                )}
                <div className="flex flex-col max-w-[78%]">
                  <div className={`px-4 py-3 rounded-2xl text-[14px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'text-black font-medium rounded-br-sm'
                      : 'bg-white/6 text-white/90 border border-white/8 rounded-bl-sm'
                  }`}
                  style={msg.role === 'user' ? { background: mentor.hexAccent } : {}}>
                    {msg.content}
                  </div>
                  <span className={`text-[10px] text-white/20 mt-1 tracking-widest uppercase ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.role === 'user' ? 'You' : mentor.name.split(' ')[0]}
                  </span>
                </div>
              </motion.div>
            ))}

            {/* 🔴 Recording bubble */}
            {isListening && (
              <motion.div key="listening" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-end">
                <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-red-500/25 bg-red-500/8 text-[14px] text-red-400 italic">
                  <motion.span className="w-2 h-2 rounded-full bg-red-500 inline-block"
                    animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.7, repeat: Infinity }} />
                  Recording… tap mic to stop
                </div>
              </motion.div>
            )}

            {/* 🟣 Transcribing bubble (Whisper) */}
            {isTranscribing && (
              <motion.div key="transcribing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-end">
                <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-violet-500/25 bg-violet-500/8 text-[14px] text-violet-400">
                  {[0,1,2].map(i => (
                    <motion.span key={i} className="w-1.5 h-1.5 rounded-full bg-violet-400 inline-block"
                      animate={{ opacity: [0.2, 1, 0.2], y: [0, -3, 0] }}
                      transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                  <span className="italic">Whisper transcribing…</span>
                </div>
              </motion.div>
            )}

            {/* ⚙️ Thinking dots (LLaMA processing) */}
            {isProcessing && (
              <motion.div key="thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-start">
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mr-2 border" style={{ borderColor: `${mentor.hexAccent}50` }}>
                  <img src={mentor.image} alt="" className="w-full h-full object-cover object-top" />
                </div>
                <div className="flex items-center gap-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/8">
                  {[0,1,2].map(i => (
                    <motion.span key={i} className="w-1.5 h-1.5 rounded-full inline-block"
                      style={{ background: mentor.hexAccent }}
                      animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.25 }} />
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ── Voice toast (transient mic error) ── */}
        <AnimatePresence>
          {voiceToast && (
            <motion.div
              key="voice-toast"
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              className="mx-4 mb-1 px-4 py-2.5 rounded-xl text-[13px] font-medium text-center"
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#fca5a5',
              }}
            >
              {voiceToast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Input bar ── */}
        <div className="px-4 pb-4 pt-3 border-t border-white/5 shrink-0 space-y-3">
          {/* Mic orb + waveform */}
          <div className="flex items-center justify-center gap-4">
            {/* Waveform left */}
            <div className="flex items-center gap-[3px]" style={{ color: orbColor }}>
              {Array.from({ length: 8 }, (_, i) => <WaveBar key={i} delay={i * 0.05} active={waveActive} />)}
            </div>

            {/* Orb */}
            <div className="relative flex items-center justify-center">
              {(isListening || isSpeaking) && <PulseRings color={orbColor} />}
              <motion.button
                onClick={handleOrbClick}
                disabled={isProcessing}
                whileTap={{ scale: 0.9 }}
                className="relative w-14 h-14 rounded-full flex items-center justify-center focus:outline-none transition-colors duration-300"
                style={{
                  background: orbColor,
                  boxShadow: `0 0 24px ${orbColor}55`,
                  cursor: isProcessing ? 'wait' : 'pointer',
                }}>
                {isProcessing
                  ? <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                  : <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-black">
                      <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/>
                      <path d="M19 10a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.93V19H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.07A7 7 0 0 0 19 10z"/>
                    </svg>
                }
              </motion.button>
            </div>

            {/* Waveform right */}
            <div className="flex items-center gap-[3px]" style={{ color: orbColor }}>
              {Array.from({ length: 8 }, (_, i) => <WaveBar key={i} delay={(7-i) * 0.05} active={waveActive} />)}
            </div>
          </div>

          {/* Text input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={isListening ? 'Recording… tap mic to stop' : isProcessing ? 'Thinking…' : 'Type a message or tap the mic…'}
              autoComplete="off"
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none transition-colors"
              style={{ '--tw-ring-color': mentor.hexAccent }}
              onFocus={e => e.target.style.borderColor = `${mentor.hexAccent}50`}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
            <button type="submit" disabled={!inputText.trim() || isProcessing}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-30 text-black"
              style={{ background: mentor.hexAccent }}>
              Send
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};
