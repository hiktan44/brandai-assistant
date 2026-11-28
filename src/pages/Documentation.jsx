import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Book, FileText, Cpu, Layers, Palette, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Documentation() {
  return (
    <div className="min-h-screen bg-white text-slate-900 p-8 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link to={createPageUrl("Home")}>
            <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-orange-600">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Ana Sayfaya Dön
            </Button>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          {/* Header */}
          <div className="border-b border-slate-200 pb-8">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              BrandAI Dokümantasyon
            </h1>
            <p className="text-xl text-slate-600">
              Yapay Zeka Destekli Marka Yönetim ve İçerik Üretim Platformu
            </p>
          </div>

          {/* PRD Section */}
          <section className="prose prose-slate max-w-none">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <FileText className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold m-0">Ürün Gereksinim Belgesi (PRD)</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-orange-500" /> Vizyon
                </h3>
                <p className="text-slate-600">
                  Markaların dijital varlıklarını yönetirken harcadıkları eforu minimize etmek ve yapay zeka gücüyle profesyonel, tutarlı ve etkileyici içerikler üretmelerini sağlamak.
                </p>
              </div>
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Book className="w-4 h-4 text-purple-500" /> Hedef Kitle
                </h3>
                <ul className="list-disc list-inside text-slate-600 space-y-1">
                  <li>Sosyal Medya Yöneticileri</li>
                  <li>Dijital Pazarlama Ajansları</li>
                  <li>KOBİ Sahipleri</li>
                  <li>İçerik Üreticileri</li>
                </ul>
              </div>
            </div>

            <h3 className="text-xl font-semibold mb-4">Temel Özellikler</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <FeatureCard 
                icon={<Palette className="w-5 h-5 text-pink-500" />}
                title="Marka Analizi (Brand DNA)"
                items={[
                  "Web sitesi scraping ile otomatik veri çıkarma",
                  "AI ile marka tonu ve hedef kitle analizi",
                  "Logo ve renk paleti yönetimi"
                ]}
              />
              <FeatureCard 
                icon={<Cpu className="w-5 h-5 text-indigo-500" />}
                title="AI İçerik Üreticisi"
                items={[
                  "Blog, sosyal medya ve reklam metinleri",
                  "Marka tonuna %100 uyumlu içerik",
                  "Gemini 4 Hydrogen entegrasyonu"
                ]}
              />
              <FeatureCard 
                icon={<Layers className="w-5 h-5 text-green-500" />}
                title="AI Görsel Stüdyosu"
                items={[
                  "Fal.ai (Flux/Dev) ile yüksek kalite görseller",
                  "Marka renklerine uygun üretim",
                  "Akıllı görsel editörü"
                ]}
              />
              <FeatureCard 
                icon={<Book className="w-5 h-5 text-blue-500" />}
                title="Kampanya & Takvim"
                items={[
                  "Stratejik kampanya planlama",
                  "İçerik takvimi ve zamanlama",
                  "A/B testleri ve performans analizi"
                ]}
              />
            </div>
          </section>

          {/* Tech Stack */}
          <section className="bg-slate-900 text-white p-8 rounded-2xl">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Cpu className="w-6 h-6" /> Teknik Altyapı
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h3 className="font-semibold text-orange-400 mb-2">Frontend</h3>
                <ul className="space-y-1 text-slate-300 text-sm">
                  <li>React</li>
                  <li>Tailwind CSS</li>
                  <li>Framer Motion</li>
                  <li>Shadcn/UI</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-blue-400 mb-2">Backend & Data</h3>
                <ul className="space-y-1 text-slate-300 text-sm">
                  <li>Base44 Functions (Deno)</li>
                  <li>Postgres (Entities)</li>
                  <li>Base44 SDK</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-purple-400 mb-2">AI & Integrations</h3>
                <ul className="space-y-1 text-slate-300 text-sm">
                  <li>Google Gemini 4 Hydrogen</li>
                  <li>Fal.ai (Flux/Dev)</li>
                  <li>Stripe Payments</li>
                  <li>Cheerio Scraper</li>
                </ul>
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, items }) {
  return (
    <div className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow bg-white">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
        <h4 className="font-semibold text-slate-800">{title}</h4>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
            <span className="text-slate-400 mt-1">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}