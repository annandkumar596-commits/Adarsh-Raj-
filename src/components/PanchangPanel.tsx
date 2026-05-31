import { Clock, Sunrise, Sunset, Moon, Sparkles, AlertTriangle, Hourglass, Landmark } from "lucide-react";
import { PanchangData } from "../types";

interface PanchangPanelProps {
  date: string;
  panchang: PanchangData | null;
  loading: boolean;
}

export default function PanchangPanel({ date, panchang, loading }: PanchangPanelProps) {
  // Format long date to Hindi readable date
  const formatHindiDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const days = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
      return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} (${days[d.getDay()]})`;
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl border border-[#E8DCCB] shadow-sm" id="panchang-loading">
        <div className="relative flex items-center justify-center">
          <div className="absolute animate-spin rounded-full h-16 w-16 border-4 border-[#FFF5E6] border-t-[#E67E22]"></div>
          <Hourglass className="h-6 w-6 text-[#E67E22] animate-pulse" />
        </div>
        <p className="mt-6 text-sm font-semibold text-[#8E441E] animate-pulse font-sans">
          ज्योतिषीय पंचांग ग्रहों की गणना की जा रही है... कृपया प्रतीक्षा करें
        </p>
      </div>
    );
  }

  if (!panchang) {
    return (
      <div className="text-center p-12 bg-white rounded-3xl border border-[#E8DCCB] text-[#A69382] font-semibold">
        पंचांग लोड करने में असमर्थता हुई। कृपया पुनः प्रयास करें।
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn" id="panchang-panel-view">
      {/* Date Header details */}
      <div className="bg-white text-[#3D3228] p-6 rounded-3xl shadow-sm border border-[#E8DCCB] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-wider bg-[#FFF5E6] text-[#E67E22] border border-[#FFE4CC] px-3 py-1 rounded-full font-bold">विविध ग्रह-गोचर गणना</span>
          <h2 className="text-2xl font-bold font-serif text-[#8E441E] mt-2">{formatHindiDate(date)} का दैनिक पंचांग</h2>
          <p className="text-xs text-[#A69382] font-semibold mt-1 max-w-xl">{panchang.samvat}</p>
        </div>
        
        <div className="bg-[#FDF8F2] border border-[#E8DCCB] self-stretch md:self-auto px-4 py-3 rounded-2xl flex items-center gap-3">
          <Landmark className="h-6 w-6 text-[#E67E22]" />
          <div>
            <div className="text-[10px] text-[#A69382] font-bold uppercase tracking-wider">ऋतु व अयन:</div>
            <div className="text-sm font-bold text-[#8E441E] font-serif">{panchang.ritu} · {panchang.ayanam}</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Astrology Parameters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* MONTH / PAKSHA */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8DCCB] shadow-sm">
          <p className="text-xs text-[#A69382] font-bold font-sans uppercase tracking-wider">हिंदू मास एवं पक्ष</p>
          <p className="text-lg font-bold text-[#8E441E] font-serif mt-2">{panchang.hindiMonth}</p>
          <div className="mt-3 text-[10px] text-[#A69382] bg-[#FDF8F2] px-2.5 py-1.5 rounded-lg font-medium">चंद्रमा की कला स्थिति संकेत</div>
        </div>

        {/* TITHI */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8DCCB] shadow-sm">
          <p className="text-xs text-[#A69382] font-bold font-sans uppercase tracking-wider">तिथि (Tithi)</p>
          <p className="text-lg font-bold text-[#8E441E] font-serif mt-2">{panchang.tithi}</p>
          <div className="mt-3 text-[10px] text-[#A69382] bg-[#FDF8F2] px-2.5 py-1.5 rounded-lg font-medium">अंतिम समय गणनानुसार</div>
        </div>

        {/* NAKSHATRA */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8DCCB] shadow-sm">
          <p className="text-xs text-[#A69382] font-bold font-sans uppercase tracking-wider">नक्षत्र (Nakshatra)</p>
          <p className="text-lg font-bold text-[#8E441E] font-serif mt-2">{panchang.nakshatra}</p>
          <div className="mt-3 text-[10px] text-[#A69382] bg-[#FDF8F2] px-2.5 py-1.5 rounded-lg font-medium">नक्षत्र स्वामी बल व गोचर</div>
        </div>

        {/* YOGA / KARANA */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8DCCB] shadow-sm">
          <p className="text-xs text-[#A69382] font-bold font-sans uppercase tracking-wider">योग एवं करण</p>
          <p className="text-base font-bold text-[#8E441E] font-serif mt-2">{panchang.yoga}</p>
          <p className="text-xs text-[#3D3228] font-semibold mt-1">{panchang.karana}</p>
        </div>
      </div>

      {/* Grid: Sunrise Timings & Muhurats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sun & Moon Times */}
        <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-4">
          <h3 className="font-bold text-base text-[#8E441E] font-serif flex items-center gap-2 mb-2 border-b border-[#E8DCCB]/60 pb-2">
            <Clock className="h-5 w-5 text-[#E67E22]" /> सूर्योदय एवं चंद्रोदय काल
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#FDF8F2]/60 p-3 rounded-2xl border border-[#E8DCCB]/60 flex items-center gap-3">
              <Sunrise className="h-8 w-8 text-[#E67E22]" />
              <div>
                <p className="text-[10px] text-[#A69382] font-bold uppercase tracking-wider">सूर्योदय</p>
                <p className="text-xs font-bold text-[#3D3228]">{panchang.sunrise}</p>
              </div>
            </div>

            <div className="bg-[#FDF8F2]/60 p-3 rounded-2xl border border-[#E8DCCB]/60 flex items-center gap-3">
              <Sunset className="h-8 w-8 text-[#D35400]" />
              <div>
                <p className="text-[10px] text-[#A69382] font-bold uppercase tracking-wider">सूर्यास्त</p>
                <p className="text-xs font-bold text-[#3D3228]">{panchang.sunset}</p>
              </div>
            </div>

            <div className="bg-[#FDF8F2]/60 p-3 rounded-2xl border border-[#E8DCCB]/60 flex items-center gap-3">
              <Moon className="h-8 w-8 text-sky-600" />
              <div>
                <p className="text-[10px] text-[#A69382] font-bold uppercase tracking-wider">चंद्रोदय</p>
                <p className="text-xs font-bold text-[#3D3228]">{panchang.moonrise}</p>
              </div>
            </div>

            <div className="bg-[#FDF8F2]/60 p-3 rounded-2xl border border-[#E8DCCB]/60 flex items-center gap-3">
              <Moon className="h-8 w-8 text-indigo-900" />
              <div>
                <p className="text-[10px] text-[#A69382] font-bold uppercase tracking-wider">चंद्रास्त</p>
                <p className="text-xs font-bold text-[#3D3228]">{panchang.moonset}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Shubh Muhurats Panel */}
        <div className="bg-emerald-50/40 p-6 rounded-3xl border border-emerald-200 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-[#1B5E20] font-serif flex items-center gap-2 mb-2 border-b border-emerald-200/60 pb-2">
            <Sparkles className="h-5 w-5 text-emerald-600" /> आज के शुभ मुहूर्त (Auspicious)
          </h3>

          <div className="space-y-3">
            <div className="bg-white p-3.5 rounded-2xl border border-emerald-200/60 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-800">अभिजीत मुहूर्त</p>
                <p className="text-[10px] text-stone-400 mt-0.5">सर्वकार्य सिद्धि के लिए सर्वश्रेष्ठ</p>
              </div>
              <span className="text-xs font-extrabold text-[#1B5E20] bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl">
                {panchang.abhijit_muhurat}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-emerald-200/60 flex justify-between items-center">
              <div>
                <p className="text-xs font-bold text-emerald-800">ब्रह्म मुहूर्त</p>
                <p className="text-[10px] text-stone-400 mt-0.5">ध्यान, विद्यारंभ व साधना काल</p>
              </div>
              <span className="text-xs font-extrabold text-[#1B5E20] bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-xl">
                {panchang.brahma_muhurat}
              </span>
            </div>
          </div>
        </div>

        {/* Rahu Kaal (Inauspicious) Panel */}
        <div className="bg-rose-50/40 p-6 rounded-3xl border border-rose-200 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-rose-900 font-serif flex items-center gap-2 mb-2 border-b border-rose-200/60 pb-2">
            <AlertTriangle className="h-5 w-5 text-rose-600" /> आज का राहुकाल (Inauspicious)
          </h3>

          <div className="bg-white p-4 rounded-2xl border border-rose-100 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-rose-800/80">राहुकाल अवधि:</span>
              <span className="text-xs font-extrabold px-3 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-lg">
                {panchang.rahukaal}
              </span>
            </div>
            
            <p className="text-[10px] text-rose-700 leading-relaxed italic border-t border-rose-50 pt-2.5">
              ⚠️ राहुकाल के दौरान किसी भी नए कार्य का श्रीगणेश, आर्थिक सौदा या महत्वपूर्ण खरीदारी बिल्कुल न करें। यह समय राहु के दूषित प्रभाव में होता है।
            </p>
          </div>
        </div>

      </div>

      {/* Festivals section if applicable for that date */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm">
        <h3 className="font-bold text-base text-[#8E441E] font-serif mb-3">आज का धार्मिक विशेष महत्व तथा पर्व</h3>
        <div className="bg-[#FFF5E6]/30 p-4 rounded-2xl border border-[#FFE4CC]">
          {panchang.festivals.length === 0 ? (
            <p className="text-xs text-[#A69382] font-semibold italic">आज कोई विशेष त्योहार नहीं है - सामान्य तिथि।</p>
          ) : (
            <ul className="list-disc pl-5 text-xs text-[#3D3228] space-y-1.5">
              {panchang.festivals.map((fest, idx) => (
                <li key={idx} className="font-sans font-bold text-[#8E441E]">{fest}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
