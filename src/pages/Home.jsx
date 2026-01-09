import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Globe,
  Palette,
  Zap,
  ArrowRight,
  Instagram,
  Linkedin,
  Twitter,
  Facebook,
  CheckCircle,
  X } from
"lucide-react";
import { createPageUrl } from "@/utils";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // Check if running in iframe (preview mode)
  const isInIframe = window.self !== window.top;

  const handleCheckout = async (plan) => {
    if (isInIframe) {
      alert("Ödeme sistemi önizleme modunda çalışmaz. Lütfen uygulamayı yayınlayın ve yeni sekmede açın.");
      return;
    }

    try {
      setLoadingCheckout(true);
      const response = await base44.functions.invoke("createCheckoutSession", {
        plan,
        origin: window.location.origin
      });
      if (response.data?.url) {
        window.location.href = response.data.url;
      } else {
        alert("Ödeme oturumu başlatılamadı.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Bir hata oluştu. Lütfen giriş yaptığınızdan emin olun.");
    } finally {
      setLoadingCheckout(false);
    }
  };

  const handleAnalyze = () => {
    if (url) {
      window.location.href = createPageUrl("Analyze") + `?url=${encodeURIComponent(url)}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2D4044] via-[#676562] to-[#926AA6] text-white overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#926AA6]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#006C71]/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6A75A8]/20 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight">BrandAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("ContentCalendar")}>
              <Button variant="ghost" className="text-white/70 hover:text-white hover:bg-white/10">
                Takvim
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

      {/* Hero Section */}
      <main className="relative z-10 px-6 pt-16 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 mb-8">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span className="text-sm text-white/80">Yapay Zeka Destekli Marka Yönetimi</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6">

            Markanızın{" "}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              DNA'sını
            </span>
            <br />
            Keşfedin
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/60 mb-12 max-w-2xl mx-auto leading-relaxed">

            Web sitenizi analiz ederek marka kimliğinizi çıkarın ve 
            saniyeler içinde sosyal medya içerikleri üretin.
          </motion.p>

          {/* URL Input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-xl mx-auto">

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300" />
              <div className="relative flex items-center bg-gradient-to-r from-slate-900/80 to-indigo-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-2">
                <Globe className="w-5 h-5 text-white/40 ml-4" />
                <Input
                  type="url"
                  placeholder="Web sitenizin adresini girin..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAnalyze()} className="bg-transparent text-slate-900 px-4 py-1 text-lg rounded-md flex h-9 w-full border-input shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm flex-1 border-0 placeholder:text-black/40 focus-visible:ring-0 focus-visible:ring-offset-0" />


                <Button
                  onClick={handleAnalyze}
                  disabled={!url}
                  className="bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white rounded-xl px-6 h-12 font-medium">

                  Analiz Et
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Platform Icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }} className="text-zinc-950 mt-12 flex items-center justify-center gap-6">


            <span className="text-stone-950 text-lg capitalize opacity-100 bold">Desteklenen platformlar</span>
            <div className="flex items-center gap-4">
              <Instagram className="text-stone-950 lucide lucide-instagram w-5 h-5" />
              <Facebook className="w-5 h-5 text-white/50" />
              <Twitter className="w-5 h-5 text-white/50" />
              <Linkedin className="w-5 h-5 text-white/50" />
            </div>
          </motion.div>
        </div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="max-w-6xl mx-auto mt-32">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Palette className="w-6 h-6" />}
              title="Renk & Stil Analizi"
              description="Web sitenizden renk paleti, yazı tipleri ve görsel tarzınızı otomatik çıkarır." />

            <FeatureCard
              icon={<Zap className="w-6 h-6" />}
              title="Anında İçerik"
              description="Marka kimliğinize uygun görseller ve metinler saniyeler içinde hazır." />

            <FeatureCard
              icon={<Sparkles className="w-6 h-6" />}
              title="Tutarlı Kimlik"
              description="Tüm içerikleriniz markanızın DNA'sına %100 uyumlu olur." />

          </div>
        </motion.div>

        {/* Pricing Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="max-w-7xl mx-auto mt-32 mb-24">

          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Planlar ve Fiyatlandırma</h2>
            <p className="text-stone-950">İhtiyacınıza uygun planı seçin</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Basic Plan */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 flex flex-col">
              <div className="mb-4">
                <span className="bg-white/10 text-stone-950 px-3 py-1 text-xs font-medium rounded-full">BASIC</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">Ücretsiz</h3>
              <p className="text-white/50 text-sm mb-6">Yeni başlayanlar için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  5 Kampanya Hakkı
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Temel Marka Analizi
                </li>
                <li className="text-stone-950 text-sm flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center">
                    <X className="w-3 h-3 text-red-400" />
                  </div>
                  Meta (FB/Insta) Paylaşımı
                </li>
              </ul>
              <Button className="bg-orange-500 text-slate-50 px-4 py-2 text-sm font-medium rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow h-9 w-full hover:bg-white/20">
                Mevcut Plan
              </Button>
            </div>

            {/* Lite Plan */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 flex flex-col relative overflow-hidden">
              <div className="mb-4">
                <span className="bg-[#F4E87A]/30 text-stone-950 px-3 py-1 text-xs font-medium rounded-full">LITE</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">₺299<span className="text-sm text-white/50 font-normal">/ay</span></h3>
              <p className="text-white/50 text-sm mb-6">Büyüyen hesaplar için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  15 Kampanya Hakkı
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Tüm Platformlara Erişim
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Otomatik Paylaşım
                </li>
              </ul>
              <Button
                onClick={() => handleCheckout("lite")}
                disabled={loadingCheckout}
                className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl">

                {loadingCheckout ? "İşleniyor..." : "Yükselt"}
              </Button>
            </div>

            {/* Pro Plan */}
            <div className="bg-gradient-to-br from-violet-600/20 to-indigo-600/20 backdrop-blur-xl rounded-3xl border border-violet-500/30 p-8 flex flex-col relative">
              <div className="absolute top-0 right-0 bg-gradient-to-l from-violet-500 to-indigo-600 text-white text-[10px] px-3 py-1 rounded-bl-xl font-bold">
                POPÜLER
              </div>
              <div className="mb-4">
                <span className="bg-[#AFCB80]/30 text-stone-950 px-3 py-1 text-xs font-medium rounded-full">PRO</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">₺599<span className="text-sm text-white/50 font-normal">/ay</span></h3>
              <p className="text-white/50 text-sm mb-6">Profesyoneller için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Sınırsız Kampanya
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Gelişmiş AI Modelleri
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  A/B Testleri
                </li>
              </ul>
              <Button
                onClick={() => handleCheckout("pro")}
                disabled={loadingCheckout}
                className="w-full bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl">

                {loadingCheckout ? "İşleniyor..." : "Yükselt"}
              </Button>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 flex flex-col">
              <div className="mb-4">
                <span className="bg-white/10 text-stone-950 px-3 py-1 text-xs font-medium rounded-full">KURUMSAL</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">Özel</h3>
              <p className="text-white/50 text-sm mb-6">Ajanslar ve büyük ekipler</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Özel API Erişimi
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Özel Müşteri Temsilcisi
                </li>
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  </div>
                  Çoklu Kullanıcı
                </li>
              </ul>
              <Button variant="outline" className="bg-orange-500 text-slate-50 px-4 py-2 text-sm font-medium rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border shadow-sm hover:text-accent-foreground h-9 w-full border-white/20 hover:bg-white/60">
                İletişime Geç
              </Button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>);

}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="group relative">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
      <div className="relative p-8 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 hover:border-white/20 transition duration-300">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center text-violet-400 mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-stone-950 text-sm leading-relaxed">{description}</p>
      </div>
    </div>);

}