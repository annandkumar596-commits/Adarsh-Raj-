import { useState, useEffect } from "react";
import { Sparkles, Heart, Home, Car, TrendingUp, Calendar, Clock, Hourglass } from "lucide-react";
import { Muhurat } from "../types";

export default function MuhuratPanel() {
  const [activeCategory, setActiveCategory] = useState<string>("विवाह");
  const [muhurats, setMuhurats] = useState<Muhurat[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchMuhurats = async (categoryStr: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/muhurat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: categoryStr })
      });
      const data = await response.json();
      if (response.ok && data.muhurats) {
        setMuhurats(data.muhurats);
      } else {
        setMuhurats([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMuhurats(activeCategory);
  }, [activeCategory]);

  const CATEGORIES = [
    { id: "विवाह", title: "विवाह लग्न", icon: Heart, desc: "शादी व मांगलिक वर-वधू बंधन मुहूर्त" },
    { id: "गृह प्रवेश", title: "गृह प्रवेश", icon: Home, desc: "नूतन गृह प्रवेश व चौखट पूजन काल" },
    { id: "वाहन/सम्पत्ति", title: "वाहन / सम्पत्ति", icon: Car, desc: "लोहा सामग्री, कार, प्लॉट खरीद सुअवसर" },
    { id: "व्यापार प्रारंभ", title: "व्यापार प्रारंभ", icon: TrendingUp, desc: "नया दुकान, व्यवसाय आरम्भ सुअवसर" }
  ];

  return (
    <div className="space-y-6 animate-fadeIn" id="shubh-muhurat-view">
      
      {/* Intro Header */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm">
        <h2 className="text-2xl font-bold text-[#8E441E] font-serif flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-[#E67E22]" /> वर्ष 2026-2027 शुभ गृह-गोचर मुहूर्त
        </h2>
        <p className="text-xs text-[#A69382] font-semibold mt-1">
          किसी भी महत्वपूर्ण और मांगलिक कार्य के अभूतपूर्व सफलता हेतु वैदिक ज्योतिष पंचांग अनुसार सर्वश्रेष्ठ नक्षत्र व शुभ समय का संकलन।
        </p>
      </div>

      {/* Category selector grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              id={`muhurat-cat-${cat.id}`}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isActive
                  ? "bg-[#E67E22] text-white border-[#D35400] shadow-sm transform scale-[1.02]"
                  : "bg-white hover:bg-[#FDF8F2] text-[#3D3228] border-[#E8DCCB] hover:border-[#E67E22]"
              }`}
            >
              <Icon className={`h-6 w-6 mb-2 ${isActive ? "text-white" : "text-[#E67E22]"}`} />
              <p className="font-bold text-sm tracking-tight">{cat.title}</p>
              <p className={`text-[10px] mt-0.5 leading-tight font-semibold ${isActive ? "text-[#FFF5E6]" : "text-[#A69382]"}`}>
                {cat.desc}
              </p>
            </button>
          )
        })}
      </div>

      {/* Result list display */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-[#E8DCCB]" id="muhurat-loading">
          <Hourglass className="h-8 w-8 text-[#E67E22] animate-spin" />
          <p className="mt-4 text-xs font-bold text-[#A69382]">वैदिक मुहूर्त पंचांग संकलित किया जा रहा है...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {muhurats.length === 0 ? (
            <div className="col-span-1 md:col-span-2 text-center py-12 bg-white rounded-2xl text-[#A69382] text-sm border border-[#E8DCCB]">
              इस अवधि में कोई प्रमुख मुहूर्त दर्ज नहीं है।
            </div>
          ) : (
            muhurats.map((m, idx) => (
              <div key={idx} id={`muhurat-card-${idx}`} className="bg-white p-5 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-4 hover:border-[#E67E22] transition">
                <div className="flex justify-between items-start border-b border-[#E8DCCB]/60 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-[#FDF8F2] text-[#8E441E] rounded-xl">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[#3D3228]">{m.date} ({m.day})</p>
                      <p className="text-xs text-[#E67E22] font-bold mt-0.5">{m.hindiDate}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    अति शुभ समय
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed text-[#3D3228]/80">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">शुभ समय (Timings):</span>
                    <div className="flex items-center gap-1.5 text-[#3D3228] font-bold font-sans">
                      <Clock className="h-3.5 w-3.5 text-[#E67E22]" />
                      <span>{m.timings}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">शुभ नक्षत्र (Auspicious Nakshatra):</span>
                    <p className="text-[#3D3228] font-bold">{m.nakshatra}</p>
                  </div>
                </div>

                <div className="bg-[#FDF8F2] p-3 rounded-xl border border-[#E8DCCB] text-xs text-[#3D3228]/80 font-semibold">
                  <span className="font-serif font-bold text-[#8E441E] block mb-0.5">मुहूर्त महत्व व फल:</span>
                  {m.significance}
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
