import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Loader2, 
  Download, 
  Copy, 
  Check, 
  Instagram,
  Facebook,
  Linkedin,
  Twitter,
  Trash2,
  Filter,
  X,
  Edit,
  Film
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Gallery() {
  const [selectedContent, setSelectedContent] = useState(null);
  const [copied, setCopied] = useState(false);
  const [platformFilter, setPlatformFilter] = useState("all");

  const { data: contents = [], isLoading, refetch } = useQuery({
    queryKey: ["contents"],
    queryFn: () => base44.entities.Content.list("-created_date"),
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const getBrandName = (brandId) => {
    const brand = brands.find(b => b.id === brandId);
    return brand?.brand_name || "Bilinmeyen Marka";
  };

  const platformIcons = {
    instagram: Instagram,
    facebook: Facebook,
    linkedin: Linkedin,
    twitter: Twitter,
  };

  const platformNames = {
    instagram: "Instagram",
    facebook: "Facebook",
    linkedin: "LinkedIn",
    twitter: "X (Twitter)",
  };

  const copyCaption = () => {
    if (!selectedContent) return;
    const fullCaption = `${selectedContent.caption}\n\n${selectedContent.hashtags?.map(h => `#${h}`).join(" ") || ""}`;
    navigator.clipboard.writeText(fullCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadImage = async () => {
    if (!selectedContent?.image_url) return;
    try {
      const response = await fetch(selectedContent.image_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `content-${selectedContent.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(selectedContent.image_url, '_blank');
    }
  };

  const deleteContent = async (id, e) => {
    e.stopPropagation();
    await base44.entities.Content.delete(id);
    refetch();
    setSelectedContent(null);
  };

  const animateContent = async (content) => {
    if (!content.image_url) return;

    const result = await base44.functions.invoke('generateAnimation', {
      image_url: content.image_url,
      prompt: `Animate this social media post. ${content.caption}. Professional, smooth animation.`
    });

    alert('Animasyon üretimi başlatıldı!');
  };

  const filteredContents = platformFilter === "all" 
    ? contents 
    : contents.filter(c => c.platform === platformFilter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#F4E87A]/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#AFCB80]/30 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight">BrandAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("ContentCalendar")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Takvim
              </Button>
            </Link>
            <Link to={createPageUrl("Brands")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Markalarım
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">İçerik Galerisi</h1>
              <p className="text-slate-900/50">Ürettiğiniz tüm içerikler burada</p>
            </div>
            
            {/* Platform Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-900/40" />
              <div className="flex gap-2">
                <button
                  onClick={() => setPlatformFilter("all")}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    platformFilter === "all"
                      ? "bg-violet-500 text-white"
                      : "bg-white/60 text-slate-900/60 hover:bg-white/10"
                  }`}
                >
                  Tümü
                </button>
                {Object.entries(platformIcons).map(([key, Icon]) => (
                  <button
                    key={key}
                    onClick={() => setPlatformFilter(key)}
                    className={`p-2 rounded-lg transition-all ${
                      platformFilter === key
                        ? "bg-violet-500 text-white"
                        : "bg-white/60 text-slate-900/60 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          ) : filteredContents.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-white/60 flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-slate-900/30" />
              </div>
              <h3 className="text-xl font-medium mb-2">Henüz içerik yok</h3>
              <p className="text-slate-900/50 mb-6">Marka analizi yaparak içerik üretmeye başlayın</p>
              <Link to={createPageUrl("Brands")}>
                <Button className="bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl">
                  Markalara Git
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredContents.map((content, i) => {
                const PlatformIcon = platformIcons[content.platform] || Instagram;
                return (
                  <motion.div
                    key={content.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setSelectedContent(content)}
                    className="group cursor-pointer"
                  >
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-800">
                      {content.image_url ? (
                        <SafeImage
                          src={content.image_url}
                          alt=""
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                          <Sparkles className="w-8 h-8 text-slate-900/20" />
                        </div>
                      )}
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-white text-sm line-clamp-2 mb-2">
                            {content.caption}
                          </p>
                          <span className="text-xs text-slate-900/60">{getBrandName(content.brand_id)}</span>
                        </div>
                      </div>

                      {/* Platform Badge */}
                      <div className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/50 backdrop-blur flex items-center justify-center">
                        <PlatformIcon className="w-4 h-4 text-white" />
                      </div>

                      {/* Delete Button */}
                      <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={(e) => deleteContent(content.id, e)}
                          className="w-8 h-8 rounded-lg bg-red-500/80 hover:bg-red-600 text-white backdrop-blur-sm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Content Detail Modal */}
      <Dialog open={!!selectedContent} onOpenChange={() => setSelectedContent(null)}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-900/10 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedContent && (
                <>
                  {React.createElement(platformIcons[selectedContent.platform] || Instagram, {
                    className: "w-5 h-5"
                  })}
                  {platformNames[selectedContent.platform]}
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedContent && (
            <div className="space-y-4">
              {/* Image */}
              {selectedContent.image_url && (
                <div className="aspect-square rounded-xl overflow-hidden">
                  <SafeImage
                    src={selectedContent.image_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Caption */}
              <div className="bg-white/60 rounded-xl p-4">
                <p className="text-slate-900/90 whitespace-pre-wrap">{selectedContent.caption}</p>
                {selectedContent.hashtags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-900/10">
                    {selectedContent.hashtags.map((tag, i) => (
                      <span key={i} className="text-violet-400 text-sm">#{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={copyCaption}
                  variant="outline"
                  className="flex-1 border-white/20 text-white hover:bg-white/10"
                >
                  {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copied ? "Kopyalandı" : "Metni Kopyala"}
                </Button>
                {selectedContent.image_url && (
                  <>
                    <Link to={createPageUrl("ImageEditor") + `?id=${selectedContent.id}`}>
                      <Button className="bg-violet-500 hover:bg-violet-600">
                        <Edit className="w-4 h-4 mr-2" />
                        Düzenle
                      </Button>
                    </Link>
                    <Button
                      onClick={() => animateContent(selectedContent)}
                      className="bg-green-500 hover:bg-green-600"
                    >
                      <Film className="w-4 h-4 mr-2" />
                      Animasyon
                    </Button>
                    <Button
                      onClick={downloadImage}
                      className="bg-gradient-to-r from-violet-500 to-indigo-600"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      İndir
                    </Button>
                  </>
                )}
                <Button
                  onClick={(e) => deleteContent(selectedContent.id, e)}
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}