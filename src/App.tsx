/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  RefreshCcw,
  ShieldCheck,
  Terminal,
  Search,
  Laptop,
  LogIn,
  LogOut,
  Database,
  Filter,
  Download,
  Square,
  Settings2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';
import { db, auth } from './firebase';
import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  query,
  orderBy
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';

import { Driver } from './types';
import { INITIAL_DRIVERS, SYSTEM_SPECS } from './constants';
import { DriverCard } from './components/DriverCard';
import { ScanReport } from './components/ScanReport';
import { ConfirmationDialog } from './components/ConfirmationDialog';
import { SystemSpecs } from './components/SystemSpecs';
import { SystemLog } from './components/SystemLog';

// Инициализация Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [detectedModel, setDetectedModel] = useState<string | null>("Acer Aspire 3 A315-42G");
  const [user, setUser] = useState<User | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showScanReport, setShowScanReport] = useState(false);
  const stopRef = useRef(false);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-20), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        addLog(`Авторизован как: ${u.email}`);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore listener
  useEffect(() => {
    if (!user) {
      setDrivers(INITIAL_DRIVERS);
      return;
    }

    const q = query(collection(db, 'drivers'), orderBy('category'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        if (user.email === "tmd.ooo.ferrum@gmail.com") {
          addLog("База данных пуста. Инициализация...");
          INITIAL_DRIVERS.forEach(async (d) => {
            await setDoc(doc(db, 'drivers', d.id), { ...d, lastChecked: new Date().toISOString() });
          });
        }
      } else {
        const fetchedDrivers = snapshot.docs.map(doc => ({
          ...doc.data() as Driver,
          id: doc.id,
          status: 'pending' as const,
          selected: true,
          progress: 0
        }));
        setDrivers(fetchedDrivers);
      }
    }, (error) => {
      console.error("Firestore Error: ", error);
      addLog(`Ошибка базы данных: ${error.message}`);
    });

    return () => unsubscribe();
  }, [user]);

  const login = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) {
      addLog("Ошибка входа.");
    }
  };

  const logout = () => signOut(auth);

  const syncWithOfficialSources = async () => {
    if (!user) {
      addLog("Необходима авторизация.");
      return;
    }
    
    setIsSyncing(true);
    addLog("Подключение к серверам Acer (https://www.acer.com)...");
    
    try {
      const prompt = `Найди последние доступные версии драйверов для ноутбука Acer Aspire 3 A315-42G на официальном сайте Acer (acer.com). 
      Верни список в формате JSON: [{"id": "chipset", "name": "...", "version": "...", "size": "...", "date": "...", "category": "...", "downloadUrl": "...", "fileName": "..."}]. 
      Используй категории: Чипсет, Видеокарта, Звук, Сеть (LAN), Беспроводная сеть, Bluetooth, Тачпад, BIOS/Firmware, Card Reader, Storage, Serial IO, Fingerprint, Camera.
      Убедись, что ссылки ведут на global-download.acer.com.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { 
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });

      const result = JSON.parse(response.text);
      
      if (Array.isArray(result)) {
        addLog(`Найдено ${result.length} драйверов. Обновление БД...`);
        for (const d of result) {
          await setDoc(doc(db, 'drivers', d.id), { 
            ...d, 
            lastChecked: new Date().toISOString() 
          }, { merge: true });
        }
        addLog("База данных актуализирована.");
      }
    } catch (e) {
      console.error(e);
      addLog("Ошибка синхронизации.");
    } finally {
      setIsSyncing(false);
    }
  };

  const scanDrivers = async () => {
    setIsScanning(true);
    setIsStopping(false);
    stopRef.current = false;
    setScanComplete(false);
    
    addLog("Инициализация сканера оборудования...");
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const subsystems = [
      { name: "BIOS и системная прошивка", delay: 1000 },
      { name: "Чипсет и системные устройства", delay: 1200 },
      { name: "Видеоадаптеры и мониторы", delay: 1500 },
      { name: "Звуковые, игровые и видеоустройства", delay: 1000 },
      { name: "Сетевые адаптеры (Ethernet/Wi-Fi)", delay: 1300 },
      { name: "Устройства ввода (HID/Тачпад)", delay: 800 },
      { name: "Контроллеры USB и Bluetooth", delay: 900 },
      { name: "Устройства чтения карт памяти", delay: 700 },
      { name: "Контроллеры хранения данных (SATA/NVMe)", delay: 850 },
      { name: "Камеры и устройства обработки изображений", delay: 600 },
      { name: "Биометрические устройства (Fingerprint)", delay: 500 }
    ];

    for (const sub of subsystems) {
      if (stopRef.current) break;
      addLog(`Сканирование: ${sub.name}...`);
      await new Promise(resolve => setTimeout(resolve, sub.delay));
    }

    if (stopRef.current) {
      setIsScanning(false);
      return;
    }

    addLog("Анализ версий установленного ПО...");
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate finding versions
    drivers.forEach(d => {
      addLog(`Обнаружен: ${d.name} (v.${d.installedVersion || 'unknown'})`);
    });

    setScanComplete(true);
    setShowScanReport(true);
    addLog(`Сканирование завершено. Найдено ${drivers.length} устройств.`);
    setIsScanning(false);
  };

  const stopProcess = () => {
    setIsStopping(true);
    stopRef.current = true;
    addLog("!!! ОСТАНОВКА ПРОЦЕССА.");
    setTimeout(() => {
      setIsScanning(false);
      setInstalling(false);
      setIsStopping(false);
      addLog("Процесс завершен.");
    }, 1000);
  };

  const toggleDriverSelection = (id: string) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, selected: !d.selected } : d));
  };

  const startInstallation = () => {
    const selectedCount = drivers.filter(d => d.selected && d.status !== 'completed').length;
    if (selectedCount === 0) {
      addLog("Драйверы не выбраны.");
      return;
    }
    setShowConfirm(true);
  };

  const installSelected = async () => {
    setShowConfirm(false);
    const selectedDrivers = drivers.filter(d => d.selected && d.status !== 'completed');
    
    setInstalling(true);
    setIsStopping(false);
    stopRef.current = false;

    for (const driver of selectedDrivers) {
      if (stopRef.current) break;
      
      try {
        // Reset error state if retrying
        setDrivers(prev => prev.map(d => d.id === driver.id ? { 
          ...d, 
          status: 'downloading', 
          progress: 0, 
          downloadProgress: 0,
          installProgress: 0,
          error: undefined 
        } : d));
        addLog(`Загрузка с ${driver.downloadUrl || 'сервера Acer'}...`);
        
        for (let p = 0; p <= 100; p += 5) {
          if (stopRef.current) break;
          
          // Simulate a random download error (5% chance)
          if (Math.random() < 0.05 && p > 20) {
            throw new Error("Ошибка соединения с сервером Acer (Timeout)");
          }

          // Calculate speed and ETA
          const speedVal = (Math.random() * 5 + 2);
          const speed = speedVal.toFixed(1) + " МБ/с";
          const remainingPercent = 100 - p;
          const totalSizeMB = parseFloat(driver.size.replace(/[^\d.]/g, '')) || 50;
          const remainingSizeMB = (totalSizeMB * remainingPercent) / 100;
          const etaSeconds = Math.ceil(remainingSizeMB / speedVal);
          const eta = etaSeconds > 60 
            ? `${Math.floor(etaSeconds / 60)}м ${etaSeconds % 60}с` 
            : `${etaSeconds}с`;

          setDrivers(prev => prev.map(d => d.id === driver.id ? { 
            ...d, 
            progress: p / 2, 
            downloadProgress: p, 
            speed, 
            eta,
            subStatus: p < 100 ? 'Загрузка данных...' : 'Загрузка завершена'
          } : d));
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        if (stopRef.current) break;
        
        // Install simulation
        setDrivers(prev => prev.map(d => d.id === driver.id ? { 
          ...d, 
          status: 'installing', 
          progress: 50, 
          downloadProgress: 100,
          subStatus: 'Подготовка к установке...'
        } : d));
        addLog(`Запуск инсталлятора: ${driver.fileName || 'Setup.exe'}`);
        
        const installSteps = [
          'Распаковка архива...',
          'Проверка совместимости...',
          'Создание точки восстановления...',
          'Копирование файлов...',
          'Обновление реестра...',
          'Завершение установки...'
        ];

        for (let p = 0; p <= 100; p += 10) {
          if (stopRef.current) break;

          // Simulate a random installation error (5% chance)
          if (Math.random() < 0.05 && p > 40) {
            throw new Error("Не удалось проверить цифровую подпись драйвера");
          }

          const stepIndex = Math.min(Math.floor(p / 20), installSteps.length - 1);
          const subStatus = installSteps[stepIndex];

          setDrivers(prev => prev.map(d => d.id === driver.id ? { 
            ...d, 
            progress: 50 + (p / 2), 
            installProgress: p,
            subStatus
          } : d));
          await new Promise(resolve => setTimeout(resolve, 400));
        }
        
        if (stopRef.current) break;
        
        setDrivers(prev => prev.map(d => d.id === driver.id ? { 
          ...d, 
          status: 'completed', 
          progress: 100,
          downloadProgress: 100,
          installProgress: 100,
          subStatus: 'Успешно установлено',
          previousVersion: "v." + (parseFloat(d.version) - 0.1).toFixed(2)
        } : d));
        addLog(`Готово: ${driver.name}`);
      } catch (e: any) {
        const errorMsg = e.message || "Неизвестная ошибка";
        setDrivers(prev => prev.map(d => d.id === driver.id ? { ...d, status: 'error', error: errorMsg } : d));
        addLog(`ОШИБКА: ${driver.name} - ${errorMsg}`);
      }
    }

    setInstalling(false);
    if (!stopRef.current) addLog("Обновление завершено.");
  };

  const retryDriver = (id: string) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, status: 'pending', selected: true, error: undefined } : d));
    // We don't call installSelected directly here to allow batching, 
    // but the user can now click "Update All" again.
    addLog(`Подготовка к повторной установке: ${drivers.find(d => d.id === id)?.name}`);
  };

  const rollbackDriver = async (id: string) => {
    const driver = drivers.find(d => d.id === id);
    if (!driver || !driver.previousVersion) return;

    addLog(`Откат драйвера: ${driver.name}...`);
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, status: 'installing', progress: 0 } : d));
    
    for (let p = 0; p <= 100; p += 25) {
      setDrivers(prev => prev.map(d => d.id === id ? { ...d, progress: p } : d));
      await new Promise(resolve => setTimeout(resolve, 400));
    }

    setDrivers(prev => prev.map(d => d.id === id ? { 
      ...d, 
      status: 'completed', 
      version: d.previousVersion!, 
      previousVersion: undefined,
      progress: 100 
    } : d));
    addLog(`Драйвер ${driver.name} успешно откачен.`);
  };

  const categories = Array.from(new Set(drivers.map(d => d.category)));
  const filteredDrivers = filterCategory 
    ? drivers.filter(d => d.category === filterCategory)
    : drivers;

  const allSelected = filteredDrivers.length > 0 && filteredDrivers.every(d => d.selected);

  const toggleSelectAll = () => {
    const targetIds = new Set(filteredDrivers.map(d => d.id));
    setDrivers(prev => prev.map(d => 
      targetIds.has(d.id) ? { ...d, selected: !allSelected } : d
    ));
  };

  return (
    <div className="min-h-screen bg-[#080809] text-[#D1D5DB] font-sans p-4 md:p-8">
      {/* Auth & Sync Bar */}
      <div className="max-w-6xl mx-auto mb-6 flex justify-between items-center bg-[#111827] p-4 rounded-xl border border-[#1F2937]">
        <div className="flex items-center gap-4">
          <Database className="w-5 h-5 text-[#F27D26]" />
          <span className="text-sm font-medium">База данных драйверов</span>
          {drivers.length > 0 && (
            <span className="text-xs text-[#9CA3AF]">
              Обновлено: {drivers[0].lastChecked ? new Date(drivers[0].lastChecked).toLocaleDateString() : 'Никогда'}
            </span>
          )}
        </div>
        <div className="flex gap-3">
          {user ? (
            <>
              <button 
                onClick={syncWithOfficialSources}
                disabled={isSyncing}
                className="flex items-center gap-2 px-4 py-2 bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/20 rounded-lg text-sm hover:bg-[#F27D26]/20 transition-all disabled:opacity-50"
              >
                <RefreshCcw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
                {isSyncing ? "Синхронизация..." : "Синхронизировать"}
              </button>
              <button onClick={logout} className="flex items-center gap-2 px-4 py-2 bg-[#374151] text-white rounded-lg text-sm hover:bg-[#4B5563] transition-all">
                <LogOut className="w-4 h-4" /> Выйти
              </button>
            </>
          ) : (
            <button onClick={login} className="flex items-center gap-2 px-4 py-2 bg-[#F27D26] text-black font-bold rounded-lg text-sm hover:bg-[#FF8C37] transition-all">
              <LogIn className="w-4 h-4" /> Войти
            </button>
          )}
        </div>
      </div>

      <header className="max-w-6xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#1F2937] pb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#111827] border border-[#374151] rounded-2xl flex items-center justify-center shadow-2xl">
            <Laptop className="w-8 h-8 text-[#F27D26]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white uppercase flex items-center gap-3">
              Acer Aspire 3
              <span className="text-[10px] bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/30 px-2 py-0.5 rounded-full font-bold tracking-widest">
                OFFICIAL SOURCE: ACER.COM
              </span>
            </h1>
            <p className="text-[#9CA3AF] text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              Центр управления драйверами A315-42G
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          {!scanComplete ? (
            <button 
              onClick={scanDrivers}
              disabled={isScanning}
              className="px-8 py-4 bg-white text-black font-bold rounded-xl transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-2"
            >
              {isScanning ? <RefreshCcw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              {isScanning ? "СКАНИРОВАНИЕ..." : "НАЧАТЬ ПРОВЕРКУ"}
            </button>
          ) : (
            <div className="flex gap-3">
              <button 
                onClick={startInstallation}
                disabled={installing}
                className="px-8 py-4 bg-[#F27D26] text-black font-bold rounded-xl transition-all hover:bg-[#FF8C37] flex items-center gap-2 shadow-[0_0_20px_rgba(242,125,38,0.3)]"
              >
                <Download className={cn("w-5 h-5", installing && "animate-bounce")} />
                {installing ? "УСТАНОВКА..." : "ОБНОВИТЬ ВСЕ"}
              </button>
              <button onClick={() => { setScanComplete(false); setFilterCategory(null); setShowScanReport(false); }} className="p-4 bg-[#111827] border border-[#374151] text-white rounded-xl hover:bg-[#1F2937]">
                <RefreshCcw className="w-5 h-5" />
              </button>
              {scanComplete && (
                <button 
                  onClick={() => setShowScanReport(true)}
                  className="px-6 py-4 bg-[#111827] border border-[#374151] text-white font-bold rounded-xl hover:bg-[#1F2937] flex items-center gap-2"
                >
                  <Terminal className="w-5 h-5 text-[#F27D26]" />
                  ОТЧЕТ
                </button>
              )}
            </div>
          )}
          {(isScanning || installing) && (
            <button onClick={stopProcess} disabled={isStopping} className="px-6 py-4 bg-red-900/20 text-red-500 border border-red-500/30 font-bold rounded-xl hover:bg-red-900/40 flex items-center gap-2">
              <Square className="w-5 h-5 fill-current" /> СТОП
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <div className="flex items-center gap-2 text-[#9CA3AF] mr-2">
              <Filter className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Фильтр:</span>
            </div>
            <button 
              onClick={() => setFilterCategory(null)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                filterCategory === null ? "bg-[#F27D26] text-black border-[#F27D26]" : "bg-[#111827] text-[#9CA3AF] border-[#1F2937] hover:border-[#F27D26]/50"
              )}
            >
              Все
            </button>
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                  filterCategory === cat ? "bg-[#F27D26] text-black border-[#F27D26]" : "bg-[#111827] text-[#9CA3AF] border-[#1F2937] hover:border-[#F27D26]/50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2 italic">
              <Settings2 className="w-5 h-5 text-[#F27D26]" /> Доступные компоненты
            </h2>
            {scanComplete && filteredDrivers.length > 0 && (
              <button 
                onClick={toggleSelectAll}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#111827] border border-[#1F2937] rounded-lg text-xs font-bold hover:border-[#F27D26]/50 transition-all"
              >
                <div className={cn(
                  "w-4 h-4 rounded border transition-all flex items-center justify-center",
                  allSelected ? "bg-[#F27D26] border-[#F27D26]" : "border-[#374151]"
                )}>
                  {allSelected && <CheckCircle2 className="w-3 h-3 text-black" />}
                </div>
                <span className={allSelected ? "text-[#F27D26]" : "text-[#9CA3AF]"}>
                  {allSelected ? "Снять выделение" : "Выбрать все"}
                </span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredDrivers.map((driver) => (
                <DriverCard 
                  key={driver.id}
                  driver={driver}
                  toggleDriverSelection={toggleDriverSelection}
                  rollbackDriver={rollbackDriver}
                  retryDriver={retryDriver}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-6">
          {/* Driver Health Summary */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Статус драйверов</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#080809] p-3 rounded-xl border border-[#1F2937]">
                <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-tight">Актуально</p>
                <p className="text-xl font-bold text-green-500">
                  {drivers.filter(d => d.status === 'completed').length}
                </p>
              </div>
              <div className="bg-[#080809] p-3 rounded-xl border border-[#1F2937]">
                <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-tight">Требует обновления</p>
                <p className="text-xl font-bold text-[#F27D26]">
                  {drivers.filter(d => d.status !== 'completed').length}
                </p>
              </div>
            </div>
          </div>

          {/* System Health Summary */}
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-[#1F2937] flex items-center justify-center">
                <span className="text-xl font-bold text-white">94%</span>
              </div>
              <svg className="absolute inset-0 w-16 h-16 -rotate-90">
                <circle 
                  cx="32" cy="32" r="28" 
                  fill="transparent" 
                  stroke="#F27D26" 
                  strokeWidth="4" 
                  strokeDasharray="175.9" 
                  strokeDashoffset={175.9 * (1 - 0.94)}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Состояние системы</h3>
              <p className="text-xs text-green-500 font-medium">Оптимальное</p>
              <p className="text-[10px] text-[#4B5563] mt-1">Все критические драйверы актуальны</p>
            </div>
          </div>

          {/* System Specifications Section */}
          <SystemSpecs specs={SYSTEM_SPECS} drivers={drivers} />

          {/* System Log Section */}
          <SystemLog logs={logs} />
        </div>
      </main>

      {/* Scan Report Modal */}
      <ScanReport 
        isOpen={showScanReport} 
        onClose={() => setShowScanReport(false)} 
        drivers={drivers} 
      />

      {/* Confirmation Dialog */}
      <ConfirmationDialog 
        isOpen={showConfirm} 
        onClose={() => setShowConfirm(false)} 
        onConfirm={installSelected} 
        selectedDrivers={drivers.filter(d => d.selected && d.status !== 'completed')} 
      />
    </div>
  );
}
