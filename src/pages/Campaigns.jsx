import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Sparkles, 
  Loader2, 
  Trash2,
  ArrowRight,
  Lightbulb,
  Image as ImageIcon
} from "lucide-react";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Campaigns() {
  const urlParams = new URLSearchParams(window.location.search);
  const brandId = urlParams.get("brand");

  const [showDialog, setShowDialog] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignDescription, setCampaignDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const { data: brand } = useQuery({
    queryKey: ["brand", brandId],
    queryFn: async () => {
      const brands = await base44.entities.Brand.filter({ id: brandId });
      return brands[0];
    },
    enabled: !!brandId,
  });

  const { data: campaigns = [], isLoading, refetch } = useQuery({
    queryKey: ["campaigns", brandId],
    queryFn: () => base44.entities.Campaign.filter({ brand_id: brandId }, "-created_date"),
    enabled: !!brandId,
  });

  const getSuggestions = async () => {
    setLoadingSuggestions(true);
    setShowSuggestions(true);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Marka için kampanya önerileri oluştur.

Marka Bilgileri:
- İsim: ${brand.brand_name}
- Sektör: ${brand.industry}
- Ton: ${brand.tone}
- Açıklama: ${brand.description}

5 farklı pazarlama kampanyası fikri oluştur. Her biri için:
- title: Kampanya başlığı (Türkçe, kısa ve çekici)
- description: Kampanya açıklaması (Türkçe, 2-3 cümle)
- topic: Ana konu/tema (Türkçe)

Çeşitli kampanya türleri düşün: ürün lansmanı, mevsimsel kampanyalar, sosyal sorumluluk, müşteri hikayeleri, özel günler vb.

JSON array döndür.`,
      response_json_schema: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                topic: { type: "string" }
              }
            }
          }
        }
      }
    });

    setSuggestions(result.suggestions || []);
    setLoadingSuggestions(false);
  };

  const createCampaign = async (title, description, topic) => {
    setCreating(true);

    const campaign = await base44.entities.Campaign.create({
      brand_id: brandId,
      title: title || campaignTitle,
      description: description || campaignDescription,
      topic: topic || campaignTitle,
      status: "draft"
    });

    await refetch();
    setShowDialog(false);
    setShowSuggestions(false);
    setCampaignTitle("");
    setCampaignDescription("");
    setCreating(false);

    window.location.href = createPageUrl("CreateContent") + `?campaign=${campaign.id}`;
  };

  const deleteCampaign = async (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    await base44.entities.Campaign.delete(id);
    refetch();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      </div>

      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight">BrandAI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Brands")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
                Markalarım
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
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
              <h1 className="text-3xl font-bold mb-2">Kampanyalar</h1>
              <p className="text-white/50">{brand?.brand_name}</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={getSuggestions}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 rounded-xl"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                Öneri Al
              </Button>
              <Button
                onClick={() => setShowDialog(true)}
                className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-2" />
                Yeni Kampanya
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-white/30" />
              </div>
              <h3 className="text-xl font-medium mb-2">Henüz kampanya yok</h3>
              <p className="text-white/50 mb-6">İlk pazarlama kampanyanızı oluşturun</p>
              <div className="flex gap-3 justify-center">
                <Button
                  onClick={getSuggestions}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10 rounded-xl"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Kampanya Önerileri
                </Button>
                <Button
                  onClick={() => setShowDialog(true)}
                  className="bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Manuel Oluştur
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign, i) => (
                <motion.div
                  key={campaign.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={createPageUrl("CreateContent") + `?campaign=${campaign.id}`}>
                    <div className="group relative">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500/30 to-indigo-500/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
                      <div className="relative bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 hover:border-white/20 overflow-hidden transition-all duration-300">
                        {campaign.thumbnail_url ? (
                          <div className="aspect-video w-full bg-slate-800">
                            <img src={campaign.thumbnail_url} alt="" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="aspect-video w-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-white/20" />
                          </div>
                        )}
                        
                        <div className="p-6">
                          <h3 className="text-lg font-semibold mb-2">{campaign.title}</h3>
                          <p className="text-white/50 text-sm line-clamp-2 mb-4">{campaign.description}</p>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-white/10">
                            <span className="text-xs text-white/30">{campaign.status === "draft" ? "Taslak" : campaign.status === "active" ? "Aktif" : "Tamamlandı"}</span>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => deleteCampaign(campaign.id, e)}
                                className="w-8 h-8 text-white/30 hover:text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <ArrowRight className="w-4 h-4 text-violet-400 group-hover:translate-x-1 transition-transform" />
                            </div>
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

      {/* Create Campaign Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md bg-slate-900 border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Yeni Kampanya Oluştur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-white/60 mb-2 block">Kampanya Başlığı</label>
              <Input
                placeholder="Örn: Yaz İndirimi 2026"
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                className="bg-white/5 border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-2 block">Açıklama</label>
              <Textarea
                placeholder="Kampanya hakkında kısa açıklama..."
                value={campaignDescription}
                onChange={(e) => setCampaignDescription(e.target.value)}
                className="bg-white/5 border-white/10 text-white min-h-[100px]"
              />
            </div>
            <Button
              onClick={() => createCampaign()}
              disabled={!campaignTitle || creating}
              className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Oluşturuluyor...
                </>
              ) : (
                "Kampanya Oluştur"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Suggestions Dialog */}
      <Dialog open={showSuggestions} onOpenChange={setShowSuggestions}>
        <DialogContent className="max-w-3xl bg-slate-900 border-white/10 text-white max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kampanya Önerileri</DialogTitle>
          </DialogHeader>
          {loadingSuggestions ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          ) : (
            <div className="space-y-4">
              {suggestions.map((suggestion, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                  onClick={() => createCampaign(suggestion.title, suggestion.description, suggestion.topic)}
                >
                  <h3 className="font-semibold mb-2">{suggestion.title}</h3>
                  <p className="text-white/60 text-sm mb-3">{suggestion.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-violet-400">#{suggestion.topic}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white/60 hover:text-white"
                    >
                      Bu kampanyayı kullan
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}