import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sparkles, Target, TestTube, Users } from "lucide-react";

export default function GenerateVariationsDialog({ brand, campaign, open, onClose, onGenerate }) {
  const [variationCount, setVariationCount] = useState(4);
  const [selectedPlatforms, setSelectedPlatforms] = useState(["instagram", "facebook", "linkedin", "twitter"]);
  const [targetAudience, setTargetAudience] = useState("");
  const [abTestElement, setAbTestElement] = useState("none");
  const [customPrompt, setCustomPrompt] = useState("");

  const platforms = [
    { id: "instagram", name: "Instagram" },
    { id: "facebook", name: "Facebook" },
    { id: "linkedin", name: "LinkedIn" },
    { id: "twitter", name: "X (Twitter)" }
  ];

  const abTestOptions = [
    { id: "none", name: "Yok - Normal Varyasyonlar" },
    { id: "caption", name: "Metin (Farklı Tonlar)" },
    { id: "visual", name: "Görsel Stil" },
    { id: "cta", name: "Call-to-Action" },
    { id: "audience", name: "Hedef Kitle" }
  ];

  const togglePlatform = (platformId) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const handleGenerate = () => {
    onGenerate({
      count: variationCount,
      platforms: selectedPlatforms,
      targetAudience,
      abTestElement,
      customPrompt
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            Gelişmiş Varyasyon Üretimi
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Variation Count */}
          <div>
            <label className="text-sm text-white/60 mb-2 block">
              Kaç Varyasyon Üretilsin?
            </label>
            <Input
              type="number"
              min="1"
              max="20"
              value={variationCount}
              onChange={(e) => setVariationCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              className="bg-white/5 border-white/10 text-white"
            />
            <p className="text-xs text-white/40 mt-1">1-20 arası seçebilirsiniz</p>
          </div>

          {/* Platform Selection */}
          <div>
            <label className="text-sm text-white/60 mb-3 block">
              Platformlar
            </label>
            <div className="grid grid-cols-2 gap-2">
              {platforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => togglePlatform(platform.id)}
                  className={`p-3 rounded-lg border transition-all ${
                    selectedPlatforms.includes(platform.id)
                      ? "bg-violet-500/20 border-violet-500"
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="text-sm">{platform.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Users className="w-4 h-4" />
              Hedef Kitle (Opsiyonel)
            </label>
            <Input
              placeholder="Örn: 25-35 yaş arası profesyoneller, teknoloji meraklıları"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
            />
            <p className="text-xs text-white/40 mt-1">
              Belirli bir kitle için optimize edilmiş içerik üretilir
            </p>
          </div>

          {/* A/B Test Element */}
          <div>
            <label className="text-sm text-white/60 mb-3 block flex items-center gap-2">
              <TestTube className="w-4 h-4" />
              A/B Test Tipi
            </label>
            <div className="space-y-2">
              {abTestOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setAbTestElement(option.id)}
                  className={`w-full p-3 rounded-lg border text-left transition-all ${
                    abTestElement === option.id
                      ? "bg-indigo-500/20 border-indigo-500"
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="text-sm">{option.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Prompt */}
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Target className="w-4 h-4" />
              Özel Talimatlar (Opsiyonel)
            </label>
            <Textarea
              placeholder="Örn: Daha samimi bir dil kullan, emoji ekle, kısa cümleler tercih et"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 min-h-[80px]"
            />
          </div>

          {/* Summary */}
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-4">
            <p className="text-sm text-white/70">
              <span className="font-semibold text-violet-400">{variationCount} adet</span> içerik üretilecek
              {selectedPlatforms.length > 0 && (
                <>
                  {" "}• <span className="text-violet-400">{selectedPlatforms.length} platform</span>
                </>
              )}
              {targetAudience && (
                <>
                  {" "}• <span className="text-violet-400">Özel hedef kitle</span>
                </>
              )}
              {abTestElement !== "none" && (
                <>
                  {" "}• <span className="text-violet-400">A/B testi aktif</span>
                </>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-white/20 text-white hover:bg-white/10"
            >
              İptal
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={selectedPlatforms.length === 0}
              className="flex-1 bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Varyasyonları Üret
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}