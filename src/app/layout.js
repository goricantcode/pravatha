import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata = {
  title: "Pravatha | Multilingual Automation Hub",
  description: "Automate your digital life in Bhojpuri, Maithili, and Assamese.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} antialiased`}>
      <body className="bg-slate-50 text-slate-900 min-h-screen flex">
        <Sidebar />
        <main className="flex-1 ml-72 p-8 min-h-screen flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
