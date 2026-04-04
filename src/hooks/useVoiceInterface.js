import { useState, useRef, useCallback } from 'react';

/**
 * useVoiceInterface — Whisper-powered voice input
 *
 * Fixes applied:
 *  1. Minimum 1.5 s recording guard → prevents Whisper "Thank you" hallucination
 *     from tap-and-immediately-release.
 *  2. Whisper hallucination error shown as a transient toast, NOT in chat.
 *  3. Chrome TTS keep-alive fires every 5 s (was 10 s) to prevent mid-sentence pause.
 *  4. onerror ignores 'interrupted' so cancel() doesn't corrupt phase state.
 */
export function useVoiceInterface(voicePrefs = {}, mentorName = '', initialMessages = []) {
  const [phase, setPhase]             = useState('idle');
  const [lastUserText, setLastUserText]     = useState('');
  const [lastMentorText, setLastMentorText] = useState('');
  const [interimText, setInterimText]       = useState('');
  const [messages, setMessages]       = useState(initialMessages);
  const [voiceToast, setVoiceToast]   = useState(''); // transient error toast for voice failures

  // Keep ref in sync so async callbacks always see fresh state
  const messagesRef = useRef(initialMessages);
  const setMessagesSync = (updater) => {
    setMessages(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      messagesRef.current = next;
      return next;
    });
  };

  const mediaRecorderRef   = useRef(null);
  const audioChunksRef     = useRef([]);
  const streamRef          = useRef(null);
  const autoListenRef      = useRef(false);
  const ttsIntervalRef     = useRef(null);   // Chrome TTS keep-alive
  const recorderCancelled  = useRef(false);  // prevents onstop race on typed submit
  const recordingStartRef  = useRef(null);   // timestamp when recording began
  const toastTimerRef      = useRef(null);   // timer for clearing toast

  /* ─── Show a transient toast (for voice errors, not chat errors) ─── */
  const showToast = useCallback((msg, durationMs = 3000) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setVoiceToast(msg);
    toastTimerRef.current = setTimeout(() => setVoiceToast(''), durationMs);
  }, []);

  /* ─── Pick voice for this mentor ─── */
  const pickVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    const { lang = 'en', nameHint = '', genderHint = 'male' } = voicePrefs;
    let candidates = voices.filter(v => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
    if (!candidates.length) candidates = voices.filter(v => v.lang.startsWith('en'));
    if (!candidates.length) candidates = voices;
    if (nameHint) {
      const hit = candidates.find(v => v.name.toLowerCase().includes(nameHint.toLowerCase()));
      if (hit) return hit;
    }
    const maleKeys = ['male','guy','man','david','james','ryan','daniel','mark','paul','george','tom'];
    const femKeys  = ['female','woman','zira','helen','hazel','linda','samantha'];
    const gFilter  = genderHint === 'male' ? maleKeys : femKeys;
    const gMatch   = candidates.find(v => gFilter.some(k => v.name.toLowerCase().includes(k)));
    return gMatch || candidates[0] || voices[0];
  }, [voicePrefs]);

  /* ─── Speak mentor response ───
   *  Fixes Chrome bug: speechSynthesis silently pauses after ~5-15 s.
   *  Keep-alive interval fires every 5 s to call resume() if paused.
   * ──────────────────────────────────────────────────────────────── */
  const speakResponse = useCallback((text, onDone) => {
    if (!('speechSynthesis' in window)) { onDone?.(); return; }

    // Clear any existing keep-alive
    if (ttsIntervalRef.current) {
      clearInterval(ttsIntervalRef.current);
      ttsIntervalRef.current = null;
    }
    window.speechSynthesis.cancel();
    setPhase('speaking');

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = voicePrefs.pitch ?? 0.85;
    utterance.rate  = voicePrefs.rate  ?? 0.88;

    const cleanup = () => {
      if (ttsIntervalRef.current) {
        clearInterval(ttsIntervalRef.current);
        ttsIntervalRef.current = null;
      }
    };

    const doSpeak = () => {
      const voice = pickVoice();
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        // Chrome keep-alive every 5 s — resume if paused
        ttsIntervalRef.current = setInterval(() => {
          if (!window.speechSynthesis.speaking) {
            cleanup();
            return;
          }
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }, 5000);
      };

      utterance.onend = () => {
        cleanup();
        setPhase('idle');
        onDone?.();
      };

      utterance.onerror = (e) => {
        // 'interrupted' fires when we intentionally call cancel() — ignore it
        if (e.error === 'interrupted') return;
        cleanup();
        setPhase('idle');
        onDone?.();
      };

      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      doSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => doSpeak();
    }
  }, [pickVoice, voicePrefs]);

  /* ─── Send text → Groq LLaMA ─── */
  const sendMessage = useCallback(async (text, currentMessages) => {
    if (!text.trim()) { setPhase('idle'); return; }
    setPhase('processing');
    setLastUserText(text);
    setInterimText('');
    const base = currentMessages ?? messagesRef.current;
    const updatedMessages = [...base, { role: 'user', content: text }];
    setMessagesSync(updatedMessages);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mentor: mentorName,
          history: updatedMessages.slice(0, -1),
        }),
      });
      const data = await res.json();
      if (res.ok && data.text) {
        setLastMentorText(data.text);
        setMessagesSync(prev => [...prev, { role: 'mentor', content: data.text }]);
        speakResponse(data.text, () => {
          if (autoListenRef.current) startRecording(true);
        });
      } else {
        const err = data.error || 'Could not get a response.';
        setLastMentorText(err);
        setMessagesSync(prev => [...prev, { role: 'mentor', content: `⚠️ ${err}` }]);
        setPhase('idle');
      }
    } catch (e) {
      console.error(e);
      setLastMentorText('Connection failed.');
      setMessagesSync(prev => [...prev, { role: 'mentor', content: '⚠️ Connection failed — please check your internet.' }]);
      setPhase('idle');
    }
  }, [speakResponse, mentorName]);

  /* ─── Transcribe audio blob via Groq Whisper ─── */
  const transcribeAudio = useCallback(async (blob, durationMs) => {
    // Guard: if recording was too short (< 1.5s), it's almost certainly
    // a tap-and-release accident — Whisper will hallucinate "Thank you." on these.
    if (durationMs < 1500) {
      showToast('Hold the mic button and speak clearly — then tap again to stop.');
      setPhase('idle');
      return;
    }

    setPhase('transcribing');
    setInterimText('Transcribing…');

    try {
      const form = new FormData();
      form.append('audio', blob, 'recording.webm');

      const res  = await fetch('/api/transcribe', { method: 'POST', body: form });
      const data = await res.json();

      if (res.ok && data.text) {
        setInterimText(data.text);
        sendMessage(data.text, messagesRef.current);
      } else {
        // Show voice errors as a toast, NOT as a chat bubble
        const errMsg = data.error || "Couldn't catch that — please try again.";
        console.warn('Whisper rejected:', errMsg);
        showToast(`🎤 ${errMsg}`);
        setInterimText('');
        setPhase('idle');
      }
    } catch (e) {
      console.error('Transcription fetch error:', e);
      showToast('🌐 Network error — could not reach transcription service.');
      setInterimText('');
      setPhase('idle');
    }
  }, [sendMessage, showToast]);

  /* ─── Helpers ─── */
  // Returns true only if the stream exists AND all audio tracks are still live.
  // Tracks go 'ended' after MediaRecorder.stop() or after the browser revokes mic access.
  const isStreamAlive = (stream) =>
    stream &&
    stream.getAudioTracks().length > 0 &&
    stream.getAudioTracks().every(t => t.readyState === 'live');

  /* ─── Start recording with MediaRecorder ─── */
  const startRecording = useCallback(async (skipPermission = false) => {
    window.speechSynthesis?.cancel();

    // Always acquire a fresh stream if skipping permission but the old one is dead.
    // This is the common case after TTS finishes — the OS may have closed the track.
    const needFreshStream = !isStreamAlive(streamRef.current);

    if (!skipPermission || needFreshStream) {
      try {
        // Stop old dead tracks before requesting a new stream
        streamRef.current?.getTracks().forEach(t => t.stop());
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        if (!skipPermission) {
          alert('Microphone access denied. Please allow it in browser settings and refresh.');
        }
        setPhase('idle');
        return;
      }
    }

    audioChunksRef.current = [];
    recorderCancelled.current = false;
    recordingStartRef.current = Date.now();

    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', '']
      .find(m => !m || MediaRecorder.isTypeSupported(m)) || '';

    let recorder;
    try {
      recorder = new MediaRecorder(streamRef.current, mimeType ? { mimeType } : {});
    } catch (e) {
      console.error('MediaRecorder construction failed:', e);
      showToast('🎤 Could not start recording — please refresh and try again.');
      setPhase('idle');
      return;
    }
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      if (recorderCancelled.current) {
        recorderCancelled.current = false;
        return;
      }
      const durationMs = Date.now() - (recordingStartRef.current ?? 0);
      const blob = new Blob(audioChunksRef.current, { type: mimeType || 'audio/webm' });
      transcribeAudio(blob, durationMs);
    };

    try {
      recorder.start(100);
    } catch (e) {
      console.error('recorder.start() failed:', e);
      showToast('🎤 Could not start recording — please tap the mic again.');
      setPhase('idle');
      return;
    }

    setPhase('listening');
    setInterimText('');
  }, [transcribeAudio, showToast]);

  /* ─── Stop recording ─── */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setPhase('transcribing');
  }, []);

  /* ─── Public: startListening ─── */
  const startListening = useCallback(() => {
    autoListenRef.current = true;
    startRecording(false);
  }, [startRecording]);

  /* ─── Public: stopAll ─── */
  const stopAll = useCallback(() => {
    autoListenRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      recorderCancelled.current = true;
      mediaRecorderRef.current.stop();
    }
    if (ttsIntervalRef.current) {
      clearInterval(ttsIntervalRef.current);
      ttsIntervalRef.current = null;
    }
    window.speechSynthesis?.cancel();
    setPhase('idle');
    setInterimText('');
  }, []);

  return {
    phase,
    isSpeaking:     phase === 'speaking',
    isListening:    phase === 'listening',
    isProcessing:   phase === 'processing',
    isTranscribing: phase === 'transcribing',
    lastUserText,
    lastMentorText,
    interimText,
    voiceToast,
    messages,
    startListening,
    stopRecording,
    stopAll,
    sendMessage,
  };
}
