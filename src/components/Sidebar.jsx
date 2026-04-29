"use client";
import React from 'react';
import { 
  LayoutDashboard, 
  Mic2, 
  MessageSquareText, 
  History, 
  Settings, 
  FileText,
  Bird,
  Mail
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: Mic2, label: 'Dictation', href: '/dictate' },
  { icon: MessageSquareText, label: 'Notes', href: '/notes' },
  { icon: History, label: 'History', href: '/history' },
];

const actionItems = [
  { icon: Bird, label: 'Twitter Thread', href: '/twitter' },
  { icon: Mail, label: 'Gmail Draft', href: '/gmail' },
  { icon: FileText, label: 'Documents', href: '/docs' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 h-screen glass border-r border-white/20 p-6 flex flex-col gap-8 fixed left-0 top-0 z-50">
      <div className="flex items-center gap-3 px-2">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
          <Mic2 className="text-white w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">
          Pravatha
        </h1>
      </div>

      <nav className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-slate-400 px-3 mb-2 uppercase tracking-wider">Main Menu</p>
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
              pathname === item.href 
                ? "bg-primary text-white shadow-lg shadow-primary/20" 
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <item.icon className={cn("w-5 h-5", pathname === item.href ? "text-white" : "text-slate-400 group-hover:text-primary")} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <nav className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-slate-400 px-3 mb-2 uppercase tracking-wider">Actions</p>
        {actionItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group",
              pathname === item.href 
                ? "bg-primary text-white shadow-lg shadow-primary/20" 
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            <item.icon className={cn("w-5 h-5", pathname === item.href ? "text-white" : "text-slate-400 group-hover:text-primary")} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto">
        <button className="flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-600 hover:bg-slate-100 w-full transition-all">
          <Settings className="w-5 h-5 text-slate-400" />
          <span className="font-medium">Settings</span>
        </button>
      </div>
    </aside>
  );
}
