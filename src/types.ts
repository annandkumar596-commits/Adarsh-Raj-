export interface PanchangData {
  samvat: string;
  ayanam: string;
  ritu: string;
  hindiMonth: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  rahukaal: string;
  brahma_muhurat: string;
  abhijit_muhurat: string;
  festivals: string[];
}

export interface HoroscopeData {
  general: string;
  career: string;
  love: string;
  health: string;
  lucky_number: number;
  lucky_color: string;
  remedy: string;
}

export interface Festival {
  date: string;
  name: string;
  tithi: string;
  ritu: string;
  type: string; // 'प्रमुख' | 'धार्मिक' | 'राष्ट्रीय'
}

export interface Muhurat {
  date: string;
  day: string;
  hindiDate: string;
  timings: string;
  nakshatra: string;
  significance: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  gender: string;
  rashi: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  remindersEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SavedKundli {
  id: string;
  userId: string;
  boyName: string;
  boyRashi: string;
  boyNakshatra?: string;
  girlName: string;
  girlRashi: string;
  girlNakshatra?: string;
  matchScore: number;
  matchReport: string;
  createdAt: string;
}
