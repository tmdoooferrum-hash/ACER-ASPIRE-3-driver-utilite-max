import React from 'react';
import { Terminal } from 'lucide-react';
import { SystemSpec, Driver } from '../types';

interface SystemSpecsProps {
  specs: SystemSpec[];
  drivers: Driver[];
}

export const SystemSpecs: React.FC<SystemSpecsProps> = ({ specs, drivers }) => {
  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-2xl overflow-hidden">
      <div className="bg-[#1F2937]/50 px-5 py-4 border-b border-[#1F2937] flex items-center justify-between">
        <h3 className="text-sm font-bold tracking-widest text-white uppercase flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#F27D26]" /> Спецификации системы
        </h3>
      </div>
      <div className="p-5 space-y-4">
        {specs.map((spec, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="mt-0.5 p-1.5 bg-[#080809] border border-[#1F2937] rounded-lg text-[#9CA3AF]">
              {spec.icon}
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#4B5563] uppercase tracking-wider">{spec.label}</p>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">{spec.value}</p>
            </div>
          </div>
        ))}
        <div className="pt-4 mt-4 border-t border-[#1F2937]">
          <h4 className="text-[10px] font-bold text-[#4B5563] uppercase tracking-wider mb-3">Текущие версии драйверов</h4>
          <div className="space-y-2">
            {drivers.map(d => (
              <div key={d.id} className="flex justify-between items-center text-[10px]">
                <span className="text-[#9CA3AF]">{d.name}</span>
                <span className="text-white font-mono bg-[#080809] px-1.5 py-0.5 rounded border border-[#1F2937]">{d.installedVersion || 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="pt-4 mt-4 border-t border-[#1F2937]">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
            <span className="text-[#4B5563]">Статус BIOS</span>
            <span className="text-green-500">Актуально (v1.12)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
