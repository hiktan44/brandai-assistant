import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, Sparkles, Target, Palette, AlignLeft, Hash } from "lucide-react";
import { motion } from "framer-motion";

export default function OptimizeContentDialog({ content, brand, open, onClose, onOptimize }) {
  const [optimizationType, setOptimizationType] = useState("all");
  const [targetAudience, setTargetAudience] = useState("");
  const [desiredTone, setDesiredTone] = useState("");
  const [lengthPreference, setLengthPreference] = useState("medium"); // short, medium, long
  const [customInstructions, setCustomInstructions] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      await onOptimize({
        contentId: content.id,
        optimizationType,
        targetAudience,
        desiredTone,
        lengthPreference,
        customInstructions
      });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!content) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#1a1b26] border-white/10 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-violet-400" />
            İçeriği Optimize Et
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Neyi optimize etmek istersiniz?</Label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "all", label: "Tam Optimize", icon: Sparkles },
                { id: "caption", label: "Sadece Metin", icon: AlignLeft },
                { id: "hashtags", label: "Hashtag'ler", icon: Hash },
                { id: "image", label: "Görsel Prompt", icon: Palette },
                { id: "tone", label: "Ton Değişimi", icon: Target },
              ].map((type) => (
                <div
                  key={type.id}
                  onClick={() => setOptimizationType(type.id)}
                  className={`cursor-pointer flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    optimizationType === type.id
                      ? "bg-violet-500/20 border-violet-500/50 text-violet-200"
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                  }`}
                >
                  <type.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{type.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-white/50">İstenen Ton</Label>
                <Select value={desiredTone} onValueChange={setDesiredTone}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Mevcut Tonu Koru" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Mevcut Tonu Koru</SelectItem>
                    <SelectItem value="professional">Daha Profesyonel</SelectItem>
                    <SelectItem value="friendly">Daha Samimi</SelectItem>
                    <SelectItem value="energetic">Daha Enerjik</SelectItem>
                    <SelectItem value="humorous">Esprili</SelectItem>
                    <SelectItem value="urgent">Harekete Geçirici (Acil)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-white/50">Uzunluk</Label>
                <Select value={lengthPreference} onValueChange={setLengthPreference}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Kısa ve Öz</SelectItem>
                    <SelectItem value="medium">Dengeli</SelectItem>
                    <SelectItem value="long">Detaylı</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-white/50">Özel Hedef Kitle (Opsiyonel)</Label>
              <Textarea 
                placeholder="Örn: 18-25 yaş arası öğrenciler, teknoloji meraklıları..."
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="bg-white/5 border-white/10 h-20 resize-none text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-white/50">Ek Talimatlar (Opsiyonel)</Label>
              <Textarea 
                placeholder="Örn: Emoji kullanımını artır, soru ile bitir..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                className="bg-white/5 border-white/10 h-20 resize-none text-sm"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="text-white/50 hover:text-white">
            İptal
          </Button>
          <Button 
            onClick={handleOptimize}
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white min-w-[120px]"
          >
            {loading ? (
              <>
                <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                İşleniyor...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Optimize Et
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}