import React, { useState } from "react";
import { Sparkles, Save, Heart, ShieldAlert, CheckCircle, RotateCcw, Landmark, ListRestart } from "lucide-react";
import { SavedKundli } from "../types";

interface KundliPanelProps {
  onSaveMatch: (m: SavedKundli) => Promise<void>;
  userId: string;
}

const RASHI_OPTIONS = [
  "मेष (Aries)", "वृषभ (Taurus)", "मिथुन (Gemini)", "कर्क (Cancer)", 
  "सिंह (Leo)", "कन्या (Virgo)", "तुला (Libra)", "वृश्चिक (Scorpio)", 
  "धनु (Sagittarius)", "मकर (Capricorn)", "कुंभ (Aquarius)", "मीन (Pisces)"
];

export default function KundliPanel({ onSaveMatch, userId }: KundliPanelProps) {
  // Input states for Boy
  const [boyName, setBoyName] = useState("");
  const [boyRashi, setBoyRashi] = useState("मेष (Aries)");
  const [boyBirthDate, setBoyBirthDate] = useState("");
  const [boyBirthTime, setBoyBirthTime] = useState("");
  const [boyBirthPlace, setBoyBirthPlace] = useState("");

  // Input states for Girl
  const [girlName, setGirlName] = useState("");
  const [girlRashi, setGirlRashi] = useState("मेष (Aries)");
  const [girlBirthDate, setGirlBirthDate] = useState("");
  const [girlBirthTime, setGirlBirthTime] = useState("");
  const [girlBirthPlace, setGirlBirthPlace] = useState("");

  // Loading/Result states
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [saved, setSaved] = useState(false);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!boyName.trim() || !girlName.trim()) {
      alert("वर और वधू दोनों का नाम दर्ज करना आवश्यक है।");
      return;
    }

    setLoading(true);
    setResult(null);
    setSaved(false);

    try {
      const response = await fetch("/api/kundlis/milan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boy: { name: boyName, rashi: boyRashi, birthDate: boyBirthDate, birthTime: boyBirthTime, birthPlace: boyBirthPlace },
          girl: { name: girlName, rashi: girlRashi, birthDate: girlBirthDate, birthTime: girlBirthTime, birthPlace: girlBirthPlace }
        })
      });
      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        alert(data.error || "मिलान गणना में त्रुटि आई।");
      }
    } catch (err) {
      console.error(err);
      alert("सर्वर से जुड़ने में असमर्थता हुई।");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveResult = async () => {
    if (!result) return;
    const matchItem: SavedKundli = {
      id: "m_" + Date.now(),
      userId: userId,
      boyName,
      boyRashi,
      girlName,
      girlRashi,
      matchScore: result.matchScore,
      matchReport: JSON.stringify(result),
      createdAt: new Date().toISOString()
    };

    try {
      await onSaveMatch(matchItem);
      setSaved(true);
    } catch (e) {
      alert("सुरक्षा नियमों के कारण परिणाम सहेजने में त्रुटि आई।");
    }
  };

  const resetForm = () => {
    setBoyName("");
    setGirlName("");
    setResult(null);
    setSaved(false);
  };

  // Score Verdict Stylings
  const getScoreVerdict = (score: number) => {
    if (score < 18) {
      return { text: "अपरिपक्व मिलान (अशुभ)", desc: "विवाह के लिए कम से कम 18 गुणों का मिलना आवश्यक माना जाता है। ज्योतिषीय उपाय आवश्यक हैं।", color: "text-rose-700 bg-rose-50 border-rose-200" };
    } else if (score >= 18 && score <= 24) {
      return { text: "मध्यम मिलान (स्वीकार्य)", desc: "18 से 24 गुण वैवाहिक जीवन के लिए मध्यम अनुकूलता दर्शाते हैं। जीवन सुखद रहेगा।", color: "text-amber-800 bg-amber-50 border-amber-200" };
    } else if (score >= 25 && score <= 32) {
      return { text: "उत्तम मिलान (शुभ)", desc: "25 से 32 गुण मिलना बहुत ही शुभ माना जाता है। सुख, शांति और भाग्य उत्तम रहेगा।", color: "text-emerald-800 bg-emerald-50 border-emerald-200" };
    } else {
      return { text: "अति-उत्तम मिलान (राम-सीता जोड़)", desc: "32 से अधिक गुणों का मिलना अत्यंत दुर्लभ और अत्यंत सौभाग्यशाली विवाह का लक्षण है।", color: "text-[#E67E22] bg-[#FFF5E6] border-[#FFE4CC]" };
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="kundli-milan-view">
      
      {/* Intro Header */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm">
        <h2 className="text-2xl font-bold text-[#8E441E] font-serif flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500 animate-pulse" /> वैदिक अष्टकूट कुंडली मिलान (Astrology Matching)
        </h2>
        <p className="text-xs text-[#A69382] font-semibold mt-1">
          वर और कन्या के जन्म नक्षत्र एवं चंद्र राशि के आधार पर मानसिक, शारीरिक और आर्थिक अनुकूलता (गुण मिलान) की शास्त्रीय गणना।
        </p>
      </div>

      {!result ? (
        <form onSubmit={handleMatch} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm">
          
          {/* VAR (BOY) DETAIL */}
          <div className="space-y-4 border-r border-[#E8DCCB]/60 pr-0 md:pr-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-[#8E441E] font-serif flex items-center gap-2 border-b border-[#E8DCCB]/40 pb-2">
              <span className="w-2 h-4 bg-[#E67E22] rounded"></span> वर विवरण (Boy Info)
            </h3>
            
            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">वर का नाम *</label>
              <input
                type="text"
                required
                value={boyName}
                onChange={(e) => setBoyName(e.target.value)}
                placeholder="उदा. राहुल कुमार"
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:border-[#E67E22] focus:outline-none focus:ring-1 focus:ring-[#E67E22]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">वर की राशि (यदि ज्ञात हो)</label>
              <select
                value={boyRashi}
                onChange={(e) => setBoyRashi(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:border-[#E67E22] focus:outline-none"
              >
                {RASHI_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म तिथि</label>
                <input
                  type="date"
                  value={boyBirthDate}
                  onChange={(e) => setBoyBirthDate(e.target.value)}
                  className="w-full text-xs p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-[#E67E22]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म समय</label>
                <input
                  type="time"
                  value={boyBirthTime}
                  onChange={(e) => setBoyBirthTime(e.target.value)}
                  className="w-full text-xs p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-[#E67E22]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म स्थान</label>
              <input
                type="text"
                value={boyBirthPlace}
                onChange={(e) => setBoyBirthPlace(e.target.value)}
                placeholder="उदा. बनारस, उत्तर प्रदेश"
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-[#E67E22]"
              />
            </div>
          </div>

          {/* VADHU (GIRL) DETAIL */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-[#8E441E] font-serif flex items-center gap-2 border-b border-[#E8DCCB]/40 pb-2">
              <span className="w-2 h-4 bg-rose-500 rounded"></span> वधू विवरण (Girl Info)
            </h3>
            
            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">वधू का नाम *</label>
              <input
                type="text"
                required
                value={girlName}
                onChange={(e) => setGirlName(e.target.value)}
                placeholder="उदा. अंजलि शर्मा"
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:border-rose-400 focus:outline-none focus:ring-1 focus:ring-rose-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">वधू की राशि (यदि ज्ञात हो)</label>
              <select
                value={girlRashi}
                onChange={(e) => setGirlRashi(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:border-rose-400 focus:outline-none"
              >
                {RASHI_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म तिथि</label>
                <input
                  type="date"
                  value={girlBirthDate}
                  onChange={(e) => setGirlBirthDate(e.target.value)}
                  className="w-full text-xs p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-rose-400"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म समय</label>
                <input
                  type="time"
                  value={girlBirthTime}
                  onChange={(e) => setGirlBirthTime(e.target.value)}
                  className="w-full text-xs p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म स्थान</label>
              <input
                type="text"
                value={girlBirthPlace}
                onChange={(e) => setGirlBirthPlace(e.target.value)}
                placeholder="उदा. पटना, बिहार"
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] focus:outline-none focus:border-rose-400"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="col-span-1 md:col-span-2 pt-4 border-t border-[#E8DCCB]/60 flex justify-center">
            <button
              type="submit"
              id="match-kundli-submit"
              disabled={loading}
              className="px-8 py-3.5 bg-[#E67E22] text-white hover:bg-[#D35400] disabled:bg-stone-300 font-bold rounded-2xl flex items-center gap-2 shadow-sm cursor-pointer text-base transition-transform active:scale-95"
            >
              <Sparkles className="h-5 w-5 animate-spin" style={{ animationDuration: loading ? "2s" : "0" }} />
              {loading ? "ग्रह-मैत्री गणना की जा रही है..." : "ज्योतिषीय विवाह मिलान करें"}
            </button>
          </div>
        </form>
      ) : (
        /* MATCHING REPORT DISPLAY */
        <div className="space-y-6 bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm animate-fadeIn" id="kundli-result-panel">
          
          <div className="flex justify-between items-center border-b border-[#E8DCCB]/60 pb-4">
            <h3 className="font-bold text-lg text-[#8E441E] font-serif">अष्टकूट गुण मिलान प्रमाणपत्र</h3>
            <div className="flex gap-2">
              <button
                onClick={handleSaveResult}
                disabled={saved}
                id="save-kundli-btn"
                className={`text-xs px-4 py-2.5 rounded-xl border flex items-center gap-1.5 font-bold cursor-pointer transition ${
                  saved 
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                    : "bg-[#E67E22] hover:bg-[#D35400] text-white border-[#D35400]"
                }`}
              >
                {saved ? <CheckCircle className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                {saved ? "सहेजा गया" : "रिपोर्ट प्रोफाइल में सहेजें"}
              </button>

              <button
                onClick={resetForm}
                id="restart-kundli-btn"
                className="text-xs px-3 py-2 bg-[#FDF8F2] text-[#3D3228] hover:bg-[#F3E5D8]/60 border border-[#E8DCCB] rounded-xl flex items-center gap-1 font-bold cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> पुनः गणना करें
              </button>
            </div>
          </div>

          {/* Top block: Score Indicator */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-[#FDF8F2] p-6 rounded-2xl border border-[#E8DCCB]">
            <div className="flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center h-28 w-28 bg-white border-4 border-[#E8DCCB] rounded-full shadow-inner">
                <span className="text-3xl font-black text-[#8E441E] font-mono">
                  {result.matchScore}
                </span>
                <span className="absolute bottom-2 text-[9px] text-[#A69382] uppercase font-bold tracking-wider">गुण / 36</span>
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <span className={`inline-block text-xs font-black px-3 py-1 rounded-full border ${getScoreVerdict(result.matchScore).color}`}>
                {getScoreVerdict(result.matchScore).text}
              </span>
              <p className="font-bold text-base text-[#3D3228]">
                {boyName} ({result.boyRashi || boyRashi}) संग {girlName} ({result.girlRashi || girlRashi}) विवाह मिलान
              </p>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed font-semibold">
                {getScoreVerdict(result.matchScore).desc}
              </p>
            </div>
          </div>

          {/* Astrological Ashtakoot Score Breakdown */}
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-[#8E441E] font-serif flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#E67E22]" /> अष्टकूट मिलान अंक विश्लेषण (Breakdown)
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">वर्ण (Varna)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.varna || 1} / 1</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">वश्य (Vashya)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.vashya || 2} / 2</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">तारा (Tara)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.tara || 3} / 3</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">योनि (Yoni)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.yoni || 4} / 4</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">ग्रहमैत्री (Maitri)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.maitri || 5} / 5</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">गण (Gana)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.gana || 6} / 6</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">भकूट (Bhakoot)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.bhakoot || 7} / 7</span>
              </div>
              <div className="bg-[#FDF8F2]/40 p-3 rounded-xl border border-[#E8DCCB] text-center">
                <span className="text-[10px] text-[#A69382] font-bold block uppercase tracking-wider mb-1">नाड़ी (Nadi)</span>
                <span className="text-sm font-bold text-[#3D3228] font-sans">{result.breakdown?.nadi || 8} / 8</span>
              </div>
            </div>
          </div>

          {/* Manglik status and readings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFF5E6]/40 border border-[#FFE4CC]">
              <h4 className="font-bold text-xs text-[#8E441E] font-serif flex items-center gap-1.5 mb-2">
                <ShieldAlert className="h-4 w-4 text-[#E67E22]" /> मांगलिक दोष विश्लेषण (Manglik status)
              </h4>
              <p className="text-xs text-[#3D3228]/80 leading-relaxed font-semibold">{result.manglikStatus}</p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/20 border border-blue-100">
              <h4 className="font-bold text-xs text-blue-900 font-serif flex items-center gap-1.5 mb-2">
                <Sparkles className="h-4 w-4 text-blue-500" /> ज्योतिषीय उपचार व उपाय (Remedies)
              </h4>
              <p className="text-xs text-blue-950/80 leading-relaxed font-medium">{result.remedies}</p>
            </div>
          </div>

          {/* Final detailed review card */}
          <div className="p-5 border border-[#E8DCCB] bg-[#FDF8F2]/25 rounded-2xl space-y-3">
            <h4 className="font-bold text-sm text-[#8E441E] font-serif border-b border-[#E8DCCB]/60 pb-1.5">विस्तृत अनुकूलता विवरण</h4>
            <div className="text-xs text-[#3D3228]/80 leading-relaxed whitespace-pre-wrap font-semibold">
              {result.compatibilityText}
            </div>
          </div>

          {/* Final cosmic verdict text banner */}
          <div className="p-4 bg-[#E67E22] text-white border border-[#D35400] rounded-2xl text-center shadow-xs">
            <p className="text-xs uppercase tracking-widest font-extrabold text-[#FFF5E6] font-sans">अंतिम ज्योतिषीय अनुशंसा</p>
            <p className="text-base font-bold font-serif mt-1">{result.finalAdvice}</p>
          </div>

        </div>
      )}

    </div>
  );
}
