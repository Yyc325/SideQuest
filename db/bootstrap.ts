import { getD1 } from ".";

export async function ensureSideQuestSchema() {
  const d1 = getD1();
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY NOT NULL,
      cohort_code TEXT NOT NULL,
      pseudonym TEXT NOT NULL,
      origin TEXT NOT NULL DEFAULT '',
      hobbies TEXT NOT NULL DEFAULT '',
      stream TEXT NOT NULL,
      capstone TEXT NOT NULL DEFAULT '',
      disciplines_json TEXT NOT NULL DEFAULT '[]',
      interests_json TEXT NOT NULL DEFAULT '[]',
      interest_detail TEXT NOT NULL DEFAULT '',
      discovery_mode TEXT NOT NULL DEFAULT 'bridge',
      social_opt_in INTEGER NOT NULL DEFAULT 1,
      food_restrictions TEXT NOT NULL DEFAULT '',
      budget TEXT NOT NULL DEFAULT 'free',
      leaderboard_opt_in INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`),
    d1.prepare(`CREATE TABLE IF NOT EXISTS progress (
      profile_id TEXT PRIMARY KEY NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      xp INTEGER NOT NULL DEFAULT 30,
      rp INTEGER NOT NULL DEFAULT 2,
      completed INTEGER NOT NULL DEFAULT 2,
      place_xp INTEGER NOT NULL DEFAULT 20,
      people_xp INTEGER NOT NULL DEFAULT 10,
      puzzle_xp INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`),
    d1.prepare("CREATE INDEX IF NOT EXISTS profiles_cohort_idx ON profiles (cohort_code)"),
  ]);
}
