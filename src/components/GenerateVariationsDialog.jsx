import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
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
  const [visualStyle, setVisualStyle] = useState("realistic");
  const [referenceStrategy, setReferenceStrategy] = useState("brand_images");
  const [customImage, setCustomImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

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

  const visualStyles = [
    { id: "realistic", name: "Gerçekçi (Fotoğraf)" },
    { id: "illustration", name: "İllüstrasyon" },
    { id: "minimalist", name: "Minimalist" },
    { id: "vector", name: "Vektör Sanatı" },
    { id: "abstract", name: "Soyut / Sanatsal" },
    { id: "3d_render", name: "3D Render" }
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
      customPrompt,
      visualStyle,
      referenceStrategy,
      customImage
    });
    onClose();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
        setUploadingImage(true);
        const result = await base44.integrations.Core.UploadFile({ file });
        setCustomImage(result.file_url);
        setReferenceStrategy("custom");
    } catch (error) {
        console.error("Upload failed", error);
        alert("Görsel yüklenemedi");
    } finally {
        setUploadingImage(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#2D4044] border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#926AA6]" />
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
                      ? "bg-[#926AA6]/20 border-[#926AA6]"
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
                      ? "bg-[#7885b5]/20 border-[#7885b5]"
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="text-sm">{option.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Görsel Stili
              </label>
              <select
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-[#926AA6]"
              >
                {visualStyles.map(style => (
                  <option key={style.id} value={style.id}>{style.name}</option>
                ))}
              </select>
            </div>
            <div>
               <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
                <Target className="w-4 h-4" />
                Referans Görsel
              </label>
               <select
                value={referenceStrategy}
                onChange={(e) => setReferenceStrategy(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-[#926AA6]"
              >
                <option value="brand_images">Marka Görsellerini Kullan</option>
                <option value="custom">Kendim Yükleyeceğim</option>
                <option value="none">Referans Kullanma</option>
              </select>
              
              {referenceStrategy === "custom" && (
                <div className="mt-2">
                    {customImage ? (
                        <div className="relative rounded-lg overflow-hidden h-20 bg-black/40 border border-white/10 flex items-center justify-center group">
                            <img src={customImage} alt="Reference" className="h-full w-full object-contain" />
                            <button 
                                onClick={() => setCustomImage(null)}
                                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs"
                            >
                                Değiştir
                            </button>
                        </div>
                    ) : (
                        <div className="border border-dashed border-white/20 rounded-lg p-3 text-center cursor-pointer hover:bg-white/5 transition-colors relative">
                             <input 
                                type="file" 
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                disabled={uploadingImage}
                            />
                            {uploadingImage ? (
                                <div className="text-xs text-white/50">Yükleniyor...</div>
                            ) : (
                                <div className="text-xs text-white/50">Görsel Yükle</div>
                            )}
                        </div>
                    )}
                </div>
              )}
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
          <div className="bg-[#926AA6]/10 border border-[#926AA6]/20 rounded-lg p-4">
            <p className="text-sm text-white/70">
              <span className="font-semibold text-[#926AA6]">{variationCount} adet</span> içerik üretilecek
              {selectedPlatforms.length > 0 && (
                <>
                  {" "}• <span className="text-[#926AA6]">{selectedPlatforms.length} platform</span>
                </>
              )}
              {targetAudience && (
                <>
                  {" "}• <span className="text-[#926AA6]">Özel hedef kitle</span>
                </>
              )}
              {abTestElement !== "none" && (
                <>
                  {" "}• <span className="text-[#926AA6]">A/B testi aktif</span>
                </>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              className="flex-1 bg-gradient-to-r from-[#926AA6] to-[#7885b5] hover:opacity-90 text-white"
            >
              İptal
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={selectedPlatforms.length === 0}
              className="flex-1 bg-gradient-to-r from-[#926AA6] to-[#7885b5] hover:opacity-90"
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