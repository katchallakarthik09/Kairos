'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '../../lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';

/* Load ChatSession client-side only */
const ChatSession = dynamic(
  () => import('../../components/ui/ChatSession').then(m => m.ChatSession),
  { ssr: false, loading: () => null }
);

const MENTOR_COLORS = {
  'Dr. A.P.J. Abdul Kalam': { color: '#F59E0B', bg: '#F59E0B14' },
  'Richard Feynman':         { color: '#60A5FA', bg: '#60A5FA14' },
  'Marcus Aurelius':         { color: '#A78BFA', bg: '#A78BFA14' },
  'Socrates':                { color: '#34D399', bg: '#34D39914' },
};

/* Build a mentor object compatible with ChatSession from a conversation row */
function convToMentor(conv) {
  return {
    name:      conv.mentor_name,
    domain:    conv.mentor_domain || '',
    image:     conv.mentor_image || '',
    hexAccent: conv.mentor_accent || MENTOR_COLORS[conv.mentor_name]?.color || '#F59E0B',
    voicePrefs: {},
  };
}

function getRelativeTime(dateString) {
  const now  = new Date();
  const date = new Date(dateString);
  const diffMs    = now - date;
  const diffMins  = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays  = Math.floor(diffHours / 24);
  if (diffMins < 1)   return 'Just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7)   return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function EmptyState() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center py-24 px-6">
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="rgba(245,158,11,0.6)" strokeWidth="1.5">
            <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-4 4v-4z" />
          </svg>
        </div>
      </div>
      <h3 className="text-xl font-display font-bold text-white mb-2">No conversations yet</h3>
      <p className="text-white/35 text-sm max-w-xs mb-8 leading-relaxed">
        Start a session with one of history&apos;s greatest minds and your conversations will appear here.
      </p>
      <Link href="/" className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-black text-sm transition-all hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', boxShadow: '0 0 24px rgba(245,158,11,0.3)' }}>
        Start Your First Session
      </Link>
    </motion.div>
  );
}

function ConversationCard({ conversation, index, isSelected, onClick }) {
  const palette = MENTOR_COLORS[conversation.mentor_name] || { color: '#F59E0B', bg: '#F59E0B14' };
  const initials = conversation.mentor_name?.split(' ').map(w => w[0]).join('').slice(0, 2) || 'M';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className="group relative cursor-pointer rounded-2xl border p-4 transition-all duration-200"
      style={{
        background: isSelected ? `${palette.color}08` : 'rgba(12,12,18,0.8)',
        borderColor: isSelected ? `${palette.color}40` : 'rgba(255,255,255,0.06)',
        boxShadow: isSelected ? `0 0 24px ${palette.color}12` : 'none',
      }}
    >
      <div className="absolute top-0 left-0 right-0 h-px rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.color}${isSelected ? '60' : '25'}, transparent)` }} />

      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          {conversation.mentor_image ? (
            <div className="w-11 h-11 rounded-xl overflow-hidden border" style={{ borderColor: `${palette.color}30` }}>
              <img src={conversation.mentor_image} alt={conversation.mentor_name}
                className="w-full h-full object-cover object-top" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold"
              style={{ background: palette.bg, color: palette.color, border: `1px solid ${palette.color}30` }}>
              {initials}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1 mb-0.5">
            <h3 className="font-bold text-white text-sm truncate">{conversation.mentor_name}</h3>
            <span className="text-white/25 text-[10px] whitespace-nowrap shrink-0">{getRelativeTime(conversation.last_message_at)}</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: palette.color }}>
            {conversation.mentor_domain}
          </p>
          {conversation.last_message && (
            <p className="text-white/30 text-xs leading-relaxed line-clamp-2">{conversation.last_message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-3 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <span className="text-white/20 text-[10px] flex items-center gap-1">
          <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {conversation.message_count || 0} messages
        </span>
        <span className="ml-auto text-[10px] font-semibold" style={{ color: palette.color }}>
          {isSelected ? 'Viewing ✓' : 'View →'}
        </span>
      </div>
    </motion.div>
  );
}

function ConversationDetail({ conversation, messages, onClose, onContinue }) {
  const palette = MENTOR_COLORS[conversation.mentor_name] || { color: '#F59E0B', bg: '#F59E0B14' };

  return (
    <motion.div
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 32 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b shrink-0"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <button onClick={onClose}
          className="text-white/30 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </button>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          {conversation.mentor_image && (
            <div className="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style={{ borderColor: `${palette.color}40` }}>
              <img src={conversation.mentor_image} alt="" className="w-full h-full object-cover object-top" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-bold text-white text-sm truncate">{conversation.mentor_name}</h3>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: palette.color }}>{conversation.mentor_domain}</p>
          </div>
        </div>

        {/* ── CONTINUE BUTTON ── */}
        <button
          onClick={onContinue}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-black shrink-0 hover:scale-105 transition-all"
          style={{ background: `linear-gradient(135deg, ${palette.color}, ${palette.color}cc)`, boxShadow: `0 0 20px ${palette.color}35` }}
        >
          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z"/>
            <path d="M19 10a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.93V19H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.07A7 7 0 0 0 19 10z"/>
          </svg>
          Continue Chat
        </button>
      </div>

      {/* Session banner */}
      <div className="px-6 py-2.5 border-b flex items-center gap-3 text-xs"
        style={{ borderColor: 'rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.015)' }}>
        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ color: palette.color }}>
          <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
        </svg>
        <span className="text-white/30">
          {new Date(conversation.started_at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          {' · '}{conversation.message_count || 0} messages
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        <p className="text-center text-white/15 text-[10px] uppercase tracking-widest pb-3 border-b border-white/5">
          Conversation history
        </p>
        {messages.length === 0 ? (
          <p className="text-white/25 text-sm text-center py-8">No messages recorded.</p>
        ) : messages.map((msg, idx) => (
          <motion.div key={idx}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'mentor' && (
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mr-2 mt-1 border"
                style={{ borderColor: `${palette.color}50` }}>
                {conversation.mentor_image
                  ? <img src={conversation.mentor_image} alt="" className="w-full h-full object-cover object-top" />
                  : <div className="w-full h-full flex items-center justify-center text-xs font-bold"
                      style={{ background: palette.bg, color: palette.color }}>
                      {conversation.mentor_name?.[0]}
                    </div>
                }
              </div>
            )}
            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed max-w-[76%] ${
              msg.role === 'user'
                ? 'text-black rounded-br-sm font-medium'
                : 'text-white/85 bg-white/5 border border-white/8 rounded-bl-sm'
            }`} style={msg.role === 'user' ? { background: palette.color } : {}}>
              {msg.content}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Resume CTA at bottom */}
      <div className="px-6 py-4 border-t shrink-0 flex items-center justify-between"
        style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.3)' }}>
        <p className="text-white/25 text-xs">Continue where you left off</p>
        <button onClick={onContinue}
          className="text-sm font-bold px-5 py-2.5 rounded-xl text-black hover:scale-105 transition-all"
          style={{ background: palette.color, boxShadow: `0 0 16px ${palette.color}30` }}>
          Resume Session →
        </button>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser]               = useState(null);
  const [profile, setProfile]         = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv]   = useState(null);
  const [convMessages, setConvMessages]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [signingOut, setSigningOut]   = useState(false);
  const [resumeSession, setResumeSession] = useState(null); // { mentor, conversationId, messages }

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/sign-in'); return; }
      setUser(user);

      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(prof);

      const { data: convs } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('last_message_at', { ascending: false });

      if (convs) {
        // For each conversation, get the last message as preview
        const enriched = await Promise.all(convs.map(async c => {
          const { data: lastMsg } = await supabase
            .from('messages')
            .select('content, role')
            .eq('conversation_id', c.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();
          return { ...c, last_message: lastMsg?.content || null };
        }));
        setConversations(enriched);
      }
      setLoading(false);
    };
    load();
  }, [router]);

  const handleSelectConversation = async (conv) => {
    setSelectedConv(conv);
    const supabase = createClient();
    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conv.id)
      .order('created_at', { ascending: true });
    setConvMessages(msgs || []);
  };

  const handleContinue = () => {
    if (!selectedConv) return;
    // Map messages from DB format (role: 'mentor') to hook format
    const mappedMessages = convMessages.map(m => ({ role: m.role, content: m.content }));
    setResumeSession({
      mentor: convToMentor(selectedConv),
      conversationId: selectedConv.id,
      messages: mappedMessages,
    });
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const displayName = profile?.username || user?.email?.split('@')[0] || 'User';

  /* ── If user is resuming a chat, show ChatSession fullscreen ── */
  if (resumeSession) {
    return (
      <AnimatePresence>
        <ChatSession
          mentor={resumeSession.mentor}
          resumeConversationId={resumeSession.conversationId}
          initialMessages={resumeSession.messages}
          onClose={() => setResumeSession(null)}
        />
      </AnimatePresence>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#07060d' }}>
        <div className="flex flex-col items-center gap-4">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 rounded-full border-2 border-amber-500/20 border-t-amber-500" />
          <p className="text-white/30 text-sm">Loading your sessions…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#07060d' }}>

      {/* ── TOPBAR ── */}
      <header className="shrink-0 flex items-center justify-between px-6 py-4 border-b"
        style={{ background: 'rgba(7,6,13,0.92)', borderColor: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50 }}>
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative w-7 h-7 flex items-center justify-center">
            <motion.div className="absolute inset-0 rounded-full border border-amber-500/50"
              animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} />
            <div className="w-2 h-2 rounded-full bg-amber-400" />
          </div>
          <span className="font-display font-bold text-base text-white tracking-wide group-hover:text-amber-300 transition-colors">KAIROS</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/8 bg-white/3">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>
              {displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-white/50 text-xs font-medium">{displayName}</span>
          </div>

          <Link href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-black hover:scale-105 transition-all"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', boxShadow: '0 0 16px rgba(245,158,11,0.25)' }}>
            + New Session
          </Link>

          <button onClick={handleSignOut} disabled={signingOut}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 border border-white/8 hover:border-white/20 transition-all hover:bg-white/5 disabled:opacity-50">
            {signingOut
              ? <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
              : <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            }
            Sign Out
          </button>
        </div>
      </header>

      {/* ── MAIN ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── SIDEBAR ── */}
        <aside className="w-full md:w-[360px] lg:w-[400px] shrink-0 flex flex-col border-r"
          style={{ borderColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>

          <div className="px-5 pt-7 pb-4 shrink-0">
            <h2 className="text-xl font-display font-bold text-white mb-0.5">Your Sessions</h2>
            <p className="text-white/25 text-xs">{conversations.length} conversation{conversations.length !== 1 ? 's' : ''} across all mentors</p>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-6 space-y-2">
            {conversations.length === 0
              ? <EmptyState />
              : conversations.map((conv, i) => (
                  <ConversationCard
                    key={conv.id}
                    conversation={conv}
                    index={i}
                    isSelected={selectedConv?.id === conv.id}
                    onClick={() => handleSelectConversation(conv)}
                  />
                ))
            }
          </div>
        </aside>

        {/* ── DETAIL PANEL ── */}
        <main className="hidden md:flex flex-1 flex-col overflow-hidden" style={{ background: '#08080e' }}>
          <AnimatePresence mode="wait">
            {selectedConv ? (
              <ConversationDetail
                key={selectedConv.id}
                conversation={selectedConv}
                messages={convMessages}
                onClose={() => setSelectedConv(null)}
                onContinue={handleContinue}
              />
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
                  style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.1)' }}>
                  <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="rgba(245,158,11,0.4)" strokeWidth="1.5">
                    <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-4 4v-4z" />
                  </svg>
                </div>
                <h3 className="text-white/35 font-display font-bold text-lg mb-2">Select a session</h3>
                <p className="text-white/20 text-sm max-w-xs leading-relaxed">
                  Choose a past conversation to review it or pick up right where you left off.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
