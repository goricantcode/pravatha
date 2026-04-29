"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Send, 
  User, 
  Type, 
  AlignLeft,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function GmailPage() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const launchGmail = () => {
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-5xl font-bold font-outfit flex items-center gap-4">
          <Mail className="w-12 h-12 text-slate-800" />
          Gmail Drafter
        </h1>
        <p className="text-slate-500 text-lg">Send professional emails in your local language without the hassle of typing.</p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        <div className="card-premium bg-white flex flex-col gap-6 p-8">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <User className="w-3 h-3" /> Recipient Email
            </label>
            <input 
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="e.g. panchayat@gmail.com"
              className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Type className="w-3 h-3" /> Subject Line
            </label>
            <input 
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Application for Road Repair"
              className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <AlignLeft className="w-3 h-3" /> Email Body
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Paste your regional transcription here..."
              className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 focus:ring-2 focus:ring-primary/20 outline-none transition-all min-h-[300px] resize-none leading-relaxed"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={launchGmail}
            className="mt-4 flex items-center justify-center gap-3 py-5 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-200 hover:bg-black transition-all"
          >
            <Send className="w-6 h-6" />
            Launch Gmail & Send
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Info Card */}
        <div className="bg-slate-900 text-slate-300 p-6 rounded-3xl flex items-start gap-4">
          <div className="bg-white/10 p-3 rounded-xl">
            <Sparkles className="w-6 h-6 text-amber-400" />
          </div>
          <div className="flex flex-col gap-1">
            <h4 className="text-white font-bold">Zero-Integration Safety</h4>
            <p className="text-sm leading-relaxed">
              DesiLink does not store your emails. When you click "Launch," we simply pre-fill your official Gmail app so you can review and send it yourself.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
