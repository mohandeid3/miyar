"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { CloudSun, Wind, Droplets, Thermometer, MapPin } from "lucide-react";

interface Governorate {
  name: string;
  lat: number;
  lon: number;
}

const GOVERNORATES: Governorate[] = [
  { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
  { name: "طنطا (الدلتا)", lat: 30.7865, lon: 31.0004 },
  { name: "أسيوط (الصعيد)", lat: 27.1783, lon: 31.1859 },
  { name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
  { name: "الزقازيق (الشرقية)", lat: 30.5877, lon: 31.502 },
];

interface WeatherData {
  temperature: number;
  windSpeed: number;
  humidity: number;
  dailyMax: number[];
  dailyMin: number[];
  dailyDates: string[];
}

export default function WeatherPage() {
  const [selectedGov, setSelectedGov] = useState<Governorate>(GOVERNORATES[0]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${selectedGov.lat}&longitude=${selectedGov.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=Africa%2FCairo&forecast_days=5`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setWeather({
          temperature: Math.round(data.current?.temperature_2m ?? 24),
          windSpeed: Math.round(data.current?.wind_speed_10m ?? 12),
          humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
          dailyMax: data.daily?.temperature_2m_max ?? [],
          dailyMin: data.daily?.temperature_2m_min ?? [],
          dailyDates: data.daily?.time ?? [],
        });
      })
      .catch(() => {
        if (!active) return;
        setWeather(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedGov]);

  function getAgriAdvice(w: WeatherData) {
    if (w.windSpeed > 20) {
      return "الرياح نشطة اليوم — يُنصح بتأجيل الرش الورقي والمبيدات لتجنب انجراف الرذاذ.";
    }
    if (w.temperature > 33) {
      return "درجة الحرارة مرتفعة — يُفضل الري في الصباح الباكر أو بعد الغروب لتقليل البخر.";
    }
    return "الأجواء مناسبة اليوم لعمليات الري والتسميد والرش الوقائي.";
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EB]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1F241D]">
              الطقس الزراعي
            </h1>
            <p className="mt-1 text-sm text-[#5C6454]">
              توقعات الطقس وإرشادات الري والرش حسب موقع مزرعتك
            </p>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#3B4D2B]" />
            <select
              value={selectedGov.name}
              onChange={(e) => {
                const found = GOVERNORATES.find(
                  (g) => g.name === e.target.value
                );
                if (found) setSelectedGov(found);
              }}
              className="rounded-lg border border-[#C9C2B2] bg-white px-3 py-2 text-sm font-semibold text-[#1F241D] focus:border-[#3B4D2B] focus:outline-none"
            >
              {GOVERNORATES.map((gov) => (
                <option key={gov.name} value={gov.name}>
                  {gov.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-12 text-center text-sm text-[#5C6454]">
            جاري تحميل بيانات الطقس...
          </div>
        ) : !weather ? (
          <div className="rounded-xl border border-[#E2DDD2] bg-white p-12 text-center text-sm text-[#5C6454]">
            تعذر جلب بيانات الطقس حالياً.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Current Weather */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6454]">
                  <Thermometer className="h-4 w-4 text-[#3B4D2B]" />
                  <span>درجة الحرارة الحالية</span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#1F241D]">
                  {weather.temperature}°م
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6454]">
                  <Droplets className="h-4 w-4 text-[#3B4D2B]" />
                  <span>الرطوبة النسبية</span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#1F241D]">
                  {weather.humidity}%
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6454]">
                  <Wind className="h-4 w-4 text-[#3B4D2B]" />
                  <span>سرعة الرياح</span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#1F241D]">
                  {weather.windSpeed} كم/س
                </p>
              </div>
            </div>

            {/* Agricultural Advice */}
            <div className="flex items-start gap-3 rounded-xl border border-[#C9C2B2] bg-[#EAE5DA] p-5">
              <CloudSun className="h-6 w-6 shrink-0 text-[#3B4D2B]" />
              <div>
                <h2 className="font-bold text-[#1F241D]">
                  توصية معيار الميدانية لليوم
                </h2>
                <p className="mt-1 text-sm text-[#5C6454]">
                  {getAgriAdvice(weather)}
                </p>
              </div>
            </div>

            {/* 5-Day Forecast */}
            <div className="rounded-xl border border-[#E2DDD2] bg-white p-5">
              <h2 className="mb-4 text-base font-bold text-[#1F241D]">
                توقعات الـ 5 أيام القادمة
              </h2>
              <div className="grid gap-3 sm:grid-cols-5">
                {weather.dailyDates.map((date, idx) => (
                  <div
                    key={date}
                    className="rounded-lg border border-[#E2DDD2] bg-[#F5F2EB] p-3 text-center"
                  >
                    <p className="text-xs font-semibold text-[#5C6454]">
                      {date}
                    </p>
                    <p className="mt-2 text-base font-extrabold text-[#1F241D]">
                      {Math.round(weather.dailyMax[idx])}°
                    </p>
                    <p className="text-xs text-[#5C6454]">
                      الصغرى {Math.round(weather.dailyMin[idx])}°
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
