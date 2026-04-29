"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bird, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Split,
  MessageCircle,
  Copy
} from 'lucide-react';

export default function TwitterPage() {
  const [sourceText, setSourceText] = useState("");
  const [tweets, setTweets] = useState([""]);

  const handleSplit = () => {
    // Simple logic: split by double newlines as a starting point
    const splitText = sourceText.split(/\n\n+/).filter(t => t.trim() !== "");
    if (splitText.length > 0) {
      setTweets(splitText);
    }
  };

  const updateTweet = (index, value) => {
    const newTweets = [...tweets];
    newTweets[index] = value;
    setTweets(newTweets);
  };

  const addTweet = (index) => {
    const newTweets = [...tweets];
    newTweets.splice(index + 1, 0, "");
    setTweets(newTweets);
  };

  const removeTweet = (index) => {
    if (tweets.length === 1) return;
    const newTweets = tweets.filter((_, i) => i !== index);
    setTweets(newTweets);
  };

  const postTweet = (text) => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full py-10">
      <header className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-5xl font-bold font-outfit flex items-center gap-4">
            <Bird className="w-12 h-12 text-sky-500" />
            Thread Splitter
          </h1>
          <p className="text-slate-500 text-lg">Convert your long regional transcription into a perfectly sized Twitter thread.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Source Text Input */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Source Transcription</h3>
            <button 
              onClick={handleSplit}
              className="flex items-center gap-2 text-primary font-bold text-sm hover:underline"
            >
              <Split className="w-4 h-4" />
              Auto-Split by Paragraph
            </button>
          </div>
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste your Bhojpuri/Maithili/Assamese transcription here..."
            className="card-premium bg-white min-h-[500px] w-full p-6 text-lg leading-relaxed focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
          />
        </section>

        {/* Thread Preview */}
        <section className="flex flex-col gap-6">
          <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm px-2">Thread Preview</h3>
          <div className="flex flex-col gap-4">
            <AnimatePresence mode="popLayout">
              {tweets.map((tweet, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="card-premium bg-white flex flex-col gap-4 border-l-4 border-sky-400 group"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-sky-50 rounded-full flex items-center justify-center text-sky-600 font-bold text-xs">
                        {i + 1}
                      </div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tweet {i + 1}</span>
                    </div>
                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => addTweet(i)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400" title="Add Tweet After">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button onClick={() => removeTweet(i)} className="p-2 hover:bg-rose-50 rounded-lg text-rose-400" title="Remove Tweet">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={tweet}
                    onChange={(e) => updateTweet(i, e.target.value)}
                    className="w-full bg-transparent border-none outline-none resize-none text-slate-800 leading-relaxed min-h-[100px]"
                    placeholder="Write your tweet..."
                  />

                  <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                    <span className={tweet.length > 280 ? "text-rose-500 font-bold text-xs" : "text-slate-400 text-xs"}>
                      {tweet.length} / 280
                    </span>
                    <button 
                      onClick={() => postTweet(tweet)}
                      className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-xl text-xs font-bold hover:bg-sky-600 transition-all"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Post Tweet
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button 
              onClick={() => addTweet(tweets.length - 1)}
              className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-primary hover:text-primary transition-all font-bold"
            >
              <Plus className="w-5 h-5" />
              Add Tweet to Thread
            </button>

            <div className="mt-6 flex gap-4">
              <button 
                onClick={() => tweets.forEach(t => postTweet(t))}
                className="flex-1 flex items-center justify-center gap-3 py-4 bg-sky-500 text-white rounded-2xl font-bold shadow-xl shadow-sky-200 hover:bg-sky-600 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                Launch Full Thread
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(tweets.join("\n\n"));
                  alert("Thread copied!");
                }}
                className="p-4 glass rounded-2xl text-slate-600 hover:bg-white transition-all"
              >
                <Copy className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
