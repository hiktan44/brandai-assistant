import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar as CalendarIcon, Loader2, Sparkles, Clock } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AutoScheduleDialog({ open, onClose, campaignId, onComplete }) {
  const [loading, setLoading] = useState(false);
  const [durationWeeks, setDurationWeeks] = useState("2");
  const [postsPerWeek, setPostsPerWeek] = useState("3");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPlatforms, setSelectedPlatforms] = useState(["instagram", "linkedin"]);

  const platforms = [
    { id: "instagram", label: "Instagram" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "twitter", label: "Twitter" },
    { id: "facebook", label: "Facebook" }
  ];

  const handlePlatformToggle = (platformId) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const handleSchedule = async () => {
    setLoading(true);
    try {
      await base44.functions.invoke('autoScheduleCampaign', {
        campaign_id: campaignId,
        start_date: startDate,
        duration_weeks: parseInt(durationWeeks),
        posts_per_week: parseInt(postsPerWeek),
        platforms: selectedPlatforms
      });
      if (onComplete) onComplete();
      onClose();
      alert("İçerik planı başarıyla oluşturuldu! Takvimden onaylayabilirsiniz.");
    } catch (error) {
      console.error(error);
      alert("Planlama sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 text-white border-white/10 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-5 h-5 text-violet-400" />
            Otomatik İçerik Planlayıcı
          </DialogTitle>
          <DialogDescription className="text-white/60">
            Yapay zeka, kampanya hedeflerinize ve en iyi etkileşim saatlerine göre optimize edilmiş bir takvim oluşturacak.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Hedef Platformlar</Label>
            <div className="grid grid-cols-2 gap-3">
              {platforms.map(platform => (
                <div 
                  key={platform.id}
                  onClick={() => handlePlatformToggle(platform.id)}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedPlatforms.includes(platform.id)
                      ? "bg-violet-500/20 border-violet-500 text-white"
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                  }`}
                >
                  <Checkbox 
                    checked={selectedPlatforms.includes(platform.id)}
                    className="border-white/50 data-[state=checked]:bg-violet-500 data-[state=checked]:border-violet-500"
                  />
                  <span>{platform.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Başlangıç Tarihi</Label>
              <div className="relative">
                <Input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-white/5 border-white/10 pl-10"
                />
                <CalendarIcon className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Süre</Label>
              <Select value={durationWeeks} onValueChange={setDurationWeeks}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Hafta</SelectItem>
                  <SelectItem value="2">2 Hafta</SelectItem>
                  <SelectItem value="4">1 Ay</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Sıklık (Gönderi / Hafta)</Label>
            <Select value={postsPerWeek} onValueChange={setPostsPerWeek}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Haftada 2 (Minimum)</SelectItem>
                <SelectItem value="3">Haftada 3 (Önerilen)</SelectItem>
                <SelectItem value="5">Haftada 5 (Aktif)</SelectItem>
                <SelectItem value="7">Her Gün (Yoğun)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex gap-3">
             <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
             <p className="text-sm text-blue-200">
               Sistem, geçmiş performans verilerine göre her platform için <strong>en iyi paylaşım saatlerini</strong> otomatik belirleyecektir.
             </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="hover:bg-white/10">İptal</Button>
          <Button 
            onClick={handleSchedule} 
            disabled={loading || selectedPlatforms.length === 0}
            className="bg-gradient-to-r from-violet-600 to-indigo-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Plan Oluşturuluyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Planı Oluştur
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}