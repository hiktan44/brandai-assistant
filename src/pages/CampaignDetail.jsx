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
import { Dialog, DialogContent } from "@/components/ui/dialog";
import SafeImage from "../components/SafeImage";
import ScheduleContentDialog from "../components/ScheduleContentDialog";
import CreateABTestDialog from "../components/ab-testing/CreateABTestDialog";
import GenerateVariationsDialog from "../components/GenerateVariationsDialog";
import AutoScheduleDialog from "../components/AutoScheduleDialog";
import OptimizeContentDialog from "../components/OptimizeContentDialog";
import PerformanceAnalytics from "../components/PerformanceAnalytics";
import CampaignReport from "../components/CampaignReport";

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
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [imageGeneratingState, setImageGeneratingState] = useState({});
  const [generationProgress, setGenerationProgress] = useState({});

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

    const { count, platforms, targetAudience, abTestElement, customPrompt, visualStyle, referenceStrategy, customImage } = options;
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

    // Generate in parallel batches of 5 to avoid overwhelming the system
    const batchSize = 5;
    const batches = [];
    for (let i = 0; i < count; i += batchSize) {
        batches.push(Array.from({ length: Math.min(batchSize, count - i) }, (_, index) => i + index));
    }

    let successCount = 0;
    for (const batch of batches) {
        await Promise.all(batch.map(async (i) => {
            const platform = selectedPlatforms[i % selectedPlatforms.length];
            
            try {
                const response = await base44.functions.invoke('generateContentGemini', {
                    prompt: `${platform} için sosyal medya içeriği oluştur.

Marka: ${brand.brand_name}
Kampanya: ${campaign.name}
Konu: ${campaign.topic}
Marka Tonu: ${brand.tone}
Marka Renkleri: ${brand.colors?.join(", ")}
${targetAudience ? `Hedef Kitle: ${targetAudience}` : ""}
İstenen Görsel Stili: ${visualStyle || 'Gerçekçi'} (image_prompt bu stile uygun olmalı)

Varyasyon #${i + 1}/${count}
${abTestInstructions}
${customPrompt ? `Özel Talimat: ${customPrompt}` : ""}

Aşağıdaki JSON şemasına uygun yanıt ver:
{
  "caption": "Ana metin (TÜRKÇE)",
  "hashtags": ["hashtag1", "hashtag2"],
  "image_prompt": "Görsel prompt (İNGİLİZCE - Detaylı)"
}

KRİTİK GÖRSEL TALİMATI:
Eğer içerik bir 'öncesi/sonrası' (Before/After) değişimi veya tedavisi içeriyorsa (örn: diş, estetik, temizlik):
image_prompt alanına MUTLAKA "Split screen comparison" ile başlayan detaylı bir İNGİLİZCE tarif yaz.
- Sol taraf (Before): Sorunu net göster (örn: "stained crooked yellow teeth", "acne skin", "dirty rug"). Çirkin veya bozuk görünmesi gerekiyorsa detaylandır.
- Sağ taraf (After): Sonucu net göster (örn: "perfect white straight veneers", "clear glowing skin", "pristine clean rug").
- Örnek: "Split screen comparison. Left side: Close up of mouth with crooked yellow stained teeth, realistic dental photography. Right side: Same mouth with perfect hollywood smile, bright white straight teeth, veneers, high quality."

Diğer durumlar için de görseli İNGİLİZCE ve çok detaylı tarif et.
EĞER GÖRSEL İÇİNDE METİN/YAZI GÖRÜNECEKSE (tabela, etiket, ekran vb.): Bu yazının KESİNLİKLE TÜRKÇE olmasını prompt içinde belirt (örn: a sign that says "Merhaba").`
                });
                
                if (response.data.error) throw new Error(response.data.error);
                const result = response.data;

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
                    visual_style: visualStyle,
                    reference_image_url: referenceStrategy === "custom" ? customImage : null
                });
                successCount++;
            } catch (err) {
                console.error(`Variation ${i+1} generation failed:`, err);
            }
        }));
    }

    setGenerating(false);
    if (successCount === 0) {
        alert("Varyasyon üretimi sırasında bir hata oluştu. Lütfen tekrar deneyin.");
    }
    refetchContents();
  };

  const regenerateContent = async (contentId) => {
    if (!brand || !campaign) return;
    
    setRegeneratingContent(contentId);
    
    const oldContent = contents.find(c => c.id === contentId);
    if (!oldContent) return;

    const response = await base44.functions.invoke('generateContentGemini', {
      prompt: `${oldContent.platform} için YENİ bir sosyal medya içeriği oluştur.

Marka: ${brand.brand_name}
Kampanya: ${campaign.name}
Konu: ${campaign.topic}
Ton: ${brand.tone}

ÖNCEKİ İÇERİK (farklı olsun):
${oldContent.caption}

Aşağıdaki JSON şemasına uygun yanıt ver:
{
  "caption": "Ana metin (TÜRKÇE)",
  "hashtags": ["hashtag1", "hashtag2"],
  "image_prompt": "Görsel prompt (İNGİLİZCE - Detaylı)"
}

KRİTİK GÖRSEL TALİMATI:
Eğer konu öncesi/sonrası (Before/After) içeriyorsa, image_prompt'ta sol tarafta sorunu (örn: bozuk dişler), sağ tarafta çözümü (örn: mükemmel dişler) "Split screen" olarak detaylı İNGİLİZCE tarif et.`
    });

    if (response.data.error) throw new Error(response.data.error);
    const result = response.data;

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
- image_prompt: İyileştirilmiş görsel prompt (İNGİLİZCE, çok detaylı. Before/After varsa sol/sağ ayrımını net yap)`;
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

DAHA ETKİLİ bir görsel prompt yaz (İNGİLİZCE, çok detaylı). 
Özellikle Before/After (Öncesi/Sonrası) durumlarında görselin solunda sorunu (örn: çürük/sarı dişler), sağında çözümü (örn: beyaz/düzgün dişler) net ayıran "Split screen" promptu yaz.
JSON döndür:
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

    const response = await base44.functions.invoke('generateContentGemini', {
      prompt: optimizationPrompt + "\n\nJSON formatında yanıt ver: { caption, hashtags, image_prompt }"
    });

    if (response.data.error) throw new Error(response.data.error);
    const result = response.data;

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
      
      // Use stored visual style or fallback
      const extractedStyle = content.visual_style || brand?.visual_style || "Professional photography";

      // Construct prompt
      const prompt = `${content.image_prompt} 
      
      Style: ${extractedStyle}. 
      Brand Colors to incorporate subtly: ${brand?.colors?.join(", ") || ""}. 
      Platform: ${content.platform}. 
      High quality, 4k.`;

      // Determine existing images
      let existingImages = [];
      
      if (content.reference_image_url) {
          // If a specific custom reference image was set for this content
          existingImages = [content.reference_image_url];
      } else {
          // Default: Use brand logo + brand images
          existingImages = [
            ...(brand?.logo_variations?.primary ? [brand.logo_variations.primary] : []),
            ...(brand?.brand_images?.slice(0, 2) || []) 
          ].filter(Boolean); 
      } 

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
    setGenerationProgress(prev => ({ ...prev, [content.id]: 5 })); // Start at 5%

    const response = await base44.functions.invoke('generateAnimation', {
      image_url: content.image_url,
      prompt: `Animate this ${content.platform} post for ${brand?.brand_name}. ${content.caption}. Smooth, professional animation.`
    });

    if (response.data?.error) {
      alert(`Hata: ${response.data.error}`);
      setImageGeneratingState(prev => ({ ...prev, [content.id]: false }));
      return;
    }

    // Poll for completion
    if (response.data?.prediction_id) {
       pollAnimationStatus(response.data.prediction_id, content.id);
    } else {
       setImageGeneratingState(prev => ({ ...prev, [content.id]: false }));
    }

  } catch (error) {
    console.error("Animation error:", error);
    alert("Video üretimi başlatılamadı.");
    setImageGeneratingState(prev => ({ ...prev, [content.id]: false }));
  }
  };

  const pollAnimationStatus = async (predictionId, contentId) => {
  const checkStatus = async () => {
    try {
      const response = await base44.functions.invoke('checkAnimationStatus', { prediction_id: predictionId });
      const status = response.data?.status;

      if (status === 'succeeded') {
        setGenerationProgress(prev => ({ ...prev, [contentId]: 100 }));

        const videoUrl = response.data.output;
        await base44.entities.Content.update(contentId, {
          video_url: videoUrl,
          content_type: 'video'
        });

        refetchContents();
        // Clear state after a moment
        setTimeout(() => {
          setImageGeneratingState(prev => ({ ...prev, [contentId]: false }));
          setGenerationProgress(prev => {
            const newState = { ...prev };
            delete newState[contentId];
            return newState;
          });
        }, 1000);

      } else if (status === 'failed' || status === 'canceled') {
        alert('Video üretimi başarısız oldu.');
        setImageGeneratingState(prev => ({ ...prev, [contentId]: false }));
      } else {
        // Update progress simulation (slowly increment up to 90%)
        setGenerationProgress(prev => {
          const current = prev[contentId] || 0;
          const increment = Math.max(1, (90 - current) / 10); // Slow down as it gets closer to 90
          return { ...prev, [contentId]: Math.min(current + increment, 90) };
        });

        // Keep polling (slower polling for long video generation)
        setTimeout(checkStatus, 5000);
        }
    } catch (error) {
      console.error("Polling error:", error);
      // Retry on error (network glitch etc) but don't hang forever
      // Increment error count? For now just keep trying a few times or show error
      // Let's retry after delay to keep loop alive
      setTimeout(checkStatus, 3000);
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
                          <Button
                            onClick={() => setShowReportDialog(true)}
                            variant="outline"
                            className="bg-blue-500/20 border-blue-500/30 text-white hover:bg-blue-500/30"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="mr-2"
                            >
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                              <line x1="16" y1="17" x2="8" y2="17" />
                              <polyline points="10 9 9 9 8 9" />
                            </svg>
                            Rapor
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
                      <SafeImage 
                        src={content.image_url} 
                        className="w-full h-full object-cover cursor-zoom-in hover:opacity-90 transition-opacity" 
                        onClick={() => setZoomedImage(content.image_url)}
                      />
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

                  {/* Progress Bar Overlay */}
                  {imageGeneratingState[content.id] === "animating" && (
                    <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center p-6 backdrop-blur-sm">
                      <Loader2 className="w-8 h-8 text-green-400 animate-spin mb-3" />
                      <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 transition-all duration-300 ease-out"
                          style={{ width: `${generationProgress[content.id] || 0}%` }}
                        />
                      </div>
                      <p className="text-white/80 text-xs mt-2 font-medium">Video hazırlanıyor... %{Math.round(generationProgress[content.id] || 0)}</p>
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

      <CampaignReport
        open={showReportDialog}
        onClose={() => setShowReportDialog(false)}
        campaign={campaign}
        brand={brand}
        contents={contents}
      />

      <Dialog open={!!zoomedImage} onOpenChange={() => setZoomedImage(null)}>
        <DialogContent className="max-w-5xl bg-transparent border-none shadow-none p-0 flex items-center justify-center focus:outline-none">
          {zoomedImage && (
            <img 
              src={zoomedImage} 
              alt="Zoomed" 
              className="max-w-full max-h-[90vh] rounded-lg shadow-2xl object-contain" 
            />
          )}
        </DialogContent>
      </Dialog>
      </div>
      );
      }