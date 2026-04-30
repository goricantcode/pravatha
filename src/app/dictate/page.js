"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic2, 
  StopCircle, 
  RotateCcw, 
  Copy, 
  Bird, 
  Mail, 
  FileText,
  AlertCircle,
  Loader2
} from 'lucide-react';
import VoiceVisualizer from '@/components/VoiceVisualizer';
import { transcribe } from '@/lib/api';
import { saveHistory } from '@/lib/db';

export default function DictatePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState('bhojpuri');
  const [transcription, setTranscription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analyser, setAnalyser] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      analyser.fftSize = 256;
      setAnalyser(analyser);
      audioContextRef.current = audioContext;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const webmBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        
        // Use our new WAV converter!
        try {
          const { convertToWav } = await import('@/lib/audio');
          const wavBlob = await convertToWav(webmBlob);
          handleTranscription(wavBlob);
        } catch (err) {
          console.error("WAV Conversion Error:", err);
          setError("Audio processing failed.");
        }
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
    } catch (err) {
      console.error("Recording error:", err);
      setError("Microphone access denied. Please check your settings.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscription = async (blob) => {
    setIsLoading(true);
    try {
      const data = await transcribe(blob, language);
      setTranscription(data.transcription);
      
      // Save to history automatically
      if (data.transcription) {
        await saveHistory(data.transcription, language, 'dictation');
      }
    } catch (err) {
      console.error("Full Transcription Error:", err);
      const errMsg = err.response?.data?.error || err.message || "Unknown error";
      setError(`Backend Error: ${errMsg}. Check if app.py is running on port 5000.`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcription);
    // Add toast notification here later
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full py-10">
      <header className="text-center flex flex-col gap-4">
        <h1 className="text-5xl font-bold font-outfit">Dictation Terminal</h1>
        <p className="text-slate-500">Select your language and start speaking. Your voice will be converted to text in real-time.</p>
      </header>

      {/* Language Toggle */}
      <div className="flex justify-center gap-4 p-2 bg-slate-100 rounded-2xl w-fit mx-auto">
        {['bhojpuri', 'maithili', 'assamese'].map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`px-6 py-2 rounded-xl font-bold transition-all capitalize ${
              language === lang ? "bg-white shadow-md text-primary" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Recording Area */}
      <div className="card-premium flex flex-col items-center gap-8 py-12">
        <div className="w-full max-w-md">
          <VoiceVisualizer isRecording={isRecording} analyser={analyser} />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isLoading}
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all shadow-2xl relative ${
            isRecording ? "bg-rose-500 shadow-rose-200" : "bg-primary shadow-indigo-200"
          } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isLoading ? (
            <Loader2 className="w-12 h-12 text-white animate-spin" />
          ) : isRecording ? (
            <StopCircle className="w-12 h-12 text-white" />
          ) : (
            <Mic2 className="w-12 h-12 text-white" />
          )}
          
          {isRecording && (
            <motion.div 
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute inset-0 bg-rose-500 rounded-full z-[-1]"
            />
          )}
        </motion.button>

        <p className={`font-bold tracking-widest uppercase text-sm ${isRecording ? "text-rose-500 animate-pulse" : "text-slate-400"}`}>
          {isLoading ? "Processing..." : isRecording ? "Recording..." : "Tap to Speak"}
        </p>
      </div>

      {/* Result Area */}
      <AnimatePresence>
        {(transcription || error) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-4"
          >
            <div className="flex justify-between items-center px-2">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Transcription Result
              </h3>
              <div className="flex gap-2">
                <button onClick={() => setTranscription('')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                  <RotateCcw className="w-5 h-5" />
                </button>
                <button onClick={copyToClipboard} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                  <Copy className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="card-premium bg-white min-h-[200px] relative">
              {error ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-rose-500">
                  <AlertCircle className="w-12 h-12" />
                  <p className="font-medium">{error}</p>
                </div>
              ) : (
                <p className="text-xl leading-relaxed text-slate-800 whitespace-pre-wrap">
                  {transcription || "Your transcription will appear here..."}
                </p>
              )}
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap gap-4 mt-2">
              <button className="flex items-center gap-3 px-6 py-3 bg-sky-500 text-white rounded-2xl font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-200">
                <Bird className="w-5 h-5" />
                Thread Splitter
              </button>
              <button className="flex items-center gap-3 px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition-all shadow-lg shadow-slate-200">
                <Mail className="w-5 h-5" />
                Draft Email
              </button>
              <button className="flex items-center gap-3 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200">
                <FileText className="w-5 h-5" />
                Export Doc
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
