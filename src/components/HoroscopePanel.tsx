import { useState, useEffect } from "react";
import { Sparkles, Compass, Heart, Briefcase, Activity, Landmark, Paintbrush, Award, Hourglass } from "lucide-react";
import { HoroscopeData } from "../types";

const RASHIS = [
  { name: "मेष", eng: "Aries", symbol: "♈", element: "अग्नि (Fire)" },
  { name: "वृषभ", eng: "Taurus", symbol: "♉", element: "पृथ्वी (Earth)" },
  { name: "मिथुन", eng: "Gemini", symbol: "♊", element: "वायु (Air)" },
  { name: "कर्क", eng: "Cancer", symbol: "♋", element: "जल (Water)" },
  { name: "सिंह", eng: "Leo", symbol: "♌", element: "अग्नि (Fire)" },
  { name: "कन्या", eng: "Virgo", symbol: "♍", element: "पृथ्वी (Earth)" },
  { name: "तुला", eng: "Libra", symbol: "♎", element: "वायु (Air)" },
  { name: "वृश्चिक", eng: "Scorpio", symbol: "♏", element: "जल (Water)" },
  { name: "धनु", eng: "Sagittarius", symbol: "♐", element: "अग्नि (Fire)" },
  { name: "मकर", eng: "Capricorn", symbol: "♑", element: "पृथ्वी (Earth)" },
  { name: "कुंभ", eng: "Aquarius", symbol: "♒", element: "वायु (Air)" },
  { name: "मीन", eng: "Pisces", symbol: "♓", element: "जल (Water)" }
];

interface HoroscopePanelProps {
  userRashi?: string;
}

export default function HoroscopePanel({ userRashi }: HoroscopePanelProps) {
  // Extract clean Rashi name from profile preference (which might contain English suffix)
  const getCleanRashi = (pref?: string) => {
    if (!pref) return "मेष";
    const base = pref.split(" ")[0].trim();
    const match = RASHIS.find(r => r.name === base || pref.includes(r.name));
    return match ? match.name : "मेष";
  };

  const [selectedRashi, setSelectedRashi] = useState<string>(getCleanRashi(userRashi));
  const [horoscope, setHoroscope] = useState<HoroscopeData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchHoroscope = async (rashiName: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/horoscope", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rashi: rashiName,
          date: new Date().toISOString().split("T")[0]
        })
      });
      const data = await response.json();
      if (response.ok) {
        setHoroscope(data);
      } else {
        setHoroscope(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHoroscope(selectedRashi);
  }, [selectedRashi]);

  // Handle Rashi change when userRashi preference matches later
  useEffect(() => {
    if (userRashi) {
      setSelectedRashi(getCleanRashi(userRashi));
    }
  }, [userRashi]);

  return (
    <div className="space-y-6 animate-fadeIn" id="rashifal-view-panel">
      
      {/* Upper banner */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#8E441E] font-serif flex items-center gap-2">
            <Compass className="h-6 w-6 text-[#E67E22]" /> दैनिक राशिफल फलक (Daily Rashifal)
          </h2>
          <p className="text-xs text-[#A69382] font-semibold mt-1">
            चंद्र नक्षत्र और ग्रहों की युति अनुसार आज भाग्य, स्वास्थ, प्रेम और कर्म क्षेत्र की दिव्य भविष्यवाणी।
          </p>
        </div>
        
        {userRashi && (
          <span className="text-[10px] uppercase font-bold bg-[#FFF5E6] border border-[#FFE4CC] text-[#E67E22] px-3 py-1.5 rounded-full">
            आपकी प्रोफाइल राशि: {userRashi}
          </span>
        )}
      </div>

      {/* 12 Rashi selector grid with symbols */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {RASHIS.map((r) => {
          const isSelected = selectedRashi === r.name;
          return (
            <button
              key={r.name}
              onClick={() => setSelectedRashi(r.name)}
              id={`rashi-option-${r.name}`}
              className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#E67E22] text-white border-[#D35400] shadow-sm font-bold scale-[1.03]"
                  : "bg-white hover:bg-[#FDF8F2] text-[#3D3228] border-[#E8DCCB] hover:border-[#E67E22]"
              }`}
            >
              <span className="text-2xl block leading-none mb-1">{r.symbol}</span>
              <span className="text-sm font-bold block">{r.name}</span>
              <span className={`text-[9px] block font-sans ${isSelected ? "text-[#FFF5E6]" : "text-[#A69382]"}`}>
                {r.eng}
              </span>
            </button>
          )
        })}
      </div>

      {/* Details Display area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-[#E8DCCB]" id="horoscope-loading">
          <Hourglass className="h-8 w-8 text-[#E67E22] animate-spin" />
          <p className="mt-4 text-xs font-bold text-[#A69382]">ग्रह संरेखण गणना जारी है...</p>
        </div>
      ) : horoscope ? (
        <div className="space-y-6">
          
          {/* Main Rashifal Content Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* General Overview */}
            <div className="bg-white p-5 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-2">
              <h4 className="font-bold text-sm text-[#8E441E] flex items-center gap-1.5 font-serif border-b border-[#E8DCCB]/60 pb-1.5">
                <Compass className="h-4 w-4 text-[#E67E22]" /> सामान्य आज राशिफल (Overview)
              </h4>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed whitespace-pre-wrap font-semibold">{horoscope.general}</p>
            </div>

            {/* Career & Work */}
            <div className="bg-white p-5 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-2">
              <h4 className="font-bold text-sm text-[#3D3228] flex items-center gap-1.5 font-serif border-b border-[#E8DCCB]/60 pb-1.5">
                <Briefcase className="h-4 w-4 text-[#E67E22]" /> नौकरी, शिक्षा और व्यापार (Career)
              </h4>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed whitespace-pre-wrap font-semibold">{horoscope.career}</p>
            </div>

            {/* Love & Family */}
            <div className="bg-white p-5 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-2">
              <h4 className="font-bold text-sm text-[#8E441E] flex items-center gap-1.5 font-serif border-b border-[#E8DCCB]/60 pb-1.5">
                <Heart className="h-4 w-4 text-rose-500" /> प्रेम, विवाह एवं सामाजिक जीवन (Love)
              </h4>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed whitespace-pre-wrap font-semibold">{horoscope.love}</p>
            </div>

            {/* Health & Spirituality */}
            <div className="bg-white p-5 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-2">
              <h4 className="font-bold text-sm text-emerald-900 flex items-center gap-1.5 font-serif border-b border-[#E8DCCB]/60 pb-1.5">
                <Activity className="h-4 w-4 text-emerald-600" /> स्वास्थ्य, मानसिक शांति और उर्जा (Health)
              </h4>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed whitespace-pre-wrap font-semibold">{horoscope.health}</p>
            </div>

          </div>

          {/* Lucky factors and specialized remedies */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-[#FDF8F2]/40 p-4 rounded-2xl border border-[#E8DCCB] flex items-center gap-3">
              <div className="p-3 bg-[#FFF5E6] text-[#8E441E] rounded-xl border border-[#FFE4CC]">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-[#A69382] font-semibold block uppercase tracking-wider">आज का शुभ अंक</span>
                <span className="text-base font-bold text-[#3D3228] font-sans">{horoscope.lucky_number}</span>
              </div>
            </div>

            <div className="bg-[#FDF8F2]/40 p-4 rounded-2xl border border-[#E8DCCB] flex items-center gap-3">
              <div className="p-3 bg-white text-[#3D3228] border border-[#E8DCCB] rounded-xl">
                <Paintbrush className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-[#A69382] font-semibold block uppercase tracking-wider">आज का शुभ रंग</span>
                <span className="text-sm font-bold text-[#3D3228]">{horoscope.lucky_color}</span>
              </div>
            </div>

            <div className="bg-emerald-50/20 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3 md:col-span-1">
              <div className="p-3 bg-emerald-100/50 text-emerald-800 rounded-xl">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10px] text-emerald-800 block font-bold uppercase tracking-wider">भाग्य शक्ति श्रेणी</span>
                <span className="text-xs font-bold text-emerald-950">अत्यंत सकारात्मक & कल्याणकारी</span>
              </div>
            </div>

          </div>

          {/* Astrological Remedy Banner */}
          <div className="bg-[#E67E22] text-white p-5 rounded-3xl border border-[#D35400] shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <div className="bg-white/10 p-4 rounded-2xl text-amber-100 border border-white/10">
              <Landmark className="h-8 w-8 text-white animate-pulse" />
            </div>
            <div>
              <h5 className="font-serif font-bold text-sm text-[#FFF5E6]">आज का अचूक वैदिक उपाय (Remedial Solution):</h5>
              <p className="text-xs text-white leading-relaxed mt-1 font-medium">{horoscope.remedy}</p>
            </div>
          </div>

        </div>
      ) : (
        <div className="text-center p-12 bg-stone-50 rounded-2xl text-stone-400 text-sm">
          राशिफल परिणाम लोड नहीं किये जा सके।
        </div>
      )}

    </div>
  );
}
