import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PenTool,
  Megaphone,
  Share2,
  Sparkles,
  Loader2,
  CheckCircle2,
  Wand2,
  SearchCheck,
  RotateCcw,
  Save,
  Copy
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function AIWriter() {
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [activeTab, setActiveTab] = useState("blog_post");
  
  // Content State
  const [topic, setTopic] = useState("");
  const [editorContent, setEditorContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Analysis & Refine State
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState("");
  const [isRefining, setIsRefining] = useState(false);

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: () => base44.entities.Brand.list(),
  });

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);

  const handleGenerate = async () => {
    if (!selectedBrandId) {
      toast.error("Lütfen bir marka seçin");
      return;
    }
    if (!topic) {
      toast.error("Lütfen bir konu girin");
      return;
    }

    setIsGenerating(true);
    setAnalysisResult(null);
    try {
      const { data } = await base44.functions.invoke("aiWriter", {
        action: "generate",
        brand_id: selectedBrandId,
        type: activeTab,
        topic: topic
      });
      
      setEditorContent(data.output);
    } catch (error) {
      console.error(error);
      toast.error("İçerik oluşturulamadı");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyze = async () => {
    if (!editorContent || editorContent === "<p><br></p>") {
      toast.error("Analiz edilecek içerik yok");
      return;
    }
    setIsAnalyzing(true);
    try {
      const { data } = await base44.functions.invoke("aiWriter", {
        action: "analyze",
        brand_id: selectedBrandId,
        current_text: editorContent
      });
      setAnalysisResult(data.output);
    } catch (error) {
      console.error(error);
      toast.error("Analiz başarısız");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefine = async () => {
    if (!refineInstruction) return;
    setIsRefining(true);
    try {
      const { data } = await base44.functions.invoke("aiWriter", {
        action: "refine",
        brand_id: selectedBrandId,
        current_text: editorContent,
        instructions: refineInstruction
      });
      setEditorContent(data.output);
      setRefineInstruction("");
      toast.success("İçerik güncellendi");
    } catch (error) {
      console.error(error);
      toast.error("İyileştirme başarısız");
    } finally {
      setIsRefining(false);
    }
  };

  const handleSaveDraft = async () => {
     // Optional: Save to Content entity logic could go here
     toast.success("Taslak kaydedildi (simülasyon)");
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['clean']
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <PenTool className="w-8 h-8 text-[#a3e635]" />
              AI Yazar & Editör
            </h1>
            <p className="text-slate-900/60">
              Marka DNA'nıza uygun blog yazıları, reklamlar ve sosyal medya içerikleri üretin.
            </p>
          </div>
          
          <div className="w-64">
            <Select value={selectedBrandId} onValueChange={setSelectedBrandId}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white backdrop-blur-xl">
                <SelectValue placeholder="Marka Seçin" />
              </SelectTrigger>
              <SelectContent>
                {brands.map((brand) => (
                  <SelectItem key={brand.id} value={brand.id}>
                    {brand.brand_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Editor Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-[#2D4044]/70 to-[#2D4044]/30 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="w-full bg-black/20 p-1 mb-6">
                  <TabsTrigger value="blog_post" className="flex-1 data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    <PenTool className="w-4 h-4 mr-2" /> Blog Yazısı
                  </TabsTrigger>
                  <TabsTrigger value="ad_copy" className="flex-1 data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    <Megaphone className="w-4 h-4 mr-2" /> Reklam Metni
                  </TabsTrigger>
                  <TabsTrigger value="social" className="flex-1 data-[state=active]:bg-[#a3e635] data-[state=active]:text-black">
                    <Share2 className="w-4 h-4 mr-2" /> Sosyal Medya
                  </TabsTrigger>
                </TabsList>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-900/60 mb-2 block">
                      {activeTab === "blog_post" ? "Blog Konusu / Başlığı" : 
                       activeTab === "ad_copy" ? "Ürün / Kampanya Konusu" : 
                       "Gönderi Konusu"}
                    </label>
                    <div className="flex gap-2">
                      <Input 
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Örn: Sürdürülebilir modanın geleceği..."
                        className="bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border-slate-900/10 text-white"
                      />
                      <Button 
                        onClick={handleGenerate} 
                        disabled={isGenerating || !selectedBrandId}
                        className="bg-[#a3e635] text-black hover:bg-[#92d629] min-w-[140px]"
                      >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                        Oluştur
                      </Button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl overflow-hidden text-black min-h-[500px]">
                    <ReactQuill 
                      theme="snow"
                      value={editorContent}
                      onChange={setEditorContent}
                      modules={modules}
                      className="h-[450px]"
                    />
                  </div>
                  
                  <div className="flex justify-between pt-4">
                    <Button 
                      variant="ghost" 
                      onClick={() => {navigator.clipboard.writeText(editorContent.replace(/<[^>]*>?/gm, '')); toast.success("Metin kopyalandı")}}
                      className="text-slate-900/60 hover:text-slate-900"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Metni Kopyala
                    </Button>
                    {/* <Button 
                      onClick={handleSaveDraft}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Taslağı Kaydet
                    </Button> */}
                  </div>
                </div>
              </Tabs>
            </div>
          </div>

          {/* Sidebar: AI Tools */}
          <div className="space-y-6">
            {/* Tone Analysis Card */}
            <div className="bg-gradient-to-br from-[#2D4044]/70 to-[#2D4044]/30 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <SearchCheck className="w-5 h-5 text-blue-400" />
                  Marka Uyumluluk Analizi
                </h3>
              </div>
              
              <p className="text-sm text-slate-900/60 mb-4">
                İçeriğin marka tonuna ve hedef kitlenize uygunluğunu kontrol edin.
              </p>

              <Button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || !editorContent}
                variant="outline" 
                className="w-full border-blue-500/30 text-blue-300 hover:bg-blue-500/10 mb-4"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <SearchCheck className="w-4 h-4 mr-2" />}
                Analiz Et
              </Button>

              <AnimatePresence>
                {analysisResult && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-4 text-sm text-slate-900/90 overflow-hidden"
                  >
                    <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: analysisResult }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Refine / Edit Card */}
            <div className="bg-gradient-to-br from-[#2D4044]/70 to-[#2D4044]/30 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-6">
              <h3 className="font-semibold flex items-center gap-2 mb-4">
                <Wand2 className="w-5 h-5 text-purple-400" />
                AI ile Düzenle
              </h3>
              
              <div className="space-y-3">
                <Input 
                  value={refineInstruction}
                  onChange={(e) => setRefineInstruction(e.target.value)}
                  placeholder="Örn: Daha samimi bir dil kullan, kısalt..."
                  className="bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border-slate-900/10 text-white text-sm"
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setRefineInstruction("Daha samimi ve eğlenceli yap")}
                    className="text-xs border-slate-900/10 text-slate-900/60 hover:text-slate-900"
                  >
                    Daha Samimi
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setRefineInstruction("Daha kısa ve öz yap")}
                    className="text-xs border-slate-900/10 text-slate-900/60 hover:text-slate-900"
                  >
                    Daha Kısa
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setRefineInstruction("SEO uyumlu hale getir")}
                    className="text-xs border-slate-900/10 text-slate-900/60 hover:text-slate-900"
                  >
                    SEO Uyumlu
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setRefineInstruction("Harekete geçirici mesaj ekle")}
                    className="text-xs border-slate-900/10 text-slate-900/60 hover:text-slate-900"
                  >
                    CTA Ekle
                  </Button>
                </div>

                <Button 
                  onClick={handleRefine}
                  disabled={isRefining || !refineInstruction}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white mt-2"
                >
                  {isRefining ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RotateCcw className="w-4 h-4 mr-2" />}
                  Uygula
                </Button>
              </div>
            </div>

            {selectedBrand && (
              <div className="bg-gradient-to-br from-[#2D4044]/70 to-[#2D4044]/30 backdrop-blur-xl border border-slate-900/10 rounded-2xl p-6 opacity-60">
                 <h4 className="text-xs font-bold uppercase tracking-widest text-slate-900/40 mb-3">Aktif Marka DNA'sı</h4>
                 <div className="space-y-2 text-sm">
                    <p><span className="text-slate-900/40">Ton:</span> {selectedBrand.tone}</p>
                    <p><span className="text-slate-900/40">Kişilik:</span> {selectedBrand.brand_personality}</p>
                    <p><span className="text-slate-900/40">Hedef:</span> {selectedBrand.target_audience}</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}