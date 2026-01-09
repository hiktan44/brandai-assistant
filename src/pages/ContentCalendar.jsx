import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Loader2, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  Instagram,
  Facebook,
  Linkedin,
  Twitter,
  Clock,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  parseISO,
  isToday
} from "date-fns";
import { tr } from "date-fns/locale";

export default function ContentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedContent, setSelectedContent] = useState(null);

  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => base44.entities.Campaign.list(),
  });

  const { data: contents = [], isLoading, refetch } = useQuery({
    queryKey: ["contents"],
    queryFn: () => base44.entities.Content.list("-scheduled_date"),
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const getBrandName = (brandId) => {
    return brands.find(b => b.id === brandId)?.brand_name || "Bilinmeyen Marka";
  };

  const platformIcons = {
    instagram: Instagram,
    facebook: Facebook,
    linkedin: Linkedin,
    twitter: Twitter,
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const getContentForDay = (day) => {
    return contents.filter(content => {
      if (!content.scheduled_date) return false;
      return isSameDay(parseISO(content.scheduled_date), day);
    });
  };

  const approveContent = async (content) => {
    if (!content) return;
    await base44.entities.Content.update(content.id, {
      status: 'scheduled' // Move from draft to scheduled
    });
    refetch();
    if (selectedContent?.id === content.id) {
        setSelectedContent({...content, status: 'scheduled'});
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#F4E87A]/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#AFCB80]/30 rounded-full blur-3xl" />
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
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Galeri
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">İçerik Takvimi</h1>
              <p className="text-slate-900/50">Planlanmış ve taslak içeriklerinizi yönetin</p>
            </div>
            <div className="flex items-center gap-4 bg-white/60 rounded-xl p-1 border border-slate-900/10">
              <Button variant="ghost" size="icon" onClick={prevMonth}>
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <span className="text-lg font-medium min-w-[140px] text-center">
                {format(currentDate, "MMMM yyyy", { locale: tr })}
              </span>
              <Button variant="ghost" size="icon" onClick={nextMonth}>
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Calendar Grid */}
            <div className="lg:col-span-3 bg-white/60 border border-slate-900/10 rounded-3xl p-6 backdrop-blur-xl">
              <div className="grid grid-cols-7 gap-px mb-4">
                {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
                  <div key={day} className="text-center text-slate-900/40 text-sm py-2">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-4">
                {days.map((day, i) => {
                  const dayContents = getContentForDay(day);
                  const isSelected = selectedDay && isSameDay(day, selectedDay);
                  
                  return (
                    <motion.div
                      key={day.toISOString()}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.01 }}
                      onClick={() => setSelectedDay(day)}
                      className={`min-h-[120px] rounded-2xl p-3 cursor-pointer transition-all ${
                        isToday(day) ? 'bg-violet-500/10 border border-violet-500/30' : 
                        isSelected ? 'bg-white/10 border border-white/20' : 
                        'bg-white/60 border border-white/5 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-sm font-medium ${isToday(day) ? 'text-violet-400' : 'text-slate-900/60'}`}>
                          {format(day, "d")}
                        </span>
                        {dayContents.length > 0 && (
                          <span className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-slate-900/40">
                            {dayContents.length}
                          </span>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        {dayContents.slice(0, 3).map((content) => {
                          const Icon = platformIcons[content.platform] || Instagram;
                          return (
                            <div 
                              key={content.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedContent(content);
                              }}
                              className={`text-[10px] p-1.5 rounded-lg truncate flex items-center gap-1.5 transition-colors ${
                                content.status === 'draft' 
                                  ? 'bg-amber-500/10 text-amber-200 border border-amber-500/20 hover:bg-amber-500/20' 
                                  : 'bg-green-500/10 text-green-200 border border-green-500/20 hover:bg-green-500/20'
                              }`}
                            >
                              <Icon className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{getBrandName(content.brand_id)}</span>
                            </div>
                          );
                        })}
                        {dayContents.length > 3 && (
                          <div className="text-[10px] text-center text-slate-900/30 pt-1">
                            +{dayContents.length - 3} daha
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Stats */}
            <div className="space-y-6">
              <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-4">Özet</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900/50">Planlanmış</span>
                    <span className="font-bold text-green-400">
                        {contents.filter(c => c.status === 'scheduled').length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900/50">Taslak (Onay Bekleyen)</span>
                    <span className="font-bold text-amber-400">
                        {contents.filter(c => c.status === 'draft' && c.scheduled_date).length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-900/50">Yayınlanmış</span>
                    <span className="font-bold text-violet-400">
                        {contents.filter(c => c.status === 'published').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Content Detail Modal */}
      <Dialog open={!!selectedContent} onOpenChange={() => setSelectedContent(null)}>
        <DialogContent className="max-w-md bg-slate-900 border-slate-900/10 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedContent && React.createElement(platformIcons[selectedContent.platform] || Instagram, { className: "w-5 h-5" })}
              <span>{selectedContent && format(parseISO(selectedContent.scheduled_date), "d MMMM yyyy HH:mm", { locale: tr })}</span>
            </DialogTitle>
          </DialogHeader>

          {selectedContent && (
            <div className="space-y-6">
              <div className="relative aspect-video bg-black/40 rounded-xl overflow-hidden flex items-center justify-center">
                {selectedContent.image_url ? (
                  <SafeImage src={selectedContent.image_url} className="w-full h-full object-cover" />
                ) : (
                   <div className="text-center p-4">
                     <p className="text-slate-900/40 text-sm mb-2">Görsel Henüz Oluşturulmadı</p>
                     <p className="text-slate-900/20 text-xs italic">{selectedContent.image_prompt}</p>
                   </div>
                )}
                <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${
                    selectedContent.status === 'draft' 
                    ? 'bg-amber-500/90 text-black' 
                    : 'bg-green-500/90 text-black'
                }`}>
                    {selectedContent.status === 'draft' ? 'Taslak' : 'Onaylı'}
                </div>
              </div>

              <div>
                <h4 className="text-sm text-slate-900/50 mb-2">Metin</h4>
                <div className="bg-white/60 p-4 rounded-xl text-sm leading-relaxed max-h-40 overflow-y-auto">
                    {selectedContent.caption}
                </div>
              </div>

              {/* Approval Section */}
              {selectedContent.status === 'draft' ? (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5" />
                          <div>
                              <h4 className="text-amber-400 font-medium text-sm mb-1">Onay Bekliyor</h4>
                              <p className="text-amber-200/60 text-xs mb-3">
                                  Bu içerik otomatik planlandı. Takvime kesin olarak eklemek için onaylayın.
                              </p>
                              <Button 
                                onClick={() => approveContent(selectedContent)}
                                className="w-full bg-amber-500 hover:bg-amber-600 text-black font-medium"
                                size="sm"
                              >
                                  Onayla ve Zamanla
                              </Button>
                          </div>
                      </div>
                  </div>
              ) : (
                  <div className="flex items-center gap-2 text-green-400 bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Bu içerik yayınlanmak üzere zamanlandı.</span>
                  </div>
              )}
              
              <div className="flex items-center gap-2 text-slate-900/30 text-xs">
                <Clock className="w-3 h-3" />
                <span>AI tarafından en uygun saat olarak belirlendi.</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}