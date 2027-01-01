import React, { useState, useEffect } from 'react';
import {
  BookOpen, Calendar, Clock, Award, Users, Shield, Plus, Trash2,
  CheckCircle2, Circle, Play, Pause, RotateCcw, Volume2, VolumeX,
  Download, Flame, Sparkles, Sun, Moon, LogOut, LogIn, Layers, GraduationCap, MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db, supabase, ambientAudio, downloadSnapshot, triggerAlert } from './lib/engine';

function StudySection({ stats, onAddMinutes, backlog, schedule }) {
  const [mode, setMode] = useState('pomodoro');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('الفيزياء');
  const [soundType, setSoundType] = useState('off');
  const [deepFocus, setDeepFocus] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const mins = mode === 'pomodoro' ? 25 : 50;
          onAddMinutes(mins, subject);
          triggerAlert('أحسنت يا بطل!', `أتممت جلسة مذاكرة في ${subject} (+${mins} دقيقة)`);
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
          return mode === 'pomodoro' ? 25 * 60 : 50 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode, subject]);

  const toggleSound = (type) => {
    if (soundType === type) {
      ambientAudio.stop();
      setSoundType('off');
    } else {
      ambientAudio.play(type);
      setSoundType(type);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className={`surface-card p-6 transition-all ${deepFocus ? 'ring-2 ring-[#C59B27] bg-[#143D22] text-white' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#C59B27]" />
            <h2 className="text-xl font-bold font-heading">مؤقت المذاكرة والتركيز العميق</h2>
          </div>
          <button
            onClick={() => setDeepFocus(!deepFocus)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              deepFocus ? 'bg-[#C59B27] text-white' : 'bg-[#1E5631]/10 text-[#1E5631] dark:text-[#E5C158]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {deepFocus ? 'إلغاء التركيز العميق' : 'وضع التركيز العميق'}
          </button>
        </div>

        <div className="flex justify-center gap-2 mb-4">
          <button
            onClick={() => { setRunning(false); setMode('pomodoro'); setSecondsLeft(25 * 60); }}
            className={`px-4 py-2 rounded-xl text-sm font-bold ${mode === 'pomodoro' ? 'bg-[#1E5631] text-white' : 'bg-black/5 dark:bg-white/10'}`}
          >
            بومودورو (25 د)
          </button>
          <button
            onClick={() => { setRunning(false); setMode('deep'); setSecondsLeft(50 * 60); }}
            className={`px-4 py-2 rounded-xl text-sm font-bold ${mode === 'deep' ? 'bg-[#1E5631] text-white' : 'bg-black/5 dark:bg-white/10'}`}
          >
            جلسة مكثفة (50 د)
          </button>
        </div>

        <div className="text-center my-6">
          <div className="text-6xl font-black font-heading tracking-wider text-[#C59B27]" dir="ltr">{mins}:{secs}</div>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="اسم المادة الحالية..."
            className="mt-4 px-4 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-center font-bold text-sm"
          />
        </div>

        <div className="flex justify-center gap-3 mb-6">
          <button
            onClick={() => setRunning(!running)}
            className="px-6 py-3 rounded-xl bg-[#1E5631] hover:bg-[#143D22] text-white font-bold flex items-center gap-2 forest-glow"
          >
            {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {running ? 'إيقاف مؤقت' : 'ابدأ المذاكرة'}
          </button>
          <button
            onClick={() => { setRunning(false); setSecondsLeft(mode === 'pomodoro' ? 25 * 60 : 50 * 60); }}
            className="p-3 rounded-xl bg-black/5 dark:bg-white/10"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        <div className="pt-4 border-t border-[#E6E1D6]/50 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold opacity-80 flex items-center gap-1.5">
            {soundType === 'off' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#C59B27]" />}
            أصوات التركيز (بدون نت):
          </span>
          <div className="flex gap-2">
            <button onClick={() => toggleSound('rain')} className={`px-3 py-1 rounded-lg text-xs font-bold ${soundType === 'rain' ? 'bg-[#C59B27] text-white' : 'bg-black/5 dark:bg-white/10'}`}>
              صوت مطر هادئ
            </button>
            <button onClick={() => toggleSound('brown')} className={`px-3 py-1 rounded-lg text-xs font-bold ${soundType === 'brown' ? 'bg-[#C59B27] text-white' : 'bg-black/5 dark:bg-white/10'}`}>
              موج عميق
            </button>
          </div>
        </div>
      </div>

      <div id="progress-report-card" className="surface-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold font-heading flex items-center gap-2">
            <Award className="w-5 h-5 text-[#C59B27]" /> تقرير إنجاز الطالب
          </h3>
          <button onClick={() => downloadSnapshot('progress-report-card', 'khatwa-report.png')} className="px-3 py-1.5 rounded-xl bg-[#1E5631] text-white text-xs font-bold flex items-center gap-1.5">
            <Download className="w-4 h-4" /> حفظ كصورة
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712]">
            <Flame className="w-6 h-6 text-[#C59B27] mx-auto mb-1" />
            <div className="text-2xl font-black font-heading">{stats.points}</div>
            <div className="text-xs opacity-70">نقاط الإنجاز</div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712]">
            <Clock className="w-6 h-6 text-[#1E5631] mx-auto mb-1" />
            <div className="text-2xl font-black font-heading">{stats.minutes}</div>
            <div className="text-xs opacity-70">دقيقة مذاكرة</div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712]">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
            <div className="text-2xl font-black font-heading">{backlog.filter((b) => b.done).length}/{backlog.length}</div>
            <div className="text-xs opacity-70">دروس المتراكم</div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712]">
            <Award className="w-6 h-6 text-[#C59B27] mx-auto mb-1" />
            <div className="text-2xl font-black font-heading">{schedule.filter((s) => s.done).length}</div>
            <div className="text-xs opacity-70">مهام اليوم</div>
          </div>
        </div>
      </div>
    </div>
  );
}
function CommunityAndCards({ userId }) {
  const [subTab, setSubTab] = useState('cards');
  const [cards, setCards] = useState(() => db.get('flashcards', [
    { id: 'c1', q: 'ما هي وحدة قياس الفيض المغناطيسي؟', a: 'الويبر (Wb) ويكافئ تسلا × متر²', flipped: false }
  ]));
  const [qInput, setQInput] = useState('');
  const [aInput, setAInput] = useState('');

  const [grades, setGrades] = useState(() => db.get('grades', []));
  const [examName, setExamName] = useState('');
  const [score, setScore] = useState('');
  const [maxScore, setMaxScore] = useState('100');

  const [posts, setPosts] = useState(() => db.get('posts', [
    { id: 'p1', author: 'فريق خطوة', text: 'مرحباً بكم في مجتمع المذاكرة! شاركوا ملخصاتكم وأسئلتكم هنا 🌟' }
  ]));
  const [postText, setPostText] = useState('');

  const addCard = async (e) => {
    e.preventDefault();
    if (!qInput.trim() || !aInput.trim()) return;
    const updated = await db.add('flashcards', { q: qInput, a: aInput, flipped: false }, userId);
    setCards(updated);
    setQInput('');
    setAInput('');
  };

  const addGrade = async (e) => {
    e.preventDefault();
    if (!examName.trim() || !score) return;
    const updated = await db.add('grades', { examName, score: Number(score), maxScore: Number(maxScore) }, userId);
    setGrades(updated);
    setExamName('');
    setScore('');
  };

  const addPost = async (e) => {
    e.preventDefault();
    if (!postText.trim()) return;
    const updated = await db.add('posts', { author: 'طالب مجتهد', text: postText }, userId);
    setPosts(updated);
    setPostText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => setSubTab('cards')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 ${subTab === 'cards' ? 'bg-[#1E5631] text-white' : 'surface-card'}`}>
          <Layers className="w-4 h-4" /> البطاقات التعليمية
        </button>
        <button onClick={() => setSubTab('grades')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 ${subTab === 'grades' ? 'bg-[#1E5631] text-white' : 'surface-card'}`}>
          <GraduationCap className="w-4 h-4" /> سجل الدرجات
        </button>
        <button onClick={() => setSubTab('forum')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 ${subTab === 'forum' ? 'bg-[#1E5631] text-white' : 'surface-card'}`}>
          <MessageSquare className="w-4 h-4" /> المنتدى والمجموعات
        </button>
      </div>

      {subTab === 'cards' && (
        <div className="surface-card p-6 space-y-4">
          <h3 className="text-lg font-bold font-heading">بطاقات الحفظ والمراجعة السريعة</h3>
          <form onSubmit={addCard} className="grid sm:grid-cols-3 gap-2">
            <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="السؤال أو المصطلح..." className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <input value={aInput} onChange={(e) => setAInput(e.target.value)} placeholder="الإجابة أو التعريف..." className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#C59B27] text-white font-bold text-sm flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> إضافة بطاقة
            </button>
          </form>
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            {cards.map((c) => (
              <div
                key={c.id}
                onClick={() => setCards(cards.map((item) => item.id === c.id ? { ...item, flipped: !item.flipped } : item))}
                className="p-4 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-[#FAF8F5] dark:bg-[#0E1712] cursor-pointer relative group"
              >
                <div className="text-xs font-bold text-[#C59B27] mb-1">{c.flipped ? 'الإجابة (اضغط للقلب):' : 'السؤال (اضغط لكشف الإجابة):'}</div>
                <div className="font-bold text-sm">{c.flipped ? c.a : c.q}</div>
                <button
                  onClick={async (e) => { e.stopPropagation(); setCards(await db.remove('flashcards', c.id, userId)); }}
                  className="absolute top-3 left-3 text-red-500 opacity-60 hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'grades' && (
        <div className="surface-card p-6 space-y-4">
          <h3 className="text-lg font-bold font-heading">متابعة درجات الامتحانات الشاملة</h3>
          <form onSubmit={addGrade} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="اسم المادة / الامتحان" className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <input type="number" value={score} onChange={(e) => setScore(e.target.value)} placeholder="درجتك" className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <input type="number" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} placeholder="الدرجة النهائية" className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <button type="submit" className="col-span-2 sm:col-span-1 px-4 py-2 rounded-xl bg-[#1E5631] text-white font-bold text-sm">حفظ الدرجة</button>
          </form>
          <div className="space-y-2">
            {grades.map((g) => {
              const pct = Math.round((g.score / (g.maxScore || 100)) * 100);
              return (
                <div key={g.id} className="p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{g.examName}</div>
                    <div className="text-xs opacity-70">{g.score} من {g.maxScore} ({pct}%)</div>
                  </div>
                  <button onClick={async () => setGrades(await db.remove('grades', g.id, userId))} className="text-red-500 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'forum' && (
        <div className="surface-card p-6 space-y-4">
          <h3 className="text-lg font-bold font-heading">ساحة النقاش وتبادل الخبرات</h3>
          <form onSubmit={addPost} className="flex gap-2">
            <input value={postText} onChange={(e) => setPostText(e.target.value)} placeholder="اكتب سؤالاً أو نصيحة لزملائك..." className="flex-1 px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1E5631] text-white font-bold text-sm">نشر</button>
          </form>
          <div className="space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712] border border-[#E6E1D6]/60">
                <div className="text-xs font-bold text-[#1E5631] dark:text-[#C59B27] mb-1">{p.author}</div>
                <p className="text-sm">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
import { AuthScreen, AppShell } from './Layout';

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('khatwa_dark') === '1');
  const [tab, setTab] = useState('backlog');
  const [user, setUser] = useState(() => db.get('user', null));
  const [backlog, setBacklog] = useState(() => db.get('backlog', []));
  const [lesson, setLesson] = useState('');
  const [subj, setSubj] = useState('الكيمياء');
  const [schedule, setSchedule] = useState(() => db.get('schedule', []));
  const [task, setTask] = useState('');
  const [time, setTime] = useState('04:00 م');
  const [stats, setStats] = useState(() => db.get('stats', { points: 120, minutes: 45 }));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('khatwa_dark', dark ? '1' : '0');
  }, [dark]);

  useEffect(() => {
    if (user?.id && user.id !== 'guest') {
      db.syncAll(user.id).then(() => {
        setBacklog(db.get('backlog', []));
        setSchedule(db.get('schedule', []));
      });
    }
  }, [user]);

  const addMins = (m) => {
    const next = { points: stats.points + m * 2, minutes: stats.minutes + m };
    setStats(next);
    db.set('stats', next);
  };

  if (!user) return <AuthScreen onLogin={setUser} />;

  return (
    <AppShell user={user} stats={stats} dark={dark} setDark={setDark} onLogout={() => { db.set('user', null); setUser(null); }} tab={tab} setTab={setTab}>
      {tab === 'backlog' && (
        <div className="surface-card p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading flex items-center gap-2"><BookOpen className="w-5 h-5 text-[#C59B27]" /> منظم المتراكم</h2>
            <span className="text-xs font-bold opacity-70">{backlog.filter((b) => b.done).length}/{backlog.length}</span>
          </div>
          <form onSubmit={async (e) => { e.preventDefault(); if (!lesson.trim()) return; setBacklog(await db.add('backlog', { title: lesson, subject: subj, done: false }, user.id)); setLesson(''); }} className="grid sm:grid-cols-4 gap-2">
            <input value={lesson} onChange={(e) => setLesson(e.target.value)} placeholder="اسم الدرس..." className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <input value={subj} onChange={(e) => setSubj(e.target.value)} placeholder="المادة" className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1E5631] text-white font-bold text-sm">إضافة</button>
          </form>
          <div className="space-y-2">
            {backlog.map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712] flex justify-between items-center">
                <button onClick={async () => { const u = await db.toggle('backlog', item.id, 'done', user.id); setBacklog(u); if (!item.done) addMins(15); }} className="flex items-center gap-2 text-right flex-1">
                  {item.done ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 opacity-40" />}
                  <span className={item.done ? 'line-through opacity-50 font-bold text-sm' : 'font-bold text-sm'}>{item.title} ({item.subject})</span>
                </button>
                <button onClick={async () => setBacklog(await db.remove('backlog', item.id, user.id))} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'schedule' && (
        <div id="daily-schedule-card" className="surface-card p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold font-heading flex items-center gap-2"><Calendar className="w-5 h-5 text-[#C59B27]" /> جدول اليوم</h2>
            <button onClick={() => downloadSnapshot('daily-schedule-card', 'khatwa-schedule.png')} className="px-3 py-1.5 rounded-xl bg-[#C59B27] text-white text-xs font-bold">تصدير صورة</button>
          </div>
          <form onSubmit={async (e) => { e.preventDefault(); if (!task.trim()) return; setSchedule(await db.add('schedule', { title: task, time, done: false }, user.id)); setTask(''); }} className="grid sm:grid-cols-4 gap-2">
            <input value={task} onChange={(e) => setTask(e.target.value)} placeholder="المهمة..." className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="الوقت" className="px-3 py-2 rounded-xl border border-[#E6E1D6] dark:border-[#24382C] bg-transparent text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#1E5631] text-white font-bold text-sm">جدولة</button>
          </form>
          <div className="space-y-2">
            {schedule.map((t) => (
              <div key={t.id} className="p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0E1712] flex justify-between items-center">
                <button onClick={async () => setSchedule(await db.toggle('schedule', t.id, 'done', user.id))} className="flex items-center gap-2 text-right flex-1">
                  {t.done ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 opacity-40" />}
                  <span className={t.done ? 'line-through opacity-50 font-bold text-sm' : 'font-bold text-sm'}>{t.title} - {t.time}</span>
                </button>
                <button onClick={async () => setSchedule(await db.remove('schedule', t.id, user.id))} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'study' && <StudySection stats={stats} onAddMinutes={addMins} backlog={backlog} schedule={schedule} />}
      {tab === 'community' && <CommunityAndCards userId={user.id} />}
    </AppShell>
  );
}
