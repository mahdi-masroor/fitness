import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';
import { Home, Award, BarChart2, User } from 'lucide-react';

// ==========================================
// کامپوننت‌های فرعی (منو و نمودار)
// ==========================================
function BottomNav({ activeTab, setActiveTab }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md shadow-lg border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50 max-w-md mx-auto">
      <button onClick={() => setActiveTab('home')} className={`p-2 transition-colors ${activeTab === 'home' ? 'text-brand' : 'text-gray-400'}`}>
        <Home size={24} />
      </button>
      <button onClick={() => setActiveTab('rewards')} className="p-2 text-gray-400">
        <Award size={24} />
      </button>
      <div className="absolute -top-6 left-1/2 -translate-x-1/2">
        <button className="bg-brand text-white w-14 h-14 rounded-full flex items-center justify-center font-bold text-sm shadow-lg shadow-brand/40 hover:bg-brand-dark transition-all transform active:scale-95">
          GO
        </button>
      </div>
      <button onClick={() => setActiveTab('stats')} className={`p-2 transition-colors ${activeTab === 'stats' ? 'text-brand' : 'text-gray-400'}`}>
        <BarChart2 size={24} />
      </button>
      <button onClick={() => setActiveTab('profile')} className="p-2 text-gray-400">
        <User size={24} />
      </button>
    </div>
  );
}

function ActivitiesScreen({ steps }) {
  const chartData = [
    { name: '09', value: 40, color: '#4A3AFF' },
    { name: '10', value: 60, color: '#FF7A00' },
    { name: '11', value: 35, color: '#4A3AFF' },
    { name: 'Today', value: Math.min(Math.round((steps / 10000) * 100), 100), color: '#4A3AFF' },
    { name: '13', value: 45, color: '#FF7A00' },
    { name: '14', value: 55, color: '#4A3AFF' },
  ];

  return (
    <div className="p-6 bg-slate-50 min-h-screen pb-24">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Activities</h1>
          <p className="text-gray-400 text-sm">Today</p>
        </div>
        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" className="w-10 h-10 rounded-full border-2 border-orange-400 object-cover" alt="Profile" />
      </div>
      <div className="mb-6">
        <p className="text-gray-400 text-sm font-medium">Steps</p>
        <h2 className="text-6xl font-black text-gray-900 my-1 tracking-tight">{steps.toLocaleString()}</h2>
      </div>
      <div className="h-48 w-full bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={4}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 11 }} />
            <Bar dataKey="value" radius={[2, 2, 2, 2]}>
              {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ==========================================
// کامپوننت اصلی با قابلیت اتصال به سنسور گوشی
// ==========================================
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [steps, setSteps] = useState(0); // شروع قدم‌ها از صفر
  const [isSensorActive, setIsSensorActive] = useState(false);

  useEffect(() => {
    let lastX = null, lastY = null, lastZ = null;
   const threshold = 4; // حساسیت بسیار بالا برای تشخیص کوچک‌ترین تکان‌ها // آستانه تشخیص حرکت گام (بسته به حساسیت گوشی قابل تنظیم است)

    function handleMotion(event) {
      const acceleration = event.accelerationIncludingGravity;
      if (!acceleration) return;

      let { x, y, z } = acceleration;
      if (lastX !== null) {
        // محاسبه میزان تغییر حرکت در سه محور
        let deltaX = Math.abs(lastX - x);
        let deltaY = Math.abs(lastY - y);
        let deltaZ = Math.abs(lastZ - z);

        // اگر تکان ناگهانی شدیدتر از حد مجاز بود، یعنی یک قدم برداشته شده
        if ((deltaX > threshold && deltaY > threshold) || (deltaY > threshold && deltaZ > threshold)) {
          setSteps((prevSteps) => prevSteps + 1);
        }
      }

      lastX = x;
      lastY = y;
      lastZ = z;
    }

    if (isSensorActive) {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isSensorActive]);

  // درخواست دسترسی به سنسور (مخصوصاً در آیفون/iOS نیاز به اجازه صریح کاربر دارد)
  const startStepCounting = () => {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then((permissionState) => {
          if (permissionState === 'granted') {
            setIsSensorActive(true);
          } else {
            alert('دسترسی به سنسور حرکت داده نشد!');
          }
        })
        .catch(console.error);
    } else {
      // برای اندروید معمولاً مستقیماً فعال می‌شود
      setIsSensorActive(true);
    }
  };

  const target = 10000;
  const percentage = Math.min((steps / target) * 100, 100);
  const strokeDashoffset = 251.2 - (251.2 * percentage) / 100;

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl overflow-x-hidden font-sans">
      {activeTab === 'home' && (
        <div className="p-6 pb-24">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">For today</h1>
              <p className="text-gray-400 text-sm">Good morning, Ann!</p>
            </div>
            <button 
              onClick={startStepCounting}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all ${isSensorActive ? 'bg-green-100 text-green-700' : 'bg-brand text-white shadow-md'}`}
            >
              {isSensorActive ? '🟢 سنسور فعال' : '🔗 اتصال به سنسور قدم'}
            </button>
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* کارت Walk متصل به سنسور */}
            <div className="bg-brand text-white p-5 rounded-3xl shadow-xl flex flex-col justify-between aspect-square relative overflow-hidden">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Walk</span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">👟</span>
              </div>
              <div className="relative flex items-center justify-center my-2">
                <svg className="w-28 h-28 transform -rotate-90">
                  <circle cx="56" cy="56" r="40" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="transparent" />
                  <circle cx="56" cy="56" r="40" stroke="white" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset={strokeDashoffset} strokeLinecap="round" />
                </svg>
                <div className="absolute text-center">
                  <p className="text-xl font-bold">{steps}</p>
                  <p className="text-[10px] opacity-70">steps</p>
                </div>
              </div>
            </div>
            
            {/* کارت آب */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <span className="font-bold text-gray-800 text-sm">Water 💧</span>
              <p className="text-2xl font-black text-gray-900">0.55 <span className="text-xs font-normal text-gray-400 block">liters</span></p>
            </div>

            {/* کارت کالری بر اساس قدم‌ها */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <span className="text-gray-800 font-bold text-sm">Calories 🔥</span>
              <div>
                {/* به طور میانگین هر قدم ۰.0۴ کالری می‌سوزاند */}
                <p className="text-xl font-black text-gray-900">{(steps * 0.04).toFixed(2)}</p>
                <p className="text-xs text-gray-400 font-medium">kcal</p>
              </div>
            </div>

            {/* کارت ضربان قلب */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 row-span-2 flex flex-col justify-between">
              <span className="text-gray-800 font-bold text-sm">Heart ❤️</span>
              <div className="my-4 h-12 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 100 40" fill="none"><path d="M0 20H30L35 5L40 35L45 15L50 25L55 20H100" stroke="#FF4A4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <p className="text-xl font-black text-gray-900">{isSensorActive ? 115 : 72} <span className="text-xs font-normal text-gray-400 block">bpm</span></p>
            </div>

            {/* کارت خواب */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <span className="text-gray-800 font-bold text-sm">Sleep 🛌</span>
              <p className="text-xl font-black text-gray-900">08:32 <span className="text-xs font-normal text-gray-400 block">hours</span></p>
            </div>

          </div>
        </div>
      )}

      {activeTab === 'stats' && <ActivitiesScreen steps={steps} />}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}