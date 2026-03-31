import React from 'react';
import { cn } from '../lib/utils';

interface SystemLogProps {
  logs: string[];
}

export const SystemLog: React.FC<SystemLogProps> = ({ logs }) => {
  return (
    <div className="bg-[#0D0D0E] border border-[#1F2937] rounded-2xl overflow-hidden flex flex-col h-[400px]">
      <div className="bg-[#111827] px-4 py-3 border-b border-[#1F2937] flex items-center justify-between">
        <span className="text-xs font-bold tracking-widest text-[#9CA3AF] uppercase">Системный журнал</span>
      </div>
      <div className="flex-1 p-4 font-mono text-[11px] overflow-y-auto space-y-2">
        {logs.map((log, i) => (
          <div key={i} className={cn("border-l-2 pl-3 py-0.5", log.includes('Успех') || log.includes('Готово') ? "border-green-500 text-green-400" : "border-[#1F2937] text-[#9CA3AF]")}>
            {log}
          </div>
        ))}
      </div>
    </div>
  );
};
