import React, { useMemo } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  Users, 
  MousePointerClick, 
  Heart, 
  Share2, 
  MessageCircle,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { motion } from "framer-motion";

export default function PerformanceAnalytics({ contents = [], brand, campaign }) {
  // Calculate aggregate metrics
  const metrics = useMemo(() => {
    return contents.reduce((acc, content) => {
      const m = content.metrics || {};
      return {
        likes: acc.likes + (m.likes || 0),
        shares: acc.shares + (m.shares || 0),
        comments: acc.comments + (m.comments || 0),
        clicks: acc.clicks + (m.clicks || 0),
        reach: acc.reach + (m.reach || 0),
        engagement: acc.engagement + (m.likes || 0) + (m.comments || 0) + (m.shares || 0)
      };
    }, { likes: 0, shares: 0, comments: 0, clicks: 0, reach: 0, engagement: 0 });
  }, [contents]);

  // Prepare chart data (mocking time series if no dates, or grouping by platform)
  const platformData = useMemo(() => {
    const data = {};
    contents.forEach(content => {
      if (!data[content.platform]) {
        data[content.platform] = { name: content.platform, engagement: 0, reach: 0, count: 0 };
      }
      const m = content.metrics || {};
      data[content.platform].engagement += (m.likes || 0) + (m.comments || 0) + (m.shares || 0);
      data[content.platform].reach += (m.reach || 0);
      data[content.platform].count += 1;
    });
    return Object.values(data);
  }, [contents]);

  const contentPerformanceData = useMemo(() => {
    return contents
      .filter(c => c.status !== 'draft')
      .map((c, i) => ({
        name: `Post ${i + 1}`,
        engagement: (c.metrics?.likes || 0) + (c.metrics?.comments || 0) + (c.metrics?.shares || 0),
        reach: c.metrics?.reach || 0,
        platform: c.platform
      }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 10);
  }, [contents]);

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl ${color} bg-opacity-20`}>
            <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
          </div>
          {trend && (
            <div className={`flex items-center text-sm ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {trend > 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <p className="text-white/50 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-white mt-1">{value.toLocaleString()}</h3>
      </CardContent>
    </Card>
  );

  if (contents.length === 0) {
    return (
      <div className="p-8 text-center bg-white/5 rounded-2xl border border-white/10">
        <p className="text-white/50">Analiz için henüz yeterli veri yok.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Toplam Erişim" 
          value={metrics.reach} 
          icon={Users} 
          color="bg-blue-500"
          trend={12.5}
        />
        <StatCard 
          title="Toplam Etkileşim" 
          value={metrics.engagement} 
          icon={TrendingUp} 
          color="bg-purple-500"
          trend={8.2}
        />
        <StatCard 
          title="Tıklamalar" 
          value={metrics.clicks} 
          icon={MousePointerClick} 
          color="bg-green-500"
          trend={-2.4}
        />
        <StatCard 
          title="Beğeniler" 
          value={metrics.likes} 
          icon={Heart} 
          color="bg-red-500"
          trend={5.7}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white text-lg">Platform Performansı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={platformData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Bar dataKey="engagement" name="Etkileşim" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="reach" name="Erişim" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white text-lg">En İyi İçerikler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {contentPerformanceData.slice(0, 5).map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{item.name}</p>
                      <p className="text-xs text-white/50 capitalize">{item.platform}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{item.engagement}</p>
                    <p className="text-xs text-white/50">Etkileşim</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}