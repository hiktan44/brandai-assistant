import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Sparkles,
  Upload,
  Loader2,
  Download,
  Lightbulb,
  TrendingUp,
  Palette,
  Edit,
  Check,
  X
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function BrandDNA() {
  const urlParams = new URLSearchParams(window.location.search);
  const brandId = urlParams.get("id");

  const [generatingImages, setGeneratingImages] = useState(false);
  const [brandImages, setBrandImages] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [isEditingAudience, setIsEditingAudience] = useState(false);
  const [audienceInput, setAudienceInput] = useState("");
  const [selectedSuggestions, setSelectedSuggestions] = useState([]);
  const [creatingCampaigns, setCreatingCampaigns] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const { data: brand, isLoading, isError, refetch } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      if (!brandId) return null;
      try {
        const brands = await base44.entities.Brand.filter({ id: brandId });
        return brands[0] || null;
      } catch (e) {
        console.error("Brand fetch error:", e);
        return null;
      }
    },
    enabled: !!brandId,
  });

  // Load existing brand data on mount
  React.useEffect(() => {
    if (brand) {
      if (brand.brand_images?.length > 0) {
        setBrandImages(brand.brand_images);
      }
      setAudienceInput(brand.target_audience || "");
    }
  }, [brand]);

  const saveAudience = async () => {
    if (!brand) return;
    await base44.entities.Brand.update(brandId, {
      target_audience: audienceInput
    });
    await refetch();
    setIsEditingAudience(false);
  };

  const generateBrandImages = async () => {
    if (!brand) return;
    
    setGeneratingImages(true);
    const images = [];

    // Use existing brand images as reference if available
    const referenceImages = brand?.brand_images?.slice(0, 3) || [];

    for (let i = 0; i < 12; i++) {
      const result = await base44.integrations.Core.GenerateImage({
        prompt: `${brand.brand_name} için profesyonel marka fotoğrafçılığı, ${brand.industry} sektörü. ${brand.description}. Marka estetiği: ${brand.tone}. Yüksek kaliteli, gerçekçi, ticari fotoğrafçılık stili. Marka renklerini kullan: ${brand.colors?.join(", ")}. Varyasyon ${i + 1}. Görseldeki herhangi bir metin TÜRKÇE olmalıdır.`,
        existing_image_urls: referenceImages
      });
      images.push(result.url);
    }

    const allImages = [...brandImages, ...images];
    setBrandImages(allImages);
    
    // Update brand with new images
    await base44.entities.Brand.update(brandId, {
      brand_images: allImages
    });
    
    setGeneratingImages(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const result = await base44.integrations.Core.UploadFile({ file });
    const newImages = [...brandImages, result.file_url];
    setBrandImages(newImages);
    
    await base44.entities.Brand.update(brandId, {
      brand_images: newImages
    });
  };

  const deleteImage = async (index, e) => {
    e.stopPropagation(); // Prevent opening modal if we add one later
    const newImages = [...brandImages];
    newImages.splice(index, 1);
    setBrandImages(newImages);
    
    await base44.entities.Brand.update(brandId, {
      brand_images: newImages
    });
  };

  const downloadAllImages = async () => {
    if (brandImages.length === 0) return;
    
    let downloadedCount = 0;
    const total = brandImages.length;
    
    // Toast notification could be good here but sticking to simple alert or nothing
    
    for (let i = 0; i < total; i++) {
      const url = brandImages[i];
      if (!url) continue;
      
      try {
        const link = document.createElement('a');
        link.href = url;
        link.download = `brand-image-${i + 1}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Small delay to prevent browser blocking multiple downloads
        await new Promise(r => setTimeout(r, 300));
        downloadedCount++;
      } catch (e) {
        console.error("Download failed for", url);
      }
    }
    
    if (downloadedCount === 0) {
      alert("İndirilecek görsel bulunamadı veya bir hata oluştu.");
    }
  };

  const generateCampaignSuggestions = async () => {
    if (!brand) return;
    
    setLoadingSuggestions(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `${brand.brand_name} markası için yaratıcı sosyal medya kampanya önerileri oluştur.

Marka Bilgileri:
- Sektör: ${brand.industry}
- Ton: ${brand.tone}
- Açıklama: ${brand.description}
- Slogan: ${brand.tagline}

2026 yılı için 6 adet kampanya önerisi sun. Her biri için:
- name: Kampanya adı (Türkçe, kısa ve çekici)
- description: 2-3 cümle açıklama (Türkçe)
- best_platforms: Hangi platformlar için uygun (array: instagram, facebook, linkedin, twitter)
- season: Mevsim/dönem (örn: "Bahar 2026", "Yaz İndirimleri")
- trend: Güncel trend (emoji ile)

Mevsimsel, özel günler, trend konular ve marka kimliğine uygun fikirler sun. TÜM METİNLER TÜRKÇE OLMALIDIR.`,
      response_json_schema: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                description: { type: "string" },
                best_platforms: { type: "array", items: { type: "string" } },
                season: { type: "string" },
                trend: { type: "string" }
              }
            }
          }
        }
      },
      add_context_from_internet: false
    });

    setSuggestions(result.suggestions || []);
    setLoadingSuggestions(false);
  };

  const createCampaignFromSuggestion = async (suggestion) => {
    await base44.entities.Campaign.create({
      brand_id: brandId,
      name: suggestion.name,
      description: suggestion.description,
      topic: suggestion.description,
      status: "draft",
      platforms: suggestion.best_platforms
    });

    window.location.href = createPageUrl("Campaigns");
  };

  const toggleSuggestionSelection = (index) => {
    if (selectedSuggestions.includes(index)) {
      setSelectedSuggestions(selectedSuggestions.filter(i => i !== index));
    } else {
      setSelectedSuggestions([...selectedSuggestions, index]);
    }
  };

  const createSelectedCampaigns = async () => {
    if (selectedSuggestions.length === 0) return;
    
    setCreatingCampaigns(true);
    try {
      const promises = selectedSuggestions.map(index => {
        const suggestion = suggestions[index];
        return base44.entities.Campaign.create({
          brand_id: brandId,
          name: suggestion.name,
          description: suggestion.description,
          topic: suggestion.description,
          status: "draft",
          platforms: suggestion.best_platforms
        });
      });

      await Promise.all(promises);
      window.location.href = createPageUrl("Campaigns");
    } catch (error) {
      console.error("Error creating campaigns:", error);
      alert("Kampanyalar oluşturulurken bir hata oluştu.");
      setCreatingCampaigns(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedSuggestions.length === suggestions.length) {
      setSelectedSuggestions([]);
    } else {
      setSelectedSuggestions(suggestions.map((_, i) => i));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#a3e635]" />
      </div>
    );
  }

  if (isError || !brand) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <Sparkles className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Marka Bulunamadı</h1>
        <p className="text-white/50 mb-8 max-w-md">
          Aradığınız marka silinmiş veya mevcut değil.
        </p>
        <Link to={createPageUrl("Brands")}>
          <Button className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg h-12 px-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Markalarım'a Dön
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to={createPageUrl("Brands")}>
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex gap-3">
                        <Link to={createPageUrl("BrandAssets") + `?id=${brandId}`}>
                          <Button
                            className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg"
                          >
                            <Palette className="w-4 h-4 mr-2" />
                            Marka Varlıkları
                          </Button>
                        </Link>
                        <Button
                          onClick={() => window.location.href = createPageUrl("Campaigns") + `?brand=${brandId}`}
                          className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg"
                        >
                          Kampanya Oluştur
                        </Button>
                      </div>
        </div>

        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-2xl font-light mb-2">Your Business DNA</h1>
          <p className="text-white/50 text-sm">
            Here is a snapshot of your business that we'll use to create social media campaigns.<br />
            Feel free to edit that as you like.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Brand Info */}
          <div className="space-y-6">
            {/* Brand Name & Logo */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-24 h-24 bg-white rounded-xl flex items-center justify-center overflow-hidden">
                  {brand?.logo_url ? (
                    <SafeImage src={brand.logo_url} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-black text-2xl font-bold">
                      {brand?.brand_name?.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold mb-1">{brand?.brand_name}</h2>
                  <p className="text-white/40 text-sm">{brand?.website_url}</p>
                </div>
              </div>
            </div>



            {/* Colors */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-4">Renk Paleti</h3>
              {/* Color Banner */}
              <div className="flex gap-1 mb-4 rounded-xl overflow-hidden h-16">
                {brand?.colors?.map((color, i) => (
                  <div
                    key={i}
                    className="flex-1 transition-all hover:flex-[1.5]"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              {/* Color Details */}
              <div className="grid grid-cols-3 gap-3">
                {brand?.colors?.map((color, i) => (
                  <div key={i} className="text-center">
                    <div
                      className="w-full aspect-square rounded-xl mb-2 border-2 border-white/10"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-xs text-white/50 font-mono">{color}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tagline */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Slogan</h3>
              <p className="text-[#a3e635] italic text-lg">{brand?.tagline}</p>
            </div>

            {/* Brand Values */}
            {brand?.brand_values && brand.brand_values.length > 0 && (
              <div className="bg-[#252525] rounded-2xl p-6">
                <h3 className="text-sm text-white/50 mb-3">Marka Değerleri</h3>
                <div className="flex flex-wrap gap-2">
                  {brand.brand_values.map((value) => (
                    <span
                      key={value}
                      className="px-3 py-1.5 rounded-lg border border-white/20 text-sm"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Brand Tone */}
            {brand?.tone && (
              <div className="bg-[#252525] rounded-2xl p-6">
                <h3 className="text-sm text-white/50 mb-3">Marka Tonu</h3>
                <div className="flex items-center gap-2">
                  <span className="px-4 py-2 rounded-lg bg-[#a3e635]/20 text-[#a3e635] border border-[#a3e635]/30">
                    {brand.tone}
                  </span>
                </div>
              </div>
            )}

            {/* Visual Style & Personality */}
            <div className="grid grid-cols-2 gap-4">
              {brand?.visual_style && (
                <div className="bg-[#252525] rounded-2xl p-6">
                  <h3 className="text-sm text-white/50 mb-3">Görsel Stil</h3>
                  <p className="text-white/80">{brand.visual_style}</p>
                </div>
              )}
              
              {brand?.brand_personality && (
                <div className="bg-[#252525] rounded-2xl p-6">
                  <h3 className="text-sm text-white/50 mb-3">Marka Kişiliği</h3>
                  <p className="text-white/80">{brand.brand_personality}</p>
                </div>
              )}
            </div>

            {/* Target Audience */}
            <div className="bg-[#252525] rounded-2xl p-6 relative group">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm text-white/50">Hedef Kitle</h3>
                {!isEditingAudience ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setAudienceInput(brand?.target_audience || "");
                      setIsEditingAudience(true);
                    }}
                    className="h-6 w-6 text-white/40 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setIsEditingAudience(false);
                        setAudienceInput(brand?.target_audience || "");
                      }}
                      className="h-6 w-6 text-red-400 hover:bg-red-500/10"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={saveAudience}
                      className="h-6 w-6 text-green-400 hover:bg-green-500/10"
                    >
                      <Check className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
              
              {isEditingAudience ? (
                <textarea
                  value={audienceInput}
                  onChange={(e) => setAudienceInput(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-sm min-h-[100px] focus:outline-none focus:border-[#a3e635]"
                />
              ) : (
                <p className="text-white/70 text-sm leading-relaxed">
                  {brand?.target_audience || "Hedef kitle belirtilmemiş."}
                </p>
              )}
            </div>

            {/* Business Overview */}
            <div className="bg-[#252525] rounded-2xl p-6">
              <h3 className="text-sm text-white/50 mb-3">Marka Açıklaması</h3>
              <p className="text-white/70 text-sm leading-relaxed">{brand?.description}</p>
            </div>

            {/* Industry */}
            {brand?.industry && (
              <div className="bg-[#252525] rounded-2xl p-6">
                <h3 className="text-sm text-white/50 mb-3">Sektör</h3>
                <p className="text-white/80 font-medium">{brand.industry}</p>
              </div>
            )}
          </div>

          {/* Right Panel - Images */}
          <div className="bg-[#252525] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm text-white/50">Images</h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setDownloadingAll(true);
                    downloadAllImages().then(() => setDownloadingAll(false));
                  }}
                  disabled={downloadingAll || brandImages.length === 0}
                  size="sm"
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  {downloadingAll ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Download className="w-3 h-3" />
                  )}
                </Button>
                <Button
                  onClick={() => document.getElementById("imageUploadInput").click()}
                  size="sm"
                  className="bg-[#a3e635] text-black hover:bg-[#92d629] cursor-pointer"
                >
                  <Upload className="w-3 h-3 mr-2" />
                  Yükle
                </Button>
                <input
                  id="imageUploadInput"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  onClick={generateBrandImages}
                  disabled={generatingImages}
                  size="sm"
                  className="bg-[#a3e635] text-black hover:bg-[#92d629]"
                >
                  {generatingImages ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 mr-2" />
                      Generate Images
                    </>
                  )}
                </Button>
              </div>
            </div>

            {brandImages.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-white/40 mb-4">Henüz görsel yok</p>
                <Button
                  onClick={generateBrandImages}
                  disabled={generatingImages}
                  className="bg-[#a3e635] text-black hover:bg-[#92d629]"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Marka Görselleri Oluştur
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 max-h-[800px] overflow-y-auto">
                {brandImages.map((url, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="aspect-square rounded-lg overflow-hidden bg-white/5 border border-white/10 relative"
                  >
                    {url ? (
                      <SafeImage 
                        src={url}
                        alt={`Brand visual ${i + 1}`} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/20">
                        <Sparkles className="w-6 h-6" />
                      </div>
                    )}
                    
                    {/* Delete Overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={(e) => deleteImage(i, e)}
                        className="h-8 w-8 rounded-full bg-red-500 hover:bg-red-600 text-white"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Campaign Suggestions Section */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#a3e635]/20 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-[#a3e635]" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">AI Kampanya Önerileri</h2>
                <p className="text-white/40 text-sm">Markanıza özel kampanya fikirleri</p>
              </div>
            </div>
            <div className="flex gap-2">
              {suggestions.length > 0 && (
                <>
                  <Button
                    onClick={toggleSelectAll}
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    {selectedSuggestions.length === suggestions.length ? "Seçimi Kaldır" : "Tümünü Seç"}
                  </Button>
                  
                  {selectedSuggestions.length > 0 && (
                    <Button
                      onClick={createSelectedCampaigns}
                      disabled={creatingCampaigns}
                      className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg"
                    >
                      {creatingCampaigns ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Oluşturuluyor...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-4 h-4 mr-2" />
                          Seçilenleri Oluştur ({selectedSuggestions.length})
                        </>
                      )}
                    </Button>
                  )}
                </>
              )}

              {suggestions.length === 0 && (
                <Button
                  onClick={generateCampaignSuggestions}
                  disabled={loadingSuggestions}
                  className="bg-[#a3e635] text-black hover:bg-[#92d629] rounded-lg"
                >
                  {loadingSuggestions ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Öneriler Üretiliyor...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Önerileri Oluştur
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {suggestions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestions.map((suggestion, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => toggleSuggestionSelection(i)}
                  className={`relative rounded-2xl p-6 transition-all cursor-pointer border-2 ${
                    selectedSuggestions.includes(i) 
                      ? "bg-[#a3e635]/10 border-[#a3e635]" 
                      : "bg-[#252525] border-transparent hover:bg-[#2a2a2a] hover:border-white/10"
                  }`}
                >
                  <div className="absolute top-4 right-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      selectedSuggestions.includes(i)
                        ? "bg-[#a3e635] border-[#a3e635]"
                        : "border-white/20"
                    }`}>
                      {selectedSuggestions.includes(i) && (
                        <Check className="w-4 h-4 text-black" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 mb-3 pr-8">
                    <span className="text-2xl">{suggestion.trend}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{suggestion.name}</h3>
                      <span className="text-xs text-[#a3e635]">{suggestion.season}</span>
                    </div>
                  </div>
                  
                  <p className="text-white/60 text-sm mb-4 leading-relaxed">
                    {suggestion.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {suggestion.best_platforms?.map((platform) => (
                      <span
                        key={platform}
                        className="px-2 py-1 rounded-md bg-white/10 text-xs"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>

                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      createCampaignFromSuggestion(suggestion);
                    }}
                    size="sm"
                    className="w-full bg-[#a3e635]/20 text-[#a3e635] hover:bg-[#a3e635]/30 border border-[#a3e635]/30"
                  >
                    <TrendingUp className="w-3 h-3 mr-2" />
                    Sadece Bunu Oluştur
                  </Button>
                </motion.div>
              ))}
            </div>
          ) : !loadingSuggestions && (
            <div className="bg-[#252525] rounded-2xl p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#a3e635]/20 flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-8 h-8 text-[#a3e635]" />
              </div>
              <p className="text-white/50 mb-4">
                AI destekli kampanya önerileri almak için butona tıklayın
              </p>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-center mt-8">
          <Button className="bg-[#a3e635] text-black hover:bg-[#92d629] px-8 h-12 rounded-lg">
            <Download className="w-4 h-4 mr-2" />
            Saved Business DNA
          </Button>
        </div>
      </div>
    </div>
  );
}