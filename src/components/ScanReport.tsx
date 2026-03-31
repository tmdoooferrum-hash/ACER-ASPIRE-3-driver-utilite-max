import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Terminal, AlertTriangle } from 'lucide-react';
import { Driver } from '../types';

interface ScanReportProps {
  isOpen: boolean;
  onClose: () => void;
  drivers: Driver[];
}

export const ScanReport: React.FC<ScanReportProps> = ({ isOpen, onClose, drivers }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-[#111827] border border-[#1F2937] rounded-3xl p-8 shadow-2xl"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-[#4B5563] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-[#F27D26]/10 rounded-2xl flex items-center justify-center">
                <Terminal className="w-6 h-6 text-[#F27D26]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white uppercase tracking-tight">Отчет о сканировании системы</h3>
                <p className="text-xs text-[#9CA3AF] uppercase tracking-widest">Результаты анализа оборудования</p>
              </div>
            </div>

            <div className="bg-[#080809] border border-[#1F2937] rounded-2xl overflow-hidden mb-6">
              <div className="max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#1F2937]">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#111827] text-[#4B5563] uppercase font-bold tracking-widest z-10">
                    <tr>
                      <th className="px-4 py-3">Компонент</th>
                      <th className="px-4 py-3">Категория</th>
                      <th className="px-4 py-3 text-right">Установленная версия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F2937]">
                    {drivers.map(d => (
                      <tr key={d.id} className="hover:bg-[#111827]/50 transition-colors">
                        <td className="px-4 py-3 font-bold text-white">{d.name}</td>
                        <td className="px-4 py-3 text-[#9CA3AF]">{d.category}</td>
                        <td className="px-4 py-3 text-right font-mono text-[#F27D26]">{d.installedVersion || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-[#F27D26]/5 border border-[#F27D26]/20 rounded-xl mb-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-[#F27D26]" />
                <p className="text-xs text-[#D1D5DB]">Найдено <strong>{drivers.length}</strong> устройств. Рекомендуется обновить <strong>{drivers.filter(d => d.status !== 'completed').length}</strong> драйверов.</p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="w-full py-4 bg-[#F27D26] text-black font-bold rounded-xl hover:bg-[#FF8C37] transition-all shadow-[0_0_20px_rgba(242,125,38,0.3)]"
            >
              ЗАКРЫТЬ ОТЧЕТ
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
