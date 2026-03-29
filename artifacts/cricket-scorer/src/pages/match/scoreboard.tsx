import { useRoute } from "wouter";
import { useGetMatch } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";

export default function Scoreboard() {
  const [, params] = useRoute("/match/:id/scoreboard");
  const matchId = parseInt(params?.id || "0");
  const { data } = useGetMatch(matchId);

  if (!data) return null;

  const teamABatters = data.players.filter(p => p.team === 'A');
  const teamBBatters = data.players.filter(p => p.team === 'B');

  const renderBattingCard = (teamName: string, players: typeof teamABatters) => (
    <Card className="mb-8 overflow-hidden shadow-md">
      <div className="bg-score-panel text-white p-4">
        <h3 className="font-display font-bold text-lg">{teamName} Batting</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-3">Batsman</th>
              <th className="px-6 py-3 text-right">R</th>
              <th className="px-6 py-3 text-right">B</th>
              <th className="px-6 py-3 text-right hidden sm:table-cell">SR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {players.filter(p => p.ballsFaced > 0 || p.runs > 0).length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400 italic">No batting stats yet.</td></tr>
            )}
            {players.filter(p => p.ballsFaced > 0 || p.runs > 0).map(p => (
              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-800">{p.name}</td>
                <td className="px-6 py-4 text-right font-bold">{p.runs}</td>
                <td className="px-6 py-4 text-right text-slate-500">{p.ballsFaced}</td>
                <td className="px-6 py-4 text-right text-slate-500 hidden sm:table-cell">
                  {p.ballsFaced > 0 ? ((p.runs / p.ballsFaced) * 100).toFixed(1) : "0.0"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );

  const renderBowlingCard = (teamName: string, players: typeof teamABatters) => (
    <Card className="mb-8 overflow-hidden shadow-md">
      <div className="bg-score-panel text-white p-4">
        <h3 className="font-display font-bold text-lg">{teamName} Bowling</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-6 py-3">Bowler</th>
              <th className="px-6 py-3 text-right">O</th>
              <th className="px-6 py-3 text-right">R</th>
              <th className="px-6 py-3 text-right">W</th>
              <th className="px-6 py-3 text-right hidden sm:table-cell">ECON</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {players.filter(p => p.ballsBowled > 0).length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">No bowling stats yet.</td></tr>
            )}
            {players.filter(p => p.ballsBowled > 0).map(p => {
              const overs = Math.floor(p.ballsBowled / 6) + (p.ballsBowled % 6) / 10;
              const econ = p.ballsBowled > 0 ? (p.runsConceded / (p.ballsBowled / 6)).toFixed(1) : "0.0";
              return (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-800">{p.name}</td>
                  <td className="px-6 py-4 text-right text-slate-500">{overs.toFixed(1)}</td>
                  <td className="px-6 py-4 text-right text-slate-500">{p.runsConceded}</td>
                  <td className="px-6 py-4 text-right font-bold text-rose-600">{p.wicketsTaken}</td>
                  <td className="px-6 py-4 text-right text-slate-500 hidden sm:table-cell">{econ}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );

  return (
    <div className="animate-in fade-in duration-500 space-y-12">
      <div>
        <h2 className="text-2xl font-display font-bold mb-6 text-slate-800 border-b pb-2">1st Innings</h2>
        {renderBattingCard(data.match.teamA, teamABatters)}
        {renderBowlingCard(data.match.teamB, teamBBatters)}
      </div>

      <div>
        <h2 className="text-2xl font-display font-bold mb-6 text-slate-800 border-b pb-2">2nd Innings</h2>
        {renderBattingCard(data.match.teamB, teamBBatters)}
        {renderBowlingCard(data.match.teamA, teamABatters)}
      </div>
    </div>
  );
}
