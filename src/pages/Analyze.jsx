import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, Palette, MessageSquare, Sparkles, ArrowRight } from "lucide-react";
import { createPageUrl } from "@/utils";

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

    const stageInterval = setInterval(() => {
      setStage((prev) => Math.min(prev + 1, 3));
    }, 2000);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Bu web sitesi URL'sini analiz et ve marka DNA bilgilerini çıkar: ${websiteUrl}

Bu domaindeki tipik web sitelerine göre gerçekçi bir marka profili oluştur. JSON formatında döndür:
- brand_name: Şirket/marka adı (URL'den çıkar gerekirse)
- colors: Bu markaya uygun 5 hex renk kodu dizisi (ana, ikincil, vurgu, açık, koyu)
- primary_color: Ana marka rengi (hex)
- secondary_color: İkincil renk (hex)
- tone: Şunlardan biri: "professional", "friendly", "energetic", "luxurious", "minimal", "playful"
- industry: Sektör/endüstri (Türkçe)
- tagline: Marka için uygun bir slogan (Türkçe)
- description: Kısa marka açıklaması (2-3 cümle, Türkçe)

Yaratıcı ve gerçekçi ol. TÜM METİNLER TÜRKÇE OLMALIDIR. Sadece geçerli JSON döndür.`,
      response_json_schema: {
        type: "object",
        properties: {
          brand_name: { type: "string" },
          colors: { type: "array", items: { type: "string" } },
          primary_color: { type: "string" },
          secondary_color: { type: "string" },
          tone: { type: "string" },
          industry: { type: "string" },
          tagline: { type: "string" },
          description: { type: "string" },
        },
      },
      add_context_from_internet: true,
    });

    clearInterval(stageInterval);
    setStage(4);

    // Save brand to database
    const brand = await base44.entities.Brand.create({
      website_url: websiteUrl,
      ...result,
    });

    setBrandData({ ...result, id: brand.id });
  };

  const toneLabels = {
    professional: "Profesyonel",
    friendly: "Samimi",
    energetic: "Enerjik",
    luxurious: "Lüks",
    minimal: "Minimal",
    playful: "Eğlenceli",
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={() => window.history.back()}>Geri Dön</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <AnimatePresence mode="wait">
          {stage < 4 ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center mx-auto mb-8 backdrop-blur-xl border border-white/10">
                <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
              </div>

              <p className="text-white/50 text-sm mb-8 font-mono">{websiteUrl}</p>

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
                        : "bg-white/5 border border-white/5"
                    }`}
                  >
                    <span className="text-2xl">{s.icon}</span>
                    <span className={i <= stage ? "text-white" : "text-white/40"}>
                      {s.title}
                    </span>
                    {i < stage && <CheckCircle className="w-5 h-5 text-green-400 ml-auto" />}
                    {i === stage && <Loader2 className="w-5 h-5 text-violet-400 ml-auto animate-spin" />}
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
                <p className="text-white/50">{brandData?.brand_name}</p>
              </div>

              {/* Brand Card */}
              <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">{brandData?.brand_name}</h2>
                      <p className="text-white/50 text-sm">{brandData?.tagline}</p>
                    </div>

                    <div>
                      <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                        Açıklama
                      </label>
                      <p className="text-white/70 text-sm leading-relaxed">
                        {brandData?.description}
                      </p>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                          Sektör
                        </label>
                        <p className="text-white">{brandData?.industry}</p>
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
                          Ton
                        </label>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-sm">
                          <MessageSquare className="w-3 h-3" />
                          {toneLabels[brandData?.tone] || brandData?.tone}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Colors */}
                  <div>
                    <label className="text-xs text-white/40 uppercase tracking-wider mb-4 block">
                      Renk Paleti
                    </label>
                    <div className="space-y-3">
                      {brandData?.colors?.map((color, i) => (
                        <div key={i} className="flex items-center gap-4">
                          <div
                            className="w-12 h-12 rounded-xl shadow-lg"
                            style={{ backgroundColor: color }}
                          />
                          <div>
                            <p className="font-mono text-sm text-white">{color}</p>
                            <p className="text-xs text-white/40">
                              {i === 0 ? "Ana Renk" : i === 1 ? "İkincil" : i === 2 ? "Vurgu" : i === 3 ? "Açık" : "Koyu"}
                            </p>
                          </div>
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
                  className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white rounded-xl px-8 h-14 text-lg"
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