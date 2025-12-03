import { useState, useEffect } from 'react';
import { Avatar } from './components/Avatar';
import { HealthStats } from './components/HealthStats';
import { MedicineGame } from './components/MedicineGame';
import { Kitchen } from './components/Kitchen';
import { BarcodeScanner } from './components/BarcodeScanner';
import { Heart, Syringe, UtensilsCrossed, Camera, Home } from 'lucide-react';

type Screen = 'home' | 'medicine' | 'kitchen' | 'scanner';

interface AvatarState {
  happiness: number;
  glucoseLevel: number;
  insulinLevel: number;
  lastFed: number;
  lastMedicine: number;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [avatarState, setAvatarState] = useState<AvatarState>(() => {
    const saved = localStorage.getItem('avatarState');
    return saved ? JSON.parse(saved) : {
      happiness: 80,
      glucoseLevel: 120,
      insulinLevel: 50,
      lastFed: Date.now(),
      lastMedicine: Date.now()
    };
  });

  useEffect(() => {
    localStorage.setItem('avatarState', JSON.stringify(avatarState));
  }, [avatarState]);

  // Simulate glucose/insulin changes over time
  useEffect(() => {
    const interval = setInterval(() => {
      setAvatarState(prev => {
        const timeSinceLastMedicine = Date.now() - prev.lastMedicine;
        const timeSinceLastFed = Date.now() - prev.lastFed;
        
        let newGlucose = prev.glucoseLevel;
        let newInsulin = prev.insulinLevel;
        let newHappiness = prev.happiness;

        // Insulin naturally decreases over time
        if (timeSinceLastMedicine > 60000) { // After 1 minute
          newInsulin = Math.max(20, newInsulin - 0.5);
        }

        // Glucose increases if not managed
        if (timeSinceLastFed > 30000 && newInsulin < 40) {
          newGlucose = Math.min(200, newGlucose + 0.5);
        }

        // Happiness decreases if glucose is too high or too low
        if (newGlucose > 140 || newGlucose < 80) {
          newHappiness = Math.max(0, newHappiness - 0.2);
        } else if (newGlucose >= 80 && newGlucose <= 120) {
          newHappiness = Math.min(100, newHappiness + 0.1);
        }

        return {
          ...prev,
          glucoseLevel: newGlucose,
          insulinLevel: newInsulin,
          happiness: newHappiness
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleFeed = (foodItem: { name: string; carbs: number; sugar: number }) => {
    setAvatarState(prev => ({
      ...prev,
      glucoseLevel: Math.min(200, prev.glucoseLevel + foodItem.sugar * 2),
      happiness: Math.min(100, prev.happiness + 10),
      lastFed: Date.now()
    }));
  };

  const handleMedicineApplied = () => {
    setAvatarState(prev => ({
      ...prev,
      insulinLevel: Math.min(100, prev.insulinLevel + 30),
      glucoseLevel: Math.max(70, prev.glucoseLevel - 15),
      lastMedicine: Date.now()
    }));
  };

  return (
    <div className="h-screen bg-gradient-to-b from-sky-200 via-purple-200 to-pink-200 overflow-hidden">
      <div className="max-w-7xl h-full mx-auto lg:max-w-5xl md:max-w-3xl bg-white/80 backdrop-blur-sm shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-2 md:p-3 shadow-lg flex-shrink-0">
          <h1 className="text-center text-lg md:text-2xl">My Diabetes Buddy 🌟</h1>
        </div>

        {/* Main Content - fills remaining space */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {currentScreen === 'home' && (
            <div className="h-full p-2 md:p-4 flex flex-col">
              <div className="max-w-4xl mx-auto w-full flex-1 grid lg:grid-cols-2 gap-2 md:gap-4 content-center">
                <div className="lg:col-span-2">
                  <Avatar happiness={avatarState.happiness} glucoseLevel={avatarState.glucoseLevel} />
                </div>
                <div className="lg:col-span-2">
                  <HealthStats 
                    glucoseLevel={avatarState.glucoseLevel}
                    insulinLevel={avatarState.insulinLevel}
                  />
                </div>
                <div className="lg:col-span-2 bg-yellow-100 border-2 border-yellow-400 rounded-lg p-2 md:p-3">
                  <p className="text-center text-yellow-800 text-xs md:text-sm">
                    💡 Keep your buddy happy by maintaining healthy glucose levels!
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentScreen === 'medicine' && (
            <MedicineGame onComplete={handleMedicineApplied} />
          )}

          {currentScreen === 'kitchen' && (
            <Kitchen onFeed={handleFeed} />
          )}

          {currentScreen === 'scanner' && (
            <BarcodeScanner />
          )}
        </div>

        {/* Bottom Navigation - fixed height */}
        <div className="bg-white border-t-4 border-purple-300 shadow-lg flex-shrink-0">
          <div className="grid grid-cols-4 gap-1 md:gap-2 p-1 md:p-2">
            <button
              onClick={() => setCurrentScreen('home')}
              className={`flex flex-col items-center gap-0.5 p-2 md:p-3 rounded-xl transition-all ${
                currentScreen === 'home'
                  ? 'bg-purple-500 text-white scale-105'
                  : 'bg-purple-100 text-purple-600 hover:bg-purple-200'
              }`}
            >
              <Home className="w-5 h-5 md:w-6 md:h-6" />
              <span className="text-[10px] md:text-xs">Home</span>
            </button>

            <button
              onClick={() => setCurrentScreen('medicine')}
              className={`flex flex-col items-center gap-0.5 p-2 md:p-3 rounded-xl transition-all ${
                currentScreen === 'medicine'
                  ? 'bg-blue-500 text-white scale-105'
                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
              }`}
            >
              <Syringe className="w-5 h-5 md:w-6 md:h-6" />
              <span className="text-[10px] md:text-xs">Medicine</span>
            </button>

            <button
              onClick={() => setCurrentScreen('kitchen')}
              className={`flex flex-col items-center gap-0.5 p-2 md:p-3 rounded-xl transition-all ${
                currentScreen === 'kitchen'
                  ? 'bg-green-500 text-white scale-105'
                  : 'bg-green-100 text-green-600 hover:bg-green-200'
              }`}
            >
              <UtensilsCrossed className="w-5 h-5 md:w-6 md:h-6" />
              <span className="text-[10px] md:text-xs">Kitchen</span>
            </button>

            <button
              onClick={() => setCurrentScreen('scanner')}
              className={`flex flex-col items-center gap-0.5 p-2 md:p-3 rounded-xl transition-all ${
                currentScreen === 'scanner'
                  ? 'bg-orange-500 text-white scale-105'
                  : 'bg-orange-100 text-orange-600 hover:bg-orange-200'
              }`}
            >
              <Camera className="w-5 h-5 md:w-6 md:h-6" />
              <span className="text-[10px] md:text-xs">Scanner</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}