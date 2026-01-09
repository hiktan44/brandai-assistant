import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Sparkles, 
  Loader2, 
  Plus,
  ArrowRight,
  Trash2,
  FolderOpen,
  Edit,
  TrendingUp,
  BarChart3,
  Users,
  Target
} from "lucide-react";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Campaigns() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [campaignName, setCampaignName] = useState("");
  const [campaignTopic, setCampaignTopic] = useState("");
  const [campaignDescription, setCampaignDescription] = useState("");

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const { data: campaigns = [], isLoading, refetch } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => base44.entities.Campaign.list("-created_date"),
  });

  // Fetch metrics/contents for global dashboard
  const { data: allContents = [] } = useQuery({
    queryKey: ["all-contents"],
    queryFn: () => base44.entities.Content.list("-created_date", 100), // Last 100 contents for stats
  });

  const { data: user } = useQuery({
    queryKey: ["user"],
    queryFn: () => base44.auth.me(),
  });

  // Calculate Global Stats
  const globalStats = React.useMemo(() => {
    return allContents.reduce((acc, content) => {
      const m = content.metrics || {};
      return {
        totalLikes: acc.totalLikes + (m.likes || 0),
        totalReach: acc.totalReach + (m.reach || 0),
        totalEngagement: acc.totalEngagement + ((m.likes||0) + (m.comments||0) + (m.shares||0) + (m.saves||0))
      };
    }, { totalLikes: 0, totalReach: 0, totalEngagement: 0 });
  }, [allContents]);

  const activeCampaignsCount = campaigns.filter(c => c.status === 'active').length;

  const getBrandName = (brandId) => {
    const brand = brands.find(b => b.id === brandId);
    return brand?.brand_name || "Bilinmeyen Marka";
  };

  const getBrandColors = (brandId) => {
    const brand = brands.find(b => b.id === brandId);
    return brand?.colors || [];
  };

  const createCampaign = async () => {
    if (!selectedBrand || !campaignName) return;

    // Check plan limits
    const currentPlan = user?.plan || 'basic';
    const campaignLimit = currentPlan === 'basic' ? 5 : 
                         currentPlan === 'lite' ? 15 : 9999;

    if (campaigns.length >= campaignLimit) {
      alert(`Mevcut planınız (${currentPlan.toUpperCase()}) ile en fazla ${campaignLimit} kampanya oluşturabilirsiniz. Limitlerinizi artırmak için paketinizi yükseltin.`);
      return;
    }

    await base44.entities.Campaign.create({
      brand_id: selectedBrand,
      name: campaignName,
      topic: campaignTopic,
      description: campaignDescription,
      status: "draft"
    });

    setShowCreateDialog(false);
    setCampaignName("");
    setCampaignTopic("");
    setCampaignDescription("");
    setSelectedBrand(null);
    refetch();
  };

  const deleteCampaign = async (id, e) => {
    e.stopPropagation();
    e.preventDefault();
    await base44.entities.Campaign.delete(id);
    refetch();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#F4E87A]/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#AFCB80]/30 rounded-full blur-3xl" />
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
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Galeri
              </Button>
            </Link>
            <Link to={createPageUrl("ABTesting")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                A/B Testleri
              </Button>
            </Link>
            </div>
            </nav>
            </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          
          {/* Global Stats Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-[#707BB4]/50 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <FolderOpen className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-slate-900/60 text-sm">Aktif Kampanya</span>
              </div>
              <p className="text-2xl font-bold">{activeCampaignsCount}</p>
            </div>
            
            <div className="bg-[#707BB4]/50 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-pink-500/20 rounded-lg">
                  <Users className="w-5 h-5 text-pink-400" />
                </div>
                <span className="text-slate-900/60 text-sm">Toplam Erişim</span>
              </div>
              <p className="text-2xl font-bold">{globalStats.totalReach.toLocaleString()}</p>
            </div>

            <div className="bg-[#707BB4]/50 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  <Target className="w-5 h-5 text-amber-400" />
                </div>
                <span className="text-slate-900/60 text-sm">Toplam Etkileşim</span>
              </div>
              <p className="text-2xl font-bold">{globalStats.totalEngagement.toLocaleString()}</p>
            </div>

            <div className="bg-[#707BB4]/50 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <span className="text-slate-900/60 text-sm">Ortalama Beğeni</span>
              </div>
              <p className="text-2xl font-bold">
                {allContents.length > 0 
                  ? Math.round(globalStats.totalLikes / allContents.length) 
                  : 0}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Kampanyalarım</h1>
              <p className="text-slate-900/50">Pazarlama kampanyalarınızı yönetin</p>
            </div>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Kampanya
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-white/60 flex items-center justify-center mx-auto mb-6">
                <FolderOpen className="w-10 h-10 text-slate-900/30" />
              </div>
              <h3 className="text-xl font-medium mb-2">Henüz kampanya yok</h3>
              <p className="text-slate-900/50 mb-6">İlk kampanyanızı oluşturarak başlayın</p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-2" />
                Kampanya Oluştur
              </Button>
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
                  <Link to={createPageUrl("CampaignDetail") + `?id=${campaign.id}`}>
                    <div className="group relative">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500/30 to-indigo-500/30 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
                      <div className="relative bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-900/10 hover:border-white/20 p-6 transition-all duration-300">
                        <div className="flex gap-1 mb-4">
                          {getBrandColors(campaign.brand_id)?.slice(0, 5).map((color, i) => (
                            <div
                              key={i}
                              className="flex-1 h-2 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>

                        <h3 className="text-lg font-semibold mb-1">{campaign.name}</h3>
                        <p className="text-slate-900/40 text-sm mb-4">{getBrandName(campaign.brand_id)}</p>

                        {campaign.topic && (
                          <p className="text-slate-900/60 text-sm mb-4 line-clamp-2">{campaign.topic}</p>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t border-slate-900/10">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            campaign.status === 'active' ? 'bg-green-500/20 text-green-400' :
                            campaign.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {campaign.status === 'active' ? 'Aktif' : 
                             campaign.status === 'completed' ? 'Tamamlandı' : 'Taslak'}
                          </span>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => deleteCampaign(campaign.id, e)}
                              className="w-8 h-8 text-slate-900/30 hover:text-red-400 hover:bg-red-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <ArrowRight className="w-4 h-4 text-violet-400 group-hover:translate-x-1 transition-transform" />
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
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md bg-slate-900 border-slate-900/10 text-white">
          <DialogHeader>
            <DialogTitle>Yeni Kampanya Oluştur</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-900/60 mb-2 block">Marka Seçin</label>
              <select
                value={selectedBrand || ""}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-white/60 border border-slate-900/10 rounded-xl px-4 py-3 text-white"
              >
                <option value="">Marka seçin...</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.brand_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-900/60 mb-2 block">Kampanya Adı</label>
              <Input
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="Örn: Yaz İndirimi 2026"
                className="bg-white/60 border-slate-900/10 text-white placeholder:text-slate-900/30"
              />
            </div>

            <div>
              <label className="text-sm text-slate-900/60 mb-2 block">Konu / Açıklama</label>
              <Textarea
                value={campaignTopic}
                onChange={(e) => setCampaignTopic(e.target.value)}
                placeholder="Bu kampanya neyle ilgili?"
                className="bg-white/60 border-slate-900/10 text-white placeholder:text-slate-900/30 min-h-[100px]"
              />
            </div>

            <Button
              onClick={createCampaign}
              disabled={!selectedBrand || !campaignName}
              className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 h-12 rounded-xl"
            >
              Kampanya Oluştur
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}