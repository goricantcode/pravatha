"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Mic2, 
  Bird, 
  Mail, 
  FileText, 
  ArrowRight,
  Sparkles,
  Languages,
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { getHistory, getNotes } from '@/lib/db';

export default function Home() {
  const [stats, setStats] = React.useState({ history: 0, notes: 0 });
  const [recentHistory, setRecentHistory] = React.useState([]);

  React.useEffect(() => {
    const fetchData = async () => {
      const history = await getHistory();
      const notes = await getNotes();
      setStats({ history: history.length, notes: notes.length });
      setRecentHistory(history.slice(0, 3));
    };
    fetchData();
  }, []);
  return (
    <div className="flex flex-col gap-10 max-w-6xl">
      {/* Hero Section */}
      <header className="flex flex-col gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-primary font-bold tracking-wider uppercase text-sm"
        >
          <Sparkles className="w-4 h-4" />
          Powered by Regional STT
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-6xl font-bold font-outfit text-slate-900 leading-tight"
        >
          Your Voice, Your Language, <br />
          <span className="text-primary italic">Universal Action.</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-slate-500 max-w-2xl leading-relaxed"
        >
          Break the typing barrier. Dictate in Bhojpuri, Maithili, or Assamese and let Pravatha handle the rest—from Twitter threads to formal applications.
        </motion.p>
      </header>

      {/* Language Selection Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { lang: 'Bhojpuri', code: 'bhojpuri', color: 'bg-rose-500', desc: 'Transform your spoken Bhojpuri into digital content.' },
          { lang: 'Maithili', code: 'maithili', color: 'bg-amber-500', desc: 'Communicate fluently in Maithili across all platforms.' },
          { lang: 'Assamese', code: 'assamese', color: 'bg-emerald-500', desc: 'Direct Assamese voice-to-text automation.' }
        ].map((item, i) => (
          <motion.div
            key={item.code}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + (i * 0.1) }}
            className="card-premium group cursor-pointer overflow-hidden relative"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${item.color} opacity-10 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150`} />
            <div className="flex flex-col gap-4 relative z-10">
              <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                <Languages className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold font-outfit">{item.lang}</h3>
              <p className="text-slate-500 leading-relaxed">{item.desc}</p>
              <Link href={`/dictate?lang=${item.code}`} className="flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                Start Dictating <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Recent Actions / Tools */}
      <section className="flex flex-col gap-6">
        <h2 className="text-3xl font-bold font-outfit">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Bird, label: 'Thread Splitter', desc: 'Manual thread splitting', href: '/twitter' },
            { icon: Mail, label: 'Email Draft', desc: 'Pre-filled Gmail body', href: '/gmail' },
            { icon: FileText, label: 'Doc Creator', desc: 'Export as Word/PDF', href: '/docs' },
            { icon: Mic2, label: `${stats.notes} Saved Notes`, desc: 'Your regional notebook', href: '/notes' },
          ].map((action, i) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + (i * 0.1) }}
              className="p-4 glass rounded-2xl flex items-center gap-4 hover:bg-white transition-all cursor-pointer border-transparent hover:border-primary/20 border"
            >
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                <action.icon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold">{action.label}</h4>
                <p className="text-xs text-slate-400">{action.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* History Sneak Peek */}
      <section className="card-premium flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold font-outfit">Recent History</h2>
          <Link href="/history" className="text-primary text-sm font-bold">View All</Link>
        </div>
        <div className="flex flex-col gap-3">
          {recentHistory.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl">
              <div className="flex items-center gap-4">
                <span className={`w-2 h-2 rounded-full ${
                  item.language === 'bhojpuri' ? 'bg-rose-500' : 
                  item.language === 'maithili' ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
                <p className="font-medium text-slate-700 line-clamp-1">"{item.text}"</p>
              </div>
              <span className="text-xs text-slate-400 whitespace-nowrap">
                {new Date(item.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
          {recentHistory.length === 0 && (
            <p className="text-center py-4 text-slate-400 text-sm">No recent activity yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
