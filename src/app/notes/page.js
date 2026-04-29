"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  StickyNote, 
  Trash2, 
  Copy,
  Languages,
  Calendar
} from 'lucide-react';
import { db, getNotes, saveNote } from '@/lib/db';

const COLORS = [
  { name: 'Blue', class: 'bg-blue-50 border-blue-200 text-blue-700' },
  { name: 'Rose', class: 'bg-rose-50 border-rose-200 text-rose-700' },
  { name: 'Amber', class: 'bg-amber-50 border-amber-200 text-amber-700' },
  { name: 'Emerald', class: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { name: 'Indigo', class: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
];

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState({ title: '', content: '', language: 'bhojpuri', color: 'blue' });
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    const allNotes = await getNotes();
    setNotes(allNotes);
  };

  const handleAddNote = async () => {
    if (!newNote.title || !newNote.content) return;
    await saveNote(newNote.title, newNote.content, newNote.language, newNote.color);
    setIsAdding(false);
    setNewNote({ title: '', content: '', language: 'bhojpuri', color: 'blue' });
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await db.notes.delete(id);
    fetchNotes();
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full py-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-5xl font-bold font-outfit">Regional Notebook</h1>
          <p className="text-slate-500 text-lg">Save your thoughts, poems, or letters in your native dialect.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="btn-primary flex items-center gap-2 h-fit"
        >
          <Plus className="w-5 h-5" />
          Create Note
        </button>
      </header>

      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input 
          type="text"
          placeholder="Search through notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 glass rounded-2xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
        />
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredNotes.map((note) => {
            const colorClass = COLORS.find(c => c.name.toLowerCase() === note.color.toLowerCase())?.class || COLORS[0].class;
            return (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`card-premium ${colorClass} flex flex-col gap-4 border-2 group`}
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold font-outfit line-clamp-1">{note.title}</h3>
                  <button 
                    onClick={() => deleteNote(note.id)}
                    className="p-2 hover:bg-black/5 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-slate-700 leading-relaxed line-clamp-4 flex-1">
                  {note.content}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-black/5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-60">
                    <Languages className="w-3 h-3" />
                    {note.language}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-60">
                    <Calendar className="w-3 h-3" />
                    {new Date(note.timestamp).toLocaleDateString()}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredNotes.length === 0 && !isAdding && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-4">
          <StickyNote className="w-16 h-16 opacity-20" />
          <p className="text-xl font-medium">No notes found. Start by creating one!</p>
        </div>
      )}

      {/* Add Note Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl relative z-10 flex flex-col gap-6"
            >
              <h2 className="text-3xl font-bold font-outfit">New Regional Note</h2>
              
              <input 
                type="text"
                placeholder="Note Title (e.g. My Poem)"
                value={newNote.title}
                onChange={(e) => setNewNote({...newNote, title: e.target.value})}
                className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-xl"
              />

              <div className="flex flex-wrap gap-3">
                {['bhojpuri', 'maithili', 'assamese'].map(l => (
                  <button 
                    key={l}
                    onClick={() => setNewNote({...newNote, language: l})}
                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                      newNote.language === l ? "bg-primary text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <textarea 
                placeholder="Write your note here..."
                value={newNote.content}
                onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                className="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 outline-none focus:ring-2 focus:ring-primary/20 transition-all min-h-[200px] resize-none"
              />

              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  {COLORS.map(c => (
                    <button 
                      key={c.name}
                      onClick={() => setNewNote({...newNote, color: c.name})}
                      className={`w-8 h-8 rounded-full border-2 ${c.class.split(' ')[0]} ${
                        newNote.color === c.name ? "border-slate-900" : "border-transparent"
                      }`}
                      title={c.name}
                    />
                  ))}
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setIsAdding(false)} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800">Cancel</button>
                  <button onClick={handleAddNote} className="btn-primary">Save Note</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
