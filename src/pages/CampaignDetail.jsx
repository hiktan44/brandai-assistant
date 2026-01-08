import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
Sparkles, 
Loader2, 
Plus,
ArrowLeft,
Download,
Copy,
Check,
Trash2,
RefreshCw,
Edit,
Film,
Calendar,
Wand2,
BarChart3,
FlaskConical,
CalendarClock
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";
import ScheduleContentDialog from "../components/ScheduleContentDialog";
import CreateABTestDialog from "../components/ab-testing/CreateABTestDialog";
import GenerateVariationsDialog from "../components/GenerateVariationsDialog";
import AutoScheduleDialog from "../components/AutoScheduleDialog";
import OptimizeContentDialog from "../components/OptimizeContentDialog";
import PerformanceAnalytics from "../components/PerformanceAnalytics";

export default function CampaignDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const campaignId = urlParams.get("id");
  const [copied, setCopied] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [schedulingContent, setSchedulingContent] = useState(null);
  const [showVariationsDialog, setShowVariationsDialog] = useState(false);
  const [regeneratingContent, setRegeneratingContent] = useState(null);
  const [optimizingContent, setOptimizingContent] = useState(null);
  const [showPerformance, setShowPerformance] = useState(false);
  const [showABTestDialog, setShowABTestDialog] = useState(false);
  const [showAutoScheduleDialog, setShowAutoScheduleDialog] = useState(false);
  const [imageGeneratingState, setImageGeneratingState] = useState({});

  const { data: campaign, isLoading: campaignLoading } = useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: async () => {
      try {
        const campaigns = await base44.entities.Campaign.filter({ id: campaignId });
        return campaigns[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!campaignId,
  });

  const { data: brand } = useQuery({
    queryKey: ["brand", campaign?.brand_id],
    queryFn: async () => {
      try {
        const brands = await base44.entities.Brand.filter({ id: campaign.brand_id });
        return brands[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!campaign?.brand_id,
  });

  const { data: contents = [], refetch: refetchContents } = useQuery({
    queryKey: ["campaign-contents", campaignId],
    queryFn: () => base44.entities.Content.filter({ campaign_id: campaignId }),
    enabled: !!campaignId,
  });

  const generateMultipleVariations = async (options) => {
    if (!campaign || !brand) return;

    setGenerating(true);

    const { count, platforms, targetAudience, abTestElement, customPrompt } = options;
    const selectedPlatforms = platforms.length > 0 ? platforms : ["instagram", "facebook", "linkedin", "twitter"];

    // Build dynamic prompt based on options
    let abTestInstructions = "";
    if (abTestElement === "caption") {
      abTestInstructions = "Her varyasyonda FARKLI TON kullan (profesyonel, samimi, enerjik, lüks vb.)";
    } else if (abTestElement === "visual") {
      abTestInstructions = "Her varyasyonda FARKLI GÖRSEL STİL kullan (minimalist, renkli, dramatik, doğal vb.)";
    } else if (abTestElement === "cta") {
      abTestInstructions = "Her varyasyonda FARKLI CALL-TO-ACTION kullan (satın al, keşfet, öğren, katıl vb.)";
    } else if (abTestElement === "audience") {
      abTestInstructions = "Her varyasyonu FARKLI HEDEF KİTLE için optimize et";
    }

    for (let i = 0; i < count; i++) {
      const platform = selectedPlatforms[i % selectedPlatforms.length];
      
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `${platform} için sosyal medya içeriği oluştur.

Marka: ${brand.brand_name}
Kampanya: ${campaign.name}
Konu: ${campaign.topic}
Marka Tonu: ${brand.tone}
Marka Renkleri: ${brand.colors?.join(", ")}
${targetAudience ? `Hedef Kitle: ${targetAudience}` : ""}

Varyasyon #${i + 1}/${count}
${abTestInstructions}
${customPrompt ? `Özel Talimat: ${customPrompt}` : ""}

JSON formatında döndür:
- caption: Ana metin (TÜRKÇE, ${platform} için uygun, ilgi çekici)
- hashtags: 5-8 hashtag (Türkçe, # olmadan)
- image_prompt: Görsel prompt (TÜRKÇE, detaylı, görseldeki metinler Türkçe olacak şekilde, marka görsel stiline uygun)

TÜRKÇE içerik oluştur. Her varyasyon benzersiz olmalı.`,
        response_json_schema: {
          type: "object",
          properties: {
            caption: { type: "string" },
            hashtags: { type: "array", items: { type: "string" } },
            image_prompt: { type: "string" },
          },
        },
      });

      await base44.entities.Content.create({
        brand_id: brand.id,
        campaign_id: campaignId,
        platform: platform,
        content_type: "post",
        caption: result.caption,
        hashtags: result.hashtags,
        image_prompt: result.image_prompt,
        campaign_topic: campaign.topic,
        status: "draft",
        version: contents.length + i + 1,
      });
    }

    setGenerating(false);
    refetchContents();
  };

  const regenerateContent = async (contentId) => {
    if (!brand || !campaign) return;
    
    setRegeneratingContent(contentId);
    
    const oldContent = contents.find(c => c.id === contentId);
    if (!oldContent) return;

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${oldContent.platform} için YENİ bir sosyal medya içeriği oluştur.

Marka: ${brand.brand_name}
Kampanya: ${campaign.name}
Konu: ${campaign.topic}
Ton: ${brand.tone}

ÖNCEKİ İÇERİK (farklı olsun):
${oldContent.caption}

JSON formatında FARKLI içerik döndür:
- caption: Ana metin (TÜRKÇE, tamamen yeni bir yaklaşım)
- hashtags: 5-8 hashtag (Türkçe, # olmadan)
- image_prompt: Görsel prompt (TÜRKÇE, yeni bir konsept, görseldeki metinler Türkçe olacak şekilde)

TÜRKÇE içerik oluştur. Öncekinden FARKLI olmalı.`,
      response_json_schema: {
        type: "object",
        properties: {
          caption: { type: "string" },
          hashtags: { type: "array", items: { type: "string" } },
          image_prompt: { type: "string" },
        },
      },
    });

    await base44.entities.Content.update(contentId, {
      caption: result.caption,
      hashtags: result.hashtags,
      image_prompt: result.image_prompt,
      image_url: null, // Reset image so user can regenerate
      version: (oldContent.version || 1) + 0.1
    });

    setRegeneratingContent(null);
    refetchContents();
  };

  const optimizeContent = async (options) => {
    if (!brand) return;

    const { contentId, optimizationType, targetAudience, desiredTone, lengthPreference, customInstructions } = options;
    const content = contents.find(c => c.id === contentId);
    if (!content) return;

    let lengthInstruction = "";
    if (lengthPreference === "shorter") {
      lengthInstruction = "Daha KISA ve ÖZ bir metin yaz (mevcut metnin %60-70'i kadar)";
    } else if (lengthPreference === "longer") {
      lengthInstruction = "Daha UZUN ve DETAYLI bir metin yaz (mevcut metnin %150-200'ü kadar)";
    }

    let optimizationPrompt = "";
    if (optimizationType === "all") {
      optimizationPrompt = `Bu sosyal medya içeriğini TAMAMEN optimize et:

Mevcut İçerik:
Caption: ${content.caption}
Hashtags: ${content.hashtags?.join(", ")}
Image Prompt: ${content.image_prompt}

Platform: ${content.platform}
Marka: ${brand.brand_name}
Marka Tonu: ${brand.tone}
${targetAudience ? `Hedef Kitle: ${targetAudience}` : ""}
${desiredTone ? `İstenen Ton: ${desiredTone}` : ""}
${lengthInstruction}
${customInstructions ? `Özel Talimat: ${customInstructions}` : ""}

DAHA ETKİLİ bir versiyon oluştur. JSON döndür:
- caption: Optimize edilmiş metin (TÜRKÇE, daha ilgi çekici)
- hashtags: Optimize edilmiş hashtag'ler (5-8 adet, Türkçe, # olmadan)
- image_prompt: İyileştirilmiş görsel prompt (TÜRKÇE, daha detaylı, görseldeki metinler Türkçe olacak şekilde)`;
    } else if (optimizationType === "caption") {
      optimizationPrompt = `Bu caption'ı optimize et:

Mevcut: ${content.caption}

Platform: ${content.platform}
Marka: ${brand.brand_name}
${targetAudience ? `Hedef Kitle: ${targetAudience}` : ""}
${desiredTone ? `İstenen Ton: ${desiredTone}` : ""}
${lengthInstruction}
${customInstructions ? `Özel Talimat: ${customInstructions}` : ""}

DAHA ETKİLİ bir caption yaz (TÜRKÇE). JSON döndür:
- caption: İyileştirilmiş metin
- hashtags: Mevcut hashtag'ler (değişmez)
- image_prompt: Mevcut prompt (değişmez)`;
    } else if (optimizationType === "hashtags") {
      optimizationPrompt = `Bu içerik için DAHA ETKİLİ hashtag'ler öner:

İçerik: ${content.caption}
Mevcut Hashtags: ${content.hashtags?.join(", ")}

Platform: ${content.platform}
Marka: ${brand.brand_name}
${targetAudience ? `Hedef Kitle: ${targetAudience}` : ""}

Trending, relevant ve etkili hashtag'ler öner. JSON döndür:
- caption: Mevcut caption (değişmez)
- hashtags: Optimize edilmiş hashtag'ler (7-10 adet, Türkçe, # olmadan)
- image_prompt: Mevcut prompt (değişmez)`;
    } else if (optimizationType === "image") {
      optimizationPrompt = `Bu görsel prompt'u iyileştir:

Mevcut Prompt: ${content.image_prompt}
İçerik: ${content.caption}

Platform: ${content.platform}
Marka: ${brand.brand_name}
Marka Renkleri: ${brand.colors?.join(", ")}
${customInstructions ? `Özel Talimat: ${customInstructions}` : ""}

DAHA ETKİLİ bir görsel prompt yaz (TÜRKÇE, detaylı, görseldeki metinler Türkçe olacak şekilde). JSON döndür:
- caption: Mevcut caption (değişmez)
- hashtags: Mevcut hashtag'ler (değişmez)
- image_prompt: İyileştirilmiş prompt`;
    } else if (optimizationType === "tone") {
      optimizationPrompt = `Bu içeriği FARKLI BİR TON ile yeniden yaz:

Mevcut: ${content.caption}

Mevcut Ton: ${brand.tone}
İstenen Ton: ${desiredTone || "Daha farklı ve ilgi çekici"}
Platform: ${content.platform}
${lengthInstruction}
${customInstructions ? `Özel Talimat: ${customInstructions}` : ""}

FARKLI TON kullanarak yeniden yaz (TÜRKÇE). JSON döndür:
- caption: Yeni ton ile yazılmış metin
- hashtags: Tona uygun hashtag'ler
- image_prompt: Mevcut prompt (değişmez)`;
    }

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: optimizationPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          caption: { type: "string" },
          hashtags: { type: "array", items: { type: "string" } },
          image_prompt: { type: "string" },
        },
      },
    });

    const updateData = {
      caption: result.caption,
      hashtags: result.hashtags,
      image_prompt: result.image_prompt,
    };

    // If image prompt changed, reset image
    if (result.image_prompt !== content.image_prompt) {
      updateData.image_url = null;
    }

    await base44.entities.Content.update(contentId, updateData);
    refetchContents();
  };

  const generateImageForContent = async (content) => {
    try {
      // Set initial loading state
      setImageGeneratingState(prev => ({ ...prev, [content.id]: "generating" }));
      
      const prompt = `${content.image_prompt}. Marka renkleri: ${brand?.colors?.join(", ") || ""}. Marka görsel stili: ${brand?.visual_style || "modern ve profesyonel"}. Yazı tipi: ${brand?.font_primary || "temiz sans-serif"}. ${content.platform} için modern, profesyonel sosyal medya görseli. Görseldeki tüm metinler TÜRKÇE olmalıdır.`;

      // Use brand logo and reduced number of images to prevent timeout
      // Reduced to max 1 additional image besides logo to ensure faster processing
      const existingImages = [
        ...(brand?.logo_variations?.primary ? [brand.logo_variations.primary] : []),
        ...(brand?.brand_images?.slice(0, 1) || []) 
      ].filter(Boolean); 

      let result = null;

      try {
        // First try with reference images
        result = await base44.integrations.Core.GenerateImage({
          prompt: prompt,
          existing_image_urls: existingImages.length > 0 ? existingImages : undefined
        });
      } catch (firstError) {
        console.warn("First attempt failed or timed out, retrying without reference images...", firstError);
        // Update state to inform user of retry
        setImageGeneratingState(prev => ({ ...prev, [content.id]: "retrying" }));
        
        // Retry without reference images if first attempt fails
        result = await base44.integrations.Core.GenerateImage({
          prompt: prompt,
          existing_image_urls: undefined
        });
      }

      if (result?.url) {
        await base44.entities.Content.update(content.id, {
          image_url: result.url,
          status: "ready"
        });
        refetchContents();
      } else {
        throw new Error("No image URL returned");
      }
    } catch (error) {
      console.error("Image generation failed:", error);
      alert("Görsel oluşturulamadı. Lütfen daha sonra tekrar deneyin.");
    } finally {
      setImageGeneratingState(prev => ({ ...prev, [content.id]: false }));
    }
  };

  const copyCaption = (content) => {
    const fullCaption = `${content.caption}\n\n${content.hashtags?.map(h => `#${h}`).join(" ") || ""}`;
    navigator.clipboard.writeText(fullCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteContent = async (id) => {
    await base44.entities.Content.delete(id);
    refetchContents();
  };

  const animateContent = async (content) => {
    if (!content.image_url) return;

    try {
      // Set loading state for this content
      setImageGeneratingState(prev => ({ ...prev, [content.id]: "animating" }));

      const response = await base44.functions.invoke('generateAnimation', {
        image_url: content.image_url,
        prompt: `Animate this ${content.platform} post for ${brand?.brand_name}. ${content.caption}. Smooth, professional animation.`
      });

      if (response.data?.error) {
        alert(`Hata: ${response.data.error}`);
        return;
      }

      alert('Video üretimi başlatıldı! İşlem 2-3 dakika sürebilir. Lütfen bekleyin.');
      
      // Poll for completion (simple version)
      if (response.data?.prediction_id) {
         pollAnimationStatus(response.data.prediction_id, content.id);
      }

    } catch (error) {
      console.error("Animation error:", error);
      alert("Video üretimi başlatılamadı.");
    } finally {
      setImageGeneratingState(prev => ({ ...prev, [content.id]: false }));
    }
  };

  const pollAnimationStatus = async (predictionId, contentId) => {
    const checkStatus = async () => {
      try {
        const response = await base44.functions.invoke('checkAnimationStatus', { prediction_id: predictionId });
        const status = response.data?.status;
        
        if (status === 'succeeded') {
          const videoUrl = response.data.output;
          // Save video URL to content (assuming we have a field or just alerting for now)
          // We can update the content entity with the video url
          await base44.entities.Content.update(contentId, {
            video_url: videoUrl,
            content_type: 'video'
          });
          
          alert(`Video üretimi tamamlandı!`);
          refetchContents();
        } else if (status === 'failed' || status === 'canceled') {
          alert('Video üretimi başarısız oldu.');
        } else {
          // Keep polling
          setTimeout(checkStatus, 3000);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    };
    
    checkStatus();
  };

  const downloadImage = async (url, filename) => {
    if (!url) return;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename || "image.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(url, "_blank");
    }
  };

  const scheduleContent = async (contentId, scheduledDate) => {
    await base44.entities.Content.update(contentId, {
      scheduled_date: scheduledDate,
      status: "scheduled"
    });
    refetchContents();
  };

  if (campaignLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#926AA6]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#006C71]/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{campaign?.name}</h1>
              <p className="text-white/50 text-sm">{brand?.brand_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
                          <Button
                            onClick={() => setShowABTestDialog(true)}
                            variant="outline"
                            className="bg-red-500/20 border-red-500/30 text-white hover:bg-red-500/30"
                          >
                            <FlaskConical className="w-4 h-4 mr-2" />
                            A/B Testi
                          </Button>
                          <Button
                            onClick={() => setShowAutoScheduleDialog(true)}
                            variant="outline"
                            className="bg-red-500/20 border-red-500/30 text-white hover:bg-red-500/30"
                          >
                            <CalendarClock className="w-4 h-4 mr-2" />
                            Otomatik Planla
                          </Button>
                          <Button
                            onClick={() => setShowPerformance(!showPerformance)}
                            variant={showPerformance ? "default" : "outline"}
                            className={showPerformance 
                              ? "bg-red-600 hover:bg-red-700 text-white" 
                              : "bg-red-500/20 border-red-500/30 text-white hover:bg-red-500/30"
                            }
                          >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            Performans
                          </Button>
                          <div className="flex gap-1">
                            {brand?.colors?.slice(0, 5).map((color, i) => (
                              <div key={i} className="w-6 h-6 rounded-lg" style={{ backgroundColor: color }} />
                            ))}
                          </div>
                        </div>
        </div>

        {/* Campaign Info */}
        {campaign?.topic && (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mb-8">
            <p className="text-white/70">{campaign.topic}</p>
          </div>
        )}

        {/* Generate Button */}
        {contents.length === 0 && (
          <div className="text-center py-12 mb-8">
            <Button
              onClick={() => setShowVariationsDialog(true)}
              disabled={generating}
              className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 h-14 px-8 rounded-xl text-lg"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Varyasyonlar Üretiliyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  İçerik Üret
                </>
              )}
            </Button>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {contents.map((content, i) => (
              <motion.div
                key={content.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.1 }}
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500/30 to-indigo-500/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
                <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                  {/* Image */}
                  <div className="aspect-square bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center relative">
                    {content.image_url ? (
                      <SafeImage src={content.image_url} className="w-full h-full object-cover" />
                    ) : (
                      <Button
                        onClick={() => generateImageForContent(content)}
                        disabled={!!imageGeneratingState[content.id]}
                        className="bg-white/10 hover:bg-white/20 min-w-[140px]"
                      >
                        {imageGeneratingState[content.id] ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-2" />
                        )}
                        {imageGeneratingState[content.id] === "retrying" ? "Tekrar deneniyor..." : 
                         imageGeneratingState[content.id] === "animating" ? "Video Hazırlanıyor..." :
                         imageGeneratingState[content.id] ? "Oluşturuluyor..." : "Görsel Oluştur"}
                      </Button>
                    )}
                    
                    {/* Version Badge */}
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/50 backdrop-blur text-xs">
                      V{content.version}
                    </div>
                  </div>

                  {/* Video Player if available */}
                  {content.video_url && (
                     <div className="absolute inset-0 bg-black z-10 flex items-center justify-center">
                        <video 
                           src={content.video_url} 
                           controls 
                           className="w-full h-full object-cover" 
                           poster={content.image_url}
                        />
                     </div>
                  )}

                  {/* Content Info */}
                  <div className="p-4 space-y-3">
                    <p className="text-sm text-white/70 line-clamp-3">{content.caption}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {content.hashtags?.slice(0, 3).map((tag, i) => (
                        <span key={i} className="text-xs text-violet-400">#{tag}</span>
                      ))}
                    </div>

                    <div className="flex gap-1 flex-wrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyCaption(content)}
                        className="text-white/60 hover:text-white"
                        title="Kopyala"
                      >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setOptimizingContent(content)}
                        className="text-white/60 hover:text-violet-400"
                        title="Optimize Et"
                      >
                        <Wand2 className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => regenerateContent(content.id)}
                        disabled={regeneratingContent === content.id}
                        className="text-white/60 hover:text-amber-400"
                        title="Yeniden Üret"
                      >
                        {regeneratingContent === content.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3 h-3" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSchedulingContent(content)}
                        className="text-white/60 hover:text-blue-400"
                        title="Zamanla"
                      >
                        <Calendar className="w-3 h-3" />
                      </Button>
                      {content.image_url && (
                        <>
                          <Link to={createPageUrl("ImageEditor") + `?id=${content.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-white/60 hover:text-indigo-400"
                              title="Düzenle"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => animateContent(content)}
                            className="text-white/60 hover:text-green-400"
                            title="Animasyon"
                          >
                            <Film className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadImage(content.image_url, `brandai-${content.id}.png`)}
                            className="text-white/60 hover:text-cyan-400"
                            title="İndir"
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteContent(content.id)}
                        className="text-white/60 hover:text-red-400"
                        title="Sil"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Add More Button */}
          {contents.length > 0 && !generating && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="aspect-square rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center hover:border-violet-400 transition-colors cursor-pointer"
              onClick={() => setShowVariationsDialog(true)}
            >
              <div className="text-center">
                <Plus className="w-8 h-8 text-white/40 mx-auto mb-2" />
                <p className="text-sm text-white/60">Daha Fazla Üret</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Performance Analytics Section */}
      {showPerformance && (
        <div className="relative z-10 max-w-7xl mx-auto px-6 pb-12">
          <PerformanceAnalytics
            contents={contents}
            brand={brand}
            campaign={campaign}
            onUpdateMetrics={refetchContents}
          />
        </div>
      )}

      <ScheduleContentDialog
        content={schedulingContent}
        open={!!schedulingContent}
        onClose={() => setSchedulingContent(null)}
        onSchedule={(date) => scheduleContent(schedulingContent.id, date)}
      />

      <GenerateVariationsDialog
        brand={brand}
        campaign={campaign}
        open={showVariationsDialog}
        onClose={() => setShowVariationsDialog(false)}
        onGenerate={generateMultipleVariations}
      />

      <OptimizeContentDialog
        content={optimizingContent}
        brand={brand}
        open={!!optimizingContent}
        onClose={() => setOptimizingContent(null)}
        onOptimize={optimizeContent}
      />

      <CreateABTestDialog 
        open={showABTestDialog} 
        onClose={() => setShowABTestDialog(false)} 
      />

      <AutoScheduleDialog
        open={showAutoScheduleDialog}
        onClose={() => setShowAutoScheduleDialog(false)}
        campaignId={campaignId}
        onComplete={refetchContents}
      />
    </div>
  );
}