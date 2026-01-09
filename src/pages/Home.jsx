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
    <div className="min-h-screen bg-gradient-to-br from-[#AFCB80] via-[#F4E87A] to-[#AFCB80] text-black overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#F4E87A]/40 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#AFCB80]/40 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/20 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-black">BrandAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Campaigns")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/20">
                Kampanyalar
              </Button>
            </Link>
            <Link to={createPageUrl("ContentCalendar")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/20">
                Takvim
              </Button>
            </Link>
            <Link to={createPageUrl("Gallery")}>
              <Button variant="ghost" className="text-black/70 hover:text-black hover:bg-white/20">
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

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 backdrop-blur-sm border border-white/20 mb-8">
              <Sparkles className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-black/80">Yapay Zeka Destekli Marka Yönetimi</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-black">

            Markanızın{" "}
            <span className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-500 bg-clip-text text-transparent">
              DNA'sını
            </span>
            <br />
            Keşfedin
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-black/60 mb-12 max-w-2xl mx-auto leading-relaxed">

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
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300" />
              <div className="bg-white/80 text-black p-2 rounded-2xl relative flex items-center backdrop-blur-xl border border-white/40 shadow-xl">
                <Globe className="w-5 h-5 text-black/40 ml-4" />
                <Input
                  type="url"
                  placeholder="Web sitenizin adresini girin..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
                  className="flex-1 bg-transparent border-0 text-black placeholder:text-black/40 focus-visible:ring-0 focus-visible:ring-offset-0 text-lg px-4" />

                <Button
                  onClick={handleAnalyze}
                  disabled={!url}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl px-6 h-12 font-medium shadow-lg shadow-orange-500/20">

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
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex items-center justify-center gap-6 mt-12">

            <span className="text-sm text-black/40">Desteklenen platformlar:</span>
            <div className="flex items-center gap-4">
              <Instagram className="w-5 h-5 text-black/50 hover:text-black transition-colors" />
              <Facebook className="w-5 h-5 text-black/50 hover:text-black transition-colors" />
              <Twitter className="w-5 h-5 text-black/50 hover:text-black transition-colors" />
              <Linkedin className="w-5 h-5 text-black/50 hover:text-black transition-colors" />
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
            <h2 className="text-3xl font-bold mb-4 text-black">Planlar ve Fiyatlandırma</h2>
            <p className="text-black/50">İhtiyacınıza uygun planı seçin</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Basic Plan */}
            <div className="bg-white/40 backdrop-blur-xl rounded-3xl border border-white/50 p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4">
                <span className="bg-black/5 text-black/70 px-3 py-1 rounded-full text-xs font-medium">BASIC</span>
              </div>
              <h3 className="text-2xl font-bold mb-2 text-black">Ücretsiz</h3>
              <p className="text-black/50 text-sm mb-6">Yeni başlayanlar için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  5 Kampanya Hakkı
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Temel Marka Analizi
                </li>
                <li className="flex items-center gap-3 text-sm text-black/30">
                  <div className="w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center">
                    <X className="w-3 h-3 text-red-400" />
                  </div>
                  Meta (FB/Insta) Paylaşımı
                </li>
              </ul>
              <Button className="w-full bg-black/5 hover:bg-black/10 text-black rounded-xl">
                Mevcut Plan
              </Button>
            </div>

            {/* Lite Plan */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl border border-orange-500/20 p-8 flex flex-col relative overflow-hidden shadow-lg">
              <div className="mb-4">
                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium">LITE</span>
              </div>
              <h3 className="text-2xl font-bold mb-2 text-black">₺299<span className="text-sm text-black/50 font-normal">/ay</span></h3>
              <p className="text-black/50 text-sm mb-6">Büyüyen hesaplar için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  15 Kampanya Hakkı
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Tüm Platformlara Erişim
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Otomatik Paylaşım
                </li>
              </ul>
              <Button
                onClick={() => handleCheckout("lite")}
                disabled={loadingCheckout}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl shadow-lg shadow-orange-500/20">

                {loadingCheckout ? "İşleniyor..." : "Yükselt"}
              </Button>
            </div>

            {/* Pro Plan */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl border-2 border-orange-500 p-8 flex flex-col relative shadow-xl transform scale-105 z-10">
              <div className="absolute top-0 right-0 bg-gradient-to-l from-orange-500 to-orange-600 text-white text-[10px] px-3 py-1 rounded-bl-xl font-bold">
                POPÜLER
              </div>
              <div className="mb-4">
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">PRO</span>
              </div>
              <h3 className="text-2xl font-bold mb-2 text-black">₺599<span className="text-sm text-black/50 font-normal">/ay</span></h3>
              <p className="text-black/50 text-sm mb-6">Profesyoneller için</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Sınırsız Kampanya
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Gelişmiş AI Modelleri
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  A/B Testleri
                </li>
              </ul>
              <Button
                onClick={() => handleCheckout("pro")}
                disabled={loadingCheckout}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl shadow-lg shadow-orange-500/20">

                {loadingCheckout ? "İşleniyor..." : "Yükselt"}
              </Button>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white/40 backdrop-blur-xl rounded-3xl border border-white/50 p-8 flex flex-col shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4">
                <span className="bg-black/5 text-black/70 px-3 py-1 rounded-full text-xs font-medium">KURUMSAL</span>
              </div>
              <h3 className="text-2xl font-bold mb-2 text-black">Özel</h3>
              <p className="text-black/50 text-sm mb-6">Ajanslar ve büyük ekipler</p>
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Özel API Erişimi
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Özel Müşteri Temsilcisi
                </li>
                <li className="flex items-center gap-3 text-sm text-black/70">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                  </div>
                  Çoklu Kullanıcı
                </li>
              </ul>
              <Button variant="outline" className="w-full border-black/10 hover:bg-black/5 text-black rounded-xl">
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
      <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/20 to-orange-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300" />
      <div className="relative p-8 rounded-2xl bg-white/40 border border-white/50 hover:border-white/80 transition duration-300 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-600/20 flex items-center justify-center text-orange-600 mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold mb-2 text-black">{title}</h3>
        <p className="text-black/60 text-sm leading-relaxed">{description}</p>
      </div>
    </div>);

}