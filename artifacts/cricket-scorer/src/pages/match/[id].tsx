import { Switch, Route, useRoute } from "wouter";
import MatchLayout from "./match-layout";
import MatchSetup from "./setup";
import LiveScoring from "./live";
import Scoreboard from "./scoreboard";
import MatchSummary from "./summary";

export default function MatchRoot() {
  const [match] = useRoute("/match/:id/:tab?");
  
  if (!match) return null;

  return (
    <MatchLayout>
      <Switch>
        <Route path="/match/:id/setup" component={MatchSetup} />
        <Route path="/match/:id/live" component={LiveScoring} />
        <Route path="/match/:id/scoreboard" component={Scoreboard} />
        <Route path="/match/:id/summary" component={MatchSummary} />
        {/* Default fallback redirects handled by layout implicitly or just show setup */}
        <Route path="/match/:id" component={MatchSetup} />
      </Switch>
    </MatchLayout>
  );
}
