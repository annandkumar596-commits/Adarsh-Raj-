import { useState, useEffect } from "react";
import { Sparkles, Landmark, Compass, Heart, Calendar, ShieldCheck, UserCheck, Flame } from "lucide-react";
import { UserProfile, SavedKundli, PanchangData, Festival } from "./types";
import { 
  dbGetUserProfile, 
  dbSaveUserProfile, 
  dbGetSavedKundlis, 
  dbSaveKundli, 
  signInGoogle, 
  logoutUser,
  localStore
} from "./lib/firebase";

import CalendarPanel from "./components/CalendarPanel";
import PanchangPanel from "./components/PanchangPanel";
import KundliPanel from "./components/KundliPanel";
import MuhuratPanel from "./components/MuhuratPanel";
import HoroscopePanel from "./components/HoroscopePanel";
import ProfilePanel from "./components/ProfilePanel";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("calendar");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [panchang, setPanchang] = useState<PanchangData | null>(null);
  const [festivals, setFestivals] = useState<Festival[]>([]);
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<{ uid: string; displayName: string; email: string } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [savedKundlis, setSavedKundlis] = useState<SavedKundli[]>([]);
  
  // Loaders
  const [loadingPanchang, setLoadingPanchang] = useState<boolean>(false);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);

  // Load Initial Festivals List On Mount
  useEffect(() => {
    async function loadFestivals() {
      try {
        const res = await fetch("/api/festivals");
        const data = await res.json();
        if (data.festivals) {
          setFestivals(data.festivals);
        }
      } catch (err) {
        console.error("Failed to load festivals", err);
      }
    }
    loadFestivals();
  }, []);

  // Check Local Auth or Google Session
  useEffect(() => {
    const defaultUser = localStore.getCurrentUser();
    setCurrentUser(defaultUser);
  }, []);

  // Load User Profile and Matchings whenever User turns active
  useEffect(() => {
    async function syncUserData() {
      if (!currentUser) {
        setUserProfile(null);
        setSavedKundlis([]);
        setLoadingProfile(false);
        return;
      }
      setLoadingProfile(true);
      try {
        const prof = await dbGetUserProfile(currentUser.uid);
        setUserProfile(prof);
        const kundlis = await dbGetSavedKundlis(currentUser.uid);
        setSavedKundlis(kundlis);
      } catch (e) {
        console.error("Error loaded database", e);
      } finally {
        setLoadingProfile(false);
      }
    }
    syncUserData();
  }, [currentUser]);

  // Load Panchang data when Date switches
  useEffect(() => {
    async function loadPanchang() {
      setLoadingPanchang(true);
      try {
        const response = await fetch("/api/panchang", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: selectedDate })
        });
        const data = await response.json();
        if (response.ok) {
          setPanchang(data);
        } else {
          setPanchang(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPanchang(false);
      }
    }
    loadPanchang();
  }, [selectedDate]);

  // Handle Quick Sign In
  const handleSignIn = async () => {
    try {
      const u = await signInGoogle();
      if (u) {
        setCurrentUser(u);
      }
    } catch (e) {
      alert("लॉगिन असफल रहा");
    }
  };

  // Handle Log Out
  const handleSignOut = async () => {
    try {
      await logoutUser();
      setCurrentUser(null);
    } catch (e) {
      alert("लॉगआउट असफल रहा");
    }
  };

  // Handle Update Profile Detail
  const handleSaveProfile = async (updated: UserProfile) => {
    await dbSaveUserProfile(updated);
    setUserProfile(updated);
    // sync visual display name if appropriate
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        displayName: updated.displayName
      });
    }
  };

  // Handle Saving newly computed Kundli Matching Detail
  const handleSaveMatch = async (match: SavedKundli) => {
    if (!currentUser) return;
    await dbSaveKundli(currentUser.uid, match);
    // Refresh history grid
    const refreshed = await dbGetSavedKundlis(currentUser.uid);
    setSavedKundlis(refreshed);
  };

  // Handle delete saved Kundli Milan record from Archive logs
  const handleDeleteKundli = async (id: string) => {
    if (!currentUser) return;
    // local store delete
    localStore.deleteKundli(currentUser.uid, id);
    // refresh
    const refreshed = await dbGetSavedKundlis(currentUser.uid);
    setSavedKundlis(refreshed);
  };

  // Navigating to direct Matching card when historical report selected
  const [sharedMilanReport, setSharedMilanReport] = useState<any | null>(null);

  const handleSelectHistReport = (rep: any) => {
    setSharedMilanReport(rep);
    setActiveTab("kundli");
  };

  return (
    <div className="bg-[#FDF8F2] min-h-screen text-[#3D3228] font-sans flex flex-col justify-between" id="app-wrapper">
      
      {/* 1. TOP HEADER BRAND PANEL */}
      <header className="bg-white border-b border-[#E8DCCB] shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#E67E22] rounded-full flex items-center justify-center text-white font-serif font-bold text-xl">
              ॐ
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold tracking-tight text-[#8E441E] flex items-center gap-1.5 leading-none">
                सनातन पंचांग <span className="text-[#E67E22]">कैलेंडर</span>
              </h1>
              <p className="text-[10px] text-[#A69382] font-semibold uppercase tracking-wider font-sans mt-1">
                श्रीमद जगदगुरु सनातन धर्म ज्योतिष पंचांग
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#3D3228]/80 bg-[#F3E5D8]/40 px-3 py-1.5 rounded-xl border border-[#E8DCCB] font-sans">
              <ShieldCheck className="h-4 w-4 text-[#E67E22]" />
              100% प्रामाणिक वैदिक शुद्धता
            </span>

            {currentUser ? (
              <div className="flex items-center gap-2 bg-[#FFF5E6] px-3 py-1.5 rounded-xl border border-[#FFE4CC]">
                <UserCheck className="h-4 w-4 text-[#E67E22]" />
                <span className="text-xs font-sans text-[#8E441E] font-semibold truncate max-w-[100px]" title={currentUser.displayName}>
                  {currentUser.displayName}
                </span>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                id="header-login-btn"
                className="text-xs px-4 py-1.5 bg-[#E67E22] hover:bg-[#D35400] text-white font-bold rounded-xl transition cursor-pointer shadow-xs"
              >
                तुरंत शामिल हों (लॉगिन)
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. TABBED NAVIGATION MENU */}
      <nav className="max-w-4xl mx-auto w-full px-4 mt-6">
        <div className="bg-white p-1.5 rounded-2xl border border-[#E8DCCB] shadow-sm grid grid-cols-5 gap-1">
          
          <button
            onClick={() => setActiveTab("calendar")}
            id="nav-tab-calendar"
            className={`p-2.5 rounded-xl text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "calendar"
                ? "bg-[#E67E22] text-white font-bold"
                : "hover:bg-[#F3E5D8]/50 text-[#3D3228]"
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span className="text-[11px] font-sans font-bold truncate">पंचांग</span>
          </button>

          <button
            onClick={() => {
              setActiveTab("kundli");
              setSharedMilanReport(null);
            }}
            id="nav-tab-kundli"
            className={`p-2.5 rounded-xl text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "kundli"
                ? "bg-[#E67E22] text-white font-bold"
                : "hover:bg-[#F3E5D8]/50 text-[#3D3228]"
            }`}
          >
            <Heart className="h-4 w-4" />
            <span className="text-[11px] font-sans font-bold truncate">कुंडली</span>
          </button>

          <button
            onClick={() => setActiveTab("muhurat")}
            id="nav-tab-muhurat"
            className={`p-2.5 rounded-xl text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "muhurat"
                ? "bg-[#E67E22] text-white font-bold"
                : "hover:bg-[#F3E5D8]/50 text-[#3D3228]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-[11px] font-sans font-bold truncate">मुहूर्त</span>
          </button>

          <button
            onClick={() => setActiveTab("horoscope")}
            id="nav-tab-horoscope"
            className={`p-2.5 rounded-xl text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "horoscope"
                ? "bg-[#E67E22] text-white font-bold"
                : "hover:bg-[#F3E5D8]/50 text-[#3D3228]"
            }`}
          >
            <Compass className="h-4 w-4" />
            <span className="text-[11px] font-sans font-bold truncate">दैनिक राशिफल</span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            id="nav-tab-profile"
            className={`p-2.5 rounded-xl text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "profile"
                ? "bg-[#E67E22] text-white font-bold"
                : "hover:bg-[#F3E5D8]/50 text-[#3D3228]"
            }`}
          >
            <Landmark className="h-4 w-4" />
            <span className="text-[11px] font-sans font-bold truncate">मेरी प्रोफाइल</span>
          </button>

        </div>
      </nav>

      {/* 3. MAIN CONTENTS CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-6 w-full flex-1">
        {loadingProfile ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-[#E8DCCB] shadow-sm" id="main-profile-loading">
            <Flame className="h-10 w-10 text-[#E67E22] animate-spin" />
            <p className="mt-4 text-xs font-bold text-[#8E441E] font-sans">आपकी जन्मपत्रिका विवरण संरेखित किया जा रहा है...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Displaying active component views */}
            {activeTab === "calendar" && (
              <div className="space-y-6 animate-fadeIn">
                <CalendarPanel 
                  selectedDate={selectedDate} 
                  onSelectDate={(d) => setSelectedDate(d)} 
                  festivals={festivals} 
                />
                <PanchangPanel 
                  date={selectedDate} 
                  panchang={panchang} 
                  loading={loadingPanchang} 
                />
              </div>
            )}

            {activeTab === "kundli" && (
              <div className="animate-fadeIn">
                <KundliPanel 
                  onSaveMatch={handleSaveMatch} 
                  userId={currentUser?.uid || "guest_astrologer"} 
                />
              </div>
            )}

            {activeTab === "muhurat" && (
              <div className="animate-fadeIn">
                <MuhuratPanel />
              </div>
            )}

            {activeTab === "horoscope" && (
              <div className="animate-fadeIn">
                <HoroscopePanel userRashi={userProfile?.rashi} />
              </div>
            )}

            {activeTab === "profile" && userProfile && (
              <div className="animate-fadeIn">
                <ProfilePanel 
                  user={currentUser}
                  profile={userProfile}
                  savedKundlis={savedKundlis}
                  onSignIn={handleSignIn}
                  onSignOut={handleSignOut}
                  onSaveProfile={handleSaveProfile}
                  onDeleteKundli={handleDeleteKundli}
                  onSelectSavedKundli={handleSelectHistReport}
                />
              </div>
            )}

          </div>
        )}
      </main>

      {/* 4. FOOTER CREDITS */}
      <footer className="bg-[#F3E5D8] text-[#8E441E] py-6 border-t border-[#E8DCCB] mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-3">
          <div className="flex justify-center items-center gap-1.5 text-[#E67E22] font-semibold text-sm">
            <Landmark className="h-5 w-5" />
            <span className="font-serif font-black">॥ धर्मो रक्षति रक्षितः ॥</span>
          </div>
          
          <p className="text-xs text-[#3D3228]/80 max-w-2xl mx-auto">
            © 2026 सनातन पंचांग सेवा। सभी धार्मिक गणनाएं ऋषि-परंपरा और वैदिक ग्रहों के ज्योतिषीय सिद्धांतों पर आधारित प्रमाणित विक्रम संवत ज्योतिष विज्ञान हैं।
          </p>
          <div className="flex justify-center gap-6 mt-1 text-[11px] font-bold text-[#8E441E]">
            <a href="#" className="hover:underline">नियम एवं शर्तें</a>
            <a href="#" className="hover:underline">गोपनीयता नीति</a>
            <a href="#" className="hover:underline">सहायता केंद्र</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
