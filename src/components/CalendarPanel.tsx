import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from "lucide-react";
import { Festival } from "../types";

interface CalendarPanelProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  festivals: Festival[];
}

const HINDI_MONTHS_GEORGIAN = [
  "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
  "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"
];

const WEEKDAYS = ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"];

export default function CalendarPanel({ selectedDate, onSelectDate, festivals }: CalendarPanelProps) {
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(5); // Default to June 2026 (Model's perspective is May 31 2026, so June 2026 is immediate next)

  // Compute number of days in Georgian Month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Compute starting day of the week (0 = Sunday, 1 = Monday ...)
  const getFirstDayOfWeek = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    // Re-map Sunday (0) to week-end in Indian style (Ravi as 6th or week-start shifting)
    // We will do standard Monday-first index:
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayOfWeek = getFirstDayOfWeek(currentYear, currentMonth);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Match festivals on a given day
  const getFestivalsForDay = (day: number) => {
    const monthStr = String(currentMonth + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateQuery = `${currentYear}-${monthStr}-${dayStr}`;
    return festivals.filter((f) => f.date === dateQuery);
  };

  // Collect festival info for current month
  const currentMonthFests = festivals.filter((f) => {
    const parts = f.date.split("-");
    return parseInt(parts[0]) === currentYear && parseInt(parts[1]) === (currentMonth + 1);
  });

  const renderCells = () => {
    const cells = [];
    
    // Fill empty cells at the start of the week
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(<div key={`empty-${i}`} className="p-3 bg-[#FDF8F2]/30 border border-[#E8DCCB]/60 rounded-xl"></div>);
    }

    // Render active day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const monthStr = String(currentMonth + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const cellDate = `${currentYear}-${monthStr}-${dayStr}`;
      const isSelected = selectedDate === cellDate;
      const dayFests = getFestivalsForDay(day);
      const hasMajorFest = dayFests.length > 0;

      cells.push(
        <button
          key={`day-${day}`}
          onClick={() => onSelectDate(cellDate)}
          id={`day-cell-${day}`}
          className={`relative p-3 flex flex-col justify-between items-center h-16 rounded-xl border transition-all cursor-pointer ${
            isSelected
              ? "bg-[#FFF5E6] border-2 border-[#E67E22] text-[#3D3228] font-bold shadow-sm transform scale-102"
              : "bg-white text-[#3D3228] border-[#E8DCCB] hover:border-[#E67E22] hover:bg-[#FFF5E6]/40"
          }`}
        >
          <span className={`text-sm font-bold z-10 ${isSelected ? "text-[#E67E22]" : "text-[#3D3228]"} ${hasMajorFest ? "mt-[-2px]" : ""}`}>{day}</span>
          
          {hasMajorFest && (
            <div className={`text-[9px] truncate max-w-full px-1 py-0.5 rounded text-center font-bold font-sans z-10 ${
              isSelected 
                ? "bg-[#E67E22] text-white" 
                : "bg-[#FFF5E6] text-[#E67E22] border border-[#FFE4CC]"
            }`}>
              {dayFests[0].name.split(" ")[0]}
            </div>
          )}

          {hasMajorFest && (
            <span className="absolute bottom-2 right-2 flex h-2.5 w-2.5">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E67E22] mx-auto"></span>
            </span>
          )}
        </button>
      );
    }

    return cells;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="calendar-panel-view">
      {/* 2026 Calendar Month View */}
      <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#FFF5E6] text-[#E67E22] rounded-2xl border border-[#FFE4CC]">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-serif text-[#8E441E] flex items-center gap-2">
                {HINDI_MONTHS_GEORGIAN[currentMonth]} {currentYear}
              </h2>
              <p className="text-xs text-[#A69382]">पंचांग और व्रत तिथि देखने के लिए दिन चुनें</p>
            </div>
          </div>

          <div className="flex gap-2 bg-white p-1 rounded-2xl border border-[#E8DCCB]">
            <button
              onClick={prevMonth}
              id="prev-month-btn"
              className="p-2 hover:bg-[#FDF8F2] rounded-xl text-[#3D3228] hover:text-[#E67E22] transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={nextMonth}
              id="next-month-btn"
              className="p-2 hover:bg-[#FDF8F2] rounded-xl text-[#3D3228] hover:text-[#E67E22] transition"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Week Days Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold mb-2 mt-4">
          {WEEKDAYS.map((day, idx) => (
            <div key={day} className={`py-2 bg-[#FDF8F2] rounded-lg ${idx === 6 ? "text-[#D35400]" : "text-[#8E441E]"}`}>{day}</div>
          ))}
        </div>

        {/* Days Grid Cells */}
        <div className="grid grid-cols-7 gap-2">
          {renderCells()}
        </div>
      </div>

      {/* Side Month Festivals List and Quick View info */}
      <div className="bg-white p-6 rounded-3xl border border-[#E8DCCB] shadow-sm flex flex-col h-full max-h-[500px] overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-[#E67E22]" />
          <h3 className="font-bold text-lg text-[#8E441E] font-serif">
            {HINDI_MONTHS_GEORGIAN[currentMonth]} के प्रमुख व्रत व त्योहार:
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
          {currentMonthFests.length === 0 ? (
            <div className="text-center py-10 text-[#A69382] text-sm">
              इस महीने कोई विशेष व्रत-त्योहार दर्ज नहीं है।
            </div>
          ) : (
            currentMonthFests.map((fest, idx) => {
              const dayStr = String(parseInt(fest.date.split("-")[2]));
              const isSelectedDay = selectedDate === fest.date;
              return (
                <button
                  key={`${fest.name}-${idx}`}
                  id={`fest-btn-${idx}`}
                  onClick={() => onSelectDate(fest.date)}
                  className={`w-full p-3 text-left rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                    isSelectedDay
                      ? "bg-[#FFF5E6] border-2 border-[#E67E22] text-[#3D3228] shadow-xs"
                      : "bg-white hover:bg-[#FDF8F2] border-[#E8DCCB] text-[#3D3228]"
                  }`}
                >
                  <div className={`p-2 rounded-xl text-xs font-bold shrink-0 flex flex-col items-center ${
                    isSelectedDay 
                      ? "bg-[#E67E22] text-white" 
                      : "bg-[#FFF5E6] text-[#E67E22] border border-[#FFE4CC]"
                  }`}>
                    <span className="text-[10px] leading-tight font-sans">दिनांक</span>
                    <span className="text-base font-extrabold leading-none">{dayStr}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm truncate ${isSelectedDay ? "text-[#8E441E]" : "text-[#3D3228]"}`}>{fest.name}</p>
                    <p className="text-xs text-[#A69382] italic mt-0.5 truncate">{fest.tithi}</p>
                    <span className="inline-block mt-1 text-[9px] px-2 py-0.5 rounded-full bg-[#FDF8F2] text-[#8E441E] font-bold">
                      ऋतु: {fest.ritu}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="pt-4 border-t border-[#E8DCCB] text-[#A69382] text-center text-[10px] font-sans font-bold uppercase tracking-wider">
          प्रमाणित हिंदू विक्रम संवत पंचांग ज्योतिष गणना
        </div>
      </div>
    </div>
  );
}
