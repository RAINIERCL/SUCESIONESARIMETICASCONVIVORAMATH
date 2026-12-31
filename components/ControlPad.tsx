import React from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Direction } from '../types';

interface ControlPadProps {
  onDirectionChange: (dir: Direction) => void;
  disabled?: boolean;
}

const ControlPad: React.FC<ControlPadProps> = ({ onDirectionChange, disabled = false }) => {
  const btnClass =
    'flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-[0_2px_0_0_#CBD5E1] text-slate-700 hover:bg-slate-50 hover:text-brand-600 active:translate-y-[1px] active:shadow-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-40 disabled:pointer-events-none touch-manipulation';

  const handlePress = (e: React.PointerEvent, dir: Direction) => {
    e.preventDefault();
    if (!disabled) {
      onDirectionChange(dir);
    }
  };

  return (
    <div
      className="grid grid-cols-3 grid-rows-3 gap-1.5 w-[156px] select-none mx-auto"
      aria-label="Controles de dirección"
    >
      <div />
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover arriba"
        className={btnClass}
        onPointerDown={(e) => handlePress(e, 'UP')}
      >
        <ChevronUp className="w-5 h-5" strokeWidth={2.5} />
      </button>
      <div />

      <button
        type="button"
        disabled={disabled}
        aria-label="Mover izquierda"
        className={btnClass}
        onPointerDown={(e) => handlePress(e, 'LEFT')}
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={2.5} />
      </button>
      <div className="flex items-center justify-center">
        <div className="w-3 h-3 rounded-full bg-slate-200" aria-hidden="true" />
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover derecha"
        className={btnClass}
        onPointerDown={(e) => handlePress(e, 'RIGHT')}
      >
        <ChevronRight className="w-5 h-5" strokeWidth={2.5} />
      </button>

      <div />
      <button
        type="button"
        disabled={disabled}
        aria-label="Mover abajo"
        className={btnClass}
        onPointerDown={(e) => handlePress(e, 'DOWN')}
      >
        <ChevronDown className="w-5 h-5" strokeWidth={2.5} />
      </button>
      <div />
    </div>
  );
};

export default ControlPad;