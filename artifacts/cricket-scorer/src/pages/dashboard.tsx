import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Plus, Trophy, Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { useListMatches, useCreateMatch } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [_, setLocation] = useLocation();
  const { data: matches, isLoading } = useListMatches();
  const createMatch = useCreateMatch();

  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ teamA: "", teamB: "", overs: 20 });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const match = await createMatch.mutateAsync({ data: formData });
      setLocation(`/match/${match.id}/setup`);
    } catch (err) {
      console.error("Failed to create match", err);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="bg-score-bg text-white pt-16 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-stadium.png`} 
            alt="Stadium" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-score-bg via-score-bg/80 to-transparent" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center">
                <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-display font-bold leading-tight">Cricket Pisso</h1>
                <p className="text-xs text-slate-400 mt-0.5">by Rayan Fernando</p>
              </div>
            </div>
            <p className="text-slate-400 max-w-md">Professional grade cricket scoring for your local matches and tournaments.</p>
          </div>
          <Button 
            variant="accent" 
            onClick={() => setIsCreating(true)}
            className="hidden md:flex"
          >
            <Plus className="mr-2 h-5 w-5" /> New Match
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 -mt-12 relative z-20">
        
        {isCreating && (
          <Card className="mb-8 border-accent/20 shadow-xl shadow-accent/5 animate-in slide-in-from-bottom-4 duration-300">
            <CardContent className="p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-display font-bold">New Match Setup</h2>
                <Button variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>
              <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Team A Name</label>
                  <Input 
                    required 
                    placeholder="e.g. Mumbai Indians" 
                    value={formData.teamA} 
                    onChange={e => setFormData({...formData, teamA: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Team B Name</label>
                  <Input 
                    required 
                    placeholder="e.g. Chennai Super Kings" 
                    value={formData.teamB} 
                    onChange={e => setFormData({...formData, teamB: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Overs</label>
                  <Input 
                    required 
                    type="number" 
                    min="1" 
                    max="50"
                    value={formData.overs} 
                    onChange={e => setFormData({...formData, overs: parseInt(e.target.value) || 20})} 
                  />
                </div>
                <div className="md:col-span-3 flex justify-end mt-2">
                  <Button type="submit" variant="accent" size="lg" disabled={createMatch.isPending}>
                    {createMatch.isPending ? "Creating..." : "Create & Add Players"}
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between items-center mb-6 md:hidden">
          <h2 className="text-xl font-display font-bold">Recent Matches</h2>
          <Button variant="accent" size="sm" onClick={() => setIsCreating(true)}>
            <Plus className="mr-1 h-4 w-4" /> New
          </Button>
        </div>
        <h2 className="text-2xl font-display font-bold mb-6 hidden md:block">Recent Matches</h2>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="h-40 animate-pulse bg-muted/50 border-none" />
            ))}
          </div>
        ) : !matches?.length ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-display font-bold text-slate-700">No matches yet</h3>
            <p className="text-slate-500 mt-2 mb-6 max-w-sm mx-auto">Create your first match to start scoring and tracking statistics.</p>
            <Button variant="outline" onClick={() => setIsCreating(true)}>
              Create First Match
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map(match => (
              <Link key={match.id} href={`/match/${match.id}/${match.status === 'setup' ? 'setup' : 'live'}`} className="block group">
                <Card className="h-full hover:shadow-lg hover:border-primary/20 transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <Badge variant={
                          match.status === 'live' ? 'destructive' : 
                          match.status === 'completed' ? 'secondary' : 'default'
                        }>
                          {match.status.toUpperCase()}
                        </Badge>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(match.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-6">
                        <div className="text-center flex-1">
                          <div className="font-display font-bold text-lg truncate px-2">{match.teamA}</div>
                        </div>
                        <div className="text-muted-foreground font-bold text-sm bg-slate-100 px-3 py-1 rounded-full">VS</div>
                        <div className="text-center flex-1">
                          <div className="font-display font-bold text-lg truncate px-2">{match.teamB}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500 font-medium">
                      <span>{match.overs} Overs Match</span>
                      <ChevronRight className="w-4 h-4 group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
