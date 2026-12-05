import { useEffect, useRef } from "react";

interface ColumnState {
  y: number;
  speed: number;
  bits: string[];
}

const BinaryBackdrop = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontSize = 15;
    const trailLength = 10;
    let columns: ColumnState[] = [];
    let animationId = 0;

    const makeBits = () =>
      Array.from({ length: trailLength }, () => (Math.random() > 0.5 ? "1" : "0"));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.ceil(canvas.width / (fontSize * 1.6));
      columns = Array.from({ length: count }, () => ({
        y: Math.random() * (canvas.height / fontSize + trailLength),
        speed: 0.08 + Math.random() * 0.14,
        bits: makeBits(),
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    let tick = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
      tick++;

      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        const x = i * fontSize * 1.6;

        // Periodically mutate a bit so code feels alive
        if (tick % 12 === 0 && Math.random() > 0.65) {
          const idx = Math.floor(Math.random() * trailLength);
          col.bits[idx] = col.bits[idx] === "1" ? "0" : "1";
        }

        for (let t = 0; t < trailLength; t++) {
          const charY = (col.y - t) * fontSize;
          if (charY < -fontSize || charY > canvas.height + fontSize) continue;

          const alpha = t === 0 ? 0.42 : Math.max(0.04, 0.28 * (1 - t / trailLength));
          ctx.fillStyle = `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
          ctx.fillText(col.bits[t], x, charY);
        }

        col.y += col.speed;
        if ((col.y - trailLength) * fontSize > canvas.height) {
          col.y = 0;
          col.bits = makeBits();
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] blur-[1.4px]"
    />
  );
};

export default BinaryBackdrop;
