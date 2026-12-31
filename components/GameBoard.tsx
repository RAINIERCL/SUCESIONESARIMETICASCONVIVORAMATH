import React from 'react';
import { BurstEffect, Coordinate, Direction, FoodItem, SnakeSkin } from '../types';
import { Heart } from 'lucide-react';
import { CharacterSegment, directionToAngle, vectorToAngle } from './CharacterRenderer';

interface GameBoardProps {
  snake: Coordinate[];
  direction: Direction;
  foodItems: FoodItem[];
  bonusItem: Coordinate | null;
  cols: number;
  rows: number;
  cellSize: number;
  shakeKey: number;
  skin: SnakeSkin;
  burst: BurstEffect | null;
}

const getTileFontSize = (value: number, cellSize: number): number => {
  const len = value.toString().length;
  const ratio = len <= 2 ? 0.42 : len === 3 ? 0.34 : 0.27;
  return Math.max(10, Math.round(cellSize * ratio));
};

const BURST_VECTORS = [
  { bx: '-32px', by: '-26px' },
  { bx: '32px', by: '-24px' },
  { bx: '-36px', by: '12px' },
  { bx: '34px', by: '16px' },
  { bx: '0px', by: '-38px' },
  { bx: '0px', by: '34px' },
  { bx: '-20px', by: '-34px' },
  { bx: '20px', by: '30px' },
];

const GameBoard: React.FC<GameBoardProps> = ({
  snake,
  direction,
  foodItems,
  bonusItem,
  cols,
  rows,
  cellSize,
  shakeKey,
  skin,
  burst,
}) => {
  const snakeMap = new Map<string, number>();
  snake.forEach((segment, index) => {
    snakeMap.set(`${segment.x}-${segment.y}`, index);
  });

  const foodMap = new Map<string, FoodItem>();
  foodItems.forEach((item) => {
    foodMap.set(`${item.position.x}-${item.position.y}`, item);
  });

  const bonusKey = bonusItem ? `${bonusItem.x}-${bonusItem.y}` : null;
  const headAngle = directionToAngle(direction);
  const lastIndex = snake.length - 1;

  const cells: React.ReactNode[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const key = `${x}-${y}`;
      const isAlt = (x + y) % 2 === 1;
      const snakeIndex = snakeMap.get(key);
      const food = foodMap.get(key);
      const isBonus = bonusKey === key;
      const hasBurst = burst && burst.x === x && burst.y === y;

      let content: React.ReactNode = null;

      if (snakeIndex !== undefined) {
        const isHead = snakeIndex === 0;
        const isTail = snakeIndex === lastIndex && snake.length > 1;
        let angleDeg = headAngle;

        if (!isHead) {
          const prev = snake[snakeIndex - 1];
          const cur = snake[snakeIndex];
          angleDeg = vectorToAngle(prev.x - cur.x, prev.y - cur.y, headAngle);
        }

        content = (
          <div
            className="w-[104%] h-[104%] flex items-center justify-center relative"
            style={{ zIndex: isHead ? 20 : 15 - Math.min(10, Math.floor(snakeIndex / 3)) }}
          >
            <CharacterSegment
              skin={skin}
              kind={isHead ? 'head' : isTail ? 'tail' : 'body'}
              index={snakeIndex}
              total={snake.length}
              angleDeg={angleDeg}
            />
          </div>
        );
      } else if (isBonus) {
        content = (
          <div
            className="w-[82%] h-[82%] bg-rose-50 border border-rose-200 shadow-[0_2px_0_0_#FDA4AF] flex items-center justify-center animate-vm-float"
            style={{ borderRadius: '22%' }}
            aria-label="Vida extra"
          >
            <Heart className="w-[56%] h-[56%] text-rose-500 fill-rose-500" strokeWidth={2.2} />
          </div>
        );
      } else if (food) {
        content = (
          <div
            className="w-[86%] h-[86%] bg-white border border-slate-300 shadow-[0_2px_0_0_#CBD5E1] flex items-center justify-center"
            style={{ borderRadius: '20%' }}
          >
            <span
              className="font-mono font-bold tabular-nums leading-none text-slate-900 select-none"
              style={{ fontSize: `${getTileFontSize(food.value, cellSize)}px` }}
            >
              {food.value}
            </span>
          </div>
        );
      }

      cells.push(
        <div
          key={key}
          className={`relative w-full h-full flex items-center justify-center overflow-visible ${
            isAlt ? 'bg-[#E9EEF5]' : 'bg-[#F6F8FB]'
          }`}
        >
          {content}
          {hasBurst && (
            <div
              key={burst.id}
              className="pointer-events-none absolute inset-0 z-40 overflow-visible"
              aria-hidden="true"
            >
              {BURST_VECTORS.map((vec, idx) => (
                <span
                  key={idx}
                  className="animate-vm-burst absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm"
                  style={
                    {
                      backgroundColor: idx % 2 === 0 ? burst.color : '#F59E0B',
                      '--bx': vec.bx,
                      '--by': vec.by,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}
        </div>
      );
    }
  }

  return (
    <div
      key={shakeKey}
      className={`w-full h-full grid gap-0 touch-none overflow-hidden ${
        shakeKey > 0 ? 'animate-vm-shake' : ''
      }`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
      role="grid"
      aria-label="Tablero de juego ViboritaMath"
    >
      {cells}
    </div>
  );
};

export default GameBoard;
