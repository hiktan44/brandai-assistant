import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Facebook,
  Linkedin,
  Twitter
} from "lucide-react";
import { createPageUrl } from "@/utils";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { tr } from "date-fns/locale";

export default function ContentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => base44.entities.Campaign.list(),
  });

  const { data: contents = [] } = useQuery({
    queryKey: ["contents"],
    queryFn: () => base44.entities.Content.list(),
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const platformIcons = {
    instagram: Instagram,
    facebook: Facebook,
    linkedin: Linkedin,
    twitter: Twitter,
  };

  const getBrandName = (brandId) => {
    const brand = brands.find(b => b.id === brandId);
    return brand?.brand_name || "Bilinmeyen";
  };

  const getContentForDay = (day) => {
    // For demo purposes, distribute content across the month
    // In production, you'd use actual scheduled dates
    const dayOfMonth = day.getDate();
    return contents.filter((_, index) => (index % 30) === (dayOfMonth - 1));
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight">BrandAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
                Galeri
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">İçerik Takvimi</h1>
              <p className="text-white/50">Sosyal medya içeriklerinizi planlayın</p>
            </div>
          </div>

          {/* Calendar Controls */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <Button
                onClick={prevMonth}
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <h2 className="text-2xl font-semibold">
                {format(currentDate, "MMMM yyyy", { locale: tr })}
              </h2>
              <Button
                onClick={nextMonth}
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((day) => (
                <div key={day} className="text-center text-white/40 text-sm font-medium py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {daysInMonth.map((day, i) => {
                const dayContents = getContentForDay(day);
                const isToday = isSameDay(day, new Date());

                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.01 }}
                    className={`min-h-[120px] rounded-xl border p-3 transition-all ${
                      isToday
                        ? "bg-violet-500/20 border-violet-500/50"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className={`text-sm font-medium mb-2 ${
                      isToday ? "text-violet-300" : "text-white/60"
                    }`}>
                      {format(day, "d")}
                    </div>

                    <div className="space-y-1">
                      {dayContents.slice(0, 3).map((content) => {
                        const PlatformIcon = platformIcons[content.platform];
                        return (
                          <Link
                            key={content.id}
                            to={createPageUrl("CampaignDetail") + `?id=${content.campaign_id}`}
                          >
                            <div className="bg-gradient-to-r from-violet-500/20 to-indigo-500/20 rounded-lg p-2 text-xs hover:from-violet-500/30 hover:to-indigo-500/30 transition-all">
                              <div className="flex items-center gap-1 mb-1">
                                {PlatformIcon && <PlatformIcon className="w-3 h-3" />}
                                <span className="truncate text-white/80">
                                  {getBrandName(content.brand_id)}
                                </span>
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                      {dayContents.length > 3 && (
                        <div className="text-xs text-white/40 text-center py-1">
                          +{dayContents.length - 3} daha
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Campaign Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <div className="text-white/50 text-sm mb-2">Toplam Kampanya</div>
              <div className="text-3xl font-bold text-violet-400">{campaigns.length}</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <div className="text-white/50 text-sm mb-2">Toplam İçerik</div>
              <div className="text-3xl font-bold text-indigo-400">{contents.length}</div>
            </div>
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <div className="text-white/50 text-sm mb-2">Aktif Markalar</div>
              <div className="text-3xl font-bold text-purple-400">{brands.length}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}