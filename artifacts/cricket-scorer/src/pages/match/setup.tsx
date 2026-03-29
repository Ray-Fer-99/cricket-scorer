import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useGetMatch, useAddPlayer } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UserPlus, ArrowRight, Shield } from "lucide-react";

export default function MatchSetup() {
  const [, params] = useRoute("/match/:id/setup");
  const matchId = parseInt(params?.id || "0");
  const [, setLocation] = useLocation();
  
  const { data, refetch } = useGetMatch(matchId);
  const addPlayer = useAddPlayer();

  const [playerA, setPlayerA] = useState("");
  const [playerB, setPlayerB] = useState("");

  if (!data) return null;

  const handleAddPlayer = async (team: 'A' | 'B', name: string, setter: (val: string) => void) => {
    if (!name.trim()) return;
    try {
      await addPlayer.mutateAsync({ matchId, data: { team, name } });
      setter("");
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const teamAPlayers = data.players.filter(p => p.team === 'A');
  const teamBPlayers = data.players.filter(p => p.team === 'B');

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-display font-bold text-primary mb-2">Team Squads</h2>
        <p className="text-slate-500">Add players to both teams before starting the match.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
        {/* Team A */}
        <Card className="border-t-4 border-t-cyan-500 shadow-lg">
          <CardHeader className="bg-slate-50/50 rounded-t-2xl pb-4 border-b border-slate-100">
            <CardTitle className="flex justify-between items-center text-xl">
              <span>{data.match.teamA}</span>
              <span className="text-sm font-medium bg-cyan-100 text-cyan-800 px-3 py-1 rounded-full">
                {teamAPlayers.length} Players
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-2 mb-6">
              <Input 
                placeholder="Player Name" 
                value={playerA} 
                onChange={(e) => setPlayerA(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer('A', playerA, setPlayerA)}
              />
              <Button 
                onClick={() => handleAddPlayer('A', playerA, setPlayerA)}
                disabled={addPlayer.isPending || !playerA.trim()}
                className="bg-cyan-600 hover:bg-cyan-700 text-white"
              >
                <UserPlus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-2">
              {teamAPlayers.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center text-xs font-bold">
                    {i+1}
                  </div>
                  <span className="font-semibold text-slate-700">{p.name}</span>
                  {i === 0 && <Shield className="w-4 h-4 text-amber-500 ml-auto" />}
                </div>
              ))}
              {teamAPlayers.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm italic">No players added yet</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Team B */}
        <Card className="border-t-4 border-t-rose-500 shadow-lg">
          <CardHeader className="bg-slate-50/50 rounded-t-2xl pb-4 border-b border-slate-100">
            <CardTitle className="flex justify-between items-center text-xl">
              <span>{data.match.teamB}</span>
              <span className="text-sm font-medium bg-rose-100 text-rose-800 px-3 py-1 rounded-full">
                {teamBPlayers.length} Players
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-2 mb-6">
              <Input 
                placeholder="Player Name" 
                value={playerB} 
                onChange={(e) => setPlayerB(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer('B', playerB, setPlayerB)}
              />
              <Button 
                onClick={() => handleAddPlayer('B', playerB, setPlayerB)}
                disabled={addPlayer.isPending || !playerB.trim()}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                <UserPlus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-2">
              {teamBPlayers.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs font-bold">
                    {i+1}
                  </div>
                  <span className="font-semibold text-slate-700">{p.name}</span>
                  {i === 0 && <Shield className="w-4 h-4 text-amber-500 ml-auto" />}
                </div>
              ))}
              {teamBPlayers.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm italic">No players added yet</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 flex justify-center">
        <Button 
          size="xl" 
          variant="accent"
          onClick={() => setLocation(`/match/${matchId}/live`)}
          disabled={teamAPlayers.length === 0 || teamBPlayers.length === 0}
          className="w-full sm:w-auto shadow-2xl shadow-accent/20"
        >
          Proceed to Match
          <ArrowRight className="ml-2 w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}
