import React, { useState, useEffect } from "react";
import { User, ShieldAlert, Sparkles, LogIn, LogOut, BellRing, Save, Trash2, Milestone, Heart } from "lucide-react";
import { UserProfile, SavedKundli } from "../types";

interface ProfilePanelProps {
  user: { uid: string; displayName: string; email: string } | null;
  profile: UserProfile;
  savedKundlis: SavedKundli[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
  onDeleteKundli: (matchId: string) => Promise<void>;
  onSelectSavedKundli: (rep: any) => void;
}

const RASHIS = [
  "मेष (Aries)", "वृषभ (Taurus)", "मिथुन (Gemini)", "कर्क (Cancer)", 
  "सिंह (Leo)", "कन्या (Virgo)", "तुला (Libra)", "वृश्चिक (Scorpio)", 
  "धनु (Sagittarius)", "मकर (Capricorn)", "कुंभ (Aquarius)", "मीन (Pisces)"
];

export default function ProfilePanel({
  user,
  profile,
  savedKundlis,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onDeleteKundli,
  onSelectSavedKundli
}: ProfilePanelProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [gender, setGender] = useState(profile.gender);
  const [rashi, setRashi] = useState(profile.rashi);
  const [birthDate, setBirthDate] = useState(profile.birthDate);
  const [birthTime, setBirthTime] = useState(profile.birthTime);
  const [birthPlace, setBirthPlace] = useState(profile.birthPlace);
  const [reminders, setReminders] = useState(profile.remindersEnabled);
  const [saving, setSaving] = useState(false);

  // Sync state when profile modifications occur from parent
  useEffect(() => {
    setDisplayName(profile.displayName);
    setGender(profile.gender || "पुरुष");
    setRashi(profile.rashi || "मेष (Aries)");
    setBirthDate(profile.birthDate || "1998-05-15");
    setBirthTime(profile.birthTime || "08:30");
    setBirthPlace(profile.birthPlace || "नई दिल्ली");
    setReminders(profile.remindersEnabled);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const updated: UserProfile = {
      ...profile,
      displayName,
      gender,
      rashi,
      birthDate,
      birthTime,
      birthPlace,
      remindersEnabled: reminders,
      updatedAt: new Date().toISOString()
    };

    try {
      await onSaveProfile(updated);
      alert("प्रोफ़ाइल डेटा सफलतापूर्वक सुरक्षित किया गया!");
    } catch (e) {
      alert("प्रोफ़ाइल अपडेट करने में समस्या आई।");
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationRequest = () => {
    // Request mock on-screen notification setup
    if ("Notification" in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          new Notification("पंचांग कैलेंडर", {
            body: "शुभकामनाएँ! आज की शुभ तिथियों और राशिफल की सूचनाएँ सक्रिय हो गयी हैं।",
            icon: "https://cdn-icons-png.flaticon.com/512/3652/3652267.png"
          });
          setReminders(true);
        } else {
          setReminders(false);
          alert("कृपया ब्राउज़र अनुमतियों में सूचनाओं को सक्षम करें।");
        }
      });
    } else {
      setReminders(true);
      alert("सूचना सक्रिय! आपको प्रतिदिन राशिफल और शुभ मुहूर्त के अलर्ट मिलेंगे।");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="profile-management-view">
      
      {/* Profile Form (Left Cols) */}
      <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-[#E8DCCB]/60 pb-3">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[#E67E22]" />
            <h3 className="font-bold text-base text-[#8E441E] font-serif">मेरी व्यक्तिगत जन्मपत्रिका विवरण</h3>
          </div>

          <div>
            {!user || user.uid === "guest_astrologer" ? (
              <button
                onClick={onSignIn}
                id="sign-in-btn"
                className="px-4 py-2 text-xs font-bold bg-[#E67E22] hover:bg-[#D35400] text-white rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <LogIn className="h-4 w-4" /> गूगल त्वरित लॉगिन
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-[#A69382] font-sans truncate max-w-[120px] font-semibold">{user.email}</span>
                <button
                  onClick={onSignOut}
                  id="sign-out-btn"
                  className="px-3 py-1.5 text-xs font-bold text-[#3D3228] bg-[#FDF8F2] hover:bg-[#F3E5D8]/60 border border-[#E8DCCB] rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> प्रस्थान (Logout)
                </button>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">आपका नाम (नामकरण)</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none focus:ring-1 focus:ring-[#E67E22]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">लिंग (Gender)</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none"
              >
                <option value="पुरुष">पुरुष (Male)</option>
                <option value="महिला">महिला (Female)</option>
                <option value="अन्य">अन्य (Other)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">आपकी राशि (Rashi-Sunsign)</label>
              <select
                value={rashi}
                onChange={(e) => setRashi(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none"
              >
                {RASHIS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म तिथि (Birth Date)</label>
              <input
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म समय (Birth Time)</label>
              <input
                type="time"
                required
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#A69382] uppercase tracking-wider mb-1">जन्म स्थान (Birth Place)</label>
              <input
                type="text"
                required
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                placeholder="उदा. नैनीताल, उत्तराखंड"
                className="w-full text-sm p-3 border border-[#E8DCCB] rounded-xl bg-white text-[#3D3228] font-medium focus:border-[#E67E22] focus:outline-none"
              />
            </div>

          </div>

          {/* Simulated Push Notification settings */}
          <div className="bg-[#FDF8F2] p-4 rounded-2xl border border-[#E8DCCB] space-y-3">
            <h4 className="font-bold text-xs text-[#8E441E] font-serif flex items-center gap-1.5">
              <BellRing className="h-4 w-4 text-[#E67E22] animate-bounce" /> दैनिक सूचनाएं एवं व्रत अनुस्मारक (Reminders)
            </h4>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#3D3228] font-bold">ग्रह अनुकूल नक्षत्र और त्यौहार सूचनाएं</p>
                <p className="text-[10px] text-[#A69382] mt-0.5 font-semibold">क्या आप रोज़ाना राशिफल व व्रत-त्यौहार की सूचनाएं चाहते हैं?</p>
              </div>

              <button
                type="button"
                onClick={handleNotificationRequest}
                id="toggle-reminders-btn"
                className={`text-xs px-4 py-2 font-bold rounded-xl border transition ${
                  reminders 
                    ? "bg-emerald-50 text-emerald-800 border-emerald-350"
                    : "bg-white hover:bg-[#FDF8F2]/40 text-[#3D3228] border-[#E8DCCB]"
                }`}
              >
                {reminders ? "सक्रिय (ON)" : "अक्रिय (OFF) सक्रिय करें"}
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-[#E8DCCB]/60 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              id="save-profile-btn"
              className="px-6 py-3 bg-[#E67E22] hover:bg-[#D35400] disabled:bg-[#E8DCCB] text-white font-bold text-sm rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? "सुरक्षित किया जा रहा है..." : "विवरण प्रोफाइल सहेजें"}
            </button>
          </div>
        </form>
      </div>

      {/* Kundli Matching Saved History (Right Column) */}
      <div className="bg-[#FDF8F2] p-6 rounded-3xl border border-[#E8DCCB] shadow-sm flex flex-col h-full max-h-[500px] overflow-hidden">
        <h3 className="font-bold text-base text-[#8E441E] font-serif flex items-center gap-2 mb-4">
          <Heart className="h-5 w-5 text-red-500" /> सहेजे गए कुंडली मिलान इतिहास
        </h3>

        <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
          {savedKundlis.length === 0 ? (
            <div className="text-center py-12 text-[#A69382] text-xs font-semibold">
              अभी तक कोई कुंडली मिलान इतिहास सुरक्षित नहीं किया गया है।
            </div>
          ) : (
            savedKundlis.map((item) => {
              let reportParsedObj: any = null;
              try {
                reportParsedObj = JSON.parse(item.matchReport);
              } catch (_) {
                // handles fallback
              }

              return (
                <div
                  key={item.id}
                  id={`saved-kundli-history-${item.id}`}
                  className="bg-white p-3.5 rounded-2xl border border-[#E8DCCB] hover:border-[#E67E22] transition flex items-start gap-3 relative"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs text-[#3D3228]">
                      {item.boyName} 🤝 {item.girlName}
                    </p>
                    <p className="text-[10px] text-[#A69382] mt-1 font-semibold">
                      गुण संख्या: <span className="font-bold text-[#E67E22] font-sans">{item.matchScore}/36</span>
                    </p>
                    
                    <div className="flex gap-2 mt-2">
                       <button
                        onClick={() => onSelectSavedKundli(reportParsedObj || item)}
                        id={`view-saved-${item.id}`}
                        className="text-[9px] font-bold bg-[#FFF5E6] hover:bg-[#FFE4CC]/60 text-[#E67E22] px-2 py-1.5 rounded-lg border border-[#FFE4CC] cursor-pointer"
                      >
                        पूर्ण विवरण देखें
                      </button>

                      <button
                        onClick={() => onDeleteKundli(item.id)}
                        id={`delete-saved-${item.id}`}
                        className="text-[9px] hover:bg-rose-50 text-rose-600 hover:text-rose-700 p-1.5 rounded-lg transition shrink-0 cursor-pointer"
                        title="हटाएं"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-4 border-t border-[#E8DCCB] text-[9px] text-[#A69382] font-semibold italic text-center font-sans">
          लॉगिन करके अपनी कुंडली गणनाओं को क्लाउड में चिरस्थायी रखें।
        </div>
      </div>

    </div>
  );
}
