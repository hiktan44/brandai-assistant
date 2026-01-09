import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  LayoutDashboard, 
  Megaphone, 
  CalendarDays, 
  Image as ImageIcon, 
  FlaskConical,
  Settings,
  LogOut,
  Sparkles,
  PenTool,
  Book
  } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Layout({ children }) {
  const location = useLocation();
  const path = location.pathname.replace("/", "");

  const isActive = (pageName) => {
    return path === pageName || (path === "" && pageName === "Home");
  };

  const navItems = [
    { name: "Home", label: "Analiz & Markalar", icon: LayoutDashboard },
    { name: "Campaigns", label: "Kampanyalar", icon: Megaphone },
    { name: "ContentCalendar", label: "Takvim", icon: CalendarDays },
    { name: "ABTesting", label: "A/B Testleri", icon: FlaskConical },
              { name: "AIWriter", label: "AI Yazar", icon: PenTool },
              { name: "Gallery", label: "Galeri", icon: ImageIcon },
    { name: "MyAccount", label: "Hesabım", icon: Settings },
    { name: "Documentation", label: "Dokümantasyon", icon: Book },
    ];

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-slate-900/10 bg-[#AFCB80]/50 backdrop-blur-xl fixed inset-y-0 left-0 z-50 flex flex-col">
        <div className="p-6">
          <Link to={createPageUrl("Home")} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <span className="font-bold text-white">B</span>
            </div>
            <span className="text-lg font-bold tracking-tight">BrandAI</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link key={item.name} to={createPageUrl(item.name)}>
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive(item.name)
                    ? "bg-orange-600 text-white shadow-lg shadow-orange-500/20"
                    : "text-black/60 hover:text-black hover:bg-white/60"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive(item.name) ? "text-white" : "text-black/70"}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-900/10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-black/60 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80]">
        {children}
      </main>
    </div>
  );
}