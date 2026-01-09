import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Instagram, 
  Linkedin, 
  Twitter, 
  Facebook, 
  Sparkles, 
  Loader2, 
  Download, 
  RefreshCw, 
  Copy, 
  Check,
  Image as ImageIcon,
  ArrowLeft
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function CreateContent() {
  const urlParams = new URLSearchParams(window.location.search);
  const brandId = urlParams.get("brand");

  const [platform, setPlatform] = useState("instagram");
  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState("post");
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: brand, isLoading: brandLoading } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      try {
        const brands = await base44.entities.Brand.filter({ id: brandId });
        return brands[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!brandId,
  });

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  const platforms = [
    { id: "instagram", name: "Instagram", icon: Instagram, color: "from-pink-500 to-purple-500" },
    { id: "facebook", name: "Facebook", icon: Facebook, color: "from-blue-500 to-blue-600" },
    { id: "linkedin", name: "LinkedIn", icon: Linkedin, color: "from-blue-600 to-blue-700" },
    { id: "twitter", name: "X (Twitter)", icon: Twitter, color: "from-slate-700 to-slate-800" },
  ];

  const contentTypes = [
    { id: "post", name: "Gönderi" },
    { id: "story", name: "Hikaye" },
    { id: "ad", name: "Reklam" },
    { id: "carousel", name: "Carousel" },
  ];

  const generateContent = async () => {
    if (!topic || !brand) return;

    setGenerating(true);
    setGeneratedContent(null);

    const platformNames = {
      instagram: "Instagram",
      facebook: "Facebook",
      linkedin: "LinkedIn",
      twitter: "X (Twitter)",
    };

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${platformNames[platform]} için sosyal medya içeriği oluştur.

Marka Detayları:
- İsim: ${brand.brand_name}
- Sektör: ${brand.industry}
- Ton: ${brand.tone}
- Açıklama: ${brand.description}
- Slogan: ${brand.tagline}

Kampanya/Konu: ${topic}
İçerik Türü: ${contentType}

Markanın tonuna uygun ilgi çekici içerik oluştur. JSON formatında döndür:
- caption: Ana metin/açıklama (${platform} için uygun uzunlukta, TÜRKÇE)
- hashtags: 5-8 alakalı hashtag dizisi (# işareti olmadan, Türkçe)
- image_prompt: Eşleşen bir görsel oluşturmak için detaylı prompt (renkler, stil, öğeler - TÜRKÇE, görseldeki metinler Türkçe olacak şekilde)

Ton referansı:
- professional: Resmi, kurumsal dil
- friendly: Sıcak, samimi
- energetic: Heyecanlı, aksiyon odaklı
- luxurious: Zarif, sofistike
- minimal: Temiz, öz
- playful: Eğlenceli, neşeli

TÜM TÜRKÇE METİNLER (caption ve hashtags) TÜRKÇE OLMALIDIR. Sadece geçerli JSON döndür.`,
      response_json_schema: {
        type: "object",
        properties: {
          caption: { type: "string" },
          hashtags: { type: "array", items: { type: "string" } },
          image_prompt: { type: "string" },
        },
      },
    });

    setGeneratedContent(result);
    setGenerating(false);
  };

  const generateImage = async () => {
    if (!generatedContent?.image_prompt || !brand) return;

    setGeneratingImage(true);

    const aspectRatio = contentType === "story" ? "9:16" : "1:1";
    
    const response = await base44.functions.invoke('generateImageFal', {
      prompt: `${generatedContent.image_prompt}. Brand colors: ${brand.colors?.join(", ")}. Style: modern, professional, high quality social media image for ${platform}. ${contentType === "story" ? "Vertical 9:16 aspect ratio." : "Square 1:1 aspect ratio."}`,
      aspectRatio: aspectRatio
    });

    if (response.data?.error) {
      alert("Görsel oluşturulamadı: " + response.data.error);
      setGeneratingImage(false);
      return;
    }

    setGeneratedContent(prev => ({ ...prev, image_url: response.data.url }));
    setGeneratingImage(false);
  };

  const copyCaption = () => {
    const fullCaption = `${generatedContent.caption}\n\n${generatedContent.hashtags.map(h => `#${h}`).join(" ")}`;
    navigator.clipboard.writeText(fullCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const saveContent = async () => {
    if (!generatedContent || !brand) return;

    await base44.entities.Content.create({
      brand_id: brandId,
      platform,
      content_type: contentType,
      caption: generatedContent.caption,
      hashtags: generatedContent.hashtags,
      image_url: generatedContent.image_url,
      campaign_topic: topic,
      status: "ready",
    });

    window.location.href = createPageUrl("Gallery");
  };

  if (brandLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#F4E87A]/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#AFCB80]/30 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            className="text-black/70 hover:text-black hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">İçerik Üret</h1>
            <p className="text-black/50 text-sm">{brand?.brand_name}</p>
          </div>
          {/* Brand Colors Preview */}
          <div className="ml-auto flex gap-1">
            {brand?.colors?.slice(0, 5).map((color, i) => (
              <div
                key={i}
                className="w-6 h-6 rounded-lg"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Options */}
          <div className="space-y-6">
            {/* Platform Selection */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-6">
              <label className="text-sm text-black/60 mb-4 block">Platform Seçin</label>
              <div className="grid grid-cols-2 gap-3">
                {platforms.map((p) => {
                  const isMeta = p.id === 'instagram' || p.id === 'facebook';
                  const isRestricted = isMeta && (user?.plan === 'basic' || !user?.plan); // Default to basic if no plan

                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        if (isRestricted) {
                          alert("Basic planda Meta (Instagram/Facebook) gönderileri oluşturulamaz. Lütfen paketinizi yükseltin.");
                          return;
                        }
                        setPlatform(p.id);
                      }}
                      className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                        platform === p.id
                          ? "bg-gradient-to-r " + p.color + " border-transparent"
                          : "bg-white/60 border-slate-900/10 hover:border-white/20"
                      } ${isRestricted ? "opacity-50 cursor-not-allowed grayscale" : ""}`}
                    >
                      <p.icon className="w-5 h-5" />
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{p.name}</span>
                        {isRestricted && <span className="text-[10px] text-red-400">Pro Özellik</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Type */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-6">
              <label className="text-sm text-black/60 mb-4 block">İçerik Türü</label>
              <div className="flex flex-wrap gap-2">
                {contentTypes.map((ct) => (
                  <button
                    key={ct.id}
                    onClick={() => setContentType(ct.id)}
                    className={`px-4 py-2 rounded-lg border transition-all ${
                      contentType === ct.id
                        ? "bg-violet-500 border-violet-400"
                        : "bg-white/60 border-slate-900/10 hover:border-white/20"
                    }`}
                  >
                    {ct.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic Input */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-6">
              <label className="text-sm text-black/60 mb-4 block">Kampanya / Konu</label>
              <Textarea
                placeholder="Örn: Yaz indirimi, Yeni ürün lansmanı, Müşteri hikayeleri..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="bg-white/60 border-slate-900/10 text-white placeholder:text-black/30 min-h-[100px] rounded-xl"
              />
              <Button
                onClick={generateContent}
                disabled={!topic || generating}
                className="w-full mt-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-violet-600 hover:to-indigo-700 h-12 rounded-xl"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Üretiliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    İçerik Üret
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {generatedContent ? (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Image Preview */}
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 overflow-hidden">
                    <div className={`aspect-square bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative ${contentType === "story" ? "aspect-[9/16] max-h-[500px]" : ""}`}>
                      {generatedContent.image_url ? (
                        <SafeImage
                          src={generatedContent.image_url}
                          alt="Generated content"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-8">
                          <ImageIcon className="w-12 h-12 text-black/20 mx-auto mb-4" />
                          <Button
                            onClick={generateImage}
                            disabled={generatingImage}
                            className="bg-white/10 hover:bg-white/20"
                          >
                            {generatingImage ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Görsel oluşturuluyor...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Görsel Oluştur
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-sm text-black/60">Metin</label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyCaption}
                        className="text-black/60 hover:text-black"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                    <p className="text-black/90 leading-relaxed whitespace-pre-wrap">
                      {generatedContent.caption}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {generatedContent.hashtags?.map((tag, i) => (
                        <span key={i} className="text-orange-600 text-sm">#{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <Button
                      onClick={generateContent}
                      variant="outline"
                      className="flex-1 border-white/20 text-white hover:bg-white/10 h-12 rounded-xl"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Yeniden Üret
                    </Button>
                    <Button
                      onClick={saveContent}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 h-12 rounded-xl"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Kaydet
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 p-12 text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/60 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-black/30" />
                  </div>
                  <p className="text-black/40">
                    Kampanya konusunu girin ve <br />
                    içerik üretmeye başlayın
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}