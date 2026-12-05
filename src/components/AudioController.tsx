import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { soundEngine } from "@/utils/soundEngine";

const AudioController = () => {
  const [enabled, setEnabled] = useState(() => soundEngine.isEnabled());

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Start subtle ambient music on first user interaction
      if (soundEngine.isEnabled()) {
        soundEngine.startAmbientMusic();
      }

      // Skip double-trigger on the audio toggle button itself
      if (target.closest('[data-audio-toggle="true"]')) {
        return;
      }

      // Play tactile click sound on any button, role="button", or link
      if (target.closest('button, [role="button"], a')) {
        soundEngine.playClick();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const handleToggle = () => {
    const next = soundEngine.toggle();
    setEnabled(next);
  };

  return (
    <button
      type="button"
      data-audio-toggle="true"
      onClick={handleToggle}
      aria-label={enabled ? "Mute UI sounds and background music" : "Enable UI sounds and background music"}
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-primary/35 bg-card/85 backdrop-blur-md text-[10px] font-mono tracking-wider uppercase text-foreground hover:border-primary shadow-[0_0_14px_hsl(188_95%_50%/0.18)] transition-all duration-200"
    >
      {enabled ? (
        <>
          <Volume2 className="w-3 h-3 text-primary animate-pulse" />
          <span>SFX: ON</span>
        </>
      ) : (
        <>
          <VolumeX className="w-3 h-3 text-muted-foreground" />
          <span className="text-muted-foreground">MUTED</span>
        </>
      )}
    </button>
  );
};

export default AudioController;
