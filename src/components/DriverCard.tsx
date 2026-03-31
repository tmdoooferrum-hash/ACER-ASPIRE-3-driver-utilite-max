import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCcw,
  Undo2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Driver } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface DriverCardProps {
  driver: Driver;
  toggleSelectAll?: () => void;
  toggleDriverSelection: (id: string) => void;
  rollbackDriver: (id: string) => void;
  retryDriver: (id: string) => void;
}

export const DriverCard: React.FC<DriverCardProps> = ({ 
  driver, 
  toggleDriverSelection, 
  rollbackDriver, 
  retryDriver 
}) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group relative bg-[#111827] border border-[#1F2937] rounded-2xl overflow-hidden transition-all hover:border-[#F27D26]/30",
        driver.status === 'completed' && "border-green-500/20 bg-green-500/5",
        driver.status === 'error' && "border-red-500/20 bg-red-500/5"
      )}
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-[#1F2937] transition-all group-hover:scale-110",
              driver.status === 'completed' ? "bg-green-500/20 text-green-500 border-green-500/30" : "bg-[#080809] text-[#F27D26]"
            )}>
              {CATEGORY_ICONS[driver.category] || <RefreshCcw className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="font-bold text-white">{driver.name}</h3>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs font-mono text-[#4B5563] uppercase">{driver.category}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#4B5563] uppercase">Установлено:</span>
                  <span className="text-xs font-mono text-[#9CA3AF]">{driver.installedVersion || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#4B5563] uppercase">Доступно:</span>
                  <span className="text-xs font-mono text-[#F27D26]">v.{driver.version}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-mono text-[#9CA3AF]">{driver.size}</p>
              <p className="text-[10px] text-[#4B5563] uppercase">{driver.date}</p>
            </div>

            {driver.status === 'pending' ? (
              <button 
                onClick={() => toggleDriverSelection(driver.id)}
                className={cn("w-6 h-6 rounded-md border-2 transition-all flex items-center justify-center", driver.selected ? "bg-[#F27D26] border-[#F27D26]" : "border-[#374151]")}
              >
                {driver.selected && <CheckCircle2 className="w-4 h-4 text-black" />}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                {driver.status === 'completed' ? (
                  <div className="flex items-center gap-2">
                    {driver.previousVersion && (
                      <button 
                        onClick={() => rollbackDriver(driver.id)}
                        className="p-2 bg-[#F27D26]/10 text-[#F27D26] rounded-lg hover:bg-[#F27D26]/20 transition-all flex items-center gap-1 text-[10px] font-bold uppercase"
                        title="Откатить версию"
                      >
                        <Undo2 className="w-3 h-3" />
                        Откатить
                      </button>
                    )}
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                ) : driver.status === 'error' ? (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => retryDriver(driver.id)}
                      className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-all flex items-center gap-1 text-[10px] font-bold uppercase"
                      title="Повторить попытку"
                    >
                      <RefreshCcw className="w-3 h-3" />
                      Повторить
                    </button>
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                  </div>
                ) : (
                  <RefreshCcw className="w-5 h-5 text-[#F27D26] animate-spin" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {driver.status === 'error' && driver.error && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="text-[11px] text-red-400 font-medium">{driver.error}</span>
          </div>
        )}

        {/* Segmented Progress Bars */}
        {(driver.status === 'downloading' || driver.status === 'installing') && (
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-white uppercase tracking-tighter">Общий прогресс</p>
                <p className="text-[11px] text-[#F27D26] font-medium italic">{driver.subStatus}</p>
              </div>
              <span className="text-lg font-black text-white">{Math.round(driver.progress || 0)}%</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest">
                  <span className={cn(
                    driver.status === 'downloading' ? "text-[#F27D26]" : "text-green-500"
                  )}>
                    Загрузка
                  </span>
                  <span className="text-white">{(driver.downloadProgress || 0)}%</span>
                </div>
                <div className="h-1 bg-[#1F2937] rounded-full overflow-hidden">
                  <motion.div 
                    className={cn(
                      "h-full",
                      driver.status === 'downloading' ? "bg-[#F27D26]" : "bg-green-500"
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${driver.downloadProgress || 0}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                {driver.status === 'downloading' && (
                  <div className="flex justify-between text-[8px] font-mono text-[#4B5563]">
                    <span>{driver.speed}</span>
                    <span>{driver.eta}</span>
                  </div>
                )}
              </div>

              <div className={cn(
                "space-y-1.5 transition-opacity duration-300",
                driver.status === 'downloading' ? "opacity-30" : "opacity-100"
              )}>
                <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest">
                  <span className={cn(
                    driver.status === 'installing' ? "text-[#F27D26]" : "text-[#4B5563]"
                  )}>
                    Установка
                  </span>
                  <span className="text-white">{(driver.installProgress || 0)}%</span>
                </div>
                <div className="h-1 bg-[#1F2937] rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-[#F27D26]"
                    initial={{ width: 0 }}
                    animate={{ width: `${driver.installProgress || 0}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
