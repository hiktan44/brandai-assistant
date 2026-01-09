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
  RefreshCw
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function ImageEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const contentId = urlParams.get("id");

  const [editPrompt, setEditPrompt] = useState("");
  const [editing, setEditing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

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
    if (!previewUrl) return;

    await base44.entities.Content.update(contentId, {
      image_url: previewUrl
    });

    window.history.back();
  };

  const resetEdit = () => {
    setPreviewUrl(null);
    setEditPrompt("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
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
            className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Görsel Düzenle</h1>
            <p className="text-slate-900/50 text-sm">Yapay zeka ile görseli düzenleyin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Original */}
          <div>
            <label className="text-sm text-slate-900/60 mb-3 block">Orijinal Görsel</label>
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800">
              {content?.image_url ? (
                <SafeImage src={content.image_url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-900/30">
                  Görsel yok
                </div>
              )}
            </div>
          </div>

          {/* Right - Preview */}
          <div>
            <label className="text-sm text-slate-900/60 mb-3 block">Önizleme</label>
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800">
              {previewUrl ? (
                <SafeImage src={previewUrl} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-900/30">
                  Düzenleme yapın
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Controls */}
        <div className="mt-8 bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-6 space-y-4">
          <div>
            <label className="text-sm text-slate-900/60 mb-2 block">Ne değiştirmek istiyorsunuz?</label>
            <div className="flex gap-3">
              <Input
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder='Örn: "Arka planı deniz manzarasına çevir" veya "Renkli gradient ekle"'
                className="flex-1 bg-white/60 border-slate-900/10 text-white placeholder:text-slate-900/30 h-12"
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
          </div>

          {/* Quick Suggestions */}
          <div>
            <label className="text-xs text-slate-900/40 mb-2 block">Hızlı Öneriler:</label>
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
                  className="px-3 py-1.5 rounded-lg bg-white/60 hover:bg-white/10 text-xs text-slate-900/60 hover:text-slate-900 transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          {previewUrl && (
            <div className="flex gap-3 pt-4 border-t border-slate-900/10">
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