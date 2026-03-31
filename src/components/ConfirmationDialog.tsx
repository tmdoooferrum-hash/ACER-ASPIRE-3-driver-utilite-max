import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, AlertTriangle, ChevronRight } from 'lucide-react';
import { Driver } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedDrivers: Driver[];
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  selectedDrivers 
}) => {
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
            className="relative w-full max-w-md bg-[#111827] border border-[#1F2937] rounded-3xl p-8 shadow-2xl"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-[#4B5563] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-[#F27D26]/10 rounded-2xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-[#F27D26]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Подтверждение</h3>
                <p className="text-xs text-[#9CA3AF] uppercase tracking-widest">Пакетная установка</p>
              </div>
            </div>

            <div className="space-y-3 mb-8 max-h-48 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#1F2937]">
              <p className="text-sm text-[#9CA3AF] mb-2">Будут установлены следующие компоненты:</p>
              {selectedDrivers.map(d => (
                <div key={d.id} className="flex items-center gap-3 p-3 bg-[#080809] border border-[#1F2937] rounded-xl">
                  <div className="text-[#F27D26]">{CATEGORY_ICONS[d.category]}</div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-white">{d.name}</p>
                    <p className="text-[10px] text-[#4B5563] uppercase">{d.version}</p>
                  </div>
                  <ChevronRight className="w-3 h-3 text-[#374151]" />
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={onClose}
                className="flex-1 py-4 bg-[#1F2937] text-white font-bold rounded-xl hover:bg-[#374151] transition-all"
              >
                ОТМЕНА
              </button>
              <button 
                onClick={onConfirm}
                className="flex-1 py-4 bg-[#F27D26] text-black font-bold rounded-xl hover:bg-[#FF8C37] transition-all shadow-[0_0_20px_rgba(242,125,38,0.3)]"
              >
                ПРОДОЛЖИТЬ
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
