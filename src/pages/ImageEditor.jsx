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
  Wand2,
  Image as ImageIcon
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function ImageEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const contentId = urlParams.get("id");

  const [editPrompt, setEditPrompt] = useState("");
  const [editing, setEditing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [activeTab, setActiveTab] = useState("ai"); // ai, adjust
  
  // Adjustment States
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [saving, setSaving] = useState(false);

  const filterStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`
  };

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
    setSaving(true);
    try {
      let finalUrl = previewUrl;

      // If we are in adjustment mode or have adjustments applied to the preview/original
      // We need to bake them into a new image file
      const sourceUrl = previewUrl || content?.image_url;
      if (activeTab === "adjust" || (brightness !== 100 || contrast !== 100 || saturation !== 100 || grayscale !== 0 || sepia !== 0 || blur !== 0)) {
        
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.crossOrigin = "anonymous";
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = sourceUrl;
        });

        canvas.width = img.width;
        canvas.height = img.height;

        // Apply filters
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        const file = new File([blob], `edited-${Date.now()}.png`, { type: 'image/png' });

        const uploadResult = await base44.integrations.Core.UploadFile({ file });
        finalUrl = uploadResult.file_url;
      }

      await base44.entities.Content.update(contentId, {
        image_url: finalUrl
      });

      window.history.back();
    } catch (error) {
      console.error("Save failed:", error);
      alert("Kaydetme başarısız oldu.");
    } finally {
      setSaving(false);
    }
  };

  const resetEdit = () => {
    setPreviewUrl(null);
    setEditPrompt("");
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setGrayscale(0);
    setSepia(0);
    setBlur(0);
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
              {previewUrl || content?.image_url ? (
                <SafeImage 
                  src={previewUrl || content.image_url} 
                  className="w-full h-full object-cover transition-all duration-300"
                  style={filterStyle} // Apply CSS filters here
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/30">
                  Görsel yok
                </div>
              )}
              {activeTab === "adjust" && (
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs text-white/80">
                  Canlı Önizleme
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Controls */}
        <div className="mt-8 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/5">
              <TabsTrigger value="ai" className="data-[state=active]:bg-[#926AA6] data-[state=active]:text-white">
                <Wand2 className="w-4 h-4 mr-2" />
                AI Magic Edit
              </TabsTrigger>
              <TabsTrigger value="adjust" className="data-[state=active]:bg-[#926AA6] data-[state=active]:text-white">
                <Sliders className="w-4 h-4 mr-2" />
                Ayarlamalar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ai" className="space-y-4">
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
                    className="bg-gradient-to-r from-[#926AA6] to-[#7885b5] hover:opacity-90 h-12 px-6"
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
            </TabsContent>

            <TabsContent value="adjust" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Parlaklık</label>
                      <span className="text-xs text-white/40">{brightness}%</span>
                    </div>
                    <Slider value={[brightness]} max={200} step={1} onValueChange={(v) => setBrightness(v[0])} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Kontrast</label>
                      <span className="text-xs text-white/40">{contrast}%</span>
                    </div>
                    <Slider value={[contrast]} max={200} step={1} onValueChange={(v) => setContrast(v[0])} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Doygunluk</label>
                      <span className="text-xs text-white/40">{saturation}%</span>
                    </div>
                    <Slider value={[saturation]} max={200} step={1} onValueChange={(v) => setSaturation(v[0])} />
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Siyah & Beyaz</label>
                      <span className="text-xs text-white/40">{grayscale}%</span>
                    </div>
                    <Slider value={[grayscale]} max={100} step={1} onValueChange={(v) => setGrayscale(v[0])} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Sepya</label>
                      <span className="text-xs text-white/40">{sepia}%</span>
                    </div>
                    <Slider value={[sepia]} max={100} step={1} onValueChange={(v) => setSepia(v[0])} />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm text-white/70">Bulanıklık</label>
                      <span className="text-xs text-white/40">{blur}px</span>
                    </div>
                    <Slider value={[blur]} max={20} step={0.5} onValueChange={(v) => setBlur(v[0])} />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Common Actions */}
          <div className="flex gap-3 pt-6 border-t border-white/10 mt-6">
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
              disabled={saving}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 h-12"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Kaydet
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}