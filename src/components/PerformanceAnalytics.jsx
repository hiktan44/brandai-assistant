import React, { useState } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart3,
  TrendingUp,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Eye,
  MousePointer,
  Sparkles,
  Loader2,
  Trophy,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Target,
  Zap,
  AlertCircle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend
} from "recharts";
import { jsPDF } from "jspdf";
import { Download } from "lucide-react";

export default function PerformanceAnalytics({ contents, brand, campaign, onUpdateMetrics }) {
  const [editingMetrics, setEditingMetrics] = useState(null);
  const [tempMetrics, setTempMetrics] = useState({});
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const publishedContents = contents.filter(c => c.status === "published" || c.metrics?.likes > 0);

  const metricIcons = {
    likes: Heart,
    comments: MessageCircle,
    shares: Share2,
    saves: Bookmark,
    reach: Eye,
    impressions: Target,
    clicks: MousePointer,
    engagement_rate: TrendingUp
  };

  const metricLabels = {
    likes: "Beğeni",
    comments: "Yorum",
    shares: "Paylaşım",
    saves: "Kaydetme",
    reach: "Erişim",
    impressions: "Gösterim",
    clicks: "Tıklama",
    engagement_rate: "Etkileşim Oranı"
  };

  const startEditingMetrics = (content) => {
    setEditingMetrics(content.id);
    setTempMetrics(content.metrics || {
      likes: 0,
      comments: 0,
      shares: 0,
      saves: 0,
      reach: 0,
      impressions: 0,
      clicks: 0,
      engagement_rate: 0
    });
  };

  const saveMetrics = async (contentId) => {
    // Calculate engagement rate
    const totalEngagement = (tempMetrics.likes || 0) + (tempMetrics.comments || 0) + 
                           (tempMetrics.shares || 0) + (tempMetrics.saves || 0);
    const reach = tempMetrics.reach || 1;
    const engagementRate = ((totalEngagement / reach) * 100).toFixed(2);

    const updatedMetrics = {
      ...tempMetrics,
      engagement_rate: parseFloat(engagementRate)
    };

    await base44.entities.Content.update(contentId, {
      metrics: updatedMetrics,
      status: "published"
    });

    setEditingMetrics(null);
    onUpdateMetrics();
  };

  const calculateTotalMetrics = () => {
    return publishedContents.reduce((acc, content) => {
      const m = content.metrics || {};
      return {
        likes: acc.likes + (m.likes || 0),
        comments: acc.comments + (m.comments || 0),
        shares: acc.shares + (m.shares || 0),
        saves: acc.saves + (m.saves || 0),
        reach: acc.reach + (m.reach || 0),
        impressions: acc.impressions + (m.impressions || 0),
        clicks: acc.clicks + (m.clicks || 0)
      };
    }, { likes: 0, comments: 0, shares: 0, saves: 0, reach: 0, impressions: 0, clicks: 0 });
  };

  const getBestPerformer = () => {
    if (publishedContents.length === 0) return null;
    return publishedContents.reduce((best, current) => {
      const bestScore = (best.metrics?.engagement_rate || 0);
      const currentScore = (current.metrics?.engagement_rate || 0);
      return currentScore > bestScore ? current : best;
    }, publishedContents[0]);
  };

  const getChartData = () => {
    return publishedContents.map((content, i) => ({
      name: `V${content.version}`,
      Beğeni: content.metrics?.likes || 0,
      Yorum: content.metrics?.comments || 0,
      Paylaşım: content.metrics?.shares || 0,
      platform: content.platform
    }));
  };

  const getRadarData = () => {
    const bestPerformer = getBestPerformer();
    if (!bestPerformer) return [];

    const avgMetrics = calculateTotalMetrics();
    const count = publishedContents.length || 1;

    return [
      { metric: "Beğeni", best: bestPerformer.metrics?.likes || 0, average: avgMetrics.likes / count },
      { metric: "Yorum", best: bestPerformer.metrics?.comments || 0, average: avgMetrics.comments / count },
      { metric: "Paylaşım", best: bestPerformer.metrics?.shares || 0, average: avgMetrics.shares / count },
      { metric: "Kaydetme", best: bestPerformer.metrics?.saves || 0, average: avgMetrics.saves / count },
      { metric: "Tıklama", best: bestPerformer.metrics?.clicks || 0, average: avgMetrics.clicks / count }
    ];
  };

  const runAIAnalysis = async () => {
    if (publishedContents.length === 0) return;

    setAnalyzing(true);

    const contentSummary = publishedContents.map(c => ({
      version: c.version,
      platform: c.platform,
      caption_preview: c.caption?.substring(0, 100),
      hashtag_count: c.hashtags?.length || 0,
      metrics: c.metrics
    }));

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Sosyal medya kampanyası performans analizi yap.

Marka: ${brand?.brand_name}
Kampanya: ${campaign?.name}
Konu: ${campaign?.topic}

İçerik Performansları:
${JSON.stringify(contentSummary, null, 2)}

Detaylı analiz yap ve JSON formatında döndür:
- best_performer: En iyi performans gösteren içerik analizi (version, why - neden iyi performans gösterdi)
- worst_performer: En düşük performans analizi (version, issues - sorunlar)
- key_insights: 3-5 adet temel içgörü (array of strings, TÜRKÇE)
- recommendations: Gelecek kampanyalar için 4-6 adet öneri (array of objects: title, description, priority - high/medium/low, TÜRKÇE)
- optimal_posting_strategy: Platform bazında en iyi paylaşım stratejisi (object: instagram, facebook, linkedin, twitter - her biri için best_time, content_type, frequency önerileri, TÜRKÇE)
- hashtag_analysis: Hashtag performansı hakkında öneriler (TÜRKÇE)
- audience_insights: Hedef kitle hakkında çıkarımlar (TÜRKÇE)

TÜM METİNLER TÜRKÇE OLMALIDIR.`,
      response_json_schema: {
        type: "object",
        properties: {
          best_performer: {
            type: "object",
            properties: {
              version: { type: "number" },
              why: { type: "string" }
            }
          },
          worst_performer: {
            type: "object",
            properties: {
              version: { type: "number" },
              issues: { type: "string" }
            }
          },
          key_insights: {
            type: "array",
            items: { type: "string" }
          },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                priority: { type: "string" }
              }
            }
          },
          optimal_posting_strategy: {
            type: "object",
            properties: {
              instagram: { type: "object" },
              facebook: { type: "object" },
              linkedin: { type: "object" },
              twitter: { type: "object" }
            }
          },
          hashtag_analysis: { type: "string" },
          audience_insights: { type: "string" }
        }
      }
    });

    setAnalysis(result);
    setShowAnalysis(true);
    setAnalyzing(false);
  };

  const downloadReport = () => {
    const doc = new jsPDF();
    const totalMetrics = calculateTotalMetrics();
    const best = getBestPerformer();

    // Title
    doc.setFontSize(20);
    doc.text(`${brand?.brand_name || 'Marka'} - Performans Raporu`, 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Kampanya: ${campaign?.name || '-'}`, 20, 30);
    doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`, 20, 38);

    // Metrics Overview
    doc.setFontSize(16);
    doc.text("Genel Bakış", 20, 50);
    
    doc.setFontSize(12);
    doc.text(`Toplam Beğeni: ${totalMetrics.likes}`, 20, 60);
    doc.text(`Toplam Yorum: ${totalMetrics.comments}`, 20, 68);
    doc.text(`Toplam Paylaşım: ${totalMetrics.shares}`, 20, 76);
    doc.text(`Toplam Erişim: ${totalMetrics.reach}`, 20, 84);
    doc.text(`Ortalama Etkileşim Oranı: ${publishedContents.length > 0 ? (publishedContents.reduce((acc, c) => acc + (c.metrics?.engagement_rate || 0), 0) / publishedContents.length).toFixed(2) : 0}%`, 20, 92);

    // Best Performer
    if (best) {
      doc.setFontSize(16);
      doc.text("En İyi İçerik", 20, 110);
      doc.setFontSize(12);
      doc.text(`Versiyon: V${best.version} (${best.platform})`, 20, 120);
      doc.text(`Etkileşim Oranı: %${best.metrics?.engagement_rate}`, 20, 128);
      doc.text(`Caption: ${best.caption?.substring(0, 50)}...`, 20, 136);
    }

    // AI Analysis
    if (analysis) {
      doc.addPage();
      doc.setFontSize(16);
      doc.text("AI Analiz & İçgörüler", 20, 20);
      
      let y = 35;

      if (analysis.key_insights?.length > 0) {
        doc.setFontSize(14);
        doc.text("Temel İçgörüler:", 20, y);
        y += 10;
        doc.setFontSize(10);
        analysis.key_insights.forEach(insight => {
          const lines = doc.splitTextToSize(`- ${insight}`, 170);
          doc.text(lines, 20, y);
          y += (lines.length * 5) + 2;
        });
        y += 10;
      }

      if (analysis.recommendations?.length > 0) {
        doc.setFontSize(14);
        doc.text("Öneriler:", 20, y);
        y += 10;
        doc.setFontSize(10);
        analysis.recommendations.forEach(rec => {
          const title = `[${rec.priority?.toUpperCase()}] ${rec.title}`;
          doc.text(title, 20, y);
          y += 5;
          const descLines = doc.splitTextToSize(rec.description, 170);
          doc.setTextColor(100);
          doc.text(descLines, 20, y);
          doc.setTextColor(0);
          y += (descLines.length * 5) + 5;
        });
      }
    }

    doc.save(`${campaign?.name?.replace(/\s+/g, '_')}_Rapor.pdf`);
  };

  const totalMetrics = calculateTotalMetrics();
  const bestPerformer = getBestPerformer();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Performans Analizi</h2>
            <p className="text-white/40 text-sm">{publishedContents.length} yayınlanmış içerik</p>
          </div>
        </div>
        <div className="flex gap-2">
          {publishedContents.length > 0 && (
            <>
              <Button
                variant="outline"
                onClick={downloadReport}
                className="border-white/20 hover:bg-white/10"
              >
                <Download className="w-4 h-4 mr-2" />
                Rapor İndir
              </Button>
              <Button
                onClick={runAIAnalysis}
                disabled={analyzing}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analiz Ediliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Analizi Yap
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* No Data State */}
      {publishedContents.length === 0 && (
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Henüz veri yok</h3>
          <p className="text-white/50 mb-4">İçeriklerinizi yayınladıktan sonra metriklerini girerek performans analizi yapabilirsiniz.</p>
          <p className="text-white/40 text-sm">Aşağıdaki içerik kartlarından "Metrik Ekle" butonuna tıklayın.</p>
        </div>
      )}

      {/* Metrics Overview Cards */}
      {publishedContents.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { key: "likes", icon: Heart, color: "text-red-400", bg: "from-red-500/20 to-pink-500/20" },
            { key: "comments", icon: MessageCircle, color: "text-blue-400", bg: "from-blue-500/20 to-cyan-500/20" },
            { key: "shares", icon: Share2, color: "text-green-400", bg: "from-green-500/20 to-emerald-500/20" },
            { key: "reach", icon: Eye, color: "text-purple-400", bg: "from-purple-500/20 to-violet-500/20" }
          ].map(({ key, icon: Icon, color, bg }) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-gradient-to-br ${bg} backdrop-blur-xl rounded-2xl border border-white/10 p-4`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-white/60 text-sm">{metricLabels[key]}</span>
              </div>
              <p className="text-2xl font-bold">{totalMetrics[key]?.toLocaleString()}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Best Performer Card */}
      {bestPerformer && bestPerformer.metrics?.engagement_rate > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 backdrop-blur-xl rounded-2xl border border-amber-500/30 p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-amber-400 mb-1">En İyi Performans</h3>
              <p className="text-white/70 mb-3">V{bestPerformer.version} - {bestPerformer.platform}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3 text-red-400" />
                  {bestPerformer.metrics?.likes || 0}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-3 h-3 text-blue-400" />
                  {bestPerformer.metrics?.comments || 0}
                </span>
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-400" />
                  %{bestPerformer.metrics?.engagement_rate || 0} etkileşim
                </span>
              </div>
            </div>
            {bestPerformer.image_url && (
              <div className="w-20 h-20 rounded-xl overflow-hidden">
                <img src={bestPerformer.image_url} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Charts */}
      {publishedContents.length > 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            <h3 className="text-sm text-white/60 mb-4">Varyasyon Karşılaştırması</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="name" stroke="#ffffff60" />
                <YAxis stroke="#ffffff60" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1a1a2e",
                    border: "1px solid #ffffff20",
                    borderRadius: "12px"
                  }}
                />
                <Bar dataKey="Beğeni" fill="#f87171" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Yorum" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Paylaşım" fill="#34d399" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Chart */}
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            <h3 className="text-sm text-white/60 mb-4">En İyi vs Ortalama</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={getRadarData()}>
                <PolarGrid stroke="#ffffff20" />
                <PolarAngleAxis dataKey="metric" stroke="#ffffff60" />
                <PolarRadiusAxis stroke="#ffffff40" />
                <Radar name="En İyi" dataKey="best" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                <Radar name="Ortalama" dataKey="average" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AI Analysis Results */}
      {analysis && showAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-violet-500/10 to-indigo-500/10 backdrop-blur-xl rounded-2xl border border-violet-500/30 p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg font-semibold">AI Analiz Sonuçları</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="text-white/60"
            >
              {showAnalysis ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>

          {/* Key Insights */}
          {analysis.key_insights && (
            <div>
              <h4 className="text-sm text-white/60 mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Temel İçgörüler
              </h4>
              <div className="space-y-2">
                {analysis.key_insights.map((insight, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-white/80">
                    <span className="w-5 h-5 rounded-full bg-violet-500/30 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && (
            <div>
              <h4 className="text-sm text-white/60 mb-3 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Öneriler
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.recommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="bg-white/5 rounded-xl p-4 border border-white/10"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h5 className="font-medium text-sm">{rec.title}</h5>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        rec.priority === "high" ? "bg-red-500/20 text-red-400" :
                        rec.priority === "medium" ? "bg-yellow-500/20 text-yellow-400" :
                        "bg-green-500/20 text-green-400"
                      }`}>
                        {rec.priority === "high" ? "Yüksek" : rec.priority === "medium" ? "Orta" : "Düşük"}
                      </span>
                    </div>
                    <p className="text-xs text-white/60">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hashtag & Audience Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.hashtag_analysis && (
              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Hashtag Analizi
                </h4>
                <p className="text-xs text-white/60">{analysis.hashtag_analysis}</p>
              </div>
            )}
            {analysis.audience_insights && (
              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  Hedef Kitle Analizi
                </h4>
                <p className="text-xs text-white/60">{analysis.audience_insights}</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Content Metrics Input */}
      <div>
        <h3 className="text-sm text-white/60 mb-4">İçerik Metrikleri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contents.map((content) => (
            <div
              key={content.id}
              className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-4"
            >
              <div className="flex items-center gap-3 mb-3">
                {content.image_url && (
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={content.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">V{content.version}</p>
                  <p className="text-xs text-white/40 capitalize">{content.platform}</p>
                </div>
                {content.metrics?.engagement_rate > 0 && (
                  <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                    %{content.metrics.engagement_rate}
                  </span>
                )}
              </div>

              {editingMetrics === content.id ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    {["likes", "comments", "shares", "saves", "reach", "clicks"].map((metric) => {
                      const Icon = metricIcons[metric];
                      return (
                        <div key={metric} className="flex items-center gap-2">
                          <Icon className="w-3 h-3 text-white/40" />
                          <Input
                            type="number"
                            placeholder={metricLabels[metric]}
                            value={tempMetrics[metric] || ""}
                            onChange={(e) => setTempMetrics({ ...tempMetrics, [metric]: parseInt(e.target.value) || 0 })}
                            className="h-8 text-xs bg-white/5 border-white/10"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => saveMetrics(content.id)}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 h-8 text-xs"
                    >
                      Kaydet
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingMetrics(null)}
                      className="border-white/20 h-8 text-xs"
                    >
                      İptal
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  {content.metrics?.likes > 0 ? (
                    <div className="flex flex-wrap gap-3 text-xs text-white/60 mb-2">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {content.metrics.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" /> {content.metrics.comments}
                      </span>
                      <span className="flex items-center gap-1">
                        <Share2 className="w-3 h-3" /> {content.metrics.shares}
                      </span>
                    </div>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEditingMetrics(content)}
                    className="w-full border-white/20 h-8 text-xs"
                  >
                    {content.metrics?.likes > 0 ? "Metrikleri Düzenle" : "Metrik Ekle"}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}