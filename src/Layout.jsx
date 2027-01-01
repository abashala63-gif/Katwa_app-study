import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, Award, Flame, Sun, Moon, LogOut, LogIn } from 'lucide-react';
import { db, supabase } from './lib/engine';

export function AuthScreen({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!supabase) {
      const u = { id: 'guest', email: email || 'طالب خطوة' };
      db.set('user', u);
      onLogin(u);
      return;
    }
    try {
      const res = isSignup
        ? await supabase.auth.signUp({ email, password: pass })
        : await supabase.auth.signInWithPassword({ email, password: pass });
      if (res.error) throw res.error;
      const u = { id: res.data.user.id, email: res.data.user.email };
      db.set('user', u);
      onLogin(u);
    } catch (error) {
      setErr(error.message || 'خطأ في الدخول');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#FAF8F5] dark:bg-[#0E1712]">
      <div className="surface-card w-full max-w-md p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#1E5631] text-white flex items-center justify-center mx-auto font-heading text-2xl font-black forest-glow">خ</div>
          <h1 className="text-2xl font-black font-heading text-[#1E5631] dark:text-[#E5C158]">خطوة — رفيقك الذكي</h1>
          <p className="text-xs opacity-75">نظم متراكمك وجدولك الدراسي حتى بدون إنترنت</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full px-4 py-3 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
          <input type="password" required value={pass} onChange={(e) => setPass(e.target.value)} placeholder="كلمة المرور" className="w-full px-4 py-3 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
          {err && <div className="text-xs text-red-500 font-bold">{err}</div>}
          <button type="submit" className="w-full py-3 rounded-xl bg-[#1E5631] text-white font-bold text-sm flex items-center justify-center gap-2 forest-glow">
            <LogIn className="w-4 h-4" /> {isSignup ? 'إنشاء حساب' : 'تسجيل الدخول'}
          </button>
        </form>
        <div className="flex justify-between text-xs pt-2 border-t border-[#E6E1D6]/60">
          <button onClick={() => setIsSignup(!isSignup)} className="text-[#1E5631] dark:text-[#C59B27] font-bold">{isSignup ? 'تسجيل الدخول' : 'حساب جديد'}</button>
          <button onClick={() => { const g = { id: 'guest', email: 'بدون إنترنت' }; db.set('user', g); onLogin(g); }} className="font-bold opacity-75">الدخول بدون نت ←</button>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ user, stats, dark, setDark, onLogout, tab, setTab, children }) {
  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/90 dark:bg-[#0E1712]/90 backdrop-blur border-b border-[#E6E1D6] dark:border-[#24382C]">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1E5631] text-white flex items-center justify-center font-heading font-black">خ</div>
            <div>
              <h1 className="font-heading font-black text-lg leading-none text-[#1E5631] dark:text-[#E5C158]">خطوة</h1>
              <span className="text-[11px] opacity-65">{user.email}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-full bg-[#C59B27]/15 text-[#9A7616] dark:text-[#E5C158] text-xs font-bold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {stats.points} نقطة
            </div>
            <button onClick={() => setDark(!dark)} className="p-2 rounded-xl surface-card">{dark ? <Sun className="w-4 h-4 text-[#C59B27]" /> : <Moon className="w-4 h-4" />}</button>
            <button onClick={onLogout} className="p-2 rounded-xl surface-card text-red-500"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">{children}</main>
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#16221B]/95 backdrop-blur border-t border-[#E6E1D6] dark:border-[#24382C] h-16 grid grid-cols-4 max-w-4xl mx-auto">
        <button onClick={() => setTab('backlog')} className={`flex flex-col items-center justify-center gap-1 text-xs font-bold ${tab === 'backlog' ? 'text-[#1E5631] dark:text-[#C59B27]' : 'opacity-60'}`}><BookOpen className="w-5 h-5" /> المتراكم</button>
        <button onClick={() => setTab('schedule')} className={`flex flex-col items-center justify-center gap-1 text-xs font-bold ${tab === 'schedule' ? 'text-[#1E5631] dark:text-[#C59B27]' : 'opacity-60'}`}><Calendar className="w-5 h-5" /> الجدول</button>
        <button onClick={() => setTab('study')} className={`flex flex-col items-center justify-center gap-1 text-xs font-bold ${tab === 'study' ? 'text-[#1E5631] dark:text-[#C59B27]' : 'opacity-60'}`}><Clock className="w-5 h-5" /> المؤقت</button>
        <button onClick={() => setTab('community')} className={`flex flex-col items-center justify-center gap-1 text-xs font-bold ${tab === 'community' ? 'text-[#1E5631] dark:text-[#C59B27]' : 'opacity-60'}`}><Award className="w-5 h-5" /> الأدوات</button>
      </nav>
    </div>
  );
}
