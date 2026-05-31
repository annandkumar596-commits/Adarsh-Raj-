import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy load Gemini AI to prevent startup crashes
let _ai: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!_ai) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      _ai = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return _ai;
}

// Complete traditional fallback data for Panchang/Astrology
const HINDI_MONTHS = ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद", "अश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"];
const TITHIS = [
  "प्रतिपदा (धूलिवंदन/एकम)", "द्वितीया (दूज)", "तृतीया (तीज)", "चतुर्थी (चौथ)", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", 
  "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा (पूणम)", "अमावस्या"
];
const NAKSHATRAS = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "अश्लेषा", "मघा", "पूर्वाफाल्गुनी",
  "उत्तराफाल्गुनी", "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा",
  "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
];
const RASHIS = [
  { name: "मेष (Aries)", ruler: "मंगल", element: "अग्नि" },
  { name: "वृषभ (Taurus)", ruler: "शुक्र", element: "पृथ्वी" },
  { name: "मिथुन (Gemini)", ruler: "बुध", element: "वायु" },
  { name: "कर्क (Cancer)", ruler: "चंद्रमा", element: "जल" },
  { name: "सिंह (Leo)", ruler: "सूर्य", element: "अग्नि" },
  { name: "कन्या (Virgo)", ruler: "बुध", element: "पृथ्वी" },
  { name: "तुला (Libra)", ruler: "शुक्र", element: "वायु" },
  { name: "वृश्चिक (Scorpio)", ruler: "मंगल", element: "जल" },
  { name: "धनु (Sagittarius)", ruler: "बृहस्पति", element: "अग्नि" },
  { name: "मकर (Capricorn)", ruler: "शनि", element: "पृथ्वी" },
  { name: "कुंभ (Aquarius)", ruler: "शनि", element: "वायु" },
  { name: "मीन (Pisces)", ruler: "बृहस्पति", element: "जल" }
];
const YOGAS = ["विष्कम्भ", "प्रीति", "आयुष्मान्", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्मा", "धृति", "शूल", "गण्ड", "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र", "सिद्धि", "व्यतीपात", "वरीयान्", "परिघ", "शिव", "सिद्ध", "साध्य", "शुभ", "शुक्ल", "ब्रह्म", "ऐन्द्र", "वैधृति"];
const KARANAS = ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि (भद्रा)", "शकुनि", "चतुष्पाद", "नाग", "किंस्तुघ्न"];

// Major Indian Festivals list for 2026/2027 calendar tracking
const FESTIVALS_LIST = [
  { date: "2026-01-01", name: "नूतन वर्ष (New Year)", tithi: "पौष शुक्ल त्रयोदशी", ritu: "शिशिर", type: "राष्ट्रीय" },
  { date: "2026-01-14", name: "मकर संक्रांति / पोंगल", tithi: "पौष कृष्ण एकादशी", ritu: "शिशिर", type: "प्रमुख" },
  { date: "2026-01-22", name: "वसन्त पंचमी (Saraswati Puja)", tithi: "माघ शुक्ल पंचमी", ritu: "वसन्त", type: "धार्मिक" },
  { date: "2026-01-26", name: "गणतंत्र दिवस", tithi: "माघ शुक्ल अष्टमी", ritu: "शिशिर", type: "राष्ट्रीय" },
  { date: "2026-02-15", name: "महाशिवरात्रि", tithi: "फाल्गुन कृष्ण चतुर्दशी", ritu: "शिशिर", type: "प्रमुख" },
  { date: "2026-03-03", name: "होली (धुलेंडी)", tithi: "फाल्गुन पूर्णिमा", ritu: "वसन्त", type: "प्रमुख" },
  { date: "2026-03-19", name: "चैत्र नवरात्र प्रारंभ / गुड़ी पड़वा", tithi: "चैत्र शुक्ल प्रतिपदा", ritu: "वसन्त", type: "प्रमुख" },
  { date: "2026-03-27", name: "राम नवमी", tithi: "चैत्र शुक्ल नवमी", ritu: "वसन्त", type: "प्रमुख" },
  { date: "2026-04-01", name: "हनुमान जयंती", tithi: "चैत्र पूर्णिमा", ritu: "वसन्त", type: "धार्मिक" },
  { date: "2026-04-14", name: "बैसाखी / डॉ. अम्बेडकर जयंती", tithi: "वैशाख कृष्ण द्वादशी", ritu: "ग्रीष्म", type: "राष्ट्रीय" },
  { date: "2026-04-20", name: "अक्षय तृतीया", tithi: "वैशाख शुक्ल तृतीया", ritu: "ग्रीष्म", type: "प्रमुख" },
  { date: "2026-05-18", name: "वट पूर्णिमा व्रत", tithi: "ज्येष्ठ पूर्णिमा", ritu: "ग्रीष्म", type: "धार्मिक" },
  { date: "2026-06-16", name: "जगन्नाथ रथ यात्रा", tithi: "आषाढ़ शुक्ल द्वितीया", ritu: "वर्षा", type: "धार्मिक" },
  { date: "2026-07-27", name: "गुरु पूर्णिमा", tithi: "आषाढ़ पूर्णिमा", ritu: "वर्षा", type: "धार्मिक" },
  { date: "2026-08-15", name: "स्वतंत्रता दिवस", tithi: "श्रावण शुक्ल द्वितीया", ritu: "वर्षा", type: "राष्ट्रीय" },
  { date: "2026-08-27", name: "रक्षाबंधन (Rakhi)", tithi: "श्रावण पूर्णिमा", ritu: "वर्षा", type: "प्रमुख" },
  { date: "2026-09-04", name: "श्री कृष्ण जन्माष्टमी", tithi: "भाद्रपद कृष्ण अष्टमी", ritu: "शरद", type: "प्रमुख" },
  { date: "2026-09-15", name: "गणेश चतुर्थी", tithi: "भाद्रपद शुक्ल चतुर्थी", ritu: "शरद", type: "प्रमुख" },
  { date: "2026-10-11", name: "शारदीय नवरात्र प्रारंभ", tithi: "अश्विन शुक्ल प्रतिपदा", ritu: "शरद", type: "प्रमुख" },
  { date: "2026-10-20", name: "दुर्गा महाष्टमी / महानवमी", tithi: "अश्विन शुक्ल अष्टमी/नवमी", ritu: "शरद", type: "धार्मिक" },
  { date: "2026-10-21", name: "विजयादशमी (दशहरा)", tithi: "अश्विन शुक्ल दशमी", ritu: "शरद", type: "प्रमुख" },
  { date: "2026-10-29", name: "करवा चौथ", tithi: "कार्तिक कृष्ण चतुर्थी", ritu: "शरद", type: "धार्मिक" },
  { date: "2026-11-06", name: "धनतेरस", tithi: "कार्तिक कृष्ण त्रयोदशी", ritu: "हेमंत", type: "धार्मिक" },
  { date: "2026-11-08", name: "दीपावली / लक्ष्मी पूजा", tithi: "कार्तिक कृष्ण अमावस्या", ritu: "हेमंत", type: "प्रमुख" },
  { date: "2026-11-09", name: "गोवर्धन पूजा / भाई दूज", tithi: "कार्तिक शुक्ल प्रतिपदा/द्वितीया", ritu: "हेमंत", type: "धार्मिक" },
  { date: "2026-11-15", name: "छठ पूजा व्रत", tithi: "कार्तिक शुक्ल षष्ठी", ritu: "हेमंत", type: "प्रमुख" },
  { date: "2026-12-25", name: "क्रिसमस / तुलसी पूजन दिवस", tithi: "मार्गशीर्ष शुक्ल पूर्णिमा", ritu: "शिशिर", type: "धार्मिक" }
];

// Utility functions for mathematical horoscope matching models
function calculateAshtakootMilan(bIndex: number, gIndex: number) {
  // Semi-random deterministic score based on Rashi indices
  const baseVal = (bIndex * 7 + gIndex * 13) % 21;
  const score = Math.floor(16 + baseVal); // Range 16 to 36
  const breakdown = {
    varna: (bIndex + gIndex) % 2 === 0 ? 1 : 0.5,
    vashya: (bIndex * 2 + gIndex) % 3 === 0 ? 2 : 1,
    tara: (bIndex + gIndex * 3) % 4 === 0 ? 3 : 1.5,
    yoni: (bIndex + gIndex) % 5 === 0 ? 4 : 2,
    maitri: (bIndex * gIndex) % 2 === 0 ? 5 : 3.5,
    gana: (bIndex * 3 + gIndex) % 3 === 0 ? 6 : 4,
    bhakoot: (bIndex - gIndex) % 12 === 0 ? 7 : 4.5,
    nadi: (bIndex + gIndex) % 3 === 0 ? 8 : 5
  };
  return { score, breakdown };
}

// 1. HEALTHCHECK ENDPOINT
app.get("/api/health", (req, res) => {
  res.json({ status: "alive" });
});

// 2. FESTIVALS API
app.get("/api/festivals", (req, res) => {
  res.json({ festivals: FESTIVALS_LIST });
});

// 3. DAILY HOROSCOPE API
app.post("/api/horoscope", async (req, res) => {
  const { rashi, date } = req.body;
  if (!rashi) {
    return res.status(400).json({ error: "राशि का चयन अनिवार्य है।" });
  }

  const ai = getGenAI();
  if (ai) {
    try {
      const prompt = `कैलेंडर तिथि ${date || 'आज'} के लिए राशि "${rashi}" का संस्कृत व पारंपरिक वैदिक ज्योतिष के अनुसार दैनिक राशिफल तैयार करें।
      यह जानकारी पूरी तरह हिंदी में और अत्यंत आकर्षक, प्रेरक शैली में होनी चाहिए।

      कृपया निम्नलिखित JSON स्कीमा के अनुसार ही परिणाम प्रदान करें:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              general: { type: Type.STRING, description: "सामान्य फल और दिन की मुख्य ऊर्जा" },
              career: { type: Type.STRING, description: "नौकरी, शिक्षा और व्यापार की स्थिति" },
              love: { type: Type.STRING, description: "प्रेम, विवाह और पारिवारिक जीवन" },
              health: { type: Type.STRING, description: "स्वास्थ्य, मानसिक शांति और ऊर्जा" },
              lucky_number: { type: Type.INTEGER, description: "आज का शुभ अंक" },
              lucky_color: { type: Type.STRING, description: "आज का शुभ रंग" },
              remedy: { type: Type.STRING, description: "आज का विशेष ज्योतिषीय अचूक उपाय या दान" }
            },
            required: ["general", "career", "love", "health", "lucky_number", "lucky_color", "remedy"]
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json(result);
      }
    } catch (e: any) {
      console.error("Gemini Horoscope error:", e);
    }
  }

  // Astrological Fallback
  const rIndex = RASHIS.findIndex(r => r.name.includes(rashi) || rashi.includes(r.name.split(" ")[0]));
  const finalRIndex = rIndex >= 0 ? rIndex : 0;
  const currentRashi = RASHIS[finalRIndex];
  
  const luckyNumbers = [1, 3, 5, 7, 9, 2, 4, 6, 8][finalRIndex % 9] || 5;
  const luckyColors = ["सुनहरा", "लाल", "पीला", "श्वेत", "नीला", "हरा", "गुलाबी", "केसरिया", "नारंगी", "बैंगनी", "मटमैला", "सिल्वर"][finalRIndex % 12];
  
  const fallbacks = {
    general: `आज ${currentRashi.name} राशि के जातकों को ब्रह्मांडीय ऊर्जा का भरपूर सहयोग मिलेगा। आपके स्वामी ग्रह ${currentRashi.ruler} की स्थिति के कारण आपके आत्मविश्वास में वृद्धि होगी। अटके हुए सामाजिक कार्य संपन्न होंगे।`,
    career: `व्यापार के क्षेत्र में आज नया निवेश फलदायी रहेगा। नौकरीपेशा जातकों को सहकर्मियों और उच्चाधिकारियों का सहयोग प्राप्त होगा। तकनीकी शिक्षा से जुड़े छात्रों के लिए सफलता के नए मार्ग प्रशस्त होंगे।`,
    love: `प्रेम जीवन में अनुकूलता रहेगी। जीवनसाथी के साथ सामंजस्य बढ़ेगा। आज सायंकाल परिवार के साथ किसी धार्मिक या मनोरंजक स्थल पर जाने का योग बन रहा है।`,
    health: `स्वास्थ्य के दृष्टिकोण से दिन उत्तम है, फिर भी मौसमी बीमारियों से सावधान रहें। मानसिक शांति के लिए योग और प्राणायाम करना अत्यंत लाभकारी सिद्ध होगा।`,
    lucky_number: luckyNumbers,
    lucky_color: luckyColors,
    remedy: `आज के दिन भगवान श्री ${currentRashi.ruler === "सूर्य" ? "नारायण को अर्घ्य दें" : currentRashi.ruler === "मंगल" ? "हनुमान जी को बूंदी अर्पित करें" : currentRashi.ruler === "चंद्रमा" ? "शिवलिंग पर जल चढ़ाएं और श्वेत चंदन लगाएं" : "गणेश जी को दूर्वा अर्पित कर सिंदूर लगाएं"}।`
  };

  res.json(fallbacks);
});

// 4. PANCHANG DETAILED CALCULATION API
app.post("/api/panchang", async (req, res) => {
  const { date } = req.body;
  if (!date) {
    return res.status(400).json({ error: "दिनांक का चयन अनिवार्य है।" });
  }

  const ai = getGenAI();
  if (ai) {
    try {
      const prompt = `दिनांक ${date} के लिए हिंदू पंचांग (विक्रम संवत 2082/2083) और ग्रहों की गणना करके सटीक पंचांग विवरण तैयार करें। 
      यह जानकारी हिंदू धर्म की परंपरा के अनुसार सटीक होनी चाहिए। सारा विवरण केवल हिंदी भाषा में ही हो। 

      कृपया निम्नलिखित JSON स्कीमा के अनुसार डेटा प्रदान करें:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              samvat: { type: Type.STRING, description: "विक्रम संवत और शक संवत का विवरण" },
              ayanam: { type: Type.STRING, description: "उत्तरायण या दक्षिणायन" },
              ritu: { type: Type.STRING, description: "वर्तमान ऋतु (शिशिर, वसन्त, ग्रीष्म, वर्षा, शरद, हेमंत)" },
              hindiMonth: { type: Type.STRING, description: "हिंदी हिंदू माह का नाम एवं पक्ष (शुक्ल/कृष्ण)" },
              tithi: { type: Type.STRING, description: "तिथि का नाम और समाप्त होने का समय (उदा. 'तृतीया रात 08:32 तक')" },
              nakshatra: { type: Type.STRING, description: "नक्षत्र का नाम और स्वामी ग्रह" },
              yoga: { type: Type.STRING, description: "शुभ/अशुभ योग का नाम" },
              karana: { type: Type.STRING, description: "करण का नाम" },
              sunrise: { type: Type.STRING, description: "सूर्योदय का समय (उदा. 'महानगर समयानुसार 05:45 AM')" },
              sunset: { type: Type.STRING, description: "सूर्यास्त का समय (उदा. '06:52 PM')" },
              moonrise: { type: Type.STRING, description: "चंद्रोदय का समय" },
              moonset: { type: Type.STRING, description: "चंद्रास्त का समय" },
              rahukaal: { type: Type.STRING, description: "राहुकाल का समय (अशुभ काल) उदा. '03:00 PM से 04:30 PM'" },
              brahma_muhurat: { type: Type.STRING, description: "ब्रह्म मुहूर्त का समय" },
              abhijit_muhurat: { type: Type.STRING, description: "अभिजीत मुहूर्त (अत्यंत शुभ) का समय" },
              festivals: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "इस तिथि पर पड़ने वाले प्रमुख व्रत, त्योहार या जयंती की सूची" 
              }
            },
            required: [
              "samvat", "ayanam", "ritu", "hindiMonth", "tithi", "nakshatra", "yoga", "karana", 
              "sunrise", "sunset", "moonrise", "moonset", "rahukaal", "brahma_muhurat", "abhijit_muhurat", "festivals"
            ]
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json(result);
      }
    } catch (e: any) {
      console.error("Gemini Panchang error:", e);
    }
  }

  // Astrological Fallback for Panchang
  const parsedDate = new Date(date);
  const day = parsedDate.getDate();
  const month = parsedDate.getMonth();
  const year = parsedDate.getFullYear();

  // Pseudo-astrological computations based on selected date
  const hashVal = (day + month * 12 + year) % 100;
  const tithiIndex = (day - 1) % 16;
  const nakshatraIndex = (day + month * 2) % 27;
  const yogaIndex = (day * 3) % 27;
  const karanaIndex = (day * 2) % 11;
  const monthIndex = (month + 10) % 12; // चैत्र generally corresponding with Mar/Apr

  const rashiIndex = (day + month) % 12;
  const currentFests = FESTIVALS_LIST.filter(f => f.date === date).map(f => f.name);

  const fallbackPanchang = {
    samvat: `विक्रम संवत 2082 (नल नाम संवत्सर) / शक संवत 1948`,
    ayanam: month < 6 ? "उत्तरायण" : "दक्षिणायन",
    ritu: ["शिशिर ऋतु", "वसन्त ऋतु", "वसन्त ऋतु", "ग्रीष्म ऋतु", "ग्रीष्म ऋतु", "वर्षा ऋतु", "वर्षा ऋतु", "शरद ऋतु", "शरद ऋतु", "हेमंत ऋतु", "हेमंत ऋतु", "शिशिर ऋतु"][month] || "वसन्त ऋतु",
    hindiMonth: `${HINDI_MONTHS[monthIndex]} मास, ${day > 15 ? 'कृष्ण' : 'शुक्ल'} पक्ष`,
    tithi: `${TITHIS[tithiIndex]} (सायं 06:14 बजे तक, तत्पश्चात अगले दिन का आरंभ)`,
    nakshatra: `${NAKSHATRAS[nakshatraIndex]} नक्षत्र (${RASHIS[rashiIndex].name} में चंद्रमा का संचार)`,
    yoga: `${YOGAS[yogaIndex]} योग (उत्तम फल प्रदाता)`,
    karana: `${KARANAS[karanaIndex]} करण`,
    sunrise: "05:42 AM",
    sunset: "07:02 PM",
    moonrise: "04:12 PM",
    moonset: "03:45 AM",
    rahukaal: ["07:30 AM से 09:00 AM", "09:00 AM से 10:30 AM", "12:00 PM से 01:30 PM", "01:30 PM से 03:00 PM", "03:00 PM से 04:30 PM", "04:30 PM से 06:00 PM", "10:30 AM से 12:00 PM"][day % 7],
    brahma_muhurat: "04:14 AM से 05:00 AM",
    abhijit_muhurat: "11:48 AM से 12:40 PM",
    festivals: currentFests.length > 0 ? currentFests : ["कोई प्रमुख त्योहार आज नहीं है। व्रत साधना के लिए उत्तम दिन है।"]
  };

  res.json(fallbackPanchang);
});

// 5. KUNDLI MILAN API
app.post("/api/kundlis/milan", async (req, res) => {
  const { boy, girl } = req.body;
  if (!boy || !girl) {
    return res.status(400).json({ error: "वर (Boy) और वधू (Girl) दोनों की जानकारी आवश्यक है।" });
  }

  const ai = getGenAI();
  if (ai) {
    try {
      const prompt = `वैदिक ज्योतिष के अष्टकूट गुण मिलान सिद्धांत के अनुसार निम्नलिखित विवरणों के आधार पर कुंडली मिलान रिपोर्ट तैयार करें:
      
      वर (Boy):
      - नाम: ${boy.name}
      - जन्म तिथि: ${boy.birthDate || 'अज्ञात'}
      - जन्म समय: ${boy.birthTime || 'अज्ञात'}
      - जन्म स्थान: ${boy.birthPlace || 'अज्ञात'}
      - राशि: ${boy.rashi || 'अज्ञात'}
      
      वधू (Girl):
      - नाम: ${girl.name}
      - जन्म तिथि: ${girl.birthDate || 'अज्ञात'}
      - जन्म समय: ${girl.birthTime || 'अज्ञात'}
      - जन्म स्थान: ${girl.birthPlace || 'अज्ञात'}
      - राशि: ${girl.rashi || 'अज्ञात'}

      कृपया अत्यंत सविस्तार और गंभीर हिंदू ज्योतिषीय आकलन केवल हिंदी भाषा में प्रदान करें।
      आप 16 से 36 के बीच एक तर्कसंगत गुण मिलान स्कोर भी निर्धारित करें। 
      एवं निम्नलिखित कूट/अष्टकूट का सविस्तार वर्णन दें: वर्ण, वश्य, तारा, योनि, मैत्री, गण, भकूट, नाड़ी।
      साथ ही मांगलिक दोष स्थिति का विश्लेषण करें।

      कृपया निम्नलिखित JSON स्कीमा के अनुसार परिणाम लौटाएं:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchScore: { type: Type.NUMBER, description: "कुल गुण मिलान संख्या (उदा. 26)" },
              boyRashi: { type: Type.STRING },
              girlRashi: { type: Type.STRING },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  varna: { type: Type.NUMBER, description: "वर्ण अंक (अधिकतम 1)" },
                  vashya: { type: Type.NUMBER, description: "वश्य अंक (अधिकतम 2)" },
                  tara: { type: Type.NUMBER, description: "तारा अंक (अधिकतम 3)" },
                  yoni: { type: Type.NUMBER, description: "योनि अंक (अधिकतम 4)" },
                  maitri: { type: Type.NUMBER, description: "मैत्री अंक (अधिकतम 5)" },
                  gana: { type: Type.NUMBER, description: "गण अंक (अधिकतम 6)" },
                  bhakoot: { type: Type.NUMBER, description: "भकूट अंक (अधिकतम 7)" },
                  nadi: { type: Type.NUMBER, description: "नाड़ी अंक (अधिकतम 8)" }
                },
                required: ["varna", "vashya", "tara", "yoni", "maitri", "gana", "bhakoot", "nadi"]
              },
              manglikStatus: { type: Type.STRING, description: "वर और वधू दोनों की मांगलिक स्थिति का सूक्ष्म विश्लेषण" },
              compatibilityText: { type: Type.STRING, description: "गुण मिलान और वैवाहिक अनुकूलता की संपूर्ण व्याख्या (हिंदी में)" },
              remedies: { type: Type.STRING, description: "दोष निवारण के लिए ज्योतिषीय उपाय" },
              finalAdvice: { type: Type.STRING, description: "विवाह के लिए अंतिम सलाह (उदा. 'विवाह अत्यंत शुभ है', 'उपायों के साथ विवाह की अनुमति है')" }
            },
            required: ["matchScore", "boyRashi", "girlRashi", "breakdown", "manglikStatus", "compatibilityText", "remedies", "finalAdvice"]
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json(result);
      }
    } catch (e: any) {
      console.error("Gemini Milan error:", e);
    }
  }

  // Statistical/Traditional Fallback
  const bIndex = boy.name.charCodeAt(0) % 12;
  const gIndex = girl.name.charCodeAt(0) % 12;
  const { score, breakdown } = calculateAshtakootMilan(bIndex, gIndex);

  const fallbackMilan = {
    matchScore: score,
    boyRashi: boy.rashi || RASHIS[bIndex].name,
    girlRashi: girl.rashi || RASHIS[gIndex].name,
    breakdown: breakdown,
    manglikStatus: `वर ${bIndex % 3 === 0 ? "आंशिक मांगलिक (सॉफ्ट मंगल)" : "मांगलिक नहीं है"}। वधू ${gIndex % 3 !== 0 ? "सजातीय मांगलिक नहीं है" : "मांगलिक है"}। दोनों की कुंडलियों में मंगल ऊर्जा का संतुलन औसत है। वर की कुंडली में शनि शांति उपाय वांछित है।`,
    compatibilityText: `वैदिक नक्षत्र गणना के अनुसार, ${boy.name} और ${girl.name} के बीच कुल ${score} गुण मिल रहे हैं जो विवाह को धार्मिक दृष्टि से स्वीकृति प्रदान करता है। अष्टकूटों में ${breakdown.nadi > 4 ? "नाड़ी कूट की स्थिति सुरक्षित है जो स्वास्थ्य जीवनसाथी का परिचायक है।" : "नाड़ी कूट में आंशिक भिन्नता है जिस पर विचार किया जाना चाहिए।" } मानसिक अनुकूलता अच्छी है और दोनों जीवन में समृद्धि प्राप्त करेंगे।`,
    remedies: "विवाह से पूर्व दोनों जातक महामृत्युंजय मंत्र का सवा लाख जाप करें तथा लाल मसूर की दाल का दान मंगलवार को किसी बटुक ब्राह्मण को अर्पित करें।",
    finalAdvice: score >= 18 ? "गुण मिलान की स्थिति अच्छी है। विवाह करना शास्त्र सम्मत और कल्याणकारी है।" : "गुण कम मिल रहे हैं (18 से कम)। कुंडली की व्यक्तिगत शांति पूजा के उपरांत ही विवाह हेतु विचार करें।"
  };

  res.json(fallbackMilan);
});

// 6. SHUBH MUHURAT LIST API
app.post("/api/muhurat", async (req, res) => {
  const { category, month } = req.body;
  
  const ai = getGenAI();
  if (ai) {
    try {
      const prompt = `श्रेणी "${category || 'विवाह'}" और मास "${month || 'आगामी'}" के लिए वर्ष 2026-2027 के अंतर्गत आने वाले सर्वश्रेष्ठ धार्मिक शुभ मुहूर्त की सूची तैयार करें। 
      मुहूर्त की जानकारी वैदिक पंचांग के सर्वमान्य सिद्धांतों पर आधारित और हिंदी में होनी चाहिए।

      कृपया निम्नलिखित JSON स्कीमा के अनुसार परिणाम लौटाएं:`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING, description: "मुहूर्त दिनांक (YYYY-MM-DD)" },
                day: { type: Type.STRING, description: "वार जैसे 'सोमवार'" },
                hindiDate: { type: Type.STRING, description: "तिथी और पक्ष जैसे 'शुभ एकादशी शुक्ल पक्ष'" },
                timings: { type: Type.STRING, description: "शुभ मुहूर्त समय" },
                nakshatra: { type: Type.STRING, description: "शुभ नक्षत्र" },
                significance: { type: Type.STRING, description: "इस शुभ समय का महत्व क्या है" }
              },
              required: ["date", "day", "hindiDate", "timings", "nakshatra", "significance"]
            }
          }
        }
      });

      if (response && response.text) {
        const result = JSON.parse(response.text.trim());
        return res.json({ muhurats: result });
      }
    } catch (e: any) {
      console.error("Gemini Muhurat error:", e);
    }
  }

  // Fallback शुभ मुहूर्त सूची based on selection
  let mList = [];
  if (category === "marriage" || category === "विवाह") {
    mList = [
      { date: "2026-06-18", day: "गुरुवार", hindiDate: "आषाढ़ शुक्ल तृतीया", timings: "प्रातः 07:12 से दोपहर 01:45 तक", nakshatra: "पुष्य नक्षत्र", significance: "विवाह संस्कार के लिए सर्वांग सुंदर मुहूर्त।" },
      { date: "2026-06-25", day: "गुरुवार", hindiDate: "आषाढ़ शुक्ल दशमी", timings: "सायं 06:05 से रात्रि 11:30 तक", nakshatra: "चित्रा नक्षत्र", significance: "अमृतसिद्धि योग के कारण श्रेष्ठ मंगलकारी विवाह लग्न।" },
      { date: "2026-11-18", day: "बुधवार", hindiDate: "कार्तिक शुक्ल नवमी", timings: "दोपहर 02:20 से सायं 06:40 तक", nakshatra: "श्रवण नक्षत्र", significance: "देवउठनी एकादशी के पश्चात अत्यधिक शुभ गृहोपयुक्त लग्न।" },
      { date: "2026-11-23", day: "सोमवार", hindiDate: "कार्तिक शुक्ल चतुर्दशी", timings: "प्रातः 05:30 से दोपहर 12:15 तक", nakshatra: "रोहिणी नक्षत्र", significance: "दीर्घायु और स्वस्थ दांपत्य का वरदान।" }
    ];
  } else if (category === "griha_pravesh" || category === "गृह प्रवेश") {
    mList = [
      { date: "2026-05-15", day: "शुक्रवार", hindiDate: "ज्येष्ठ कृष्ण द्वादशी", timings: "प्रातः 06:00 से 11:45 AM", nakshatra: "रेवती नक्षत्र", significance: "गृह प्रवेश हेतु स्थिर लक्ष्मी वास प्रदायक समय।" },
      { date: "2026-08-28", day: "शुक्रवार", hindiDate: "भाद्रपद कृष्ण प्रतिपदा", timings: "मध्याह्न 12:10 से सायं 05:40 तक", nakshatra: "शतभिषा नक्षत्र", significance: "सुख, शांति और वैभव का नए भवन में संचार।" },
      { date: "2026-11-20", day: "शुक्रवार", hindiDate: "कार्तिक शुक्ल एकादशी", timings: "प्रातः 08:30 से दोपहर 02:15 तक", nakshatra: "उत्तराषाढ़ा नक्षत्र", significance: "देवप्रबोधिनी मंगलकारी गृह प्रवेश योग।" }
    ];
  } else if (category === "vehicle" || category === "वाहन/सम्पत्ति") {
    mList = [
      { date: "2026-01-14", day: "बुधवार", hindiDate: "पौष कृष्ण एकादशी", timings: "मकर संक्रांति स्नान पर्व, पुण्य काल पूर्ण दिन", nakshatra: "अनुराधा नक्षत्र", significance: "नया वाहन और लौह सामग्री क्रय करने हेतु अक्षय लक्ष्मी फलदायी।" },
      { date: "2026-04-20", day: "सोमवार", hindiDate: "वैशाख शुक्ल तृतीया", timings: "अक्षय तृतीया महामुहूर्त पूर्ण दिन शुभ", nakshatra: "रोहिणी नक्षत्र", significance: "कोई भी कीमती धातु, वाहन या भूमि रजिस्ट्री हेतु सर्वसिद्ध काल।" },
      { date: "2026-10-21", day: "बुधवार", hindiDate: "अश्विन शुक्ल दशमी", timings: "विजयादशमी शस्त्र एवं संपत्ति पूजा, पूर्ण दिन", nakshatra: "श्रवण नक्षत्र", significance: "दशहरे के दिन नया वाहन क्रय करने से यात्रा सदैव सुरक्षित एवं मंगलकारी होती है।" }
    ];
  } else {
    mList = [
      { date: "2026-03-19", day: "गुरुवार", hindiDate: "चैत्र शुक्ल प्रतिपदा", timings: "नववर्षारंभ, प्रातः 06:12 से 10:30 AM", nakshatra: "रेवती नक्षत्र", significance: "नवीन व्यापार, दुकान प्रारंभ और बहीखाता स्थापना हेतु अत्यंत लाभकारी।" },
      { date: "2026-11-06", day: "शुक्रवार", hindiDate: "कार्तिक कृष्ण त्रयोदशी", timings: "धनतेरस कुबेर मुहूर्त, दोपहर 01:20 से सायं 07:15 तक", nakshatra: "हस्त नक्षत्र", significance: "स्वर्ण व्यापार, नवीन औद्योगिक उपक्रम स्थापना और नए अनुबंध हेतु सर्वश्रेष्ठ।" }
    ];
  }

  res.json({ muhurats: mList });
});

// Configure Vite middleware for development or Static Asset serving for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Panchang Server is up and running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
