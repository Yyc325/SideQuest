import { cookies } from "next/headers";
import { ensureSideQuestSchema } from "../../../db/bootstrap";
import { getD1 } from "../../../db";

type ProfilePayload = {
  cohortCode?: string;
  pseudonym?: string;
  origin?: string;
  hobbies?: string;
  stream?: string;
  capstone?: string;
  disciplines?: string[];
  interests?: string[];
  interestDetail?: string;
  discoveryMode?: string;
  socialOptIn?: boolean;
  foodRestrictions?: string;
  budget?: string;
  leaderboardOptIn?: boolean;
};

function parseList(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, 12) : [];
}

export async function GET(request: Request) {
  try {
    const deviceId = (await cookies()).get("sq_device")?.value;
    const cohortCode = new URL(request.url).searchParams.get("cohort")?.toUpperCase();
    if (!deviceId || !cohortCode) return Response.json({ profile: null });

    await ensureSideQuestSchema();
    const row = await getD1().prepare(
      "SELECT * FROM profiles WHERE id = ? AND cohort_code = ? LIMIT 1",
    ).bind(deviceId, cohortCode).first<Record<string, unknown>>();

    if (!row) return Response.json({ profile: null });
    return Response.json({
      profile: {
        cohortCode: row.cohort_code,
        pseudonym: row.pseudonym,
        origin: row.origin,
        hobbies: row.hobbies,
        stream: row.stream,
        capstone: row.capstone,
        disciplines: JSON.parse(String(row.disciplines_json ?? "[]")),
        interests: JSON.parse(String(row.interests_json ?? "[]")),
        interestDetail: row.interest_detail,
        discoveryMode: row.discovery_mode,
        socialOptIn: Boolean(row.social_opt_in),
        foodRestrictions: row.food_restrictions,
        budget: row.budget,
        leaderboardOptIn: Boolean(row.leaderboard_opt_in),
      },
    });
  } catch (error) {
    return Response.json({ profile: null, error: error instanceof Error ? error.message : "Profile unavailable" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ProfilePayload;
    const cohortCode = payload.cohortCode?.trim().toUpperCase() ?? "";
    const pseudonym = payload.pseudonym?.trim().slice(0, 24) ?? "";
    const stream = payload.stream?.trim().toUpperCase() ?? "";
    const interests = parseList(payload.interests);
    const disciplines = parseList(payload.disciplines);
    if (!cohortCode || pseudonym.length < 2 || !["IST", "SGC", "PLE"].includes(stream) || interests.length < 2) {
      return Response.json({ error: "A session, alias, stream, and at least two interests are required." }, { status: 400 });
    }

    const cookieStore = await cookies();
    const deviceId = cookieStore.get("sq_device")?.value ?? crypto.randomUUID();
    await ensureSideQuestSchema();
    const d1 = getD1();
    await d1.batch([
      d1.prepare(`INSERT INTO profiles (
        id, cohort_code, pseudonym, origin, hobbies, stream, capstone,
        disciplines_json, interests_json, interest_detail, discovery_mode,
        social_opt_in, food_restrictions, budget, leaderboard_opt_in, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        cohort_code = excluded.cohort_code,
        pseudonym = excluded.pseudonym,
        origin = excluded.origin,
        hobbies = excluded.hobbies,
        stream = excluded.stream,
        capstone = excluded.capstone,
        disciplines_json = excluded.disciplines_json,
        interests_json = excluded.interests_json,
        interest_detail = excluded.interest_detail,
        discovery_mode = excluded.discovery_mode,
        social_opt_in = excluded.social_opt_in,
        food_restrictions = excluded.food_restrictions,
        budget = excluded.budget,
        leaderboard_opt_in = excluded.leaderboard_opt_in,
        updated_at = CURRENT_TIMESTAMP`).bind(
          deviceId, cohortCode, pseudonym, (payload.origin ?? "").slice(0, 80),
          (payload.hobbies ?? "").slice(0, 180), stream, (payload.capstone ?? "").slice(0, 180),
          JSON.stringify(disciplines), JSON.stringify(interests), (payload.interestDetail ?? "").slice(0, 500),
          ["adjacent", "bridge", "different"].includes(payload.discoveryMode ?? "") ? payload.discoveryMode : "bridge",
          payload.socialOptIn === false ? 0 : 1, (payload.foodRestrictions ?? "").slice(0, 180),
          ["free", "10", "20"].includes(payload.budget ?? "") ? payload.budget : "free",
          payload.leaderboardOptIn ? 1 : 0,
        ),
      d1.prepare("INSERT OR IGNORE INTO progress (profile_id) VALUES (?)").bind(deviceId),
    ]);

    const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
    return Response.json(
      { saved: true },
      { headers: { "Set-Cookie": `sq_device=${deviceId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=3888000${secure}` } },
    );
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not save profile" }, { status: 500 });
  }
}
