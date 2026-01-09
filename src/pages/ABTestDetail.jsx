import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid 
} from 'recharts';
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Loader2, 
  Trophy, 
  TrendingUp, 
  Target, 
  Eye, 
  Heart, 
  MessageCircle, 
  Share2,
  MousePointer2,
  BrainCircuit,
  Lightbulb,
  CheckCircle2
} from "lucide-react";
import { createPageUrl } from "@/utils";
import SafeImage from "../components/SafeImage";

export default function ABTestDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const testId = urlParams.get("id");
  const [simulating, setSimulating] = useState(false);

  const { data: test, isLoading: testLoading, refetch: refetchTest } = useQuery({
    queryKey: ["ab-test", testId],
    queryFn: async () => {
      try {
        const tests = await base44.entities.ABTest.filter({ id: testId });
        return tests[0];
      } catch (error) {
        return null;
      }
    },
    enabled: !!testId,
  });

  const { data: contents = [], refetch: refetchContents } = useQuery({
    queryKey: ["test-contents", testId],
    queryFn: () => base44.entities.Content.filter({ ab_test_id: testId }),
    enabled: !!testId,
  });

  const runSimulation = async () => {
    setSimulating(true);
    try {
      await base44.functions.invoke('analyzeABTest', { ab_test_id: testId });
      await Promise.all([refetchTest(), refetchContents()]);
    } catch (error) {
      console.error(error);
      alert('Analiz sırasında bir hata oluştu');
    } finally {
      setSimulating(false);
    }
  };

  if (testLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
      </div>
    );
  }

  const winner = contents.find(c => c.id === test?.winner_content_id);
  
  // Prepare chart data
  const chartData = contents.map(content => ({
    name: `V${content.version}`,
    Score: content.performance_score?.toFixed(1) || 0,
    Likes: content.metrics?.likes || 0,
    Clicks: content.metrics?.clicks || 0,
    Engagement: content.metrics?.engagement_rate?.toFixed(1) || 0
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900">
      {/* Navbar */}
      <div className="border-b border-slate-900/10 bg-[#707BB4]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("ABTesting")}>
              <Button variant="ghost" size="icon" className="text-slate-900/70 hover:text-slate-900">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="font-semibold text-lg flex items-center gap-2">
                A/B Test Detayları
                <span className={`text-xs px-2 py-0.5 rounded-full border ${
                  test.status === 'completed' 
                    ? 'border-green-500/30 text-green-400 bg-green-500/10' 
                    : 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                }`}>
                  {test.status === 'completed' ? 'Tamamlandı' : 'Devam Ediyor'}
                </span>
              </h1>
            </div>
          </div>
          
          {test.status !== 'completed' && (
            <Button 
              onClick={runSimulation}
              disabled={simulating}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500"
            >
              {simulating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analiz Ediliyor...
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4 mr-2" />
                  Analizi Başlat / Simüle Et
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Winner Highlight Section */}
        {winner && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-transparent border border-yellow-500/20 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-orange-500/20">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-yellow-400 mb-2">Kazanan Varyasyon Belirlendi!</h2>
                <p className="text-slate-900/80 mb-4 text-sm leading-relaxed max-w-2xl">
                  Yapay zeka analizine göre, <strong>V{winner.version}</strong> diğer varyasyonlardan daha iyi performans gösterdi.
                  Daha yüksek etkileşim oranı ve tıklama başarısı yakaladı.
                </p>
                
                {/* AI Analysis Box */}
                {test.ai_analysis && (
                  <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                    <div className="flex items-center gap-2 mb-2 text-violet-300">
                      <Lightbulb className="w-4 h-4" />
                      <span className="text-sm font-semibold">AI İçgörüsü</span>
                    </div>
                    <p className="text-sm text-slate-900/70 whitespace-pre-wrap leading-relaxed">
                      {test.ai_analysis}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Charts Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Performance Chart */}
            <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-violet-400" />
                Performans Karşılaştırması
              </h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="name" stroke="#ffffff50" />
                    <YAxis stroke="#ffffff50" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Bar dataKey="Score" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Başarı Puanı" />
                    <Bar dataKey="Engagement" fill="#10b981" radius={[4, 4, 0, 0]} name="Etkileşim %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Variations List */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Varyasyonlar</h3>
              {contents.map((content) => (
                <div 
                  key={content.id} 
                  className={`bg-white/60 border rounded-xl p-6 transition-all ${
                    content.id === test.winner_content_id 
                      ? 'border-yellow-500/50 bg-yellow-500/5' 
                      : 'border-slate-900/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Visual Preview */}
                    <div className="w-full md:w-48 aspect-square rounded-lg bg-black/40 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {content.image_url ? (
                        <SafeImage src={content.image_url} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs text-slate-900/30 px-4 text-center">{content.image_prompt}</span>
                      )}
                    </div>

                    {/* Content & Stats */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-sm text-slate-900/50">Varyasyon {content.version}</span>
                        {content.id === test.winner_content_id && (
                          <span className="px-3 py-1 rounded-full bg-yellow-500 text-black text-xs font-bold flex items-center gap-1">
                            <Trophy className="w-3 h-3" /> KAZANAN
                          </span>
                        )}
                      </div>

                      <p className="text-slate-900/90 mb-4 text-sm leading-relaxed">{content.caption}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
                        <div>
                          <span className="text-xs text-slate-900/40 block mb-1">Beğeni</span>
                          <div className="flex items-center gap-1.5 text-pink-400">
                            <Heart className="w-3.5 h-3.5" />
                            <span className="font-semibold">{content.metrics?.likes || 0}</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs text-slate-900/40 block mb-1">Tıklama</span>
                          <div className="flex items-center gap-1.5 text-blue-400">
                            <MousePointer2 className="w-3.5 h-3.5" />
                            <span className="font-semibold">{content.metrics?.clicks || 0}</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs text-slate-900/40 block mb-1">Erişim</span>
                          <div className="flex items-center gap-1.5 text-emerald-400">
                            <Eye className="w-3.5 h-3.5" />
                            <span className="font-semibold">{content.metrics?.reach || 0}</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs text-slate-900/40 block mb-1">Puan</span>
                          <div className="flex items-center gap-1.5 text-violet-400">
                            <Target className="w-3.5 h-3.5" />
                            <span className="font-semibold">{content.performance_score?.toFixed(0) || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar - Details */}
          <div className="space-y-6">
            <div className="bg-white/60 border border-slate-900/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-4">Test Bilgileri</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-900/50 text-sm">Platform</span>
                  <span className="capitalize">{test.platform}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-900/50 text-sm">Değişken</span>
                  <span className="capitalize">{test.variable_type}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-900/50 text-sm">Başlangıç</span>
                  <span>{new Date(test.start_date).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-900/50 text-sm">Varyasyon Sayısı</span>
                  <span>{contents.length}</span>
                </div>
              </div>
            </div>

            {test.status === 'completed' && (
              <div className="bg-gradient-to-br from-violet-900/50 to-indigo-900/50 border border-violet-500/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-400" />
                  Sırada Ne Var?
                </h3>
                <p className="text-sm text-slate-900/70 mb-6">
                  Kazanan içeriği şimdi yayınlayın veya bu içgörüleri kullanarak yeni bir kampanya oluşturun.
                </p>
                <div className="space-y-3">
                  <Button className="w-full bg-white text-black hover:bg-white/90">
                    <Share2 className="w-4 h-4 mr-2" />
                    Kazananı Yayınla
                  </Button>
                  <Link to={createPageUrl("CreateContent")}>
                    <Button variant="outline" className="w-full border-white/20 hover:bg-white/10">
                      <Plus className="w-4 h-4 mr-2" />
                      Benzer İçerik Üret
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}