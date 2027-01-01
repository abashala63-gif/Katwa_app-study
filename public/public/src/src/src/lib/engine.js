import { createClient } from '@supabase/supabase-js';
import html2canvas from 'html2canvas';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const PREFIX = 'khatwa_v2_';

export const db = {
  get(key, fallback = []) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
    } catch {}
  },
  async add(table, item, userId) {
    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      user_id: userId || 'guest',
      created_at: new Date().toISOString(),
      ...item,
    };
    const updated = [record, ...this.get(table)];
    this.set(table, updated);
    if (supabase && userId && userId !== 'guest' && navigator.onLine) {
      await supabase.from(table).insert([record]).catch(() => {});
    }
    return updated;
  },
  async toggle(table, id, field, userId) {
    const updated = this.get(table).map((r) =>
      r.id === id ? { ...r, [field]: !r[field] } : r
    );
    this.set(table, updated);
    const target = updated.find((r) => r.id === id);
    if (supabase && userId && userId !== 'guest' && navigator.onLine && target) {
      await supabase.from(table).update({ [field]: target[field] }).eq('id', id).catch(() => {});
    }
    return updated;
  },
  async remove(table, id, userId) {
    const updated = this.get(table).filter((r) => r.id !== id);
    this.set(table, updated);
    if (supabase && userId && userId !== 'guest' && navigator.onLine) {
      await supabase.from(table).delete().eq('id', id).catch(() => {});
    }
    return updated;
  },
  async syncAll(userId) {
    if (!supabase || !userId || userId === 'guest' || !navigator.onLine) return;
    const tables = ['backlog', 'schedule', 'flashcards', 'grades', 'posts'];
    for (const t of tables) {
      const { data } = await supabase.from(t).select('*').eq('user_id', userId);
      if (data && data.length > 0) this.set(t, data);
    }
  },
};

class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.src = null;
    this.active = false;
  }
  play(mode = 'rain') {
    this.stop();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    const size = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < size; i++) {
      const w = Math.random() * 2 - 1;
      if (mode === 'brown') {
        data[i] = (last + 0.02 * w) / 1.02;
        last = data[i];
        data[i] *= 3.2;
      } else {
        data[i] = w * 0.35;
      }
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = mode === 'rain' ? 420 : 260;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.25;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
    this.src = noise;
    this.active = true;
  }
  stop() {
    try {
      this.src?.stop();
      this.ctx?.close();
    } catch {}
    this.src = null;
    this.ctx = null;
    this.active = false;
  }
}

export const ambientAudio = new AmbientAudio();

export async function downloadSnapshot(elementId, filename = 'khatwa.png') {
  const el = document.getElementById(elementId);
  if (!el) return;
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#FAF8F5' });
  const a = document.createElement('a');
  a.download = filename;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

export function triggerAlert(title, body) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35);
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  } catch {}
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  } else if ('Notification' in window && Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
}
