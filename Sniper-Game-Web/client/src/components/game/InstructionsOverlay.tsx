import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Crosshair, RotateCcw, TrendingUp } from "lucide-react";

interface InstructionsOverlayProps {
  onDismiss: () => void;
}

export function InstructionsOverlay({ onDismiss }: InstructionsOverlayProps) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-sm bg-background/95 border border-primary/40 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,255,100,0.15)]"
      >
        <div className="bg-primary/10 border-b border-primary/20 px-5 py-4">
          <h2 className="text-xl sm:text-2xl font-display text-primary text-glow uppercase tracking-widest text-center">
            Mission Briefing
          </h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Crosshair className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm sm:text-base text-foreground font-mono leading-relaxed">
              <span className="text-primary font-bold">Tap the wolves</span> to shoot them. Aim for the head for double damage!
            </p>
          </div>

          <div className="flex items-start gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <RotateCcw className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm sm:text-base text-foreground font-mono leading-relaxed">
              Press <span className="text-primary font-bold">R</span> or tap the <span className="text-primary font-bold">RELOAD</span> button when your magazine is empty.
            </p>
          </div>

          <div className="flex items-start gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <p className="text-sm sm:text-base text-foreground font-mono leading-relaxed">
              Earn <span className="text-primary font-bold">FUD Coins</span> by defeating wolves. Spend them between waves to upgrade damage, reload speed, and magazine size.
            </p>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-xs text-muted-foreground font-mono text-center">
            Don't let wolves reach the right edge — they'll damage your base!
          </div>
        </div>

        <div className="px-5 pb-5">
          <Button
            size="lg"
            onClick={onDismiss}
            className="w-full bg-primary text-black font-bold text-base sm:text-lg uppercase tracking-widest hover:bg-primary/90 shadow-[0_0_20px_rgba(0,255,100,0.3)]"
            data-testid="button-start-game"
            autoFocus
          >
            <Crosshair className="mr-2 w-5 h-5" /> ENGAGE
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
