"use client";

import { ChangeEvent, useMemo, useState } from "react";

type Quest = {
  id: number;
  title: string;
  kicker: string;
  categories: string[];
  duration: string;
  location: string;
  description: string;
  reason: string;
  walk: string;
  proof: string;
  color: string;
  icon: string;
  checklist: string[];
};

const QUESTS: Quest[] = [
  {
    id: 1,
    title: "Hidden Geometry",
    kicker: "ARCHITECTURE QUEST",
    categories: ["EXPLORE", "CREATE"],
    duration: "45 MIN",
    location: "Yale Schwarzman Center",
    description:
      "Explore the approved public Commons + Rotunda. Find three repeated shapes, then sketch how they form a pattern.",
    reason: "You like architecture, want a quiet quest, and have 62 minutes free.",
    walk: "8 min walk",
    proof: "Photo of sketch or reflection",
    color: "#6f42c1",
    icon: "▦",
    checklist: [
      "Stay in the public Commons + Rotunda",
      "Find three repeating shapes",
      "Make a quick sketch of the pattern",
    ],
  },
  {
    id: 2,
    title: "One-Square Sound Map",
    kicker: "OBSERVATION QUEST",
    categories: ["REFLECT", "CREATE"],
    duration: "30 MIN",
    location: "Approved Old Campus courtyard",
    description:
      "Choose one comfortable spot and draw a tiny map of five sounds you notice. No audio recording needed.",
    reason: "You chose creative, sensory-friendly activities and a low-energy pace.",
    walk: "5 min walk",
    proof: "Photo of map or short note",
    color: "#1d7f6e",
    icon: "♪",
    checklist: [
      "Pick an approved public seating area",
      "Listen for five distinct sounds",
      "Place each sound on a hand-drawn map",
    ],
  },
  {
    id: 3,
    title: "Architecture NPC",
    kicker: "DISCOVERY QUEST",
    categories: ["DISCOVER", "CREATE"],
    duration: "40 MIN",
    location: "Cross Campus approved path",
    description:
      "Find a public building detail that looks like a face or creature. Give it a name and a two-line backstory.",
    reason: "This is a new category for you and fits your outdoor preference.",
    walk: "7 min walk",
    proof: "Live scene photo or description",
    color: "#ba5d21",
    icon: "♜",
    checklist: [
      "Remain on the approved walking path",
      "Find one face-like architectural detail",
      "Write its name and two-line backstory",
    ],
  },
  {
    id: 4,
    title: "Five-Minute Museum",
    kicker: "CURATOR QUEST",
    categories: ["CREATE", "REFLECT"],
    duration: "35 MIN",
    location: "Approved residential common room",
    description:
      "Choose five safe objects already on display and write a one-line museum label for each—without moving anything.",
    reason: "Rain mode is on, and you asked for an indoor creative option.",
    walk: "3 min walk",
    proof: "Five private text labels",
    color: "#b13f62",
    icon: "✦",
    checklist: [
      "Use only the approved public common area",
      "Choose five objects without touching them",
      "Write one imaginative label per object",
    ],
  },
];

type ProofMethod = "camera" | "reflection" | "code";

export default function Home() {
  const [questIndex, setQuestIndex] = useState(0);
  const [phase, setPhase] = useState<"reveal" | "active" | "complete">("reveal");
  const [rerolls, setRerolls] = useState(2);
  const [xp, setXp] = useState(460);
  const [checked, setChecked] = useState<number[]>([]);
  const [showProof, setShowProof] = useState(false);
  const [showSafety, setShowSafety] = useState(false);
  const [showLogic, setShowLogic] = useState(false);
  const [proofMethod, setProofMethod] = useState<ProofMethod>("camera");
  const [proofReady, setProofReady] = useState(false);
  const [reflection, setReflection] = useState("");
  const [code, setCode] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [completedCount, setCompletedCount] = useState(3);

  const quest = QUESTS[questIndex];
  const levelProgress = useMemo(() => ((xp - 300) / 400) * 100, [xp]);
  const allChecked = checked.length === quest.checklist.length;

  function rerollQuest() {
    setQuestIndex((current) => (current + 1) % QUESTS.length);
    setRerolls((current) => Math.max(0, current - 1));
    setChecked([]);
  }

  function startQuest() {
    setPhase("active");
    setChecked([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleCheck(index: number) {
    setChecked((current) =>
      current.includes(index)
        ? current.filter((item) => item !== index)
        : [...current, index],
    );
  }

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    setProofReady(Boolean(event.target.files?.length));
  }

  function canSubmitProof() {
    if (proofMethod === "camera") return proofReady;
    if (proofMethod === "reflection") return reflection.trim().length >= 12;
    return code.trim().length >= 4;
  }

  function submitProof() {
    if (!canSubmitProof()) return;
    setReviewing(true);
    window.setTimeout(() => {
      setReviewing(false);
      setShowProof(false);
      setPhase("complete");
      setXp((current) => current + 125);
      setCompletedCount((current) => current + 1);
    }, 1200);
  }

  function resetBoard() {
    setPhase("reveal");
    setQuestIndex((current) => (current + 1) % QUESTS.length);
    setChecked([]);
    setProofReady(false);
    setReflection("");
    setCode("");
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="SideQuest home">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>SIDEQUEST</span>
          <em>YYGS</em>
        </a>
        <nav aria-label="Main navigation">
          <button onClick={() => setShowLogic(true)}>HOW IT WORKS</button>
          <button onClick={() => setShowSafety(true)}>SAFETY</button>
        </nav>
        <div className="player-summary">
          <div className="mini-xp">
            <span>LV. 2 · PATHFINDER</span>
            <div><i style={{ width: `${Math.min(levelProgress, 100)}%` }} /></div>
          </div>
          <div className="avatar" aria-label="Pixel avatar of Nova">
            <span>✦</span>
          </div>
        </div>
      </header>

      <div className="prototype-banner" id="top">
        <span>● PROTOTYPE MODE</span>
        <p>Unofficial student concept — real quests require YYGS staff approval.</p>
        <button onClick={() => setShowSafety(true)}>VIEW GUARDRAILS →</button>
      </div>

      {phase === "complete" ? (
        <CompletionScreen
          quest={quest}
          xp={xp}
          completedCount={completedCount}
          onContinue={resetBoard}
        />
      ) : (
        <section className="dashboard" aria-live="polite">
          <div className="quest-column">
            <div className="time-window">
              <div>
                <span className="status-pip" />
                <div>
                  <b>FREE TIME ACTIVE</b>
                  <small>Questing closes at 4:45 PM</small>
                </div>
              </div>
              <div className="event-clock">
                <small>NEXT REQUIRED EVENT</small>
                <b>5:00 PM · Dinner</b>
              </div>
              <div className="time-left">
                <small>RETURN BUFFER INCLUDED</small>
                <b>01:12:38</b>
              </div>
            </div>

            {phase === "reveal" ? (
              <QuestReveal
                quest={quest}
                rerolls={rerolls}
                onReroll={rerollQuest}
                onStart={startQuest}
                onSafety={() => setShowSafety(true)}
              />
            ) : (
              <ActiveQuest
                quest={quest}
                checked={checked}
                onToggle={toggleCheck}
                onVerify={() => setShowProof(true)}
                onAbort={() => setPhase("reveal")}
                allChecked={allChecked}
                onSafety={() => setShowSafety(true)}
              />
            )}

            <section className="today-strip" aria-label="Today's progress">
              <div>
                <span className="section-eyebrow">TODAY&apos;S ADVENTURE LOG</span>
                <h2>{completedCount} quests complete</h2>
              </div>
              <div className="stamp-row" aria-label="Completed categories">
                <span className="stamp explore">▥<small>EXPLORE</small></span>
                <span className="stamp connect">♟<small>CONNECT</small></span>
                <span className="stamp create">✎<small>CREATE</small></span>
                <span className="stamp locked">?<small>DISCOVER</small></span>
              </div>
              <div className="day-xp">
                <b>{xp} XP</b>
                <small>300 XP TO LV. 3</small>
              </div>
            </section>
          </div>

          <CampusMap quest={quest} phase={phase} />
        </section>
      )}

      <footer>
        <p><b>RANDOMNESS CREATES DISCOVERY.</b> GUARDRAILS CREATE TRUST.</p>
        <span>Private by default · No facial recognition · No live location sharing</span>
      </footer>

      {showProof && (
        <ProofModal
          quest={quest}
          method={proofMethod}
          setMethod={setProofMethod}
          onPhoto={handlePhoto}
          reflection={reflection}
          setReflection={setReflection}
          code={code}
          setCode={setCode}
          canSubmit={canSubmitProof()}
          reviewing={reviewing}
          onSubmit={submitProof}
          onClose={() => setShowProof(false)}
        />
      )}
      {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}
      {showLogic && <LogicModal onClose={() => setShowLogic(false)} />}
    </main>
  );
}

function QuestReveal({
  quest,
  rerolls,
  onReroll,
  onStart,
  onSafety,
}: {
  quest: Quest;
  rerolls: number;
  onReroll: () => void;
  onStart: () => void;
  onSafety: () => void;
}) {
  return (
    <article className="quest-card" style={{ "--quest-color": quest.color } as React.CSSProperties}>
      <div className="quest-ribbon">NEW QUEST DISCOVERED!</div>
      <div className="quest-inner">
        <div className="quest-copy">
          <span className="section-eyebrow">{quest.kicker}</span>
          <div className="tag-row">
            {quest.categories.map((category) => <span key={category}>{category}</span>)}
            <span className="duration-tag">◷ {quest.duration}</span>
          </div>
          <h1>{quest.title}</h1>
          <p className="quest-location">⌖ {quest.location}</p>
          <p className="quest-description">{quest.description}</p>
          <div className="why-box">
            <span aria-hidden="true">✦</span>
            <p><b>WHY THIS QUEST?</b>{quest.reason}</p>
          </div>
          <div className="quest-meta">
            <span><b>WALK</b>{quest.walk}</span>
            <span><b>COST</b>$0</span>
            <span><b>PROOF</b>{quest.proof}</span>
          </div>
          <div className="action-row">
            <button className="primary-button" onClick={onStart}>ACCEPT QUEST <span>→</span></button>
            <button className="reroll-button" onClick={onReroll} disabled={rerolls === 0}>
              ↻ REROLL <small>{rerolls} FREE LEFT</small>
            </button>
          </div>
          <button className="safety-skip" onClick={onSafety}>Not safe or accessible for you? Skip with no penalty.</button>
        </div>
        <div className="quest-art" aria-label={`Pixel art symbol for ${quest.title}`}>
          <div className="pixel-sun" />
          <div className="art-icon">{quest.icon}</div>
          <div className="pixel-building">
            <i /><i /><i /><i /><i /><i />
          </div>
          <div className="pixel-ground" />
          <span className="spark s1">✦</span>
          <span className="spark s2">✦</span>
        </div>
      </div>
      <div className="card-corner tl" /><div className="card-corner tr" />
      <div className="card-corner bl" /><div className="card-corner br" />
    </article>
  );
}

function ActiveQuest({
  quest,
  checked,
  onToggle,
  onVerify,
  onAbort,
  allChecked,
  onSafety,
}: {
  quest: Quest;
  checked: number[];
  onToggle: (index: number) => void;
  onVerify: () => void;
  onAbort: () => void;
  allChecked: boolean;
  onSafety: () => void;
}) {
  return (
    <article className="quest-card active-card" style={{ "--quest-color": quest.color } as React.CSSProperties}>
      <div className="quest-ribbon active">QUEST IN PROGRESS</div>
      <div className="active-header">
        <div>
          <span className="section-eyebrow">{quest.kicker}</span>
          <h1>{quest.title}</h1>
          <p className="quest-location">⌖ {quest.location}</p>
        </div>
        <div className="quest-timer"><small>RETURN BY 4:45 PM</small><b>00:37:18</b></div>
      </div>
      <div className="active-grid">
        <div className="checklist-panel">
          <span className="section-eyebrow">QUEST CHECKLIST</span>
          {quest.checklist.map((item, index) => (
            <button
              key={item}
              className={checked.includes(index) ? "check-item done" : "check-item"}
              onClick={() => onToggle(index)}
            >
              <i>{checked.includes(index) ? "✓" : index + 1}</i>
              <span>{item}</span>
            </button>
          ))}
          <div className="boundary-note">
            <b>BOUNDARY CHECK: CLEAR</b>
            Exact location is checked once, used briefly, and never shared with peers.
          </div>
        </div>
        <div className="active-actions">
          <div className="pixel-compass">✦<i>N</i></div>
          <p><b>{quest.walk}</b><br />Use only approved walking paths.</p>
          <button className="primary-button" onClick={onVerify} disabled={!allChecked}>
            {allChecked ? "VERIFY COMPLETION →" : "FINISH CHECKLIST"}
          </button>
          <button className="help-button" onClick={onSafety}>! HELP & SAFETY</button>
          <button className="abort-button" onClick={onAbort}>ABORT QUEST — NO PENALTY</button>
        </div>
      </div>
    </article>
  );
}

function CampusMap({ quest, phase }: { quest: Quest; phase: "reveal" | "active" }) {
  return (
    <aside className="map-panel" aria-label="Stylized map of approved YYGS quest zones">
      <div className="map-heading">
        <div><span className="section-eyebrow">APPROVED QUEST MAP</span><h2>Campus world</h2></div>
        <span className="map-status">● SAFE ZONES ONLY</span>
      </div>
      <div className="pixel-map">
        <div className="road road-one" /><div className="road road-two" /><div className="road road-three" />
        <div className="map-building b1"><i /> <span>COMMONS</span></div>
        <div className="map-building b2 locked-building"><i /> <span>LOCKED</span></div>
        <div className="map-building b3"><i /> <span>OLD CAMPUS</span></div>
        <div className="map-building b4"><i /> <span>DINING</span></div>
        <div className="tree t1">♣</div><div className="tree t2">♣</div><div className="tree t3">♣</div><div className="tree t4">♣</div>
        <div className="quest-pin"><b>!</b><span>{phase === "active" ? "QUEST ACTIVE" : quest.duration}</span></div>
        <div className="player-sprite"><i /><b>YOU</b></div>
        <div className="map-boundary"><span>APPROVED BOUNDARY</span></div>
        <div className="map-legend"><span><i className="open" /> OPEN</span><span><i className="closed" /> OFF-LIMITS</span></div>
      </div>
      <div className="map-note">
        <span>⌖</span>
        <p><b>No student dots. Ever.</b> This map shows approved places, not people or live routes.</p>
      </div>
    </aside>
  );
}

function ProofModal({
  quest, method, setMethod, onPhoto, reflection, setReflection, code, setCode,
  canSubmit, reviewing, onSubmit, onClose,
}: {
  quest: Quest;
  method: ProofMethod;
  setMethod: (method: ProofMethod) => void;
  onPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  reflection: string;
  setReflection: (value: string) => void;
  code: string;
  setCode: (value: string) => void;
  canSubmit: boolean;
  reviewing: boolean;
  onSubmit: () => void;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal proof-modal" role="dialog" aria-modal="true" aria-labelledby="proof-title">
        <button className="modal-close" onClick={onClose} aria-label="Close verification">×</button>
        <span className="section-eyebrow">PRIVATE QUEST PROOF</span>
        <h2 id="proof-title">Verify “{quest.title}”</h2>
        <p className="modal-lede">Choose the proof method that works for you. A selfie is never required to identify you.</p>
        <div className="proof-tabs" role="tablist" aria-label="Proof method">
          <button className={method === "camera" ? "selected" : ""} onClick={() => setMethod("camera")}>▣ LIVE PHOTO</button>
          <button className={method === "reflection" ? "selected" : ""} onClick={() => setMethod("reflection")}>✎ REFLECTION</button>
          <button className={method === "code" ? "selected" : ""} onClick={() => setMethod("code")}># CHECKPOINT</button>
        </div>
        <div className="proof-input">
          {method === "camera" && (
            <label className="camera-box">
              <input type="file" accept="image/*" capture="user" onChange={onPhoto} />
              <span className="camera-icon">▣</span>
              <b>OPEN PRIVATE CAMERA</b>
              <small>Fresh capture only · bystanders should stay out of frame</small>
            </label>
          )}
          {method === "reflection" && (
            <label className="text-proof">What pattern or detail did you notice?
              <textarea value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="A short private note is enough…" maxLength={280} />
              <small>{reflection.length}/280 · Do not include anyone else&apos;s name.</small>
            </label>
          )}
          {method === "code" && (
            <label className="text-proof">Enter the rotating checkpoint code
              <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="E.G. STAR-7" maxLength={12} />
              <small>Use a posted or staff-provided code. No photo is stored.</small>
            </label>
          )}
        </div>
        <div className="privacy-callout"><b>PRIVACY PROMISE</b> No facial recognition. Exact GPS is used transiently. Demo captures stay on this device; a real pilot would strip EXIF and delete proof after review.</div>
        <button className="primary-button proof-submit" disabled={!canSubmit || reviewing} onClick={onSubmit}>
          {reviewing ? "CHECKING TIME + ZONE…" : "SUBMIT PRIVATE PROOF →"}
        </button>
      </section>
    </div>
  );
}

function SafetyModal({ onClose }: { onClose: () => void }) {
  const rules = [
    ["Stay inside", "Only staff-approved public zones can appear."],
    ["Protect the schedule", "A 15-minute return buffer is always reserved."],
    ["Walk only", "No rideshare, cars, bikes, scooters, or transit."],
    ["Consent first", "Never photograph sessions, rooms, badges, or other people."],
    ["Skip freely", "Reroll, switch proof, or abort without losing XP."],
    ["Get help", "In a real pilot, contact YYGS staff—not the app—in an emergency."],
  ];
  return (
    <div className="modal-backdrop">
      <section className="modal info-modal" role="dialog" aria-modal="true" aria-labelledby="safety-title">
        <button className="modal-close" onClick={onClose} aria-label="Close safety information">×</button>
        <span className="section-eyebrow">NON-NEGOTIABLE GUARDRAILS</span>
        <h2 id="safety-title">Adventure without pressure.</h2>
        <p className="modal-lede">Randomness only chooses from a human-reviewed safe set. It never outranks YYGS rules, staff instructions, accessibility, or your own judgment.</p>
        <div className="rule-grid">
          {rules.map(([title, body], index) => <div key={title}><i>{index + 1}</i><p><b>{title}</b>{body}</p></div>)}
        </div>
        <div className="emergency-note"><b>FEEL UNSAFE?</b> Stop the quest, return to an approved staffed location, and follow official YYGS emergency guidance.</div>
        <button className="primary-button full-button" onClick={onClose}>I UNDERSTAND</button>
      </section>
    </div>
  );
}

function LogicModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop">
      <section className="modal info-modal" role="dialog" aria-modal="true" aria-labelledby="logic-title">
        <button className="modal-close" onClick={onClose} aria-label="Close explanation">×</button>
        <span className="section-eyebrow">CONTROLLED RANDOMNESS</span>
        <h2 id="logic-title">How a quest finds you</h2>
        <p className="modal-lede">Inspired by Max Hawkins&apos; idea of using chance to break routines—adapted for students by constraining chance before it begins.</p>
        <div className="logic-flow">
          <div><i>1</i><p><b>HARD FILTERS</b>Boundary, free-time window, return buffer, public access, weather, cost, and age safety.</p></div>
          <span>→</span>
          <div><i>2</i><p><b>YOUR NEEDS</b>Accessibility, dietary needs, photo preference, energy, solo/group comfort, and exclusions.</p></div>
          <span>→</span>
          <div><i>3</i><p><b>SAFE CHANCE</b>Interests improve the odds, novelty prevents repetition, and a random factor keeps discovery alive.</p></div>
        </div>
        <div className="formula-box"><b>ILLUSTRATIVE MIX</b><span>25% interests</span><span>25% novelty</span><span>15% social fit</span><span>15% category mix</span><span>10% time fit</span><span>10% chance</span></div>
        <p className="logic-footnote">Hard safety constraints are filters, never soft scores. No AI can publish a physical quest or override an exclusion.</p>
        <button className="primary-button full-button" onClick={onClose}>SHOW ME A QUEST</button>
      </section>
    </div>
  );
}

function CompletionScreen({ quest, xp, completedCount, onContinue }: { quest: Quest; xp: number; completedCount: number; onContinue: () => void }) {
  return (
    <section className="completion-screen">
      <div className="victory-rays" aria-hidden="true" />
      <span className="victory-spark one">✦</span><span className="victory-spark two">✦</span>
      <div className="victory-badge"><span>✓</span></div>
      <span className="section-eyebrow">QUEST COMPLETE!</span>
      <h1>{quest.title}</h1>
      <p>You made the familiar a little stranger.</p>
      <div className="xp-reward"><b>+125 XP</b><span>100 COMPLETION · 25 NEW CATEGORY</span></div>
      <div className="completion-stats">
        <div><b>{xp}</b><small>TOTAL XP</small></div>
        <div><b>{completedCount}</b><small>QUESTS DONE</small></div>
        <div><b>4/7</b><small>CATEGORIES</small></div>
      </div>
      <button className="primary-button" onClick={onContinue}>RETURN TO QUEST BOARD →</button>
      <small className="proof-purge">Private proof accepted · scheduled for automatic deletion</small>
    </section>
  );
}
