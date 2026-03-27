"use client";
import { RefObject } from "react";

interface GameCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export default function GameCanvas({ canvasRef }: GameCanvasProps) {
  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full max-w-[min(85vh,85vw)] max-h-[min(85vh,85vw)] aspect-square rounded-lg"
      style={{ imageRendering: "auto" }}
    />
  );
}
