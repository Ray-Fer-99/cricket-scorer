import { ReactNode } from "react";
import { useRoute, Link } from "wouter";
import { useGetMatch } from "@workspace/api-client-react";
import { ArrowLeft, Activity, Users, Trophy, ChevronRight } from "lucide-react";

interface MatchLayoutProps {
  children: ReactNode;
}

export default function MatchLayout({ children }: MatchLayoutProps) {
  const [matchRoute, params] = useRoute("/match/:id/:tab");
  const matchId = parseInt(params?.id || "0");
  const currentTab = params?.tab || "setup";

  const { data, isLoading, error } = useGetMatch(matchId);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-score-bg"><div className="animate-pulse w-16 h-16 bg-accent rounded-full"></div></div>;
  }

  if (error || !data) {
    return <div className="min-h-screen flex items-center justify-center">Error loading match.</div>;
  }

  const { match, state } = data;
  
  const tabs = [
    { id: 'setup', label: 'Setup', icon: Users, disabled: match.status === 'completed' },
    { id: 'live', label: 'Live Scoring', icon: Activity, disabled: match.status === 'setup' },
    { id: 'scoreboard', label: 'Scoreboard', icon: Trophy, disabled: match.status === 'setup' },
    { id: 'summary', label: 'Summary', icon: Trophy, disabled: match.status !== 'completed' }
  ].filter(t => !t.disabled || t.id === currentTab);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <div className="bg-score-panel text-white py-3 px-4 border-b border-white/10 flex items-center">
        <Link href="/" className="text-slate-400 hover:text-white transition-colors p-2 -ml-2 rounded-full hover:bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="mx-auto flex items-center gap-2">
          <span className="font-semibold text-slate-300">{match.teamA}</span>
          <span className="text-accent text-xs font-bold">vs</span>
          <span className="font-semibold text-slate-300">{match.teamB}</span>
        </div>
      </div>

      {/* Dark Scoreboard Header (Only show if not in setup) */}
      {currentTab !== 'setup' && (
        <div className="bg-score-bg text-white px-4 py-8 relative overflow-hidden shadow-xl">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-accent/10 blur-3xl rounded-full" />
          <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-cyan-500/10 blur-3xl rounded-full" />
          
          <div className="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <div className="text-accent font-bold tracking-widest text-sm mb-2 uppercase flex items-center justify-center md:justify-start gap-2">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                {match.status === 'live' ? 'Live Match' : 'Completed'}
              </div>
              <div className="font-display font-black text-6xl md:text-7xl tabular-nums tracking-tighter">
                {state.totalRuns}<span className="text-slate-500 text-4xl">/{state.wickets}</span>
              </div>
              <div className="text-slate-400 font-medium text-lg mt-1">
                Overs: <span className="text-white">{Math.floor(state.currentBall / 6)}.{state.currentBall % 6}</span> / {match.overs}
              </div>
            </div>
            
            <div className="flex gap-8 bg-white/5 p-6 rounded-3xl backdrop-blur-sm border border-white/10 w-full md:w-auto justify-around">
              <div className="text-center">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">CRR</div>
                <div className="font-display font-bold text-2xl tabular-nums">{state.runRate.toFixed(2)}</div>
              </div>
              <div className="w-px bg-white/10" />
              <div className="text-center">
                <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Batting</div>
                <div className="font-display font-bold text-xl text-cyan-400">Team {state.battingTeam}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex overflow-x-auto hide-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <Link 
                  key={tab.id}
                  href={`/match/${match.id}/${tab.id}`}
                  className={`
                    flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all whitespace-nowrap border-b-2
                    ${isActive ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 max-w-4xl mx-auto w-full p-4 sm:p-6 pb-24">
        {children}
      </div>
    </div>
  );
}
