import React, { useState } from 'react';
import { Check, Lock, X, Shield, Zap, Flame } from 'lucide-react';
import { Difficulty, PlayerProgress, SnakeSkin } from '../types';
import { DIFFICULTY_SETTINGS } from '../constants';
import { SNAKE_SKINS, getUnlockProgress } from '../data/snakeSkins';
import { CharacterSegment } from './CharacterRenderer';

interface CharactersModalProps {
  initialTier: Difficulty;
  progress: PlayerProgress;
  onSelectSkin: (skinId: string) => void;
  onClose: () => void;
}

export const SnakePreview: React.FC<{ skin: SnakeSkin; locked?: boolean; size?: 'sm' | 'md' }> = ({
  skin,
  locked = false,
  size = 'md',
}) => {
  const seg = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const overlap = size === 'sm' ? '-ml-1' : '-ml-1.5';

  return (
    <div className="flex items-center shrink-0" aria-hidden="true">
      <div className={`${seg}`}>
        <CharacterSegment skin={skin} kind="tail" index={3} total={4} angleDeg={90} locked={locked} />
      </div>
      <div className={`${seg} ${overlap}`}>
        <CharacterSegment skin={skin} kind="body" index={2} total={4} angleDeg={90} locked={locked} />
      </div>
      <div className={`${seg} ${overlap}`}>
        <CharacterSegment skin={skin} kind="body" index={1} total={4} angleDeg={90} locked={locked} />
      </div>
      <div className={`${seg} ${overlap} relative z-10`}>
        <CharacterSegment skin={skin} kind="head" index={0} total={4} angleDeg={90} locked={locked} />
      </div>
    </div>
  );
};

const CharactersModal: React.FC<CharactersModalProps> = ({
  initialTier,
  progress,
  onSelectSkin,
  onClose,
}) => {
  const [activeTier, setActiveTier] = useState<Difficulty>(initialTier);
  const tierSkins = SNAKE_SKINS.filter((s) => s.tier === activeTier);
  const totalUnlocked = progress.unlockedIds.length;

  const getTierUnlockedCount = (tier: Difficulty) =>
    SNAKE_SKINS.filter((s) => s.tier === tier && progress.unlockedIds.includes(s.id)).length;

  return (
    <div
      className="fixed inset-0 bg-slate-900/45 backdrop-blur-[3px] flex items-center justify-center z-50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Colección de personajes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90dvh] flex flex-col shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)] animate-vm-pop-in overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              Colección <span className="mx-1 text-slate-300">·</span> {totalUnlocked} de{' '}
              {SNAKE_SKINS.length} desbloqueados
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Elige tu personaje
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar colección"
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tier Tabs */}
        <div className="px-5 sm:px-6 pt-4 pb-3 shrink-0">
          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70"
            role="tablist"
            aria-label="Filtrar personajes por dificultad"
          >
            {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((tier) => {
              const isSelected = activeTier === tier;
              const unlockedCount = getTierUnlockedCount(tier);
              return (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTier(tier)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 border border-transparent'
                  }`}
                >
                  {tier === 'EASY' && <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  {tier === 'MEDIUM' && <Zap className="w-3.5 h-3.5 text-brand-600 shrink-0" />}
                  {tier === 'HARD' && <Flame className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                  <span>{DIFFICULTY_SETTINGS[tier].label}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {unlockedCount}/10
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Showcase Grid */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tierSkins.map((skin) => {
              const status = getUnlockProgress(skin, progress);
              const isEquipped = progress.selectedSkinId === skin.id;
              const pct = Math.min(100, Math.round((status.current / status.target) * 100));

              return (
                <button
                  key={skin.id}
                  type="button"
                  disabled={!status.unlocked}
                  onClick={() => {
                    if (status.unlocked) {
                      onSelectSkin(skin.id);
                    }
                  }}
                  className={`text-left rounded-xl p-4 border transition-all flex flex-col gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    isEquipped
                      ? 'bg-brand-50/70 border-brand-500 shadow-sm'
                      : status.unlocked
                        ? 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80'
                        : 'bg-slate-50/80 border-slate-200/70 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          status.unlocked ? 'text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        {skin.name}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500 truncate">
                        {skin.subtitle} <span className="mx-1 text-slate-300">·</span>{' '}
                        {isEquipped
                          ? 'Equipado'
                          : status.unlocked
                            ? 'Listo para usar'
                            : skin.unlock.label}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isEquipped ? (
                        <span className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                        </span>
                      ) : !status.unlocked ? (
                        <Lock className="w-4 h-4 text-slate-400" />
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-[#F6F8FB] rounded-lg px-3 py-2 border border-slate-200/60">
                    <SnakePreview skin={skin} locked={!status.unlocked} />

                    {!status.unlocked && (
                      <div className="flex items-center gap-2 min-w-[82px]">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-slate-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                          {status.current}/{status.target}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharactersModal;
