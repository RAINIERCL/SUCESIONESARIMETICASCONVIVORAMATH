import React, { useState } from 'react';
import { Play, Shield, Zap, Flame, Trophy, ChevronRight } from 'lucide-react';
import { Difficulty, PlayerProgress, SnakeSkin } from '../types';
import { DIFFICULTY_SETTINGS } from '../constants';
import { SNAKE_SKINS } from '../data/snakeSkins';
import { SnakePreview } from './CharactersModal';

interface ExplanationModalProps {
  initialDifficulty: Difficulty;
  highScore: number;
  selectedSkin: SnakeSkin;
  progress: PlayerProgress;
  onOpenCharacters: (tier: Difficulty) => void;
  onStart: (difficulty: Difficulty) => void;
}

const ExplanationModal: React.FC<ExplanationModalProps> = ({
  initialDifficulty,
  highScore,
  selectedSkin,
  progress,
  onOpenCharacters,
  onStart,
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(initialDifficulty);
  const currentConfig = DIFFICULTY_SETTINGS[selectedDifficulty];

  return (
    <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-[3px] flex items-center justify-center z-40 p-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] animate-vm-pop-in max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 mb-4">
          <p className="text-xs font-semibold text-brand-600 tracking-wide">
            Práctica de sucesiones
          </p>
          {highScore > 0 && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-amber-500" strokeWidth={2.2} />
              <span>Récord {highScore}</span>
            </div>
          )}
        </div>

        <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight leading-tight mb-2 [text-wrap:balance]">
          Resuelve rápido, acelera y desbloquea víboras
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-5">
          Evalúa la expresión para <span className="font-mono font-semibold text-slate-900">n</span>, mantén tu racha para multiplicar puntos y consigue los 30 personajes.
        </p>

        {/* Character Selector Trigger */}
        <button
          type="button"
          onClick={() => onOpenCharacters(selectedDifficulty)}
          className="w-full mb-5 px-3.5 py-3 rounded-xl bg-slate-50 hover:bg-slate-100/90 border border-slate-200/80 transition-colors flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <div className="flex items-center gap-3 min-w-0">
            <SnakePreview skin={selectedSkin} size="sm" />
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{selectedSkin.name}</p>
              <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                {progress.unlockedIds.length} de {SNAKE_SKINS.length} personajes
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-brand-700 flex items-center gap-0.5 shrink-0">
            <span>Cambiar</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>

        {/* Difficulty segmented control */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-700 mb-2">Nivel de dificultad</p>
          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70"
            role="radiogroup"
            aria-label="Seleccionar nivel de dificultad"
          >
            {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((level) => {
              const isSelected = selectedDifficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedDifficulty(level)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  {level === 'EASY' && <Shield className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2.2} />}
                  {level === 'MEDIUM' && <Zap className="w-3.5 h-3.5 text-brand-600" strokeWidth={2.2} />}
                  {level === 'HARD' && <Flame className="w-3.5 h-3.5 text-rose-600" strokeWidth={2.2} />}
                  <span>{DIFFICULTY_SETTINGS[level].label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            {currentConfig.description} <span className="text-slate-400">·</span> {currentConfig.range}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStart(selectedDifficulty)}
          className="w-full py-3.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-[0_3px_0_0_#1E3A8A] active:translate-y-[1px] active:shadow-[0_2px_0_0_#1E3A8A] transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-500"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Comenzar partida</span>
        </button>

        <p className="text-[11px] text-slate-400 text-center mt-4">
          Flechas, WASD o desliza <span className="mx-1">·</span> Escape o Espacio para pausar
        </p>
      </div>
    </div>
  );
};

export default ExplanationModal;