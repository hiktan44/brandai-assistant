import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Share2, Printer, X, BarChart3, Target, CalendarDays, TrendingUp } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function CampaignReport({ campaign, brand, contents, open, onClose }) {
  if (!campaign || !open) return null;

  // Calculate stats
  const totalPosts = contents.length;
  const publishedPosts = contents.filter(c => c.status === 'published' || c.status === 'ready').length;
  const totalEngagement = contents.reduce((acc, c) => acc + (c.metrics?.likes || 0) + (c.metrics?.comments || 0), 0);
  const totalReach = contents.reduce((acc, c) => acc + (c.metrics?.reach || 0), 0);
  
  const platformDistribution = contents.reduce((acc, c) => {
    acc[c.platform] = (acc[c.platform] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(platformDistribution).map(([name, value]) => ({ name, value }));
  const COLORS = ['#8b5cf6', '#3b82f6', '#06b6d4', '#10b981'];

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white text-slate-900 max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <DialogTitle className="text-2xl font-bold text-slate-900">Kampanya Raporu</DialogTitle>
            <p className="text-slate-500 text-sm mt-1">{campaign.name} - {new Date().toLocaleDateString('tr-TR')}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Yazdır / PDF
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-8 bg-white">
          <div className="space-y-8 max-w-3xl mx-auto print:max-w-none">
            
            {/* Executive Summary */}
            <section className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-violet-600" />
                Kampanya Özeti
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Toplam İçerik</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{totalPosts}</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Toplam Etkileşim</p>
                  <p className="text-2xl font-bold text-violet-600 mt-1">{totalEngagement.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Erişim</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">{totalReach.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Platformlar</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{Object.keys(platformDistribution).length}</p>
                </div>
              </div>
            </section>

            {/* Campaign Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-violet-600" />
                  Platform Dağılımı
                </h3>
                <div className="h-64 w-full bg-slate-50 rounded-2xl border border-slate-100 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-2xl font-bold fill-slate-700">
                        {totalPosts}
                      </text>
                      <text x="50%" y="60%" textAnchor="middle" dominantBaseline="middle" className="text-xs fill-slate-500">
                        İçerik
                      </text>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-2">
                    {pieData.map((entry, index) => (
                      <div key={index} className="flex items-center gap-1 text-xs text-slate-600">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        {entry.name}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-violet-600" />
                  İçgörüler & Öneriler
                </h3>
                <div className="bg-violet-50 rounded-2xl p-6 border border-violet-100 h-64 overflow-y-auto">
                  <ul className="space-y-3">
                    <li className="flex gap-3 text-sm text-slate-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                      <p>
                        <span className="font-semibold text-violet-700">Görsel Tutarlılık:</span>
                        {' '}Kampanya görselleri {brand.visual_style} stiline {contents.some(c => c.image_url) ? 'uygun görünüyor' : 'henüz tam yansıtılmamış'}.
                      </p>
                    </li>
                    <li className="flex gap-3 text-sm text-slate-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                      <p>
                        <span className="font-semibold text-violet-700">Platform Odaklanması:</span>
                        {' '}{Object.keys(platformDistribution).sort((a,b) => platformDistribution[b] - platformDistribution[a])[0]} platformu bu kampanyada öne çıkıyor.
                      </p>
                    </li>
                    <li className="flex gap-3 text-sm text-slate-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                      <p>
                        <span className="font-semibold text-violet-700">İçerik Stratejisi:</span>
                        {' '}Hedef kitle ({brand.target_audience || 'Genel'}) için ton {brand.tone} olarak belirlenmiş.
                      </p>
                    </li>
                  </ul>
                </div>
              </section>
            </div>

            {/* Content Table */}
            <section>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-violet-600" />
                İçerik Planı
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th className="px-4 py-3">Platform</th>
                      <th className="px-4 py-3">İçerik</th>
                      <th className="px-4 py-3">Durum</th>
                      <th className="px-4 py-3 text-right">Etkileşim</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {contents.map((content) => (
                      <tr key={content.id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3 capitalize">{content.platform}</td>
                        <td className="px-4 py-3">
                          <p className="line-clamp-1 font-medium text-slate-900">{content.caption?.substring(0, 50)}...</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize
                            ${content.status === 'published' ? 'bg-green-100 text-green-700' : 
                              content.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 
                              'bg-slate-100 text-slate-600'}`}>
                            {content.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600">
                          {((content.metrics?.likes || 0) + (content.metrics?.comments || 0)).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}