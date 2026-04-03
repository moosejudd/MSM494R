import { useScores } from "@/hooks/use-scores";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trophy, ArrowLeft, Crosshair } from "lucide-react";

export default function LeaderboardPage() {
  const { data: scores, isLoading } = useScores();
  const sorted = scores?.sort((a, b) => b.score - a.score).slice(0, 10);

  return (
    <div className="fixed inset-0 bg-black text-foreground font-mono flex flex-col overflow-hidden">
      <div className="absolute inset-0 scanline opacity-10 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 z-10" />

      <header className="shrink-0 p-3 sm:p-6 border-b border-primary/20 relative z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center gap-2">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl md:text-6xl font-display text-primary text-glow uppercase truncate" data-testid="text-leaderboard-title">
              Mission Records
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">Top operational scores</p>
          </div>
          
          <Link href="/">
             <Button variant="outline" size="sm" className="border-primary/50 text-primary hover:bg-primary hover:text-black transition-all shrink-0" data-testid="button-return">
               <ArrowLeft className="mr-1 sm:mr-2 w-3 h-3 sm:w-4 sm:h-4" />
               <span className="hidden sm:inline">RETURN TO BASE</span>
               <span className="sm:hidden">BACK</span>
             </Button>
          </Link>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto min-h-0 overscroll-contain relative z-10" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="max-w-4xl mx-auto p-3 sm:p-6">
          {isLoading ? (
            <div className="text-center py-20 text-primary animate-pulse">
              LOADING CLASSIFIED DATA...
            </div>
          ) : (
            <>
              <div className="hidden sm:block bg-secondary/20 border border-primary/20 rounded-xl overflow-hidden backdrop-blur-sm">
                <table className="w-full text-left">
                  <thead className="bg-primary/10 text-primary uppercase text-sm tracking-wider">
                    <tr>
                      <th className="p-4 border-b border-primary/20">Rank</th>
                      <th className="p-4 border-b border-primary/20">Operative</th>
                      <th className="p-4 border-b border-primary/20">Wave</th>
                      <th className="p-4 border-b border-primary/20 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted?.map((score, idx) => (
                      <tr key={score.id} className="border-b border-primary/10 hover:bg-primary/5 transition-colors" data-testid={`row-score-${idx}`}>
                        <td className="p-4 font-bold text-muted-foreground">#{idx + 1}</td>
                        <td className="p-4 font-bold text-white flex items-center gap-2">
                          {idx === 0 && <Trophy className="w-4 h-4 text-yellow-500" />}
                          {score.username}
                        </td>
                        <td className="p-4 text-primary/80">{score.wave}</td>
                        <td className="p-4 text-right font-display text-xl text-primary text-glow">
                          {score.score.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    
                    {(!sorted || sorted.length === 0) && (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-muted-foreground">
                          NO RECORDS FOUND. BE THE FIRST TO DEPLOY.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="sm:hidden space-y-2">
                {sorted?.map((score, idx) => (
                  <div
                    key={score.id}
                    className="bg-secondary/20 border border-primary/10 rounded-lg p-3 flex items-center gap-3"
                    data-testid={`card-score-${idx}`}
                  >
                    <div className="shrink-0 w-8 text-center">
                      {idx === 0 ? (
                        <Trophy className="w-5 h-5 text-yellow-500 mx-auto" />
                      ) : (
                        <span className="text-sm font-bold text-muted-foreground">#{idx + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{score.username}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">Wave {score.wave}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-base font-display text-primary text-glow">{score.score.toLocaleString()}</p>
                    </div>
                  </div>
                ))}

                {(!sorted || sorted.length === 0) && (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    NO RECORDS FOUND. BE THE FIRST TO DEPLOY.
                  </div>
                )}
              </div>
            </>
          )}
          
          <div className="mt-6 sm:mt-8 text-center pb-4">
             <Link href="/game">
                <Button size="lg" className="bg-primary text-black font-bold px-6 sm:px-8 text-base sm:text-lg hover:shadow-[0_0_20px_rgba(0,255,100,0.4)] transition-all" data-testid="button-deploy">
                  <Crosshair className="mr-2 w-4 h-4 sm:w-5 sm:h-5" /> DEPLOY AGAIN
                </Button>
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
