"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, 
  Trash2, 
  Copy, 
  Clock, 
  Globe,
  FileType,
  Search,
  MessageCircle,
  Bird,
  Mail
} from 'lucide-react';
import { db, getHistory } from '@/lib/db';
import Link from 'next/link';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  const deleteItem = async (id) => {
    await db.history.delete(id);
    fetchHistory();
  };

  const clearHistory = async () => {
    if (confirm("Are you sure you want to clear your entire history?")) {
      await db.history.clear();
      fetchHistory();
    }
  };

  const filteredHistory = history.filter(item => 
    item.text.toLowerCase().includes(search.toLowerCase()) ||
    item.language.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full py-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-5xl font-bold font-outfit flex items-center gap-4">
            <History className="w-12 h-12 text-primary" />
            Transcription History
          </h1>
          <p className="text-slate-500 text-lg">Your past local language transcriptions, stored privately on this device.</p>
        </div>
        <button 
          onClick={clearHistory}
          className="px-6 py-3 bg-rose-50 text-rose-600 rounded-2xl font-bold hover:bg-rose-100 transition-all text-sm"
        >
          Clear All
        </button>
      </header>

      {/* Search & Stats */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text"
            placeholder="Search through history..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 glass rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
        <div className="glass px-6 py-4 rounded-2xl flex items-center gap-6 text-sm font-bold text-slate-500">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            {history.length} Total
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            3 Languages
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="flex flex-col gap-4">
        <AnimatePresence mode="popLayout">
          {filteredHistory.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="card-premium bg-white group flex flex-col gap-4 border border-transparent hover:border-primary/10 transition-all"
            >
              <div className="flex justify-between items-start">
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-500 uppercase tracking-widest">
                    <Clock className="w-3 h-3" />
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-xs font-bold text-primary uppercase tracking-widest">
                    <Globe className="w-3 h-3" />
                    {item.language}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <FileType className="w-3 h-3" />
                    {item.type}
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(item.text);
                      alert("Copied to clipboard!");
                    }}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => deleteItem(item.id)}
                    className="p-2 hover:bg-rose-50 rounded-lg text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-lg text-slate-700 leading-relaxed line-clamp-3">
                {item.text}
              </p>

              <div className="flex gap-4 pt-4 border-t border-slate-50">
                <Link 
                  href={`/twitter?text=${encodeURIComponent(item.text)}`}
                  className="flex items-center gap-2 text-xs font-bold text-sky-500 hover:underline"
                >
                  <Bird className="w-4 h-4" /> Use in Twitter
                </Link>
                <Link 
                  href={`/gmail?body=${encodeURIComponent(item.text)}`}
                  className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:underline"
                >
                  <Mail className="w-4 h-4" /> Use in Gmail
                </Link>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredHistory.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <History className="w-16 h-16 mx-auto opacity-10 mb-4" />
            <p className="text-xl font-medium">Your history is empty.</p>
          </div>
        )}
      </div>
    </div>
  );
}
