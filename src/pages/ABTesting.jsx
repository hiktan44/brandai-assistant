import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Loader2, 
  ArrowRight,
  FlaskConical,
  Trophy,
  BarChart2,
  Calendar,
  Plus
} from "lucide-react";
import { createPageUrl } from "@/utils";
import CreateABTestDialog from "../components/ab-testing/CreateABTestDialog";

export default function ABTesting() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [filter, setFilter] = useState("all");

  const { data: tests = [], isLoading } = useQuery({
    queryKey: ["ab-tests"],
    queryFn: () => base44.entities.ABTest.list("-start_date"),
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const getBrandName = (brandId) => {
    return brands.find(b => b.id === brandId)?.brand_name || "Unknown Brand";
  };

  const filteredTests = filter === "all" 
    ? tests 
    : tests.filter(t => t.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#926AA6]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#006C71]/20 rounded-full blur-3xl" />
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
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-slate-900/70 hover:text-slate-900 hover:bg-white/10">
                Galeri
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative z-10 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                <FlaskConical className="w-8 h-8 text-violet-400" />
                A/B Test Laboratuvarı
              </h1>
              <p className="text-slate-900/50">İçeriklerinizi verilerle optimize edin ve en iyi performansı yakalayın</p>
            </div>
            <Button 
              onClick={() => setShowCreateDialog(true)}
              className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 h-12 px-6 rounded-xl"
            >
              <Plus className="w-5 h-5 mr-2" />
              Yeni Test Başlat
            </Button>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-900/60">Toplam Test</h3>
                <FlaskConical className="w-5 h-5 text-violet-400" />
              </div>
              <p className="text-3xl font-bold">{tests.length}</p>
            </div>
            <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-900/60">Tamamlanan</h3>
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
              <p className="text-3xl font-bold">{tests.filter(t => t.status === 'completed').length}</p>
            </div>
            <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-900/60">Aktif Testler</h3>
                <BarChart2 className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-3xl font-bold">{tests.filter(t => t.status === 'running').length}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                filter === "all" ? "bg-violet-500 text-white" : "bg-white/60 text-slate-900/60 hover:bg-white/10"
              }`}
            >
              Tümü
            </button>
            <button
              onClick={() => setFilter("running")}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                filter === "running" ? "bg-violet-500 text-white" : "bg-white/60 text-slate-900/60 hover:bg-white/10"
              }`}
            >
              Devam Edenler
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                filter === "completed" ? "bg-violet-500 text-white" : "bg-white/60 text-slate-900/60 hover:bg-white/10"
              }`}
            >
              Tamamlananlar
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            </div>
          ) : filteredTests.length === 0 ? (
            <div className="text-center py-20 bg-white/60 rounded-3xl border border-slate-900/10">
              <FlaskConical className="w-16 h-16 text-slate-900/20 mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">Henüz test bulunmuyor</h3>
              <p className="text-slate-900/50 mb-6">İlk A/B testinizi oluşturarak içeriklerinizi yarıştırın</p>
              <Button 
                onClick={() => setShowCreateDialog(true)}
                className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 border-0 text-white"
              >
                Test Oluştur
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredTests.map((test) => (
                <Link key={test.id} to={createPageUrl("ABTestDetail") + `?id=${test.id}`}>
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group bg-white/60 border border-slate-900/10 rounded-xl p-6 hover:bg-white/10 transition-all hover:border-violet-500/30"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          test.status === 'completed' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
                        }`}>
                          {test.status === 'completed' ? <Trophy className="w-6 h-6" /> : <BarChart2 className="w-6 h-6" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-lg">{test.variable_type.toUpperCase()} Testi</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-900/60 capitalize">
                              {test.platform}
                            </span>
                          </div>
                          <p className="text-slate-900/50 text-sm">
                            {getBrandName(test.brand_id)} • Başlangıç: {new Date(test.start_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        {test.status === 'completed' ? (
                          <div className="text-right hidden md:block">
                            <span className="text-xs text-slate-900/40 block mb-1">KAZANAN</span>
                            <span className="text-green-400 text-sm font-medium flex items-center gap-1">
                              AI Analizi Hazır <Sparkles className="w-3 h-3" />
                            </span>
                          </div>
                        ) : (
                          <div className="text-right hidden md:block">
                            <span className="text-xs text-slate-900/40 block mb-1">DURUM</span>
                            <span className="text-blue-400 text-sm font-medium animate-pulse">
                              Veri Toplanıyor...
                            </span>
                          </div>
                        )}
                        <ArrowRight className="w-5 h-5 text-slate-900/30 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <CreateABTestDialog 
        open={showCreateDialog} 
        onClose={() => setShowCreateDialog(false)} 
      />
    </div>
  );
}