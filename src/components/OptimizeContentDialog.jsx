import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Wand2, Target, Hash, Image, MessageSquare, Zap, Loader2 } from "lucide-react";

export default function OptimizeContentDialog({ content, brand, open, onClose, onOptimize }) {
  const [optimizationType, setOptimizationType] = useState("all");
  const [targetAudience, setTargetAudience] = useState("");
  const [desiredTone, setDesiredTone] = useState("");
  const [lengthPreference, setLengthPreference] = useState("same");
  const [customInstructions, setCustomInstructions] = useState("");
  const [optimizing, setOptimizing] = useState(false);

  const optimizationTypes = [
    { id: "all", name: "Tüm İçerik", icon: Wand2, desc: "Başlık, hashtag ve görsel prompt" },
    { id: "caption", name: "Sadece Metin", icon: MessageSquare, desc: "Caption'ı optimize et" },
    { id: "hashtags", name: "Hashtag'ler", icon: Hash, desc: "Daha etkili hashtag'ler" },
    { id: "image", name: "Görsel Prompt", icon: Image, desc: "Daha iyi görsel prompt" },
    { id: "tone", name: "Ton Ayarla", icon: Target, desc: "Farklı bir ton kullan" }
  ];

  const lengthOptions = [
    { id: "shorter", name: "Daha Kısa", desc: "Özet ve öz" },
    { id: "same", name: "Aynı Uzunluk", desc: "Benzer uzunluk" },
    { id: "longer", name: "Daha Uzun", desc: "Detaylı açıklama" }
  ];

  const handleOptimize = async () => {
    setOptimizing(true);
    await onOptimize({
      contentId: content.id,
      optimizationType,
      targetAudience,
      desiredTone,
      lengthPreference,
      customInstructions
    });
    setOptimizing(false);
    onClose();
  };

  if (!content) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-slate-900 border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-violet-400" />
            İçerik Optimizasyonu
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Content Preview */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-xs text-white/40 mb-2">Mevcut İçerik</p>
            <p className="text-sm text-white/80 line-clamp-3">{content.caption}</p>
            {content.hashtags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {content.hashtags.slice(0, 5).map((tag, i) => (
                  <span key={i} className="text-xs text-violet-400">#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Optimization Type */}
          <div>
            <label className="text-sm text-white/60 mb-3 block">
              Neyi Optimize Etmek İstiyorsunuz?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {optimizationTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setOptimizationType(type.id)}
                    className={`p-3 rounded-lg border transition-all text-left ${
                      optimizationType === type.id
                        ? "bg-violet-500/20 border-violet-500"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-sm font-medium">{type.name}</div>
                        <div className="text-xs text-white/50">{type.desc}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Target className="w-4 h-4" />
              Hedef Kitle (Opsiyonel)
            </label>
            <Textarea
              placeholder="Örn: 25-40 yaş arası şehirli profesyoneller, teknoloji meraklıları"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 min-h-[60px]"
            />
          </div>

          {/* Desired Tone */}
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              İstenen Ton (Opsiyonel)
            </label>
            <Textarea
              placeholder="Örn: Daha samimi ve eğlenceli, emoji kullan. Veya: Profesyonel ve resmi"
              value={desiredTone}
              onChange={(e) => setDesiredTone(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 min-h-[60px]"
            />
          </div>

          {/* Length Preference */}
          {(optimizationType === "all" || optimizationType === "caption" || optimizationType === "tone") && (
            <div>
              <label className="text-sm text-white/60 mb-3 block">
                Metin Uzunluğu
              </label>
              <div className="grid grid-cols-3 gap-2">
                {lengthOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setLengthPreference(option.id)}
                    className={`p-3 rounded-lg border transition-all text-center ${
                      lengthPreference === option.id
                        ? "bg-indigo-500/20 border-indigo-500"
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="text-sm font-medium">{option.name}</div>
                    <div className="text-xs text-white/50">{option.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Custom Instructions */}
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Özel Talimatlar (Opsiyonel)
            </label>
            <Textarea
              placeholder="Örn: Daha çok soru kullan, emojileri çıkar, call-to-action ekle"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 min-h-[80px]"
            />
          </div>

          {/* Info Box */}
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Wand2 className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-white/70">
                <p className="font-medium text-violet-400 mb-1">AI Optimizasyonu</p>
                <p>
                  İçeriğiniz {brand?.brand_name} marka kimliğine uygun şekilde 
                  {optimizationType === "all" && " tamamen yeniden optimize edilecek"}
                  {optimizationType === "caption" && " metin kısmı iyileştirilecek"}
                  {optimizationType === "hashtags" && " hashtag'ler güncellenecek"}
                  {optimizationType === "image" && " görsel prompt'u geliştirilecek"}
                  {optimizationType === "tone" && " farklı bir ton ile yeniden yazılacak"}
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-white/20 text-white hover:bg-white/10"
              disabled={optimizing}
            >
              İptal
            </Button>
            <Button
              onClick={handleOptimize}
              disabled={optimizing}
              className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
            >
              {optimizing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Optimize Ediliyor...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  İçeriği Optimize Et
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}