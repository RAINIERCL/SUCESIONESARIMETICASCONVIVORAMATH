import React from 'react';
import { Direction, SnakeSkin } from '../types';

export type SegmentKind = 'head' | 'body' | 'tail';

export const directionToAngle = (direction: Direction): number => {
  switch (direction) {
    case 'UP':
      return 0;
    case 'RIGHT':
      return 90;
    case 'DOWN':
      return 180;
    case 'LEFT':
      return 270;
  }
};

export const vectorToAngle = (dx: number, dy: number, fallback: number): number => {
  if (dx === 0 && dy === -1) return 0;
  if (dx === 1 && dy === 0) return 90;
  if (dx === 0 && dy === 1) return 180;
  if (dx === -1 && dy === 0) return 270;
  return fallback;
};

interface CharacterSegmentProps {
  skin: SnakeSkin;
  kind: SegmentKind;
  index: number;
  total: number;
  angleDeg: number;
  locked?: boolean;
  className?: string;
}

const Eyes: React.FC<{
  y?: number;
  spread?: number;
  r?: number;
  pr?: number;
  eyeColor: string;
  pupilColor: string;
  angry?: boolean;
}> = ({ y = 38, spread = 20, r = 10, pr = 5, eyeColor, pupilColor, angry = false }) => (
  <g>
    <circle cx={50 - spread} cy={y} r={r} fill={eyeColor} />
    <circle cx={50 + spread} cy={y} r={r} fill={eyeColor} />
    <circle cx={50 - spread} cy={y - 1.5} r={pr} fill={pupilColor} />
    <circle cx={50 + spread} cy={y - 1.5} r={pr} fill={pupilColor} />
    <circle cx={50 - spread - 2} cy={y - 3.5} r={Math.max(1.6, pr * 0.35)} fill="#FFFFFF" opacity={0.85} />
    <circle cx={50 + spread - 2} cy={y - 3.5} r={Math.max(1.6, pr * 0.35)} fill="#FFFFFF" opacity={0.85} />
    {angry && (
      <g stroke={pupilColor} strokeWidth={4} strokeLinecap="round">
        <line x1={50 - spread - r} y1={y - r + 1} x2={50 - spread + r - 2} y2={y - 4} />
        <line x1={50 + spread + r} y1={y - r + 1} x2={50 + spread - r + 2} y2={y - 4} />
      </g>
    )}
  </g>
);

const renderHead = (skin: SnakeSkin) => {
  const { archetype, headColor: h, accentColor: a, eyeColor: e, pupilColor: p } = skin;

  switch (archetype) {
    case 'caterpillar':
      return (
        <g>
          <path d="M36 22 Q24 4 16 14" stroke="#14532D" strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M64 22 Q76 4 84 14" stroke="#14532D" strokeWidth={5} strokeLinecap="round" fill="none" />
          <circle cx={16} cy={14} r={7} fill={a} />
          <circle cx={84} cy={14} r={7} fill={a} />
          <circle cx={50} cy={52} r={38} fill={h} />
          <circle cx={26} cy={60} r={8} fill={a} opacity={0.75} />
          <circle cx={74} cy={60} r={8} fill={a} opacity={0.75} />
          <Eyes y={44} spread={17} r={11} pr={5.5} eyeColor={e} pupilColor={p} />
          <path d="M40 66 Q50 76 60 66" stroke="#14532D" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'train':
      return (
        <g>
          <rect x={16} y={14} width={68} height={76} rx={12} fill={h} />
          <rect x={12} y={8} width={76} height={14} rx={5} fill="#1E293B" />
          <polygon points="22,8 78,8 66,0 34,0" fill="#94A3B8" />
          <rect x={24} y={24} width={52} height={24} rx={6} fill="#38BDF8" stroke="#1E293B" strokeWidth={3} />
          <circle cx={50} cy={62} r={13} fill="#1E293B" />
          <circle cx={50} cy={62} r={8} fill={a} />
          <circle cx={26} cy={78} r={5} fill="#FDE047" />
          <circle cx={74} cy={78} r={5} fill="#FDE047" />
          <rect x={44} y={40} width={12} height={14} rx={3} fill="#E2E8F0" opacity={0.7} />
        </g>
      );

    case 'chinese-dragon':
      return (
        <g>
          <path d="M30 22 L12 6 L24 30 Z" fill={a} />
          <path d="M70 22 L88 6 L76 30 Z" fill={a} />
          <path d="M22 44 Q4 36 8 22" stroke={a} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M78 44 Q96 36 92 22" stroke={a} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M20 50 Q20 18 50 18 Q80 18 80 50 L74 84 Q50 94 26 84 Z" fill={h} />
          <path d="M32 22 Q50 32 68 22" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={50} cy={22} r={7} fill={a} />
          <Eyes y={48} spread={17} r={10} pr={5} eyeColor={e} pupilColor={p} angry />
          <circle cx={40} cy={68} r={3.5} fill="#450A0A" />
          <circle cx={60} cy={68} r={3.5} fill="#450A0A" />
        </g>
      );

    case 'bee':
      return (
        <g>
          <path d="M38 22 Q30 6 24 8" stroke={a} strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d="M62 22 Q70 6 76 8" stroke={a} strokeWidth={5} strokeLinecap="round" fill="none" />
          <ellipse cx={16} cy={62} rx={16} ry={10} transform="rotate(-25 16 62)" fill="#E0F2FE" stroke="#94A3B8" strokeWidth={2.5} />
          <ellipse cx={84} cy={62} rx={16} ry={10} transform="rotate(25 84 62)" fill="#E0F2FE" stroke="#94A3B8" strokeWidth={2.5} />
          <circle cx={50} cy={52} r={35} fill={h} />
          <rect x={16} y={62} width={68} height={12} rx={5} fill={a} />
          <Eyes y={42} spread={16} r={11} pr={6} eyeColor={e} pupilColor={p} />
          <path d="M41 56 Q50 63 59 56" stroke={a} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'centipede':
      return (
        <g>
          <path d="M26 24 Q14 8 22 4" stroke="#EF4444" strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d="M74 24 Q86 8 78 4" stroke="#EF4444" strokeWidth={6} strokeLinecap="round" fill="none" />
          <polygon points="10,48 22,40 22,58" fill="#475569" />
          <polygon points="90,48 78,40 78,58" fill="#475569" />
          <rect x={18} y={20} width={64} height={66} rx={24} fill={h} />
          <rect x={16} y={32} width={68} height={12} rx={4} fill={a} />
          <path d="M84 34 L98 28 L94 42 Z" fill={a} />
          <Eyes y={54} spread={16} r={9} pr={5} eyeColor={e} pupilColor={p} angry />
        </g>
      );

    case 'long-cat':
      return (
        <g>
          <polygon points="18,46 16,10 42,26" fill={h} />
          <polygon points="22,40 21,18 37,28" fill="#FBCFE8" />
          <polygon points="82,46 84,10 58,26" fill={h} />
          <polygon points="78,40 79,18 63,28" fill="#FBCFE8" />
          <ellipse cx={50} cy={54} rx={38} ry={34} fill={h} />
          <path d="M50 22 L50 34 M38 25 L41 34 M62 25 L59 34" stroke="#C2410C" strokeWidth={4} strokeLinecap="round" />
          <Eyes y={48} spread={16} r={9} pr={5} eyeColor={e} pupilColor={p} />
          <polygon points="44,60 56,60 50,67" fill="#FB7185" />
          <g stroke="#FFF7ED" strokeWidth={3} strokeLinecap="round">
            <line x1={8} y1={56} x2={26} y2={60} />
            <line x1={8} y1={66} x2={26} y2={64} />
            <line x1={92} y1={56} x2={74} y2={60} />
            <line x1={92} y1={66} x2={74} y2={64} />
          </g>
        </g>
      );

    case 'dachshund':
      return (
        <g>
          <ellipse cx={14} cy={56} rx={12} ry={24} transform="rotate(-12 14 56)" fill="#451A03" />
          <ellipse cx={86} cy={56} rx={12} ry={24} transform="rotate(12 86 56)" fill="#451A03" />
          <ellipse cx={50} cy={48} rx={32} ry={36} fill={h} />
          <ellipse cx={50} cy={22} rx={14} ry={10} fill="#1C1917" />
          <ellipse cx={46} cy={19} rx={4} ry={2.5} fill="#FFFFFF" opacity={0.6} />
          <Eyes y={44} spread={15} r={9} pr={5} eyeColor={e} pupilColor={p} />
          <rect x={22} y={76} width={56} height={11} rx={5} fill={a} />
          <circle cx={50} cy={82} r={5.5} fill="#FACC15" />
        </g>
      );

    case 'apple-worm':
      return (
        <g>
          <path d="M50 18 Q56 4 68 8" stroke="#15803D" strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx={64} cy={10} rx={10} ry={5} transform="rotate(-20 64 10)" fill="#22C55E" />
          <circle cx={50} cy={54} r={36} fill={h} />
          <circle cx={34} cy={46} r={14} fill="none" stroke="#0F172A" strokeWidth={5} />
          <circle cx={66} cy={46} r={14} fill="none" stroke="#0F172A" strokeWidth={5} />
          <line x1={48} y1={46} x2={52} y2={46} stroke="#0F172A" strokeWidth={5} />
          <Eyes y={46} spread={16} r={10} pr={5} eyeColor={e} pupilColor={p} />
          <path d="M38 69 Q50 79 62 69" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'frog-chain':
      return (
        <g>
          <circle cx={28} cy={22} r={16} fill={h} />
          <circle cx={72} cy={22} r={16} fill={h} />
          <ellipse cx={50} cy={54} rx={39} ry={32} fill={h} />
          <path d="M50 22 Q56 6 50 4 Q44 6 50 22" fill={a} />
          <Eyes y={22} spread={22} r={10} pr={5.5} eyeColor={e} pupilColor={p} />
          <ellipse cx={26} cy={58} rx={9} ry={6} fill="#F472B6" opacity={0.75} />
          <ellipse cx={74} cy={58} rx={9} ry={6} fill="#F472B6" opacity={0.75} />
          <path d="M32 62 Q50 76 68 62" stroke="#052E16" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'duck-family':
      return (
        <g>
          <ellipse cx={50} cy={18} rx={16} ry={13} fill={a} />
          <ellipse cx={50} cy={54} rx={35} ry={34} fill={h} stroke="#E2E8F0" strokeWidth={3} />
          <circle cx={34} cy={46} r={6} fill={e} />
          <circle cx={66} cy={46} r={6} fill={e} />
          <circle cx={32} cy={44} r={2} fill="#FFFFFF" />
          <circle cx={64} cy={44} r={2} fill="#FFFFFF" />
          <ellipse cx={26} cy={58} rx={7} ry={5} fill="#FDA4AF" opacity={0.7} />
          <ellipse cx={74} cy={58} rx={7} ry={5} fill="#FDA4AF" opacity={0.7} />
        </g>
      );

    case 'bullet-train':
      return (
        <g>
          <path d="M50 4 C74 4 82 28 82 54 L82 90 L18 90 L18 54 C18 28 26 4 50 4 Z" fill={h} stroke="#CBD5E1" strokeWidth={3} />
          <path d="M22 50 L30 50 L30 90 L22 90 Z" fill={a} />
          <path d="M70 50 L78 50 L78 90 L70 90 Z" fill={a} />
          <path d="M28 42 Q50 22 72 42 Q72 56 50 56 Q28 56 28 42 Z" fill={e} />
          <path d="M35 42 Q50 31 65 42" stroke={p} strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={32} cy={22} r={3.5} fill="#FEF08A" />
          <circle cx={68} cy={22} r={3.5} fill="#FEF08A" />
        </g>
      );

    case 'race-car':
      return (
        <g>
          <rect x={8} y={14} width={84} height={14} rx={5} fill={a} />
          <rect x={8} y={24} width={16} height={24} rx={5} fill="#0F172A" />
          <rect x={76} y={24} width={16} height={24} rx={5} fill="#0F172A" />
          <rect x={8} y={62} width={16} height={26} rx={5} fill="#0F172A" />
          <rect x={76} y={62} width={16} height={26} rx={5} fill="#0F172A" />
          <path d="M36 10 L64 10 L74 88 L26 88 Z" fill={h} />
          <rect x={46} y={10} width={8} height={78} fill="#FFFFFF" opacity={0.85} />
          <circle cx={50} cy={52} r={14} fill="#1E293B" />
          <circle cx={50} cy={50} r={10} fill="#FFFFFF" />
          <path d="M41 48 Q50 40 59 48 Z" fill="#38BDF8" />
        </g>
      );

    case 'rocket':
      return (
        <g>
          <polygon points="10,88 30,52 30,90" fill={a} />
          <polygon points="90,88 70,52 70,90" fill={a} />
          <path d="M50 4 C72 16 74 44 74 88 L26 88 C26 44 28 16 50 4 Z" fill={h} stroke="#CBD5E1" strokeWidth={2.5} />
          <path d="M50 4 C61 12 67 22 69 30 L31 30 C33 22 39 12 50 4 Z" fill={a} />
          <circle cx={50} cy={54} r={15} fill="#334155" />
          <circle cx={50} cy={54} r={10} fill={e} />
          <circle cx={46} cy={50} r={3} fill="#FFFFFF" opacity={0.8} />
        </g>
      );

    case 'shark':
      return (
        <g>
          <polygon points="6,66 26,44 28,74" fill={h} />
          <polygon points="94,66 74,44 72,74" fill={h} />
          <path d="M50 4 C78 18 82 54 78 90 L22 90 C18 54 22 18 50 4 Z" fill={h} />
          <path d="M50 4 C62 18 65 36 64 46 L36 46 C35 36 38 18 50 4 Z" fill="#0C4A6E" opacity={0.28} />
          <path d="M30 28 Q50 18 70 28" stroke="#E0F2FE" strokeWidth={4} fill="none" strokeLinecap="round" />
          <polygon points="36,27 42,34 46,25 50,34 54,25 58,34 64,27" fill="#FFFFFF" />
          <Eyes y={50} spread={19} r={8.5} pr={4.5} eyeColor={e} pupilColor={p} angry />
          <g stroke="#0C4A6E" strokeWidth={3} strokeLinecap="round" opacity={0.5}>
            <line x1={26} y1={72} x2={34} y2={76} />
            <line x1={74} y1={72} x2={66} y2={76} />
          </g>
        </g>
      );

    case 'eel':
      return (
        <g>
          <path d="M18 46 L4 34 L16 58 Z" fill={a} />
          <path d="M82 46 L96 34 L84 58 Z" fill={a} />
          <path d="M50 10 L58 26 L44 28 L52 44" stroke={a} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={50} cy={52} rx={34} ry={38} fill={h} />
          <Eyes y={46} spread={16} r={10} pr={5} eyeColor={e} pupilColor={p} angry />
          <path d="M36 68 L45 64 L50 71 L55 64 L64 68" stroke={a} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'robot':
      return (
        <g>
          <line x1={50} y1={22} x2={50} y2={6} stroke="#94A3B8" strokeWidth={5} strokeLinecap="round" />
          <circle cx={50} cy={6} r={6} fill={a} />
          <rect x={8} y={38} width={10} height={26} rx={4} fill="#334155" />
          <rect x={82} y={38} width={10} height={26} rx={4} fill="#334155" />
          <rect x={16} y={20} width={68} height={66} rx={16} fill={h} stroke="#1E293B" strokeWidth={3} />
          <rect x={24} y={34} width={52} height={26} rx={8} fill="#0F172A" />
          <rect x={30} y={40} width={14} height={14} rx={4} fill={e} />
          <rect x={56} y={40} width={14} height={14} rx={4} fill={e} />
          <rect x={32} y={68} width={36} height={8} rx={4} fill="#0F172A" />
          <line x1={44} y1={68} x2={44} y2={76} stroke={h} strokeWidth={2} />
          <line x1={56} y1={68} x2={56} y2={76} stroke={h} strokeWidth={2} />
        </g>
      );

    case 'music-notes':
      return (
        <g>
          <path d="M18 52 C18 16 82 16 82 52" stroke="#0F172A" strokeWidth={9} fill="none" strokeLinecap="round" />
          <rect x={8} y={40} width={16} height={28} rx={7} fill={a} stroke="#0F172A" strokeWidth={3} />
          <rect x={76} y={40} width={16} height={28} rx={7} fill={a} stroke="#0F172A" strokeWidth={3} />
          <circle cx={50} cy={54} r={32} fill={h} />
          <Eyes y={48} spread={13} r={8.5} pr={4.5} eyeColor={e} pupilColor={p} />
          <path d="M38 66 Q50 75 62 66" stroke={a} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        </g>
      );

    case 'skater':
      return (
        <g>
          <ellipse cx={50} cy={54} rx={36} ry={34} fill="#FDE68A" stroke="#0F172A" strokeWidth={3} />
          <path d="M14 48 C14 14 86 14 86 48 Z" fill={h} />
          <rect x={22} y={6} width={56} height={18} rx={7} fill={a} />
          <rect x={24} y={44} width={22} height={14} rx={4} fill="#0F172A" />
          <rect x={54} y={44} width={22} height={14} rx={4} fill="#0F172A" />
          <line x1={46} y1={49} x2={54} y2={49} stroke="#0F172A" strokeWidth={4} />
          <line x1={28} y1={48} x2={34} y2={52} stroke="#38BDF8" strokeWidth={3} strokeLinecap="round" />
          <line x1={58} y1={48} x2={64} y2={52} stroke="#38BDF8" strokeWidth={3} strokeLinecap="round" />
          <path d="M40 70 Q50 78 60 70" stroke="#0F172A" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );

    case 'dino':
      return (
        <g>
          <polygon points="50,2 60,20 40,20" fill={a} />
          <path d="M22 88 L22 36 Q22 14 50 14 Q78 14 78 36 L78 88 Z" fill={h} />
          <rect x={26} y={24} width={48} height={12} rx={5} fill="#052E16" opacity={0.2} />
          <polygon points="30,30 35,39 40,30" fill="#FFFFFF" />
          <polygon points="60,30 65,39 70,30" fill="#FFFFFF" />
          <Eyes y={52} spread={17} r={9.5} pr={5} eyeColor={e} pupilColor={p} angry />
          <circle cx={40} cy={22} r={3.5} fill="#052E16" />
          <circle cx={60} cy={22} r={3.5} fill="#052E16" />
        </g>
      );

    case 'octopus':
      return (
        <g>
          <path d="M18 68 Q2 82 14 94" stroke={h} strokeWidth={11} strokeLinecap="round" fill="none" />
          <path d="M82 68 Q98 82 86 94" stroke={h} strokeWidth={11} strokeLinecap="round" fill="none" />
          <ellipse cx={50} cy={46} rx={38} ry={38} fill={h} />
          <circle cx={34} cy={24} r={7} fill={a} opacity={0.45} />
          <circle cx={62} cy={18} r={5} fill={a} opacity={0.45} />
          <Eyes y={50} spread={16} r={11} pr={6} eyeColor={e} pupilColor={p} />
          <circle cx={50} cy={66} r={6} fill="#701A75" />
          <circle cx={50} cy={66} r={3} fill="#F5D0FE" />
        </g>
      );

    case 'fire-dragon':
      return (
        <g>
          <polygon points="24,30 8,4 38,18" fill={a} />
          <polygon points="76,30 92,4 62,18" fill={a} />
          <polygon points="8,62 24,42 26,76" fill="#EA580C" />
          <polygon points="92,62 76,42 74,76" fill="#EA580C" />
          <path d="M50 12 L78 36 L74 86 Q50 96 26 86 L22 36 Z" fill={h} />
          <polygon points="50,14 60,34 40,34" fill="#F97316" />
          <Eyes y={50} spread={17} r={10} pr={5} eyeColor={e} pupilColor={p} angry />
          <polygon points="36,70 42,80 48,70" fill="#FFFFFF" />
          <polygon points="52,70 58,80 64,70" fill="#FFFFFF" />
        </g>
      );

    case 'ice-dragon':
      return (
        <g>
          <polygon points="50,0 58,24 42,24" fill={a} />
          <polygon points="18,12 36,28 24,36" fill="#7DD3FC" />
          <polygon points="82,12 64,28 76,36" fill="#7DD3FC" />
          <path d="M50 12 L82 40 L72 88 L28 88 L18 40 Z" fill={h} />
          <polygon points="50,18 68,42 50,62 32,42" fill="#38BDF8" opacity={0.45} />
          <Eyes y={48} spread={17} r={9.5} pr={5} eyeColor={e} pupilColor={p} angry />
          <polygon points="38,72 50,82 62,72" fill="#E0F2FE" />
        </g>
      );

    case 'phoenix':
      return (
        <g>
          <path d="M50 2 Q62 18 50 30 Q38 18 50 2" fill={a} />
          <path d="M26 12 Q42 22 36 36 Z" fill="#F97316" />
          <path d="M74 12 Q58 22 64 36 Z" fill="#F97316" />
          <polygon points="6,56 30,38 26,76" fill="#F59E0B" />
          <polygon points="94,56 70,38 74,76" fill="#F59E0B" />
          <ellipse cx={50} cy={54} rx={32} ry={34} fill={h} />
          <polygon points="50,16 62,38 38,38" fill={a} />
          <Eyes y={50} spread={15} r={9} pr={4.5} eyeColor={e} pupilColor={p} angry />
        </g>
      );

    case 'kitsune':
      return (
        <g>
          <polygon points="14,50 12,4 44,24" fill={h} stroke="#CBD5E1" strokeWidth={2.5} />
          <polygon points="20,40 19,14 37,26" fill={a} />
          <polygon points="86,50 88,4 56,24" fill={h} stroke="#CBD5E1" strokeWidth={2.5} />
          <polygon points="80,40 81,14 63,26" fill={a} />
          <path d="M50 16 Q82 28 80 62 Q64 90 50 92 Q36 90 20 62 Q18 28 50 16 Z" fill={h} stroke="#CBD5E1" strokeWidth={2.5} />
          <path d="M50 26 L56 36 L50 46 L44 36 Z" fill={a} />
          <path d="M24 58 L38 64 M76 58 L62 64" stroke={a} strokeWidth={4.5} strokeLinecap="round" />
          <path d="M26 48 Q36 42 44 50" stroke={a} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <path d="M74 48 Q64 42 56 50" stroke={a} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <polygon points="45,70 55,70 50,76" fill="#1E293B" />
        </g>
      );

    case 'starship':
      return (
        <g>
          <polygon points="4,84 26,38 26,86" fill="#0EA5E9" />
          <polygon points="96,84 74,38 74,86" fill="#0EA5E9" />
          <rect x={8} y={32} width={8} height={24} rx={3} fill={a} />
          <rect x={84} y={32} width={8} height={24} rx={3} fill={a} />
          <path d="M50 4 L72 34 L74 88 L26 88 L28 34 Z" fill={h} stroke="#475569" strokeWidth={2.5} />
          <path d="M50 18 L64 46 L50 66 L36 46 Z" fill={e} />
          <path d="M50 24 L56 44 L50 54 L44 44 Z" fill={p} />
        </g>
      );

    case 'pharaoh':
      return (
        <g>
          <path d="M6 68 L22 18 L78 18 L94 68 L74 86 L26 86 Z" fill={h} />
          <g stroke={a} strokeWidth={6}>
            <line x1={18} y1={32} x2={82} y2={32} />
            <line x1={14} y1={48} x2={86} y2={48} />
            <line x1={12} y1={64} x2={88} y2={64} />
          </g>
          <ellipse cx={50} cy={52} rx={28} ry={34} fill="#FDE68A" />
          <rect x={44} y={10} width={12} height={18} rx={5} fill="#FACC15" stroke="#78350F" strokeWidth={2} />
          <circle cx={50} cy={14} r={4} fill="#22D3EE" />
          <Eyes y={48} spread={13} r={8} pr={4} eyeColor="#FFFFFF" pupilColor="#0F172A" />
          <rect x={44} y={66} width={12} height={20} rx={4} fill={a} />
        </g>
      );

    case 'comet':
      return (
        <g>
          <circle cx={50} cy={50} r={42} fill={a} opacity={0.35} />
          <polygon points="50,2 62,34 94,50 62,66 50,98 38,66 6,50 38,34" fill={h} />
          <circle cx={50} cy={50} r={26} fill="#6366F1" />
          <Eyes y={46} spread={12} r={8} pr={4} eyeColor={e} pupilColor={p} />
          <circle cx={50} cy={22} r={4} fill={a} />
        </g>
      );

    case 'samurai':
      return (
        <g>
          <path d="M22 26 L4 6 L34 18 Z" fill={a} />
          <path d="M78 26 L96 6 L66 18 Z" fill={a} />
          <circle cx={50} cy={16} r={8} fill={a} />
          <path d="M16 40 L84 40 L90 76 L70 90 L30 90 L10 76 Z" fill={h} />
          <rect x={24} y={42} width={52} height={30} rx={8} fill="#991B1B" />
          <Eyes y={54} spread={14} r={8} pr={4} eyeColor={e} pupilColor={p} angry />
          <path d="M36 78 L44 70 L50 76 L56 70 L64 78" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'leviathan':
      return (
        <g>
          <ellipse cx={50} cy={50} rx={46} ry={16} fill="none" stroke={a} strokeWidth={4.5} opacity={0.8} />
          <path d="M26 22 Q10 4 36 16" fill="#22D3EE" />
          <path d="M74 22 Q90 4 64 16" fill="#22D3EE" />
          <path d="M50 10 L80 44 L68 88 L32 88 L20 44 Z" fill={h} />
          <Eyes y={48} spread={16} r={10} pr={5} eyeColor={e} pupilColor={p} angry />
          <circle cx={50} cy={26} r={6} fill={a} />
        </g>
      );

    case 'supreme-crown':
      return (
        <g>
          <polygon points="16,32 22,4 38,20 50,2 62,20 78,4 84,32" fill="#FACC15" stroke="#92400E" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={50} cy={18} r={5} fill={a} />
          <circle cx={28} cy={22} r={3.5} fill="#F43F5E" />
          <circle cx={72} cy={22} r={3.5} fill="#F43F5E" />
          <path d="M18 32 L82 32 L78 82 Q50 96 22 82 Z" fill={h} stroke="#FACC15" strokeWidth={3} />
          <Eyes y={54} spread={16} r={10} pr={5} eyeColor={e} pupilColor={p} angry />
          <polygon points="50,70 58,78 50,86 42,78" fill="#FACC15" />
        </g>
      );
  }
};

const renderBody = (skin: SnakeSkin, index: number, total: number) => {
  const { archetype, bodyColors, accentColor } = skin;
  const c = bodyColors[index % bodyColors.length];
  const progress = index / Math.max(1, total - 1);

  switch (archetype) {
    case 'train':
    case 'bullet-train':
      return (
        <g>
          <rect x={42} y={0} width={16} height={100} fill="#475569" />
          <rect x={16} y={10} width={68} height={80} rx={10} fill={c} stroke="#1E293B" strokeWidth={3} />
          <rect x={26} y={24} width={18} height={22} rx={4} fill={archetype === 'bullet-train' ? '#0F172A' : '#FEF9C3'} />
          <rect x={56} y={24} width={18} height={22} rx={4} fill={archetype === 'bullet-train' ? '#0F172A' : '#FEF9C3'} />
          <rect x={26} y={56} width={48} height={10} rx={3} fill={accentColor} opacity={0.85} />
        </g>
      );

    case 'caterpillar':
    case 'apple-worm':
      return (
        <g>
          <ellipse cx={16} cy={50} rx={11} ry={7} fill="#14532D" />
          <ellipse cx={84} cy={50} rx={11} ry={7} fill="#14532D" />
          <circle cx={50} cy={50} r={Math.round(42 - progress * 8)} fill={c} />
          <ellipse cx={50} cy={40} rx={16} ry={8} fill="#FFFFFF" opacity={0.35} />
          <circle cx={50} cy={56} r={7} fill={accentColor} opacity={0.6} />
        </g>
      );

    case 'bee':
      return (
        <g>
          {index === 1 && (
            <>
              <ellipse cx={14} cy={50} rx={16} ry={12} fill="#E0F2FE" stroke="#94A3B8" strokeWidth={2.5} />
              <ellipse cx={86} cy={50} rx={16} ry={12} fill="#E0F2FE" stroke="#94A3B8" strokeWidth={2.5} />
            </>
          )}
          <ellipse cx={50} cy={50} rx={38} ry={40} fill={c} />
          <rect x={12} y={36} width={76} height={18} rx={7} fill={accentColor} />
        </g>
      );

    case 'centipede':
      return (
        <g>
          <path d="M22 36 L6 24 M22 64 L6 76 M78 36 L94 24 M78 64 L94 76" stroke="#1E293B" strokeWidth={6} strokeLinecap="round" />
          <rect x={18} y={14} width={64} height={72} rx={18} fill={c} stroke="#1E293B" strokeWidth={3} />
          <rect x={28} y={42} width={44} height={12} rx={5} fill={accentColor} opacity={0.85} />
        </g>
      );

    case 'duck-family':
      return (
        <g>
          <polygon points="50,6 60,20 40,20" fill={accentColor} />
          <circle cx={50} cy={52} r={30} fill={c} stroke="#EAB308" strokeWidth={2.5} />
          <circle cx={40} cy={46} r={4} fill="#1E293B" />
          <circle cx={60} cy={46} r={4} fill="#1E293B" />
          <ellipse cx={24} cy={58} rx={8} ry={12} fill="#FACC15" />
          <ellipse cx={76} cy={58} rx={8} ry={12} fill="#FACC15" />
        </g>
      );

    case 'frog-chain':
      return (
        <g>
          <circle cx={50} cy={50} r={38} fill={c} />
          <path d="M50 50 L50 12 A38 38 0 0 1 68 18 Z" fill="#E9EEF5" opacity={0.85} />
          {index % 2 === 1 && <circle cx={50} cy={52} r={10} fill={accentColor} />}
        </g>
      );

    case 'race-car':
    case 'skater':
      return (
        <g>
          <rect x={12} y={22} width={12} height={22} rx={4} fill="#0F172A" />
          <rect x={76} y={22} width={12} height={22} rx={4} fill="#0F172A" />
          <rect x={22} y={10} width={56} height={80} rx={16} fill={c} />
          <rect x={44} y={10} width={12} height={80} fill={accentColor} opacity={0.9} />
        </g>
      );

    case 'rocket':
      return (
        <g>
          <rect x={24} y={10} width={52} height={80} rx={14} fill={c} stroke="#94A3B8" strokeWidth={2.5} />
          <rect x={24} y={40} width={52} height={18} fill={accentColor} />
          <circle cx={50} cy={49} r={6} fill="#FFFFFF" opacity={0.85} />
        </g>
      );

    case 'shark':
    case 'dino':
      return (
        <g>
          {index % 2 === 1 && (
            <polygon points="50,24 64,50 36,50" fill={accentColor} opacity={0.9} />
          )}
          <rect x={18} y={10} width={64} height={80} rx={22} fill={c} />
          <polygon points="50,26 62,54 38,54" fill="#FFFFFF" opacity={0.35} />
        </g>
      );

    case 'robot':
      return (
        <g>
          <rect x={42} y={0} width={16} height={100} fill="#334155" />
          <rect x={16} y={14} width={68} height={72} rx={12} fill={c} stroke="#1E293B" strokeWidth={3} />
          <circle cx={50} cy={50} r={14} fill="#0F172A" />
          <circle cx={50} cy={50} r={7} fill={accentColor} />
        </g>
      );

    case 'music-notes':
      return (
        <g>
          <rect x={16} y={16} width={68} height={68} rx={18} fill={c} />
          <circle cx={42} cy={62} r={11} fill="#FFFFFF" />
          <rect x={49} y={28} width={8} height={34} rx={3} fill="#FFFFFF" />
          <path d="M51 28 L72 22 L72 34 L51 40 Z" fill={accentColor} />
        </g>
      );

    case 'eel':
      return (
        <g>
          <ellipse cx={50} cy={50} rx={36} ry={40} fill={c} />
          <path d="M36 22 L62 44 L42 56 L66 78" stroke={accentColor} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );

    case 'octopus':
      return (
        <g>
          <circle cx={20} cy={50} r={12} fill={c} />
          <circle cx={80} cy={50} r={12} fill={c} />
          <circle cx={50} cy={50} r={34} fill={c} />
          <circle cx={38} cy={38} r={7} fill="#F5D0FE" />
          <circle cx={62} cy={62} r={7} fill="#F5D0FE" />
          <circle cx={62} cy={38} r={5} fill={accentColor} opacity={0.8} />
        </g>
      );

    case 'fire-dragon':
    case 'ice-dragon':
    case 'phoenix':
      return (
        <g>
          {index === 1 && (
            <>
              <polygon points="0,58 26,18 28,74" fill={c} stroke={accentColor} strokeWidth={2.5} />
              <polygon points="100,58 74,18 72,74" fill={c} stroke={accentColor} strokeWidth={2.5} />
            </>
          )}
          <polygon points="50,8 82,34 82,66 50,92 18,66 18,34" fill={c} />
          <polygon points="50,24 66,50 50,76 34,50" fill={accentColor} opacity={0.45} />
        </g>
      );

    case 'comet':
      return (
        <g>
          <circle cx={50} cy={50} r={26} fill={c} opacity={0.85} />
          <polygon points="50,16 58,42 84,50 58,58 50,84 42,58 16,50 42,42" fill={accentColor} />
        </g>
      );

    case 'starship':
      return (
        <g>
          <polygon points="12,64 32,20 32,80" fill={accentColor} opacity={0.7} />
          <polygon points="88,64 68,20 68,80" fill={accentColor} opacity={0.7} />
          <rect x={24} y={14} width={52} height={72} rx={14} fill={c} />
          <polygon points="50,28 64,50 50,72 36,50" fill="#E0F2FE" opacity={0.85} />
        </g>
      );

    case 'leviathan':
      return (
        <g>
          <ellipse cx={50} cy={50} rx={44} ry={14} fill="none" stroke={accentColor} strokeWidth={4} opacity={0.75} />
          <circle cx={50} cy={50} r={30} fill={c} />
          <circle cx={38} cy={40} r={4} fill="#FEF08A" />
          <circle cx={60} cy={60} r={3.5} fill="#FFFFFF" />
        </g>
      );

    case 'supreme-crown':
    case 'pharaoh':
    case 'samurai':
      return (
        <g>
          <polygon points="50,6 86,50 50,94 14,50" fill={c} stroke={accentColor} strokeWidth={4} />
          <polygon points="50,26 66,50 50,74 34,50" fill={accentColor} opacity={0.9} />
          <circle cx={50} cy={50} r={8} fill="#FFFFFF" opacity={0.8} />
        </g>
      );

    default:
      return (
        <g>
          <rect x={16} y={12} width={68} height={76} rx={22} fill={c} />
          <rect x={34} y={24} width={32} height={52} rx={12} fill={accentColor} opacity={0.35} />
        </g>
      );
  }
};

const renderTail = (skin: SnakeSkin) => {
  const { archetype, bodyColors, accentColor } = skin;
  const c = bodyColors[2];

  switch (archetype) {
    case 'train':
    case 'bullet-train':
      return (
        <g>
          <rect x={20} y={8} width={60} height={68} rx={12} fill={archetype === 'train' ? '#B91C1C' : c} stroke="#1E293B" strokeWidth={3} />
          <rect x={34} y={26} width={32} height={24} rx={5} fill="#FEF08A" />
          <circle cx={34} cy={80} r={7} fill="#EF4444" />
          <circle cx={66} cy={80} r={7} fill="#EF4444" />
        </g>
      );

    case 'rocket':
    case 'starship':
    case 'comet':
    case 'fire-dragon':
    case 'phoenix':
      return (
        <g>
          <polygon points="24,8 76,8 50,96" fill={accentColor} />
          <polygon points="36,8 64,8 50,70" fill="#FEF9C3" />
        </g>
      );

    case 'bee':
      return (
        <g>
          <ellipse cx={50} cy={30} rx={30} ry={28} fill={c} />
          <polygon points="36,52 64,52 50,94" fill="#1F2937" />
        </g>
      );

    case 'shark':
    case 'eel':
      return (
        <g>
          <path d="M26 8 L74 8 L60 56 L88 92 L50 74 L12 92 L40 56 Z" fill={c} />
        </g>
      );

    case 'long-cat':
    case 'dachshund':
    case 'kitsune':
      return (
        <g>
          <path d="M50 8 Q82 34 62 72 Q46 94 28 78" stroke={c} strokeWidth={20} fill="none" strokeLinecap="round" />
          <circle cx={28} cy={78} r={9} fill={accentColor} />
        </g>
      );

    case 'ice-dragon':
    case 'supreme-crown':
    case 'samurai':
      return (
        <g>
          <polygon points="34,8 66,8 58,46 80,68 50,96 20,68 42,46" fill={c} stroke={accentColor} strokeWidth={3} />
        </g>
      );

    default:
      return (
        <g>
          <path d="M22 10 L78 10 Q66 64 50 90 Q34 64 22 10 Z" fill={c} />
          <circle cx={50} cy={78} r={10} fill={accentColor} opacity={0.85} />
        </g>
      );
  }
};

export const CharacterSegment: React.FC<CharacterSegmentProps> = ({
  skin,
  kind,
  index,
  total,
  angleDeg,
  locked = false,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-full h-full select-none transition-transform duration-75 ${
        locked ? 'grayscale opacity-40' : ''
      } ${className}`}
      style={{
        transform: `rotate(${angleDeg}deg)`,
        filter:
          kind === 'head' && !locked
            ? `drop-shadow(0 3px 5px ${skin.headShadow})`
            : undefined,
      }}
      aria-hidden="true"
    >
      {kind === 'head'
        ? renderHead(skin)
        : kind === 'tail'
          ? renderTail(skin)
          : renderBody(skin, index, total)}
    </svg>
  );
};
