import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, Palette, MessageSquare, Sparkles, ArrowRight } from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function Analyze() {
  const urlParams = new URLSearchParams(window.location.search);
  const websiteUrl = urlParams.get("url") || "";

  const [stage, setStage] = useState(0);
  const [brandData, setBrandData] = useState(null);
  const [error, setError] = useState(null);

  const stages = [
    { title: "Web sitesi taranıyor...", icon: "🌐" },
    { title: "Renkler çıkarılıyor...", icon: "🎨" },
    { title: "Marka tonu belirleniyor...", icon: "💬" },
    { title: "Görseller indiriliyor...", icon: "📥" },
    { title: "Marka DNA'sı oluşturuluyor...", icon: "✨" },
  ];

  useEffect(() => {
    if (websiteUrl) {
      analyzeBrand();
    }
  }, []);

  const analyzeBrand = async () => {
    setStage(0);
    setError(null);

    // Simulate progress but slower
    const stageInterval = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, 3)); // Stop at 3 until we really finish scraping
    }, 2000);

    try {
      // Step 1: Scrape Website (HTML & Images)
      const scrapeResponse = await base44.functions.invoke('scrapeWebsite', { url: websiteUrl });
      
      if (scrapeResponse.data.error) throw new Error(scrapeResponse.data.error);
      const scrapedData = scrapeResponse.data;

      setStage(4); // "Marka DNA'sı oluşturuluyor..."

      // Step 2: Analyze with LLM using scraped data
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Bu web sitesini analiz et ve marka DNA'sını çıkar.
        
        Web Sitesi Başlığı: ${scrapedData.title}
        Web Sitesi Açıklaması: ${scrapedData.description}
        
        Web Sitesi İçeriği (Text):
        ${scrapedData.text_content}

        Web Sitesinde Tespit Edilen Hex Renk Kodları (Sıklığa göre):
        ${JSON.stringify(scrapedData.detected_colors)}

        Web Sitesinde Tespit Edilen Hex Renk Kodları (Sıklığa göre):
        ${JSON.stringify(scrapedData.detected_colors)}
        
        Web Sitesinde Bulunan Görsel URL'leri:
        ${JSON.stringify(scrapedData.image_urls)}
        
        Lütfen yukarıdaki verilere dayanarak aşağıdaki JSON formatında marka bilgilerini çıkar.
        
        KRİTİK TALİMATLAR:
        1. "logo_url": Yukarıdaki görsel URL listesinden LOGO olmaya en uygun olanı seç. Genellikle 'logo' kelimesini içeren veya header'da bulunan görseldir.
        2. "brand_images": Yukarıdaki görsel URL listesinden ürün, hizmet, içerik veya marka ile ilgili olan TÜM görselleri seç. İkonları, çok küçük resimleri ve sosyal medya logolarını hariç tut ama onun dışında bulabildiğin kadar çok görsel al (20-30+ adet). Sadece verilen listeden seçim yap.
        3. "colors": Yukarıda verilen "Tespit Edilen Hex Renk Kodları" listesinden markanın kurumsal kimliğini en iyi yansıtan 5-8 rengi seç. Beyaz (#ffffff) ve siyah (#000000) gibi çok yaygın renkleri sadece gerekliyse ekle. Eğer liste boşsa, metin içeriğinden veya görsellerden renkleri tahmin et.
        
        JSON Şeması:
        - brand_name: Şirket/marka adı
        - logo_url: Seçilen logo URL'si
        - brand_images: Seçilen marka görsel URL'leri (array)
        - colors: 6-8 hex renk kodu dizisi
        - primary_color: Ana renk
        - secondary_color: İkincil renk
        - tone: Marka tonu (Profesyonel, Samimi, vb.)
        - industry: Sektör
        - tagline: Slogan
        - description: Marka açıklaması (4-5 cümle)
        - brand_values: Marka değerleri (array)
        - target_audience: Hedef kitle
        - visual_style: Görsel stil
        - brand_personality: Marka kişiliği
        
        HER ŞEY TÜRKÇE OLMALI.`,
        response_json_schema: {
          type: "object",
          properties: {
            brand_name: { type: "string" },
            logo_url: { type: "string" },
            brand_images: { type: "array", items: { type: "string" } },
            colors: { type: "array", items: { type: "string" } },
            primary_color: { type: "string" },
            secondary_color: { type: "string" },
            tone: { type: "string" },
            industry: { type: "string" },
            tagline: { type: "string" },
            description: { type: "string" },
            brand_values: { type: "array", items: { type: "string" } },
            target_audience: { type: "string" },
            visual_style: { type: "string" },
            brand_personality: { type: "string" },
          },
        },
      });

      clearInterval(stageInterval);

      // Download and upload brand assets to Base44 storage
      const assetsToDownload = [];
      if (result.logo_url) assetsToDownload.push(result.logo_url);
      if (result.brand_images?.length > 0) {
        // Limit to 10 images to prevent timeouts
        assetsToDownload.push(...result.brand_images.slice(0, 10));
      }

      let uploadedLogoUrl = result.logo_url;
      let uploadedBrandImages = result.brand_images || [];

      if (assetsToDownload.length > 0) {
        try {
          const uploadResponse = await base44.functions.invoke('downloadBrandAssets', {
            urls: assetsToDownload
          });

          if (uploadResponse.data.uploaded_urls?.length > 0) {
            const allUploaded = uploadResponse.data.uploaded_urls;
            
            if (result.logo_url && allUploaded.length > 0) {
               uploadedLogoUrl = allUploaded[0];
               uploadedBrandImages = allUploaded.slice(1);
            } else {
               uploadedBrandImages = allUploaded;
            }
          }
        } catch (error) {
          console.log('Asset download failed, using original URLs', error);
        }
      }

      // Save brand to database with uploaded assets
      const brand = await base44.entities.Brand.create({
        website_url: websiteUrl,
        ...result,
        logo_url: uploadedLogoUrl,
        brand_images: uploadedBrandImages,
      });

      // Redirect directly to BrandDNA page
      window.location.href = createPageUrl("BrandDNA") + `?id=${brand.id}`;
      
    } catch (err) {
      console.error("Analysis failed:", err);
      clearInterval(stageInterval);
      const errorMessage = err.response?.data?.error || err.message || "Bilinmeyen bir hata oluştu";
      setError("Analiz başarısız: " + errorMessage);
    }
  };



  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={() => window.history.back()}>Geri Dön</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <AnimatePresence mode="wait">
          {stage < 5 ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-orange-500/20 to-indigo-500/20 flex items-center justify-center mx-auto mb-8 backdrop-blur-xl border border-slate-900/10">
                <Loader2 className="w-10 h-10 text-orange-600 animate-spin" />
              </div>

              <p className="text-black/50 text-sm mb-8 font-mono">{websiteUrl}</p>

              <div className="space-y-4 max-w-sm mx-auto">
                {stages.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                      i < stage
                        ? "bg-green-500/10 border border-green-500/20"
                        : i === stage
                        ? "bg-violet-500/10 border border-violet-500/30"
                        : "bg-white/60 border border-white/5"
                    }`}
                  >
                    <span className="text-2xl">{s.icon}</span>
                    <span className={i <= stage ? "text-white" : "text-black/40"}>
                      {s.title}
                    </span>
                    {i < stage && <CheckCircle className="w-5 h-5 text-green-400 ml-auto" />}
                    {i === stage && <Loader2 className="w-5 h-5 text-orange-600 ml-auto animate-spin" />}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-4xl"
            >
              {/* Success Header */}
              <div className="text-center mb-12">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center mx-auto mb-6"
                >
                  <Sparkles className="w-10 h-10 text-white" />
                </motion.div>
                <h1 className="text-3xl font-bold mb-2">Marka DNA'sı Hazır!</h1>
                <p className="text-black/50">{brandData?.brand_name}</p>
              </div>

              {/* Brand Card */}
              <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-slate-900/10 overflow-hidden mb-8">
              {/* Logo & Banner */}
              <div className="h-32 bg-black/20 relative">
                {/* Color Banner */}
                <div className="absolute inset-0 flex opacity-50">
                  {brandData?.colors?.map((color, i) => (
                    <div
                      key={i}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                {/* Logo Overlay */}
                <div className="absolute -bottom-12 left-8">
                  <div className="w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center overflow-hidden border-4 border-[#1a1a1a]">
                    {brandData?.logo_url ? (
                      <SafeImage 
                        src={brandData.logo_url} 
                        className="w-full h-full object-contain p-2"
                        alt={brandData.brand_name}
                      />
                    ) : (
                      <span className="text-2xl font-bold text-black">
                        {brandData?.brand_name?.substring(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 pt-16">

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column */}
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-3xl font-bold mb-2">{brandData?.brand_name}</h2>
                        <p className="text-black/60 text-lg italic">{brandData?.tagline}</p>
                      </div>

                      <div>
                        <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                          Marka Açıklaması
                        </label>
                        <p className="text-black/80 leading-relaxed">
                          {brandData?.description}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                            Sektör
                          </label>
                          <p className="text-white font-medium">{brandData?.industry}</p>
                        </div>
                        <div>
                          <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                            Ton
                          </label>
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300">
                            <MessageSquare className="w-3 h-3" />
                            {brandData?.tone}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                      <div>
                        <label className="text-xs text-black/40 uppercase tracking-wider mb-3 block">
                          Marka Değerleri
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {brandData?.brand_values?.map((value, i) => (
                            <span
                              key={i}
                              className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-sm border border-indigo-500/30"
                            >
                              {value}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                          Hedef Kitle
                        </label>
                        <p className="text-black/70 text-sm leading-relaxed">
                          {brandData?.target_audience}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                            Görsel Stil
                          </label>
                          <p className="text-black/70 text-sm">{brandData?.visual_style}</p>
                        </div>
                        <div>
                          <label className="text-xs text-black/40 uppercase tracking-wider mb-2 block">
                            Kişilik
                          </label>
                          <p className="text-black/70 text-sm">{brandData?.brand_personality}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Color Palette Detail */}
                  <div className="mt-8 pt-8 border-t border-slate-900/10">
                    <label className="text-xs text-black/40 uppercase tracking-wider mb-4 block">
                      Renk Paleti Detayı
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {brandData?.colors?.map((color, i) => (
                        <div key={i} className="text-center">
                          <div
                            className="w-full aspect-square rounded-xl shadow-lg mb-2 border-2 border-white/20"
                            style={{ backgroundColor: color }}
                          />
                          <p className="font-mono text-xs text-black/80">{color}</p>
                        </div>
                      ))}
                    </div>
                  </div>
              </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => window.location.href = createPageUrl("BrandDNA") + `?id=${brandData?.id}`}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-violet-600 hover:to-indigo-700 text-white rounded-xl px-8 h-14 text-lg"
                >
                  Detaylı DNA Görünümü
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  onClick={() => window.location.href = createPageUrl("Campaigns") + `?brand=${brandData?.id}`}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 rounded-xl px-8 h-14 text-lg"
                >
                  Kampanya Oluştur
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}