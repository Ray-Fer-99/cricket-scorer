import { useRoute, Link } from "wouter";
import { useGetMatch } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Star, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MatchSummary() {
  const [, params] = useRoute("/match/:id/summary");
  const matchId = parseInt(params?.id || "0");
  const { data } = useGetMatch(matchId);

  if (!data) return null;

  // Derive summary metrics from state since we don't have a direct GET /summary hook
  // Assuming team A bats first, Team B bats second for display logic
  const teamAScore = data.players.filter(p => p.team === 'A').reduce((sum, p) => sum + p.runs, 0);
  const teamAWickets = data.players.filter(p => p.team === 'B').reduce((sum, p) => sum + p.wicketsTaken, 0);
  
  const teamBScore = data.players.filter(p => p.team === 'B').reduce((sum, p) => sum + p.runs, 0);
  const teamBWickets = data.players.filter(p => p.team === 'A').reduce((sum, p) => sum + p.wicketsTaken, 0);

  let winner = "Tie Match";
  if (teamAScore > teamBScore) winner = `${data.match.teamA} Won`;
  else if (teamBScore > teamAScore) winner = `${data.match.teamB} Won`;

  // Calculate MOTM: Score = (Runs * 1) + (Wickets * 20)
  const playersWithScores = data.players.map(p => ({
    ...p,
    motmScore: p.runs + (p.wicketsTaken * 20)
  })).sort((a, b) => b.motmScore - a.motmScore);
  
  const motm = playersWithScores[0];

  return (
    <div className="animate-in zoom-in-95 duration-500">
      <Card className="overflow-hidden border-0 shadow-2xl mb-8">
        <div className="bg-gradient-to-br from-accent to-green-600 p-8 text-center text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_0%,transparent_100%)] mix-blend-overlay"></div>
          <Trophy className="w-16 h-16 mx-auto mb-4 text-white/90" />
          <h1 className="text-3xl md:text-5xl font-display font-black mb-2 tracking-tight text-white drop-shadow-md">
            {winner}
          </h1>
          <p className="text-white/80 font-medium">Match Completed</p>
        </div>
        
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            <div className="p-8 text-center bg-white hover:bg-slate-50 transition-colors">
              <h3 className="text-lg font-bold text-slate-500 mb-2 uppercase tracking-wide">{data.match.teamA}</h3>
              <div className="text-5xl font-display font-black text-slate-800">
                {teamAScore}<span className="text-3xl text-slate-400">/{teamAWickets}</span>
              </div>
            </div>
            <div className="p-8 text-center bg-white hover:bg-slate-50 transition-colors">
              <h3 className="text-lg font-bold text-slate-500 mb-2 uppercase tracking-wide">{data.match.teamB}</h3>
              <div className="text-5xl font-display font-black text-slate-800">
                {teamBScore}<span className="text-3xl text-slate-400">/{teamBWickets}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {motm && motm.motmScore > 0 && (
        <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 shadow-lg shadow-amber-500/10 mb-8">
          <CardContent className="p-6 md:p-8 flex items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-inner shrink-0">
              <Star className="w-8 h-8 fill-current" />
            </div>
            <div>
              <div className="text-amber-600 font-bold uppercase tracking-wider text-sm mb-1">Player of the Match</div>
              <h3 className="text-2xl font-display font-bold text-slate-800 mb-2">{motm.name}</h3>
              <div className="flex gap-4 text-sm font-semibold text-slate-600">
                <span className="bg-white/60 px-3 py-1 rounded-full border border-amber-200/50">{motm.runs} Runs</span>
                <span className="bg-white/60 px-3 py-1 rounded-full border border-amber-200/50">{motm.wicketsTaken} Wickets</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
        <Link href={`/match/${matchId}/scoreboard`}>
          <Button variant="outline" size="lg" className="w-full sm:w-auto">
            View Full Scoreboard
          </Button>
        </Link>
        <Link href="/">
          <Button variant="default" size="lg" className="w-full sm:w-auto">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
