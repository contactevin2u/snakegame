"use client";
import { useEffect, useState } from "react";
import { Direction } from "../game-engine";
import { DirectionQueue } from "../hooks/useGameLoop";

interface TouchControlsProps {
  directionQueueRef: React.RefObject<DirectionQueue>;
}

export default function TouchControls({ directionQueueRef }: TouchControlsProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);

  if (!isTouchDevice) return null;

  const press = (dir: Direction) => {
    const queue = directionQueueRef.current;
    if (!queue[0]) queue[0] = [];
    if (queue[0].length < 2) {
      queue[0].push(dir);
    } else {
      queue[0][1] = dir;
    }
  };

  const btnClass =
    "w-14 h-14 flex items-center justify-center rounded-xl bg-white/10 active:bg-white/25 text-white/60 text-xl font-bold select-none touch-manipulation transition-colors";

  return (
    <div className="fixed bottom-6 right-6 z-40 pointer-events-auto">
      <div className="grid grid-cols-3 gap-1.5">
        <div />
        <button className={btnClass} onTouchStart={() => press("UP")}>▲</button>
        <div />
        <button className={btnClass} onTouchStart={() => press("LEFT")}>◄</button>
        <div className="w-14 h-14" />
        <button className={btnClass} onTouchStart={() => press("RIGHT")}>►</button>
        <div />
        <button className={btnClass} onTouchStart={() => press("DOWN")}>▼</button>
        <div />
      </div>
    </div>
  );
}
