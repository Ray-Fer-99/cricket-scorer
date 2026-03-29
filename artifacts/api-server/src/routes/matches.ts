import { Router, type IRouter } from "express";
import { db, pool } from "@workspace/db";
import { matchesTable, playersTable, ballsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateMatchBody, AddPlayerBody, RecordBallBody } from "@workspace/api-zod";

const router: IRouter = Router();

function computeMatchState(balls: (typeof ballsTable.$inferSelect)[]) {
  let totalRuns = 0;
  let wickets = 0;
  let legalBalls = 0;

  for (const ball of balls) {
    totalRuns += ball.runs;
    if (ball.eventType === "wicket") {
      wickets++;
    }
    if (!ball.isExtra) {
      legalBalls++;
    }
  }

  const currentOver = Math.floor(legalBalls / 6);
  const currentBall = legalBalls % 6;
  const oversCompleted = legalBalls / 6;
  const runRate = oversCompleted > 0 ? parseFloat((totalRuns / oversCompleted).toFixed(2)) : 0;

  return {
    totalRuns,
    wickets,
    currentOver,
    currentBall,
    runRate,
    battingTeam: "A",
  };
}

function formatMatch(m: typeof matchesTable.$inferSelect) {
  return { ...m, createdAt: m.createdAt.toISOString() };
}

function formatMatchDetail(
  match: typeof matchesTable.$inferSelect,
  players: (typeof playersTable.$inferSelect)[],
  balls: (typeof ballsTable.$inferSelect)[]
) {
  return {
    match: formatMatch(match),
    players,
    balls,
    state: computeMatchState(balls),
  };
}

async function rawUpdate(sql: string) {
  await pool.query(sql);
}

router.get("/matches", async (req, res) => {
  const matches = await db.select().from(matchesTable).orderBy(matchesTable.createdAt);
  res.json(matches.map(formatMatch));
});

router.post("/matches", async (req, res) => {
  const body = CreateMatchBody.parse(req.body);
  const [match] = await db
    .insert(matchesTable)
    .values({ teamA: body.teamA, teamB: body.teamB, overs: body.overs, status: "setup" })
    .returning();
  res.status(201).json(formatMatch(match));
});

router.get("/matches/:matchId", async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);
  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }
  const players = await db.select().from(playersTable).where(eq(playersTable.matchId, matchId));
  const balls = await db.select().from(ballsTable).where(eq(ballsTable.matchId, matchId)).orderBy(ballsTable.id);
  res.json(formatMatchDetail(match, players, balls));
});

router.post("/matches/:matchId/players", async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);
  const body = AddPlayerBody.parse(req.body);
  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }
  const [player] = await db
    .insert(playersTable)
    .values({
      matchId,
      name: body.name,
      team: body.team,
      runs: 0,
      ballsFaced: 0,
      wicketsTaken: 0,
      runsConceded: 0,
      ballsBowled: 0,
    })
    .returning();
  if (match.status === "setup") {
    await db.update(matchesTable).set({ status: "live" }).where(eq(matchesTable.id, matchId));
  }
  res.status(201).json(player);
});

router.post("/matches/:matchId/balls", async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);
  const body = RecordBallBody.parse(req.body);

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  const existingBalls = await db
    .select()
    .from(ballsTable)
    .where(eq(ballsTable.matchId, matchId))
    .orderBy(ballsTable.id);
  const state = computeMatchState(existingBalls);

  const isExtra = body.eventType === "wide" || body.eventType === "noball";
  const overNumber = state.currentOver;
  const ballNumber = state.currentBall + 1;

  await db.insert(ballsTable).values({
    matchId,
    overNumber,
    ballNumber,
    batsmanId: body.batsmanId,
    bowlerId: body.bowlerId,
    eventType: body.eventType,
    runs: body.runs,
    isExtra,
  });

  const bid = body.batsmanId;
  const bowl = body.bowlerId;
  const r = body.runs;

  if (body.eventType === "runs") {
    await rawUpdate(`UPDATE players SET runs = runs + ${r}, balls_faced = balls_faced + 1 WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET runs_conceded = runs_conceded + ${r}, balls_bowled = balls_bowled + 1 WHERE id = ${bowl}`);
  } else if (body.eventType === "wicket") {
    await rawUpdate(`UPDATE players SET balls_faced = balls_faced + 1 WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET wickets_taken = wickets_taken + 1, balls_bowled = balls_bowled + 1 WHERE id = ${bowl}`);
  } else if (body.eventType === "wide") {
    await rawUpdate(`UPDATE players SET runs_conceded = runs_conceded + ${r} WHERE id = ${bowl}`);
  } else if (body.eventType === "noball") {
    await rawUpdate(`UPDATE players SET runs = runs + ${r}, runs_conceded = runs_conceded + ${r + 1} WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET runs_conceded = runs_conceded + 1 WHERE id = ${bowl}`);
  }

  const players = await db.select().from(playersTable).where(eq(playersTable.matchId, matchId));
  const balls = await db.select().from(ballsTable).where(eq(ballsTable.matchId, matchId)).orderBy(ballsTable.id);
  res.status(201).json(formatMatchDetail(match, players, balls));
});

router.post("/matches/:matchId/balls/undo", async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  const balls = await db
    .select()
    .from(ballsTable)
    .where(eq(ballsTable.matchId, matchId))
    .orderBy(ballsTable.id);
  if (balls.length === 0) {
    res.status(400).json({ error: "No balls to undo" });
    return;
  }

  const last = balls[balls.length - 1];
  const bid = last.batsmanId;
  const bowl = last.bowlerId;
  const r = last.runs;

  if (last.eventType === "runs") {
    await rawUpdate(`UPDATE players SET runs = GREATEST(0, runs - ${r}), balls_faced = GREATEST(0, balls_faced - 1) WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET runs_conceded = GREATEST(0, runs_conceded - ${r}), balls_bowled = GREATEST(0, balls_bowled - 1) WHERE id = ${bowl}`);
  } else if (last.eventType === "wicket") {
    await rawUpdate(`UPDATE players SET balls_faced = GREATEST(0, balls_faced - 1) WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET wickets_taken = GREATEST(0, wickets_taken - 1), balls_bowled = GREATEST(0, balls_bowled - 1) WHERE id = ${bowl}`);
  } else if (last.eventType === "wide") {
    await rawUpdate(`UPDATE players SET runs_conceded = GREATEST(0, runs_conceded - ${r}) WHERE id = ${bowl}`);
  } else if (last.eventType === "noball") {
    await rawUpdate(`UPDATE players SET runs = GREATEST(0, runs - ${r}), runs_conceded = GREATEST(0, runs_conceded - ${r + 1}) WHERE id = ${bid}`);
    await rawUpdate(`UPDATE players SET runs_conceded = GREATEST(0, runs_conceded - 1) WHERE id = ${bowl}`);
  }

  await db.delete(ballsTable).where(eq(ballsTable.id, last.id));

  const players = await db.select().from(playersTable).where(eq(playersTable.matchId, matchId));
  const remainingBalls = await db.select().from(ballsTable).where(eq(ballsTable.matchId, matchId)).orderBy(ballsTable.id);
  res.json(formatMatchDetail(match, players, remainingBalls));
});

router.post("/matches/:matchId/complete", async (req, res) => {
  const matchId = parseInt(req.params.matchId, 10);

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  await db.update(matchesTable).set({ status: "completed" }).where(eq(matchesTable.id, matchId));
  const [updatedMatch] = await db.select().from(matchesTable).where(eq(matchesTable.id, matchId));

  const players = await db.select().from(playersTable).where(eq(playersTable.matchId, matchId));
  const balls = await db.select().from(ballsTable).where(eq(ballsTable.matchId, matchId)).orderBy(ballsTable.id);

  const teamAPlayerIds = new Set(players.filter(p => p.team === "A").map(p => p.id));

  let teamAScore = 0;
  let teamBScore = 0;
  let teamAWickets = 0;
  let teamBWickets = 0;

  for (const ball of balls) {
    if (teamAPlayerIds.has(ball.batsmanId)) {
      teamAScore += ball.runs;
      if (ball.eventType === "wicket") teamAWickets++;
    } else {
      teamBScore += ball.runs;
      if (ball.eventType === "wicket") teamBWickets++;
    }
  }

  let winner = "Draw";
  if (teamAScore > teamBScore) winner = updatedMatch.teamA;
  else if (teamBScore > teamAScore) winner = updatedMatch.teamB;

  let manOfTheMatch = null;
  if (players.length > 0) {
    const best = players.reduce((a, b) =>
      b.runs * 1 + b.wicketsTaken * 20 > a.runs * 1 + a.wicketsTaken * 20 ? b : a
    );
    manOfTheMatch = best;
  }

  res.json({
    match: formatMatch(updatedMatch),
    players,
    winner,
    manOfTheMatch,
    teamAScore,
    teamBScore,
    teamAWickets,
    teamBWickets,
  });
});

export default router;
