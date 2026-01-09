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
  Droplets,
  Type,
  Plus,
  Trash2,
  Move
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
  const [activeTab, setActiveTab] = useState("ai"); // 'ai', 'adjust', 'filters', 'text'
  const [textLayers, setTextLayers] = useState([]);
  const [selectedTextId, setSelectedTextId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const addTextLayer = () => {
    const newId = Date.now().toString();
    setTextLayers([...textLayers, {
      id: newId,
      text: "Metin Ekle",
      x: 50, // %
      y: 50, // %
      fontSize: 24,
      color: "#ffffff",
      fontFamily: "Arial",
      fontWeight: "bold"
    }]);
    setSelectedTextId(newId);
    setActiveTab("text");
  };

  const updateTextLayer = (id, updates) => {
    setTextLayers(layers => layers.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const removeTextLayer = (id) => {
    setTextLayers(layers => layers.filter(l => l.id !== id));
    if (selectedTextId === id) setSelectedTextId(null);
  };

  const handleDragStart = (e, id) => {
    e.preventDefault();
    setSelectedTextId(id);
    setIsDragging(true);
    // Calculate offset if needed, or just start dragging
    // For simplicity, we'll just track that we are dragging the selected ID
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !selectedTextId) return;
    
    // Convert mouse movement to percentage of the container
    const container = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - container.left) / container.width) * 100;
    const y = ((e.clientY - container.top) / container.height) * 100;
    
    updateTextLayer(selectedTextId, { x, y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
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
    if (activeTab === 'ai' && previewUrl && textLayers.length === 0) {
         // AI Edit Save (already a URL) and no text layers
        await base44.entities.Content.update(contentId, {
            image_url: previewUrl
        });
        window.history.back();
    } else {
        // Filter/Adjustment/Text Save - Need to render to canvas and upload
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

        // Reset filter for text
        ctx.filter = 'none';

        // Apply Text Layers
        textLayers.forEach(layer => {
          // Calculate font size relative to canvas width (assuming preview was approx 500px or similar visual scale)
          // We stored fontSize in pixels for the preview UI. We need to scale it to the actual image size.
          // Let's assume the UI preview width is approx 500px (max-w-xl is roughly that in half column).
          // Better approach: use a reference scale factor.
          // If we assume the visual editor showed the image at 'visualWidth', and actual image is 'img.width'.
          // But we don't know visualWidth here easily without refs.
          // Heuristic: Base font size on a standard width (e.g. 1000px) or just ratio.
          // Let's assume the fontSize in UI was appropriate for a ~500px display.
          const scaleFactor = canvas.width / 500; 
          const adjustedFontSize = layer.fontSize * scaleFactor;

          ctx.font = `${layer.fontWeight || 'normal'} ${adjustedFontSize}px ${layer.fontFamily}`;
          ctx.fillStyle = layer.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // x, y are percentages
          const xPos = (layer.x / 100) * canvas.width;
          const yPos = (layer.y / 100) * canvas.height;

          ctx.fillText(layer.text, xPos, yPos);
        });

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
            <div 
              className="aspect-square rounded-2xl overflow-hidden bg-slate-800 relative select-none"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {(previewUrl || content?.image_url) ? (
                <>
                  <img 
                      src={previewUrl || content?.image_url} 
                      className="w-full h-full object-cover transition-all duration-200"
                      style={{
                          filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%) sepia(${filters.sepia}%) blur(${filters.blur}px)`
                      }}
                      alt="Preview"
                  />
                  {/* Text Overlays */}
                  {textLayers.map(layer => (
                    <div
                      key={layer.id}
                      onMouseDown={(e) => handleDragStart(e, layer.id)}
                      style={{
                        position: 'absolute',
                        left: `${layer.x}%`,
                        top: `${layer.y}%`,
                        transform: 'translate(-50%, -50%)',
                        color: layer.color,
                        fontSize: `${layer.fontSize}px`, // This is relative to screen, might need scaling logic for final save
                        fontFamily: layer.fontFamily,
                        fontWeight: layer.fontWeight,
                        cursor: 'move',
                        border: selectedTextId === layer.id ? '2px dashed rgba(255,255,255,0.5)' : 'none',
                        padding: '4px',
                        background: selectedTextId === layer.id ? 'rgba(0,0,0,0.2)' : 'transparent',
                        borderRadius: '4px',
                        zIndex: 10
                      }}
                    >
                      {layer.text}
                    </div>
                  ))}
                </>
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
              <button 
                onClick={() => setActiveTab("text")}
                className={`pb-2 text-sm font-medium transition-colors ${activeTab === 'text' ? 'text-[#926AA6] border-b-2 border-[#926AA6]' : 'text-white/50 hover:text-white'}`}
              >
                  <Type className="w-4 h-4 inline-block mr-2" />
                  Yazı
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

          {activeTab === 'text' && (
            <div className="space-y-6">
              <Button onClick={addTextLayer} className="w-full bg-white/10 hover:bg-white/20">
                <Plus className="w-4 h-4 mr-2" />
                Yeni Metin Ekle
              </Button>

              <div className="space-y-4">
                {textLayers.map(layer => (
                  <div 
                    key={layer.id}
                    className={`p-3 rounded-lg border cursor-pointer ${selectedTextId === layer.id ? 'bg-[#926AA6]/20 border-[#926AA6]' : 'bg-white/5 border-white/10'}`}
                    onClick={() => setSelectedTextId(layer.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Metin Katmanı</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-6 w-6 p-0 text-white/40 hover:text-red-400"
                        onClick={(e) => { e.stopPropagation(); removeTextLayer(layer.id); }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>

                    {selectedTextId === layer.id ? (
                      <div className="space-y-3" onClick={e => e.stopPropagation()}>
                        <Input 
                          value={layer.text}
                          onChange={(e) => updateTextLayer(layer.id, { text: e.target.value })}
                          className="bg-slate-900 border-white/10 h-8 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-xs text-white/50 block mb-1">Boyut</label>
                            <Input 
                              type="number"
                              value={layer.fontSize}
                              onChange={(e) => updateTextLayer(layer.id, { fontSize: parseInt(e.target.value) })}
                              className="bg-slate-900 border-white/10 h-8 text-sm"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-white/50 block mb-1">Renk</label>
                            <div className="flex items-center gap-2">
                              <input 
                                type="color"
                                value={layer.color}
                                onChange={(e) => updateTextLayer(layer.id, { color: e.target.value })}
                                className="h-8 w-8 rounded bg-transparent border-none cursor-pointer"
                              />
                              <span className="text-xs text-white/50">{layer.color}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-white/50 block mb-1">Font</label>
                          <select 
                            value={layer.fontFamily}
                            onChange={(e) => updateTextLayer(layer.id, { fontFamily: e.target.value })}
                            className="w-full bg-slate-900 border border-white/10 rounded h-8 text-sm text-white px-2"
                          >
                            <option value="Arial">Arial</option>
                            <option value="Times New Roman">Times New Roman</option>
                            <option value="Courier New">Courier New</option>
                            <option value="Georgia">Georgia</option>
                            <option value="Verdana">Verdana</option>
                            <option value="Impact">Impact</option>
                          </select>
                        </div>
                        <div className="pt-2 border-t border-white/5 text-xs text-white/40 flex items-center">
                          <Move className="w-3 h-3 mr-1" />
                          Görsel üzerinden sürükleyip taşıyabilirsiniz
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-white/50 truncate">{layer.text}</p>
                    )}
                  </div>
                ))}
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