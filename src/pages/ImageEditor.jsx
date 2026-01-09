import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, 
  Loader2, 
  Sparkles,
  Save,
  RefreshCw,
  Sliders,
  Crop,
  Wand2,
  Droplets
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function ImageEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const contentId = urlParams.get("id");

  const [editPrompt, setEditPrompt] = useState("");
  const [editing, setEditing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Detailed Edit States
  const [filters, setFilters] = useState({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      sepia: 0,
      blur: 0
  });
  const [activeTab, setActiveTab] = useState("ai"); // 'ai', 'adjust', 'filters'

  const { data: content, refetch } = useQuery({
    queryKey: ["content", contentId],
    queryFn: async () => {
      try {
        const contents = await base44.entities.Content.filter({ id: contentId });
        return contents[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!contentId,
  });

  const { data: brand } = useQuery({
    queryKey: ["brand", content?.brand_id],
    queryFn: async () => {
      try {
        const brands = await base44.entities.Brand.filter({ id: content.brand_id });
        return brands[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!content?.brand_id,
  });

  const applyEdit = async () => {
    if (!editPrompt || !content || !brand) return;

    setEditing(true);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Kullanıcı bir sosyal medya görseli için şu değişikliği istiyor: "${editPrompt}"

Mevcut görsel prompt: ${content.image_prompt}

Yeni bir görsel prompt oluştur. Kullanıcının istediği değişikliği uygula ama marka kimliğini koru.
EĞER GÖRSEL İÇİNDE METİN/YAZI GÖRÜNECEKSE: Bu yazının KESİNLİKLE TÜRKÇE olmasını prompt içinde belirt (örn: text "Merhaba").

Marka bilgileri:
- Renkler: ${brand.colors?.join(", ")}
- Ton: ${brand.tone}
- Sektör: ${brand.industry}

JSON formatında döndür:
- new_prompt: Güncellenmiş görsel prompt (İngilizce, detaylı)
- explanation: Ne değiştiğini açıkla (Türkçe, kısa)`,
      response_json_schema: {
        type: "object",
        properties: {
          new_prompt: { type: "string" },
          explanation: { type: "string" }
        }
      }
    });

    const imageResult = await base44.integrations.Core.GenerateImage({
      prompt: `${result.new_prompt}. Use brand colors: ${brand.colors?.join(", ")}. Style: modern, professional, high quality social media graphic for ${content.platform}.`,
      existing_image_urls: content.image_url ? [content.image_url] : []
    });

    setPreviewUrl(imageResult.url);
    setEditing(false);
  };

  const saveEdit = async () => {
    if (activeTab === 'ai' && previewUrl) {
         // AI Edit Save (already a URL)
        await base44.entities.Content.update(contentId, {
            image_url: previewUrl
        });
        window.history.back();
    } else {
        // Filter/Adjustment Save - Need to render to canvas and upload
        const canvas = document.createElement('canvas');
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = previewUrl || content.image_url;
        
        await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve; // Continue anyway?
        });

        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        // Apply filters
        ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) sepia(${filters.sepia}%) blur(${filters.blur}px)`;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob(async (blob) => {
            if (!blob) return;
            const file = new File([blob], "edited_image.png", { type: "image/png" });
            
            // Show loading...
            setEditing(true);
            try {
                const result = await base44.integrations.Core.UploadFile({ file });
                await base44.entities.Content.update(contentId, {
                    image_url: result.file_url
                });
                window.history.back();
            } catch (e) {
                console.error("Upload failed", e);
                alert("Kaydetme başarısız oldu");
            } finally {
                setEditing(false);
            }
        });
    }
  };

  const handleFilterChange = (key, value) => {
      setFilters(prev => ({...prev, [key]: value[0]}));
      // If we change filters, we should probably set previewUrl to original if it's null, 
      // or if we are in adjustment mode, we visualize the filters on top of the original (or AI edited) image.
      // For simplicity, let's say adjustments apply to the CURRENT preview image (which could be AI edited).
      // But CSS filters are visual only until saved.
  };

  const resetEdit = () => {
    setPreviewUrl(null);
    setEditPrompt("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            className="text-white/70 hover:text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Görsel Düzenle</h1>
            <p className="text-white/50 text-sm">Yapay zeka ile görseli düzenleyin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Original */}
          <div>
            <label className="text-sm text-white/60 mb-3 block">Orijinal Görsel</label>
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800">
              {content?.image_url ? (
                <SafeImage src={content.image_url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/30">
                  Görsel yok
                </div>
              )}
            </div>
          </div>

          {/* Right - Preview */}
          <div>
            <label className="text-sm text-white/60 mb-3 block">Önizleme</label>
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800 relative">
              {(previewUrl || content?.image_url) ? (
                <img 
                    src={previewUrl || content?.image_url} 
                    className="w-full h-full object-cover transition-all duration-200"
                    style={{
                        filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) sepia(${filters.sepia}%) blur(${filters.blur}px)`
                    }}
                    alt="Preview"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/30">
                  Görsel Yok
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Controls */}
        <div className="mt-8 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 space-y-6">
          
          {/* Tabs */}
          <div className="flex gap-4 border-b border-white/10 pb-4">
              <button 
                onClick={() => setActiveTab("ai")}
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'ai' ? 'text-[#926AA6] border-b-2 border-[#926AA6]' : 'text-white/50 hover:text-white'}`}
              >
                  <Sparkles className="w-4 h-4 inline-block mr-2" />
                  AI Düzenleme
              </button>
              <button 
                onClick={() => setActiveTab("adjust")}
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'adjust' ? 'text-[#926AA6] border-b-2 border-[#926AA6]' : 'text-white/50 hover:text-white'}`}
              >
                  <Sliders className="w-4 h-4 inline-block mr-2" />
                  Ayarlar
              </button>
              <button 
                onClick={() => setActiveTab("filters")}
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'filters' ? 'text-[#926AA6] border-b-2 border-[#926AA6]' : 'text-white/50 hover:text-white'}`}
              >
                  <Droplets className="w-4 h-4 inline-block mr-2" />
                  Filtreler
              </button>
          </div>

          {activeTab === 'ai' && (
          <div>
            <label className="text-sm text-white/60 mb-2 block">Ne değiştirmek istiyorsunuz?</label>
            <div className="flex gap-3">
              <Input
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder='Örn: "Arka planı deniz manzarasına çevir" veya "Renkli gradient ekle"'
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/30 h-12"
                onKeyDown={(e) => e.key === "Enter" && applyEdit()}
              />
              <Button
                onClick={applyEdit}
                disabled={!editPrompt || editing}
                className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 h-12 px-6"
              >
                {editing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uygulanıyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Uygula
                  </>
                )}
              </Button>
            </div>

          {/* Quick Suggestions */}
          <div>
            <label className="text-xs text-white/40 mb-2 block">Hızlı Öneriler:</label>
            <div className="flex flex-wrap gap-2">
              {[
                "Arka planı bulanıklaştır",
                "Daha parlak yap",
                "Renkli gradient ekle",
                "Minimalist yap",
                "Profesyonel ofis ortamı",
                "Doğa temalı yap"
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setEditPrompt(suggestion)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/60 hover:text-white transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
          </div>
          )}

          {activeTab === 'adjust' && (
              <div className="space-y-6 py-4">
                  <div>
                      <div className="flex justify-between mb-2">
                          <label className="text-sm text-white/80">Parlaklık</label>
                          <span className="text-xs text-white/50">{filters.brightness}%</span>
                      </div>
                      <Slider 
                        defaultValue={[100]} 
                        max={200} 
                        min={0} 
                        step={1} 
                        value={[filters.brightness]}
                        onValueChange={(val) => handleFilterChange('brightness', val)}
                      />
                  </div>
                  <div>
                      <div className="flex justify-between mb-2">
                          <label className="text-sm text-white/80">Kontrast</label>
                          <span className="text-xs text-white/50">{filters.contrast}%</span>
                      </div>
                      <Slider 
                        defaultValue={[100]} 
                        max={200} 
                        min={0} 
                        step={1} 
                        value={[filters.contrast]}
                        onValueChange={(val) => handleFilterChange('contrast', val)}
                      />
                  </div>
                  <div>
                      <div className="flex justify-between mb-2">
                          <label className="text-sm text-white/80">Doygunluk</label>
                          <span className="text-xs text-white/50">{filters.saturation}%</span>
                      </div>
                      <Slider 
                        defaultValue={[100]} 
                        max={200} 
                        min={0} 
                        step={1} 
                        value={[filters.saturation]}
                        onValueChange={(val) => handleFilterChange('saturation', val)}
                      />
                  </div>
              </div>
          )}

          {activeTab === 'filters' && (
              <div className="space-y-6 py-4">
                   <div>
                      <div className="flex justify-between mb-2">
                          <label className="text-sm text-white/80">Sepia (Eskitme)</label>
                          <span className="text-xs text-white/50">{filters.sepia}%</span>
                      </div>
                      <Slider 
                        defaultValue={[0]} 
                        max={100} 
                        min={0} 
                        step={1} 
                        value={[filters.sepia]}
                        onValueChange={(val) => handleFilterChange('sepia', val)}
                      />
                  </div>
                   <div>
                      <div className="flex justify-between mb-2">
                          <label className="text-sm text-white/80">Bulanıklık</label>
                          <span className="text-xs text-white/50">{filters.blur}px</span>
                      </div>
                      <Slider 
                        defaultValue={[0]} 
                        max={10} 
                        min={0} 
                        step={0.1} 
                        value={[filters.blur]}
                        onValueChange={(val) => handleFilterChange('blur', val)}
                      />
                  </div>
              </div>
          )}

          {/* Action Buttons */}
          {previewUrl && (
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <Button
                onClick={resetEdit}
                variant="outline"
                className="flex-1 border-white/20 text-white hover:bg-white/10 h-12"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Sıfırla
              </Button>
              <Button
                onClick={saveEdit}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 h-12"
              >
                <Save className="w-4 h-4 mr-2" />
                Kaydet
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}