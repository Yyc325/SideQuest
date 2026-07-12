"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Category = "place" | "people" | "puzzle";
type Verification = "location" | "peer-code" | "answer" | "photo";

type Cohort = {
  code: string;
  name: string;
  shortName: string;
  zone: string;
};

type Profile = {
  cohortCode: string;
  pseudonym: string;
  origin: string;
  hobbies: string;
  stream: "IST" | "SGC" | "PLE";
  capstone: string;
  disciplines: string[];
  interests: string[];
  interestDetail: string;
  discoveryMode: "adjacent" | "bridge" | "different";
  socialOptIn: boolean;
  foodRestrictions: string;
  budget: "free" | "10" | "20";
  leaderboardOptIn: boolean;
};

type Quest = {
  id: string;
  title: string;
  kicker: string;
  category: Category;
  duration: string;
  location: string;
  description: string;
  why: string;
  walk: string;
  proof: string;
  verification: Verification;
  xp: number;
  rp: number;
  color: string;
  icon: string;
  orientation?: boolean;
  paid?: boolean;
  interests: string[];
  checklist: string[];
  photoLabel: string;
};

const INVITE_CODES: Record<string, Cohort> = {
  "YYGS-DEMO": { code: "YYGS-DEMO", name: "YYGS 2026 · Demo Session", shortName: "DEMO 2026", zone: "Prototype boundary + sample catalog" },
  "IST-2026": { code: "IST-2026", name: "Innovations in Science & Technology · Session I", shortName: "IST · SESSION I", zone: "Session I boundary + schedule" },
  "PLE-2026": { code: "PLE-2026", name: "Politics, Law & Economics · Session II", shortName: "PLE · SESSION II", zone: "Session II boundary + schedule" },
  "IST-S1-26": { code: "IST-S1-26", name: "Innovations in Science & Technology · Session I", shortName: "IST · SESSION I", zone: "Session I demo boundary + IST quest catalog" },
  "SGC-S1-26": { code: "SGC-S1-26", name: "Solving Global Challenges · Session I", shortName: "SGC · SESSION I", zone: "Session I demo boundary + SGC quest catalog" },
  "PLE-S2-26": { code: "PLE-S2-26", name: "Politics, Law & Economics · Session II", shortName: "PLE · SESSION II", zone: "Session II demo boundary + PLE quest catalog" },
  "IST-S2-26": { code: "IST-S2-26", name: "Innovations in Science & Technology · Session II", shortName: "IST · SESSION II", zone: "Session II demo boundary + IST quest catalog" },
  "SGC-S3-26": { code: "SGC-S3-26", name: "Solving Global Challenges · Session III", shortName: "SGC · SESSION III", zone: "Session III demo boundary + SGC quest catalog" },
  "PLE-S3-26": { code: "PLE-S3-26", name: "Politics, Law & Economics · Session III", shortName: "PLE · SESSION III", zone: "Session III demo boundary + PLE quest catalog" },
  "STAFF-PREVIEW": { code: "STAFF-PREVIEW", name: "YYGS Staff Preview", shortName: "STAFF PREVIEW", zone: "All prototype controls + sample catalog" },
};

const PRESENTATION_CODES = ["YYGS-DEMO", "IST-S1-26", "SGC-S1-26", "PLE-S2-26", "IST-S2-26", "SGC-S3-26", "PLE-S3-26", "STAFF-PREVIEW"];

const INTERESTS = ["Philosophy", "Coding", "Mathematics", "Climate", "Policy", "Art", "Physics", "History", "Biology", "Entrepreneurship", "Literature", "Music"];
const DISCIPLINES = ["Computer Science", "Physics", "Engineering", "Economics", "Law", "Public Health", "Politics", "Arts"];

const QUESTS: Quest[] = [
  {
    id: "campus-compass",
    title: "Campus Compass",
    kicker: "DAY 2–4 ORIENTATION",
    category: "place",
    duration: "25 MIN",
    location: "Old Campus → Beinecke Plaza",
    description: "Follow one approved walking route to Beinecke Plaza. Find the nearest staffed information point and note one landmark that would help a new scholar navigate back.",
    why: "A simple first-days quest that builds confidence without sending you outside the approved campus zone.",
    walk: "7 min each way",
    proof: "One-time location check or venue code",
    verification: "location",
    xp: 10,
    rp: 1,
    color: "#6f42c1",
    icon: "⌖",
    orientation: true,
    interests: ["History", "Architecture"],
    checklist: ["Use only the approved pedestrian route", "Find the staffed information point", "Note one useful return landmark"],
    photoLabel: "OLD CAMPUS / PLAZA PHOTO SLOT",
  },
  {
    id: "dining-north-star",
    title: "Dining Hall North Star",
    kicker: "DAY 2–4 ORIENTATION",
    category: "puzzle",
    duration: "20 MIN",
    location: "Your assigned dining hall",
    description: "Find the ice-cream area, then solve a practical orientation clue: which approved exit is closest to a water-refill point? No purchase required.",
    why: "An easy geography puzzle designed for the first three days of the session.",
    walk: "Inside meal block",
    proof: "Short answer + rotating code",
    verification: "answer",
    xp: 10,
    rp: 1,
    color: "#b05a2a",
    icon: "?",
    orientation: true,
    interests: ["Geography", "Puzzle"],
    checklist: ["Complete only during an approved meal/free block", "Find the refill point without entering staff areas", "Submit the exit clue privately"],
    photoLabel: "DINING HALL PHOTO SLOT",
  },
  {
    id: "one-thread-new-lens",
    title: "One Thread, New Lens",
    kicker: "INTEREST BRIDGE",
    category: "people",
    duration: "30 MIN",
    location: "Staffed Commons table · 4:00 PM",
    description: "Meet an opt-in trio with one shared interest and different academic lenses. Trade one idea you changed your mind about and one question you still carry.",
    why: "A shared anchor makes conversation easy; a contrasting stream gently reduces confirmation bias.",
    walk: "6 min walk",
    proof: "Mutual group code + private takeaway",
    verification: "peer-code",
    xp: 20,
    rp: 1,
    color: "#177764",
    icon: "♟",
    orientation: true,
    interests: ["Philosophy", "Policy", "Science"],
    checklist: ["Meet only at the assigned public staffed table", "Confirm everyone wants to participate", "Use the prompts for 20–30 minutes"],
    photoLabel: "COMMONS MEETING PHOTO SLOT",
  },
  {
    id: "beinecke-detective",
    title: "Beinecke Detail Detective",
    kicker: "YALE PUZZLE",
    category: "puzzle",
    duration: "35 MIN",
    location: "Beinecke public exhibition area",
    description: "Use a staff-reviewed clue card to identify one architectural detail and one collection fact. Stay only in public areas during confirmed open hours.",
    why: "You enjoy history and puzzles, and this category has less progress than your others.",
    walk: "8 min walk",
    proof: "Accepted answer or checkpoint code",
    verification: "answer",
    xp: 20,
    rp: 1,
    color: "#a24e6d",
    icon: "▦",
    interests: ["History", "Architecture", "Literature"],
    checklist: ["Confirm the venue is open in the app", "Remain in the public exhibition area", "Answer the two staff-approved clues"],
    photoLabel: "BEINECKE CAMPUS PHOTO SLOT",
  },
  {
    id: "bookstore-trail",
    title: "Bookstore Curiosity Trail",
    kicker: "VISIT A PLACE",
    category: "place",
    duration: "30 MIN",
    location: "Yale Bookstore · approved hours",
    description: "Visit the bookstore without buying anything. Find a book outside your usual subject and save one question its title makes you ask.",
    why: "A low-cost way to encounter a subject just beyond your normal intellectual neighborhood.",
    walk: "10 min each way",
    proof: "One-time location check + title note",
    verification: "location",
    xp: 10,
    rp: 1,
    color: "#6f42c1",
    icon: "▤",
    interests: ["Literature", "Philosophy", "Science"],
    checklist: ["Confirm the destination is within today’s active boundary", "No purchase is required", "Choose a title without photographing people"],
    photoLabel: "YALE BOOKSTORE PHOTO SLOT",
  },
  {
    id: "capstone-cross-pollination",
    title: "Capstone Cross-Pollination",
    kicker: "STRETCH CONVERSATION",
    category: "people",
    duration: "30 MIN",
    location: "Approved dining table · 6:00 PM",
    description: "Meet two opt-in scholars from different streams. Share one capstone challenge and borrow one method from somebody else’s discipline.",
    why: "Your matching preference asks for one common thread and one genuinely different way of thinking.",
    walk: "During approved dinner block",
    proof: "Mutual group code + method takeaway",
    verification: "peer-code",
    xp: 30,
    rp: 1,
    color: "#177764",
    icon: "✦",
    interests: ["Capstone", "Interdisciplinary", "Leadership"],
    checklist: ["Accept the trio match before identities are revealed", "Meet only in the assigned public dining area", "Leave or report at any time without penalty"],
    photoLabel: "DINING CONNECTION PHOTO SLOT",
  },
  {
    id: "yale-geoguessr",
    title: "Yale GeoGuessr",
    kicker: "GEOGRAPHY PUZZLE",
    category: "puzzle",
    duration: "30 MIN",
    location: "Inside the approved campus map",
    description: "Study three preapproved campus-detail images and place them on the pixel map. Visit one answer location only if it is open and public.",
    why: "This turns campus geography into a puzzle while avoiding room numbers, dorm details, and restricted spaces.",
    walk: "Up to 12 min",
    proof: "Three guesses + one scene photo",
    verification: "photo",
    xp: 20,
    rp: 1,
    color: "#b05a2a",
    icon: "◎",
    interests: ["Geography", "Architecture", "Photography"],
    checklist: ["Use only preapproved images", "Do not identify dorm rooms or private spaces", "Photograph architecture without people"],
    photoLabel: "GEOGUESSR IMAGE SET SLOT",
  },
  {
    id: "taste-walk",
    title: "Taste of New Haven Walk",
    kicker: "OPT-IN FOOD QUEST",
    category: "place",
    duration: "40 MIN",
    location: "One staff-approved in-boundary venue",
    description: "Walk with an opt-in group to a budget- and diet-compatible venue. A purchase is never required; a free menu observation earns the same reward.",
    why: "Food preferences act only as hard exclusions, never as public profile information.",
    walk: "10 min each way",
    proof: "Location or venue code",
    verification: "location",
    xp: 20,
    rp: 1,
    color: "#6f42c1",
    icon: "♨",
    paid: true,
    interests: ["Food", "Culture", "Conversation"],
    checklist: ["Use only the venue selected by staff filters", "Check ingredients directly with the venue", "Choose the free alternative if you do not want to spend"],
    photoLabel: "APPROVED VENUE PHOTO SLOT",
  },
];

const CATEGORY_META: Record<Category, { label: string; icon: string }> = {
  place: { label: "VISIT A PLACE", icon: "⌖" },
  people: { label: "MEET PEOPLE", icon: "♟" },
  puzzle: { label: "SOLVE A PUZZLE", icon: "?" },
};

type LatLng = [number, number];

type LeafletLayer = {
  addTo(map: LeafletMapInstance): LeafletLayer;
  bindPopup(content: string): LeafletLayer;
};

type LeafletBoundary = LeafletLayer & {
  getBounds(): unknown;
};

type LeafletMapInstance = {
  setView(center: LatLng, zoom: number): LeafletMapInstance;
  fitBounds(bounds: unknown, options?: { padding?: [number, number] }): LeafletMapInstance;
  invalidateSize(): void;
  remove(): void;
};

type LeafletNamespace = {
  map(element: HTMLElement, options?: { zoomControl?: boolean; scrollWheelZoom?: boolean }): LeafletMapInstance;
  tileLayer(url: string, options: { maxZoom: number; attribution: string }): LeafletLayer;
  polygon(points: LatLng[], options: { color: string; weight: number; dashArray: string; fillColor: string; fillOpacity: number }): LeafletBoundary;
  circleMarker(point: LatLng, options: { radius: number; color: string; weight: number; fillColor: string; fillOpacity: number }): LeafletLayer;
};

declare global {
  interface Window {
    L?: LeafletNamespace;
  }
}

const CAMPUS_LOCATIONS: Array<{ name: string; point: LatLng; note: string; questIds: string[] }> = [
  { name: "Old Campus", point: [41.30827, -72.92802], note: "Orientation landmark · public outdoor paths", questIds: ["campus-compass"] },
  { name: "Beinecke Library", point: [41.31136, -72.92708], note: "Public exhibition access only when confirmed open", questIds: ["campus-compass", "beinecke-detective"] },
  { name: "Sterling Memorial Library", point: [41.31191, -72.92858], note: "Staff-approved public areas only", questIds: [] },
  { name: "Yale Schwarzman Center", point: [41.30973, -72.92636], note: "Potential staffed Interest Bridge meeting point", questIds: ["one-thread-new-lens", "capstone-cross-pollination"] },
  { name: "Yale University Art Gallery", point: [41.30825, -72.93062], note: "Public gallery tasks only during approved hours", questIds: ["yale-geoguessr"] },
  { name: "Yale Bookstore", point: [41.31043, -72.92963], note: "No purchase required", questIds: ["bookstore-trail"] },
  { name: "Payne Whitney Gymnasium", point: [41.3131, -72.93085], note: "Access-dependent; staff approval required", questIds: [] },
];

const DEMO_BOUNDARY: LatLng[] = [
  [41.30745, -72.9315],
  [41.30745, -72.92515],
  [41.31385, -72.92495],
  [41.31405, -72.93165],
];

function waitForLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise<LeafletNamespace>((resolve, reject) => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (window.L) {
        window.clearInterval(timer);
        resolve(window.L);
      } else if (Date.now() - startedAt > 8000) {
        window.clearInterval(timer);
        reject(new Error("Leaflet did not load"));
      }
    }, 100);
  });
}

function dailyOffers(day: number, profile: Profile): Quest[] {
  if (day <= 4) {
    return profile.socialOptIn
      ? [QUESTS.find((quest) => quest.id === "campus-compass")!, QUESTS.find((quest) => quest.id === "one-thread-new-lens")!]
      : [QUESTS.find((quest) => quest.id === "campus-compass")!, QUESTS.find((quest) => quest.id === "dining-north-star")!];
  }
  if (day % 3 === 0 && profile.socialOptIn) {
    return [QUESTS.find((quest) => quest.id === "capstone-cross-pollination")!, QUESTS.find((quest) => quest.id === "beinecke-detective")!];
  }
  const placeQuest = profile.budget === "free" ? QUESTS.find((quest) => quest.id === "bookstore-trail")! : QUESTS.find((quest) => quest.id === "taste-walk")!;
  return [placeQuest, QUESTS.find((quest) => quest.id === "yale-geoguessr")!];
}

export default function Home() {
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [day, setDay] = useState(3);
  const [phase, setPhase] = useState<"offers" | "active" | "complete">("offers");
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [xp, setXp] = useState(30);
  const [rp, setRp] = useState(2);
  const [completed, setCompleted] = useState(2);
  const [categoryXp, setCategoryXp] = useState<Record<Category, number>>({ place: 20, people: 10, puzzle: 0 });
  const [lastBonus, setLastBonus] = useState(0);
  const [showProof, setShowProof] = useState(false);
  const [showSafety, setShowSafety] = useState(false);
  const [showLogic, setShowLogic] = useState(false);
  const [showMatch, setShowMatch] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [proofCode, setProofCode] = useState("");
  const [reflection, setReflection] = useState("");
  const [answer, setAnswer] = useState("");
  const [photoReady, setPhotoReady] = useState(false);
  const [locationState, setLocationState] = useState<"idle" | "checking" | "verified" | "denied">("idle");
  const [reviewing, setReviewing] = useState(false);

  const offers = useMemo(() => profile ? dailyOffers(day, profile) : [], [day, profile]);
  const allChecked = Boolean(selectedQuest && checked.length === selectedQuest.checklist.length);

  async function enterCohort(nextCohort: Cohort) {
    setCohort(nextCohort);
    setLoadingProfile(true);
    try {
      const response = await fetch(`/api/profile?cohort=${encodeURIComponent(nextCohort.code)}`);
      if (response.ok) {
        const payload = await response.json() as { profile?: Profile | null };
        if (payload.profile) {
          setProfile(payload.profile);
          setProfileSaved(true);
        }
      }
    } catch {
      // The prototype remains usable when local persistence is unavailable.
    } finally {
      setLoadingProfile(false);
    }
  }

  async function saveProfile(nextProfile: Profile) {
    setProfile(nextProfile);
    try {
      const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextProfile) });
      setProfileSaved(response.ok);
    } catch {
      setProfileSaved(false);
    }
  }

  function chooseQuest(quest: Quest) {
    setSelectedQuest(quest);
    setPhase("active");
    setChecked([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleCheck(index: number) {
    setChecked((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
  }

  function verifyLocation() {
    setLocationState("checking");
    if (!("geolocation" in navigator)) {
      setLocationState("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setLocationState("verified"),
      () => setLocationState("denied"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 },
    );
  }

  function proofIsReady() {
    if (!selectedQuest) return false;
    if (selectedQuest.verification === "location") return locationState === "verified" || proofCode.trim().length >= 4 || photoReady;
    if (selectedQuest.verification === "peer-code") return proofCode.trim().length >= 4 && reflection.trim().length >= 12;
    if (selectedQuest.verification === "answer") return answer.trim().length >= 3;
    return photoReady;
  }

  function completeQuest() {
    if (!selectedQuest || !proofIsReady()) return;
    setReviewing(true);
    window.setTimeout(() => {
      const previousCategoryXp = categoryXp[selectedQuest.category];
      const nextCategoryXp = previousCategoryXp + selectedQuest.xp;
      const categoryBonus = previousCategoryXp < 80 && nextCategoryXp >= 80 ? 3 : 0;
      setCategoryXp((current) => ({ ...current, [selectedQuest.category]: nextCategoryXp }));
      setXp((current) => current + selectedQuest.xp);
      setRp((current) => current + selectedQuest.rp + categoryBonus);
      setCompleted((current) => current + 1);
      setLastBonus(categoryBonus);
      setReviewing(false);
      setShowProof(false);
      setPhase("complete");
    }, 900);
  }

  function previewNextDay() {
    setDay((current) => Math.min(12, current + 1));
    setPhase("offers");
    setSelectedQuest(null);
    setChecked([]);
    setProofCode("");
    setReflection("");
    setAnswer("");
    setPhotoReady(false);
    setLocationState("idle");
    setLastBonus(0);
  }

  if (!cohort) return <InviteGate onJoin={enterCohort} />;
  if (loadingProfile) return <LoadingWorld cohort={cohort} />;
  if (!profile) return <ProfileSetup cohort={cohort} onSave={saveProfile} />;

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="SideQuest home"><BrandMark /><span>SIDEQUEST</span><em>YYGS</em></a>
        <nav aria-label="Main navigation">
          <button onClick={() => setShowMatch(true)}>INTEREST BRIDGE</button>
          <button onClick={() => setShowLeaderboard(true)}>RANKINGS</button>
          <button onClick={() => setShowLogic(true)}>HOW IT WORKS</button>
          <button onClick={() => setShowSafety(true)}>SAFETY</button>
        </nav>
        <div className="score-cluster"><span><b>{rp}</b> RP</span><span><b>{xp}</b> XP</span><div className="avatar">✦</div></div>
      </header>

      <div className="prototype-banner" id="top">
        <span>● {cohort.shortName}</span>
        <p>DAY {day} OF 12 · {profile.pseudonym} · {profile.stream} · {profileSaved ? "PROFILE SAVED" : "LOCAL DEMO PROFILE"}</p>
        <button onClick={() => setShowSafety(true)}>APPROVED ZONES ONLY →</button>
      </div>

      {phase === "complete" && selectedQuest ? (
        <CompletionScreen quest={selectedQuest} xp={xp} rp={rp} completed={completed} categoryBonus={lastBonus} day={day} onContinue={previewNextDay} />
      ) : (
        <section className="dashboard">
          <div className="quest-column">
            <FreeTimeStatus day={day} />
            {phase === "offers" ? (
              <DailyChoice day={day} offers={offers} profile={profile} onChoose={chooseQuest} onSafety={() => setShowSafety(true)} />
            ) : selectedQuest ? (
              <ActiveQuest quest={selectedQuest} checked={checked} onToggle={toggleCheck} onVerify={() => setShowProof(true)} onAbort={() => { setPhase("offers"); setSelectedQuest(null); }} allChecked={allChecked} onSafety={() => setShowSafety(true)} />
            ) : null}
            <ProgressPanel categoryXp={categoryXp} xp={xp} rp={rp} completed={completed} />
          </div>
          <CampusPanel quest={selectedQuest ?? offers[0]} profile={profile} day={day} />
        </section>
      )}

      <footer><p><b>ONE DAILY CHOICE.</b> THREE WAYS TO EXPLORE.</p><span>No speed rewards · No live peer locations · No facial recognition</span></footer>

      {showProof && selectedQuest && (
        <ProofModal quest={selectedQuest} locationState={locationState} onLocation={verifyLocation} code={proofCode} setCode={setProofCode} reflection={reflection} setReflection={setReflection} answer={answer} setAnswer={setAnswer} onPhoto={(event) => setPhotoReady(Boolean(event.target.files?.length))} photoReady={photoReady} canSubmit={proofIsReady()} reviewing={reviewing} onSubmit={completeQuest} onClose={() => setShowProof(false)} />
      )}
      {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}
      {showLogic && <LogicModal onClose={() => setShowLogic(false)} />}
      {showMatch && <MatchModal profile={profile} onClose={() => setShowMatch(false)} />}
      {showLeaderboard && <LeaderboardModal profile={profile} xp={xp} rp={rp} completed={completed} onClose={() => setShowLeaderboard(false)} />}
    </main>
  );
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>;
}

function InviteGate({ onJoin }: { onJoin: (cohort: Cohort) => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const match = INVITE_CODES[code.trim().toUpperCase()];
    if (!match) return setError("That code is not active. Check it or ask your session organizer.");
    onJoin(match);
  }
  return (
    <main className="invite-shell">
      <header className="invite-header"><div className="brand"><BrandMark /><span>SIDEQUEST</span><em>YYGS</em></div><span>INVITE-ONLY CAMPUS ADVENTURES</span></header>
      <section className="invite-stage">
        <div className="invite-copy"><span className="eyebrow">NO NETID PASSWORD. JUST YOUR SESSION CODE.</span><h1>Your adventure<br />starts here.</h1><p>Each YYGS session has its own approved boundary, schedule, quest catalog, and participant pool. The code opens the right world without asking this add-on to handle Yale credentials.</p><div className="three-steps"><span><b>01</b>ENTER A CODE</span><span><b>02</b>BUILD AN INTEREST MAP</span><span><b>03</b>CHOOSE ONE DAILY QUEST</span></div></div>
        <div className="invite-console"><PixelScene /><form onSubmit={submit}><span className="eyebrow">SESSION INVITE</span><label htmlFor="invite-code">INVITE CODE</label><div className="invite-entry"><input id="invite-code" value={code} onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(""); }} placeholder="YYGS-DEMO" autoComplete="off" spellCheck={false} /><button type="submit" disabled={!code.trim()}>ENTER WORLD →</button></div>{error ? <p className="form-error" role="alert">! {error}</p> : <div className="demo-code-picker"><span>DEMO CODES</span><div>{PRESENTATION_CODES.map((demoCode) => <button type="button" key={demoCode} onClick={() => setCode(demoCode)}>{demoCode}</button>)}</div></div>}</form><div className="privacy-note"><b>WHY A CODE?</b>It chooses a cohort, not a public identity. Production codes should be single-use, expiring, and revocable.</div></div>
      </section>
    </main>
  );
}

function LoadingWorld({ cohort }: { cohort: Cohort }) {
  return <main className="loading-world"><BrandMark /><span className="eyebrow">LOADING {cohort.shortName}</span><h1>Opening your campus world…</h1></main>;
}

function ProfileSetup({ cohort, onSave }: { cohort: Cohort; onSave: (profile: Profile) => void }) {
  const [pseudonym, setPseudonym] = useState("");
  const [origin, setOrigin] = useState("");
  const [hobbies, setHobbies] = useState("");
  const [stream, setStream] = useState<Profile["stream"]>("IST");
  const [capstone, setCapstone] = useState("");
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [interestDetail, setInterestDetail] = useState("");
  const [discoveryMode, setDiscoveryMode] = useState<Profile["discoveryMode"]>("bridge");
  const [socialOptIn, setSocialOptIn] = useState(true);
  const [foodRestrictions, setFoodRestrictions] = useState("");
  const [budget, setBudget] = useState<Profile["budget"]>("free");
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);
  const [error, setError] = useState("");

  function toggle(list: string[], item: string, setter: (value: string[]) => void) {
    setter(list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pseudonym.trim().length < 2 || interests.length < 2) return setError("Choose an alias and at least two interests.");
    onSave({ cohortCode: cohort.code, pseudonym: pseudonym.trim(), origin, hobbies, stream, capstone, disciplines, interests, interestDetail, discoveryMode, socialOptIn, foodRestrictions, budget, leaderboardOptIn });
  }

  return (
    <main className="profile-shell">
      <header className="profile-header"><div className="brand"><BrandMark /><span>SIDEQUEST</span><em>YYGS</em></div><div><span>WORLD LOADED</span><b>{cohort.name}</b></div></header>
      <form className="profile-card" onSubmit={submit}>
        <div className="profile-intro"><span className="eyebrow">BUILD YOUR INTEREST MAP</span><h1>What could pull you into a great conversation?</h1><p>This is not a dating profile. SideQuest uses a small, private set of interests to offer either shared-ground or cross-perspective conversations.</p></div>
        <div className="form-section two-col"><label>PIXEL ALIAS<input value={pseudonym} onChange={(event) => setPseudonym(event.target.value)} placeholder="e.g. NovaFox" maxLength={24} /></label><label>WHERE ARE YOU FROM? <small>OPTIONAL / PRIVATE</small><input value={origin} onChange={(event) => setOrigin(event.target.value)} placeholder="Country or broad region" maxLength={80} /></label></div>
        <div className="form-section"><span className="field-label">YYGS STREAM</span><div className="segmented">{(["IST", "SGC", "PLE"] as const).map((item) => <button type="button" className={stream === item ? "selected" : ""} key={item} onClick={() => setStream(item)}>{item}</button>)}</div></div>
        <div className="form-section"><span className="field-label">INTELLECTUAL INTERESTS · PICK AT LEAST TWO</span><div className="chip-grid">{INTERESTS.map((item) => <button type="button" className={interests.includes(item) ? "selected" : ""} key={item} onClick={() => toggle(interests, item, setInterests)}>{item}</button>)}</div></div>
        <div className="form-section"><span className="field-label">DISCIPLINARY LENSES</span><div className="chip-grid subtle">{DISCIPLINES.map((item) => <button type="button" className={disciplines.includes(item) ? "selected" : ""} key={item} onClick={() => toggle(disciplines, item, setDisciplines)}>{item}</button>)}</div></div>
        <div className="form-section two-col"><label>CAPSTONE / QUESTION YOU&apos;RE EXPLORING<textarea value={capstone} onChange={(event) => setCapstone(event.target.value)} placeholder="What problem keeps pulling you back?" maxLength={180} /></label><label>HOBBIES / SPORTS<textarea value={hobbies} onChange={(event) => setHobbies(event.target.value)} placeholder="Running, debate, jazz, robotics…" maxLength={180} /></label></div>
        <div className="form-section"><label>INTERESTS, IN YOUR OWN WORDS <small>PRIVATE · 500 CHARACTERS</small><textarea value={interestDetail} onChange={(event) => setInterestDetail(event.target.value)} placeholder="Tell the matcher what kind of ideas or collaborations excite you." maxLength={500} /></label></div>
        <div className="form-section three-col"><label>MATCHING STYLE<select value={discoveryMode} onChange={(event) => setDiscoveryMode(event.target.value as Profile["discoveryMode"])}><option value="adjacent">Shared ground</option><option value="bridge">One shared + one different</option><option value="different">Surprise me</option></select></label><label>MAX FOOD BUDGET<select value={budget} onChange={(event) => setBudget(event.target.value as Profile["budget"])}><option value="free">$0 / free only</option><option value="10">Up to $10</option><option value="20">Up to $20</option></select></label><label>FOOD RESTRICTIONS<input value={foodRestrictions} onChange={(event) => setFoodRestrictions(event.target.value)} placeholder="Optional / private" /></label></div>
        <div className="consent-row"><label><input type="checkbox" checked={socialOptIn} onChange={(event) => setSocialOptIn(event.target.checked)} /><span><b>Offer me interest-based trio conversations</b>Identities reveal only after everyone accepts.</span></label><label><input type="checkbox" checked={leaderboardOptIn} onChange={(event) => setLeaderboardOptIn(event.target.checked)} /><span><b>Show my pixel alias on rankings</b>Off by default; no real names or bottom ranks.</span></label></div>
        {error && <p className="form-error">! {error}</p>}
        <div className="profile-submit"><p>No NetID password is collected. A real pilot must use Yale-approved SSO or a single-use participant claim code.</p><button type="submit">SAVE & REVEAL TODAY&apos;S QUESTS →</button></div>
      </form>
    </main>
  );
}

function FreeTimeStatus({ day }: { day: number }) {
  return <div className="time-window"><div><i className="status-pip" /><span><b>FREE TIME ACTIVE</b><small>One quest may be chosen today</small></span></div><div><small>QUEST WINDOW</small><b>DAY {day} · 3:30–4:45 PM</b></div><div><small>NEXT REQUIRED EVENT</small><b>5:00 PM · Dinner</b></div></div>;
}

function DailyChoice({ day, offers, profile, onChoose, onSafety }: { day: number; offers: Quest[]; profile: Profile; onChoose: (quest: Quest) => void; onSafety: () => void }) {
  return (
    <section className="daily-choice">
      <div className="choice-heading"><div><span className="eyebrow">TODAY&apos;S TWO PATHS · CHOOSE UP TO ONE</span><h1>{day <= 4 ? "Learn the world. Meet a new lens." : "Two safe paths. One real story."}</h1></div><span className="daily-lock">1 CHOICE / DAY</span></div>
      <div className="choice-grid">{offers.map((quest, index) => <QuestChoiceCard key={quest.id} quest={quest} index={index} profile={profile} onChoose={() => onChoose(quest)} />)}</div>
      <div className="choice-policy"><span>↻</span><p><b>Not workable for you?</b> Safety, accessibility, budget, dietary, and social-comfort swaps never cost XP or RP.</p><button onClick={onSafety}>VIEW SWAP RULES</button></div>
    </section>
  );
}

function QuestChoiceCard({ quest, index, profile, onChoose }: { quest: Quest; index: number; profile: Profile; onChoose: () => void }) {
  const personalReason = quest.category === "people" ? `Matches your ${profile.discoveryMode === "bridge" ? "shared-ground + different-lens" : profile.discoveryMode} preference.` : quest.why;
  return (
    <article className="choice-card" style={{ "--quest-color": quest.color } as React.CSSProperties}>
      <div className="choice-number">PATH {String.fromCharCode(65 + index)}</div>
      <div className="quest-photo"><span>{quest.photoLabel}</span><i>{quest.icon}</i><small>ADMIN PHOTO / IMAGE SLOT</small></div>
      <div className="choice-body"><div className="tag-row"><span>{CATEGORY_META[quest.category].label}</span>{quest.orientation && <span>ORIENTATION</span>}<span>{quest.duration}</span></div><h2>{quest.title}</h2><p className="quest-location">⌖ {quest.location}</p><p className="quest-description">{quest.description}</p><div className="why-box"><b>WHY THIS ONE?</b>{personalReason}</div><div className="reward-row"><span><b>{quest.xp}</b> XP</span><span><b>+{quest.rp}</b> RP</span><span><b>{quest.walk}</b> WALK</span><span><b>{quest.proof}</b> PROOF</span></div><button className="primary-button" onClick={onChoose}>CHOOSE THIS QUEST →</button></div>
    </article>
  );
}

function ActiveQuest({ quest, checked, onToggle, onVerify, onAbort, allChecked, onSafety }: { quest: Quest; checked: number[]; onToggle: (index: number) => void; onVerify: () => void; onAbort: () => void; allChecked: boolean; onSafety: () => void }) {
  return (
    <article className="active-card" style={{ "--quest-color": quest.color } as React.CSSProperties}>
      <div className="active-title"><div><span className="eyebrow">QUEST IN PROGRESS · {CATEGORY_META[quest.category].label}</span><h1>{quest.title}</h1><p>⌖ {quest.location}</p></div><div><small>RETURN BY 4:45 PM</small><b>00:37:18</b></div></div>
      <div className="active-grid"><div><span className="field-label">QUEST CHECKLIST</span>{quest.checklist.map((item, index) => <button key={item} className={checked.includes(index) ? "check-item done" : "check-item"} onClick={() => onToggle(index)}><i>{checked.includes(index) ? "✓" : index + 1}</i><span>{item}</span></button>)}<div className="boundary-note"><b>ONE-TIME CHECKS ONLY</b>Location is requested only when you press verify. No route, background tracking, or peer map is stored.</div></div><aside><div className="active-icon">{quest.icon}</div><div className="active-reward"><b>{quest.xp} XP</b><span>+{quest.rp} RP WHEN VERIFIED</span></div><button className="primary-button" disabled={!allChecked} onClick={onVerify}>{allChecked ? "VERIFY COMPLETION →" : "FINISH CHECKLIST"}</button><button className="help-button" onClick={onSafety}>! HELP / SWAP / REPORT</button><button className="abort-button" onClick={onAbort}>ABORT WITH NO PENALTY</button></aside></div>
    </article>
  );
}

function ProgressPanel({ categoryXp, xp, rp, completed }: { categoryXp: Record<Category, number>; xp: number; rp: number; completed: number }) {
  return <section className="progress-panel"><div><span className="eyebrow">CATEGORY MASTERY</span><h2>Explore broadly. Earn +3 RP at 80 XP.</h2></div><div className="category-meters">{(Object.keys(CATEGORY_META) as Category[]).map((category) => <div key={category}><span><b>{CATEGORY_META[category].icon} {CATEGORY_META[category].label}</b>{categoryXp[category]}/80 XP</span><i><em style={{ width: `${Math.min(100, (categoryXp[category] / 80) * 100)}%` }} /></i></div>)}</div><div className="score-totals"><span><b>{rp}</b> RP</span><span><b>{xp}</b> XP</span><span><b>{completed}</b> DONE</span></div></section>;
}

function CampusPanel({ quest, profile, day }: { quest?: Quest; profile: Profile; day: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const [mapState, setMapState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setMapState("loading");

    waitForLeaflet().then((leaflet) => {
      if (cancelled || !containerRef.current) return;
      mapRef.current?.remove();
      const map = leaflet.map(containerRef.current, { zoomControl: true, scrollWheelZoom: false }).setView([41.31075, -72.9282], 15);
      mapRef.current = map;

      leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      const boundary = leaflet.polygon(DEMO_BOUNDARY, {
        color: "#6f42c1",
        weight: 4,
        dashArray: "8 7",
        fillColor: "#8f6bc1",
        fillOpacity: 0.08,
      }).addTo(map).bindPopup("Demo boundary only. YYGS staff must replace this polygon before any real pilot.") as LeafletBoundary;

      CAMPUS_LOCATIONS.forEach((location) => {
        const selected = Boolean(quest && location.questIds.includes(quest.id));
        leaflet.circleMarker(location.point, {
          radius: selected ? 11 : 7,
          color: selected ? "#17131f" : "#ffffff",
          weight: selected ? 4 : 3,
          fillColor: selected ? "#efbd4d" : "#6f42c1",
          fillOpacity: 1,
        }).addTo(map).bindPopup(`<strong>${location.name}</strong><br>${location.note}${selected ? "<br><b>Today’s quest location</b>" : ""}`);
      });

      map.fitBounds(boundary.getBounds(), { padding: [18, 18] });
      window.setTimeout(() => map.invalidateSize(), 0);
      setMapState("ready");
    }).catch(() => {
      if (!cancelled) setMapState("error");
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [quest?.id]);

  return <aside className="campus-panel"><div className="panel-heading"><div><span className="eyebrow">REAL CAMPUS MAP · LEAFLET</span><h2>Day {day} map</h2></div><span>● DEMO BOUNDARY</span></div><div className="leaflet-map-wrap"><div ref={containerRef} className="leaflet-map" aria-label="Interactive map of approved Yale campus quest locations" />{mapState !== "ready" && <div className={`map-load-state ${mapState}`}>{mapState === "error" ? "MAP TILES UNAVAILABLE · CHECK INTERNET CONNECTION" : "LOADING REAL CAMPUS MAP…"}</div>}<div className="map-key"><span><i className="standard" /> APPROVED LOCATION</span><span><i className="selected" /> TODAY&apos;S QUEST</span></div></div><div className="map-note"><b>NO LIVE STUDENT DOTS</b><p>Real campus places are shown, but {profile.pseudonym}&apos;s location is requested only during one-time verification. The purple polygon is a demo—not an official YYGS boundary.</p></div><div className="match-teaser"><span>♟</span><div><b>INTEREST BRIDGE READY</b><p>1 shared interest · 2 different streams · public meeting point</p></div></div></aside>;
}

function ProofModal({ quest, locationState, onLocation, code, setCode, reflection, setReflection, answer, setAnswer, onPhoto, photoReady, canSubmit, reviewing, onSubmit, onClose }: { quest: Quest; locationState: "idle" | "checking" | "verified" | "denied"; onLocation: () => void; code: string; setCode: (value: string) => void; reflection: string; setReflection: (value: string) => void; answer: string; setAnswer: (value: string) => void; onPhoto: (event: ChangeEvent<HTMLInputElement>) => void; photoReady: boolean; canSubmit: boolean; reviewing: boolean; onSubmit: () => void; onClose: () => void }) {
  return <div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-labelledby="proof-title"><button className="modal-close" onClick={onClose} aria-label="Close verification">×</button><span className="eyebrow">PRIVATE TASK-SPECIFIC PROOF</span><h2 id="proof-title">Verify “{quest.title}”</h2><p className="modal-lede">Only collect the minimum signal needed for this kind of quest. A face is never used to identify you.</p>
    {quest.verification === "location" && <div className="verification-block"><b>OPTION A · ONE-TIME LOCATION</b><p>Your browser will ask permission only after you press the button. The real system should store only pass/fail for the approved zone—not coordinates.</p><button className={`location-button ${locationState}`} onClick={onLocation}>{locationState === "checking" ? "CHECKING…" : locationState === "verified" ? "✓ APPROVED ZONE CONFIRMED" : locationState === "denied" ? "LOCATION UNAVAILABLE · USE AN ALTERNATIVE" : "CHECK MY LOCATION ONCE"}</button><label>OPTION B · VENUE / STAFF CODE<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="E.G. STAR-7" /></label><label className="camera-box"><input type="file" accept="image/*" capture="environment" onChange={onPhoto} /><span>▣</span><b>{photoReady ? "SCENE PHOTO READY" : "OPTION C · FRESH LANDMARK PHOTO"}</b><small>No selfie required; keep other people out of frame.</small></label></div>}
    {quest.verification === "peer-code" && <div className="verification-block"><b>MUTUAL GROUP CONFIRMATION</b><p>Every consenting trio receives the same short-lived encounter code. Typed names cannot verify this task.</p><label>GROUP CODE<input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="E.G. BRIDGE-4" /></label><label>ONE PRIVATE TAKEAWAY<textarea value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="What idea or method surprised you? Do not include anyone’s full name." maxLength={280} /></label></div>}
    {quest.verification === "answer" && <div className="verification-block"><b>PUZZLE RESPONSE</b><p>The production checker should accept normalized variants and send ambiguous responses to review.</p><label>YOUR ANSWER<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Enter the clue answer or observation…" maxLength={240} /></label></div>}
    {quest.verification === "photo" && <div className="verification-block"><label className="camera-box large"><input type="file" accept="image/*" capture="environment" onChange={onPhoto} /><span>▣</span><b>{photoReady ? "CAMPUS DETAIL READY" : "CAPTURE A FRESH CAMPUS DETAIL"}</b><small>No rooms, badges, schedules, faces, or non-consenting people.</small></label></div>}
    <div className="privacy-note"><b>PROTOTYPE PRIVACY</b>Files remain in this browser demo. A pilot needs private storage, EXIF stripping, access logs, manual appeal, and automatic deletion.</div><button className="primary-button full" disabled={!canSubmit || reviewing} onClick={onSubmit}>{reviewing ? "CHECKING PRIVATE PROOF…" : "SUBMIT & AWARD REWARD →"}</button></section></div>;
}

function MatchModal({ profile, onClose }: { profile: Profile; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  return <div className="modal-backdrop"><section className="modal match-modal"><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">INTEREST BRIDGE · MUTUAL OPT-IN</span><h2>Your potential conversation trio</h2><p className="modal-lede">Not people-swiping: one shared anchor, one different lens, and a structured 30-minute endpoint.</p><div className="bridge-diagram"><div><i>✦</i><b>{profile.pseudonym}</b><span>{profile.stream}</span></div><em>+ {profile.interests[0] ?? "Curiosity"}</em><div><i>◈</i><b>Mira</b><span>IST · Physics</span></div><em>+ DIFFERENT LENS</em><div><i>◆</i><b>Noor</b><span>PLE · Ethics</span></div></div><div className="bridge-details"><div><b>SHARED THREAD</b><span>{profile.interests[0] ?? "Interdisciplinary ideas"}</span></div><div><b>DIFFERENT LENSES</b><span>Physics · Ethics · {profile.stream}</span></div><div><b>PUBLIC MEETING</b><span>Commons staffed table · 4:00 PM</span></div></div><div className="conversation-prompts"><b>STARTER PROMPTS</b><p>1. What is one belief your field made you revise?</p><p>2. What tool from another discipline would improve your capstone?</p><p>3. What question would you explore together in one week?</p></div><div className="cvent-status"><span>CV</span><p><b>CVENT BRIDGE: NOT CONNECTED</b>A real integration needs official server-side API credentials. The public API cannot clone Cvent’s full UI or send Attendee Hub chat/push messages.</p></div><button className="primary-button full" disabled={sent || !profile.socialOptIn} onClick={() => setSent(true)}>{sent ? "✓ PROTOTYPE INVITE QUEUED" : profile.socialOptIn ? "SEND MUTUAL OPT-IN INVITE" : "SOCIAL MATCHING IS OFF"}</button></section></div>;
}

function LeaderboardModal({ profile, xp, rp, completed, onClose }: { profile: Profile; xp: number; rp: number; completed: number; onClose: () => void }) {
  const rows = [{ alias: "CedarByte", rp: 9, xp: 170, done: 7 }, { alias: "AtlasMoth", rp: 8, xp: 190, done: 7 }, { alias: profile.pseudonym, rp, xp, done: completed }, { alias: "MangoQuark", rp: 5, xp: 130, done: 6 }].sort((a, b) => b.rp - a.rp || b.xp - a.xp || b.done - a.done);
  return <div className="modal-backdrop"><section className="modal"><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">OPT-IN COHORT RANKINGS</span><h2>RP first. XP second. Tasks third.</h2><p className="modal-lede">One rewarded quest per day keeps the playing field equal. Speed is never a tie-breaker.</p>{profile.leaderboardOptIn ? <div className="leaderboard"><div className="leaderboard-head"><span>RANK / PIXEL ALIAS</span><span>RP</span><span>XP</span><span>DONE</span></div>{rows.map((row, index) => <div className={row.alias === profile.pseudonym ? "you" : ""} key={row.alias}><span><i>{index + 1}</i>{row.alias}</span><b>{row.rp}</b><b>{row.xp}</b><b>{row.done}</b></div>)}</div> : <div className="ranking-optout"><b>YOUR ALIAS IS HIDDEN</b><p>You can still earn rewards and see private progress. Public individual rankings are off unless you explicitly opt in.</p></div>}<div className="cohort-goal"><b>COOPERATIVE GOAL</b><span>68% of the approved landmark set explored</span><i><em style={{ width: "68%" }} /></i></div></section></div>;
}

function SafetyModal({ onClose }: { onClose: () => void }) {
  const rules = [["Public places only", "Staff-approved, open, accessible zones."], ["Consent before matching", "Trios reveal only after everyone accepts."], ["No credential collection", "NetID passwords belong only on official Yale SSO."], ["Minimal proof", "One-time location, mutual code, answer, or scene photo."], ["Equal alternatives", "Free, accessible, no-camera swaps earn equal rewards."], ["Leave freely", "Abort, block, report, or contact staff without penalty."]];
  return <div className="modal-backdrop"><section className="modal"><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">NON-NEGOTIABLE GUARDRAILS</span><h2>Connection without coercion.</h2><p className="modal-lede">Randomness operates only after session rules, safety, schedule, access, budget, dietary, and personal constraints remove incompatible tasks.</p><div className="rule-grid">{rules.map(([title, body], index) => <div key={title}><i>{index + 1}</i><p><b>{title}</b>{body}</p></div>)}</div><div className="danger-note"><b>FEEL UNSAFE?</b>Stop, return to an approved staffed location, and follow official YYGS support guidance. The app is not an emergency service.</div><button className="primary-button full" onClick={onClose}>I UNDERSTAND</button></section></div>;
}

function LogicModal({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop"><section className="modal"><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">TWO TASKS · THREE CATEGORIES · ONE CHOICE</span><h2>How today’s paths are selected</h2><div className="logic-flow"><div><i>1</i><p><b>HARD FILTERS</b>Day 2–12, boundary, open hours, free-time return buffer, capacity, accessibility, diet, budget, and consent.</p></div><span>→</span><div><i>2</i><p><b>PERSONAL FIT</b>Interests, stream, capstone, category balance, matching style, and novelty.</p></div><span>→</span><div><i>3</i><p><b>SAFE CHANCE</b>Two eligible tasks from different categories. You choose at most one.</p></div></div><div className="formula"><span>30% interests</span><span>25% novelty / different lens</span><span>15% category balance</span><span>15% social fit</span><span>10% logistics</span><span>5% chance</span></div><p className="fine-print">Hard safety filters are never converted into scores. AI may rewrite flavor text, but it cannot invent or approve a physical-world task.</p><button className="primary-button full" onClick={onClose}>BACK TO TODAY&apos;S PATHS</button></section></div>;
}

function CompletionScreen({ quest, xp, rp, completed, categoryBonus, day, onContinue }: { quest: Quest; xp: number; rp: number; completed: number; categoryBonus: number; day: number; onContinue: () => void }) {
  return <section className="completion-screen"><div className="victory-mark">✓</div><span className="eyebrow">DAY {day} QUEST VERIFIED</span><h1>{quest.title}</h1><p>One new place, person, or perspective—without giving randomness control over your boundaries.</p><div className="reward-burst"><b>+{quest.xp} XP</b><span>+{quest.rp} RP{categoryBonus ? ` · +${categoryBonus} CATEGORY RP` : ""}</span></div><div className="completion-stats"><span><b>{rp}</b> TOTAL RP</span><span><b>{xp}</b> TOTAL XP</span><span><b>{completed}</b> VERIFIED TASKS</span></div><div className="daily-complete-note"><b>TODAY&apos;S CHOICE IS USED</b>Additional tasks do not earn rewards. This protects free time and keeps rankings fair.</div><button className="primary-button" onClick={onContinue}>{day < 12 ? "PREVIEW NEXT DAY (DEMO) →" : "VIEW SESSION RECAP →"}</button></section>;
}

function PixelScene() {
  return <div className="pixel-scene" aria-hidden="true"><div className="pixel-sun" /><div className="pixel-building"><i /><i /><i /><i /><i /><i /></div><div className="pixel-ground" /><span className="scene-player">✦</span><span className="scene-pin">!</span></div>;
}
