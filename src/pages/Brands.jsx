import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Globe, 
  Palette, 
  MessageSquare, 
  ArrowRight,
  Sparkles,
  Loader2,
  Trash2
} from "lucide-react";
import { createPageUrl } from "@/utils";

export default function Brands() {
  const { data: brands = [], isLoading, refetch } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list("-created_date"),
  });

  const toneLabels = {
    professional: "Profesyonel",
    friendly: "Samimi",
    energetic: "Enerjik",
    luxurious: "Lüks",
    minimal: "Minimal",
    playful: "Eğlenceli",
  };

  const deleteBrand = async (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    await base44.entities.Brand.delete(id);
    refetch();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-black">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-semibold tracking-tight">BrandAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("ContentCalendar")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/10">
                Takvim
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/10">
                Galeri
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Markalarım</h1>
              <p className="text-black/50">Analiz ettiğiniz tüm markalar burada</p>
            </div>
            <Link to={createPageUrl("Home")}>
              <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-xl">
                <Plus className="w-4 h-4 mr-2" />
                Yeni Marka Analizi
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
            </div>
          ) : brands.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6">
                <Globe className="w-10 h-10 text-black/30" />
              </div>
              <h3 className="text-xl font-medium mb-2">Henüz marka yok</h3>
              <p className="text-black/50 mb-6">İlk markanızı analiz etmeye başlayın</p>
              <Link to={createPageUrl("Home")}>
                <Button className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl">
                  <Plus className="w-4 h-4 mr-2" />
                  Marka Analizi Yap
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {brands.map((brand, i) => (
                <motion.div
                  key={brand.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={createPageUrl("BrandDNA") + `?id=${brand.id}`}>
                    <div className="group relative">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/30 to-orange-500/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
                      <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 hover:border-white/20 p-6 transition-all duration-300">
                        {/* Color Bar */}
                        <div className="flex gap-1 mb-4">
                          {brand.colors?.slice(0, 5).map((color, i) => (
                            <div
                              key={i}
                              className="flex-1 h-2 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>

                        <h3 className="text-lg font-semibold mb-1">{brand.brand_name}</h3>
                        <p className="text-black/40 text-sm truncate mb-4">{brand.website_url}</p>

                        <div className="flex items-center gap-3 text-sm">
                          <span className="flex items-center gap-1 text-black/50">
                            <Palette className="w-3 h-3" />
                            {brand.colors?.length || 0} renk
                          </span>
                          <span className="flex items-center gap-1 text-black/50">
                            <MessageSquare className="w-3 h-3" />
                            {toneLabels[brand.tone] || brand.tone}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                          <span className="text-xs text-black/30">{brand.industry}</span>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => deleteBrand(brand.id, e)}
                              className="w-8 h-8 text-black/30 hover:text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <ArrowRight className="w-4 h-4 text-orange-600 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}