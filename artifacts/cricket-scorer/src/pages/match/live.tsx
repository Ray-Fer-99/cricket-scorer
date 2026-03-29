import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useGetMatch, useRecordBall, useUndoLastBall, useCompleteMatch } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RotateCcw, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function LiveScoring() {
  const [, params] = useRoute("/match/:id/live");
  const matchId = parseInt(params?.id || "0");
  const [, setLocation] = useLocation();

  const { data, refetch } = useGetMatch(matchId);
  const recordBall = useRecordBall();
  const undoBall = useUndoLastBall();
  const completeMatch = useCompleteMatch();

  const [batsmanId, setBatsmanId] = useState<number | "">("");
  const [bowlerId, setBowlerId] = useState<number | "">("");

  // Select first available players automatically if none selected
  useEffect(() => {
    if (data && !batsmanId) {
      const batters = data.players.filter(p => p.team === data.state.battingTeam);
      if (batters.length > 0) setBatsmanId(batters[0].id);
    }
    if (data && !bowlerId) {
      const bowlers = data.players.filter(p => p.team !== data.state.battingTeam);
      if (bowlers.length > 0) setBowlerId(bowlers[0].id);
    }
  }, [data, batsmanId, bowlerId]);

  if (!data) return null;

  const battingTeamPlayers = data.players.filter(p => p.team === data.state.battingTeam);
  const fieldingTeamPlayers = data.players.filter(p => p.team !== data.state.battingTeam);

  const handleScore = async (eventType: 'runs'|'wicket'|'wide'|'noball', runs: number) => {
    if (!batsmanId || !bowlerId) return alert("Select batsman and bowler");
    try {
      await recordBall.mutateAsync({
        matchId,
        data: { batsmanId: Number(batsmanId), bowlerId: Number(bowlerId), eventType, runs }
      });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUndo = async () => {
    if (!confirm("Undo last ball?")) return;
    try {
      await undoBall.mutateAsync({ matchId });
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEndMatch = async () => {
    if (!confirm("Are you sure you want to end this match?")) return;
    try {
      await completeMatch.mutateAsync({ matchId });
      setLocation(`/match/${matchId}/summary`);
    } catch (err) {
      console.error(err);
    }
  };

  // Recent balls for the over timeline
  const recentBalls = data.balls.slice(-6).reverse(); // show last 6 balls

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Player Selection */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="border-t-4 border-t-cyan-500 shadow-md">
          <CardContent className="p-4 sm:p-6">
            <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide">Striker</label>
            <select 
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-800 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 transition-all appearance-none"
              value={batsmanId}
              onChange={(e) => setBatsmanId(Number(e.target.value))}
            >
              <option value="">Select Striker...</option>
              {battingTeamPlayers.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.runs}({p.ballsFaced}))</option>
              ))}
            </select>
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-rose-500 shadow-md">
          <CardContent className="p-4 sm:p-6">
            <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide">Bowler</label>
            <select 
              className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-semibold text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20 transition-all appearance-none"
              value={bowlerId}
              onChange={(e) => setBowlerId(Number(e.target.value))}
            >
              <option value="">Select Bowler...</option>
              {fieldingTeamPlayers.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.wicketsTaken}-{p.runsConceded})
                </option>
              ))}
            </select>
          </CardContent>
        </Card>
      </div>

      {/* Scoring Controls */}
      <Card className="shadow-xl shadow-slate-200/50 mb-8 border-slate-200 overflow-hidden">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-display font-bold text-lg text-slate-800">Scoring Actions</h3>
          <Button variant="outline" size="sm" onClick={handleUndo} disabled={data.balls.length === 0} className="text-slate-600">
            <RotateCcw className="w-4 h-4 mr-2" /> Undo
          </Button>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 mb-6">
            {[0, 1, 2, 3, 4, 6].map(runs => (
              <button 
                key={runs}
                onClick={() => handleScore('runs', runs)}
                disabled={recordBall.isPending}
                className={`
                  col-span-1 sm:col-span-1 aspect-square rounded-2xl font-display font-black text-2xl flex items-center justify-center transition-all duration-200 shadow-sm
                  ${runs === 4 || runs === 6 
                    ? 'bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-blue-500/30 hover:shadow-lg hover:-translate-y-1' 
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100'}
                `}
              >
                {runs}
              </button>
            ))}
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <button 
              onClick={() => handleScore('wicket', 0)}
              disabled={recordBall.isPending}
              className="py-4 rounded-xl font-bold text-white bg-gradient-to-br from-rose-500 to-red-700 shadow-lg shadow-red-500/20 hover:-translate-y-1 transition-all"
            >
              Wicket
            </button>
            <button 
              onClick={() => handleScore('wide', 1)}
              disabled={recordBall.isPending}
              className="py-4 rounded-xl font-bold text-amber-900 bg-gradient-to-br from-amber-200 to-yellow-400 shadow-lg shadow-amber-500/20 hover:-translate-y-1 transition-all"
            >
              Wide (WD)
            </button>
            <button 
              onClick={() => handleScore('noball', 1)}
              disabled={recordBall.isPending}
              className="py-4 rounded-xl font-bold text-orange-900 bg-gradient-to-br from-orange-200 to-orange-400 shadow-lg shadow-orange-500/20 hover:-translate-y-1 transition-all"
            >
              No Ball (NB)
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Balls Timeline */}
      <div className="mb-10">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Recent Deliveries</h4>
        <div className="flex gap-2 items-center flex-wrap">
          {recentBalls.length === 0 && <span className="text-slate-400 italic text-sm">No balls bowled yet.</span>}
          {recentBalls.map((b) => {
            let label = b.runs.toString();
            let color = "bg-slate-200 text-slate-700";
            
            if (b.eventType === 'wicket') { label = 'W'; color = "bg-rose-500 text-white"; }
            else if (b.eventType === 'wide') { label = `${b.runs}WD`; color = "bg-amber-400 text-amber-900"; }
            else if (b.eventType === 'noball') { label = `${b.runs}NB`; color = "bg-orange-400 text-orange-900"; }
            else if (b.runs === 4 || b.runs === 6) { color = "bg-blue-500 text-white"; }
            
            return (
              <div key={b.id} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm ${color}`}>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center border-t border-slate-200 pt-8">
        <Button onClick={handleEndMatch} variant="outline" className="text-rose-600 border-rose-200 hover:bg-rose-50">
          <AlertTriangle className="w-4 h-4 mr-2" /> End Match & View Summary
        </Button>
      </div>

    </div>
  );
}
