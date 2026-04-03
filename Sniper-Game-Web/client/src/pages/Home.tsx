import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Crosshair, Trophy, Skull } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-foreground font-mono flex flex-col items-center justify-center relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-black to-black opacity-50" />
      <div className="absolute top-0 left-0 w-full h-full scanline opacity-20 pointer-events-none" />
      
      {/* Tactical Grid Background */}
      <div className="absolute inset-0 opacity-10" 
        style={{ backgroundImage: 'linear-gradient(rgba(0, 255, 128, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 128, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />

      <div className="relative z-10 text-center max-w-3xl px-4">
        <div className="mb-6 inline-block border border-primary/30 rounded-full px-4 py-1 text-xs text-primary/70 uppercase tracking-[0.2em] bg-primary/5">
          Tactical Simulation v2.0
        </div>
        
        <h1 className="text-7xl md:text-9xl font-display text-transparent bg-clip-text bg-gradient-to-b from-primary to-primary/40 mb-6 text-glow filter drop-shadow-[0_0_10px_rgba(0,255,128,0.5)]">
          SNIPER<br/>ELITE
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-xl mx-auto font-ui">
          A wolf pack has been detected in sector 7. Elimination authorized.
          Hold your breath, account for windage, and take them down.
        </p>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-12 max-w-lg mx-auto text-left">
          <h3 className="text-primary font-bold mb-4 flex items-center gap-2">
            <Crosshair className="w-4 h-4" /> MISSION BRIEFING
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground font-ui">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Eliminate wolves by clicking/tapping on them. Aim for the head for double damage!
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Press <span className="text-primary font-bold">R</span> or tap the on-screen <span className="text-primary font-bold">RELOAD</span> button when empty.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              <span className="text-primary font-bold">Right-Click</span> or <span className="text-primary font-bold">Shift</span> to toggle sniper zoom.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Earn <span className="text-primary font-bold">FUD Coins</span> to upgrade between waves.
            </li>
          </ul>
        </div>

        <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
          <Link href="/game">
            <Button size="lg" className="w-64 h-16 text-xl bg-primary text-black hover:bg-primary/90 hover:scale-105 transition-all duration-300 font-bold tracking-wider shadow-[0_0_20px_rgba(0,255,100,0.3)]">
              <Crosshair className="mr-2 w-6 h-6" /> START MISSION
            </Button>
          </Link>
          
          <Link href="/scores">
            <Button variant="outline" size="lg" className="w-64 h-16 text-xl border-primary/50 text-primary hover:bg-primary/10 hover:border-primary transition-all duration-300 font-bold tracking-wider">
              <Trophy className="mr-2 w-6 h-6" /> LEADERBOARD
            </Button>
          </Link>
        </div>
      </div>

      <div className="absolute bottom-10 left-0 w-full text-center text-xs text-muted-foreground uppercase tracking-widest opacity-50">
        <Skull className="w-4 h-4 mx-auto mb-2" />
        Authorized Personnel Only // Classified Clearance
      </div>
    </div>
  );
}
