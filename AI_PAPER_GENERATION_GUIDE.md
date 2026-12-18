# AI Question-Paper Generation Guide — UP PGT/TGT Mathematics (Real-Exam Standard)

**Purpose:** This is a binding specification for any AI agent generating practice papers
for this project. It is calibrated against the real **UP PGT 2026 Mathematics paper**
(`pgt real paper/UP_PGT_2026_Mathematics_Paper.md`, 120 Q, 15 Dec 2026). Do not deviate
from it. If an instruction here conflicts with your instinct to make questions "simpler"
or "template-like", this document wins.

---

## 1. Paper structure (fixed)

| Part | Questions | Content |
|---|---|---|
| Part I | Q1–Q30 | General Knowledge / General Studies (bilingual) |
| Part II | Q31–Q120 | Mathematics (level fixed by paper type — see §2) |

- 120 questions total, 4 options (A)–(D), exactly one correct.
- Bilingual Hindi/English stems.
- Duration 120 minutes. Marking per paper type (PGT: typically +1 per question;
  TGT: app convention +3 correct / −1 wrong). Keep the app's configured scheme
  consistent per paper.
- Answer-letter distribution roughly balanced (each of A/B/C/D ≈ 25–35 across 120).
- Never make a question depend on another question ("In the same survey…" is banned).

### Paper type switch — read this first

The blueprint, difficulty floor and GK mix depend on the **paper type**, set via the
`categories` field when registering (§8):

| Type | Category | Level | Blueprint |
|---|---|---|---|
| **PGT** | `pgt` | Postgraduate (B.Sc./M.Sc., NET/GATE screening) | §2 PGT blueprint |
| **TGT (upcoming)** | `upcoming-tgt` | UP TGT exam standard, TGT syllabus (secondary) | §2 TGT blueprint |
| **TGT (old)** | `old-tgt` | Same as TGT, earlier exam cycles | §2 TGT blueprint |

Everything else in this guide — asking patterns (§3), option design (§4), GK style
(§5), verification protocol (§6), difficulty calibration (§7), output format (§8) —
applies to **both PGT and TGT papers** unless the text says "PGT only".

---

## 2. Mathematics section — topic blueprints (90 questions)

### PGT blueprint (postgraduate) — for `pgt` papers

Match this distribution (±2 per topic). This is the actual distribution of the real paper:

| # | Topic | Count | Mandatory sub-themes (seen in the real paper) |
|---|---|---|---|
| 1 | **Linear Algebra** | 11 | rank/nullity chains (T³=0, rank T given → possible rank T²); rank-nullity on restrictions to subspaces; quotient spaces V/W and induced operators; idempotents (S²=S) and rank of combinations; nullity of structured maps on M₃(ℝ) (A−Aᵀ+tr(A)I); AᵀA+uuᵀ; when a quadratic-cone set is a subspace; linear independence of function families (eˣ, xeˣ, e^{λx}); one-sided inverses S∘T=I with minimisation |
| 2 | **Abstract Algebra** | 7 | index [G:H∩K] via Lagrange + lcm/divisibility; quotient group isomorphism type of (Z_m×Z_n)/ker φ; commutator subgroup of a concrete matrix group; counting normal subgroups (S₃×C₂); factorisations A₄=HK with H∩K={e}; irreducibility of x²+ax+1 over F₇ (field ↔ no roots); inverses under a*b=a+b−ab |
| 3 | **Calculus & Real Analysis** | 13 | limits of Riemann-sum corrections n(Σ−π/4); limits of products → exp(∫); f⁽¹⁰⁾(0) via Taylor series of e^{x²}ln(1+x²); Σ(−1)ⁿ(n+1)²/(n!(n+2)) in closed form; Riemann integrability of Thomae-type f with parameters; smallest n so xⁿsin(1/x²) is C²; counting real zeros of p′′′ via Rolle on multiplicities; monotonicity intervals of (x−1)³(x+2)²; root-count of x⁷+3x⁶+λ by shape analysis; areas of regions bounded by circle+parabola+line; bijectivity of explicit ℕ→ℕ maps |
| 4 | **Vector Calculus** | 10 | div(e^{λx}F)=0 at a point → solve λ; line integrals over astroid/polygonal/parametrised curves; Green's theorem with exact + non-exact split; Stokes on circle = sphere∩plane; winding-number integrals (point vortices V_{(a,b)}, holes in the region); second directional derivative uᵀHu; directional derivative along a surface-intersection curve; range of ∫ over a curve family y=xᵖ, p≥1 |
| 5 | **Mechanics** | 10 | rod resting in smooth hemispherical bowl (statics, angle); centre of mass: hemisphere with hemispherical cavity (solve b/a), variable-density hemisphere ρ∝z; moment of inertia of a cone about a slant axis through vertex = sphere MOI → sin²θ; catenary centres of curvature distance; projectile up an inclined plane (two angles, ¾ of max range → cos(α₂−α₁)); projectile maximising area under trajectory; central orbit r=a(1+cosθ) minimum acceleration; bead on vertical circle with zero-natural-length spring (critical speed); orbit after radial velocity impulse → periapsis/apoapsis |
| 6 | **2D Coordinate Geometry** | 10 | λ so that origin is a **focus** of a rotated conic; external centres of similitude of 3 circles are collinear (find the line); bisectors of bisectors of a line-pair; conic classification by invariants (Δ, h²−ab); condition + distance formula for parallel-line pairs; three normals to a parabola from a point (two feet given → find P); angle between tangents from an external point; chord of contact given → ratio PA/PB; common tangents to ellipse + parabola → area of convex hull of touch points; normal at the second tangency point |
| 7 | **3D Geometry** | 8 | circles of given radius cut on a sphere by planes through a fixed point → locus radius; mirror image of a line in a plane → angle between line and image; family of planes through a line, angle condition → product of parameter values; tangent planes through a given line to a sphere; minimum distance from a point to a **family** of lines L_t; minimum area of a triangle with one vertex on a line; minimum volume of a tetrahedron under parametrised vertex motion; area of ellipse cut on a cone by a plane |
| 8 | **Differential Equations** | 8 | which equations have a defined **degree** ((y''')^{2/3}, e^{y''}, sin(y′)); order & degree after eliminating 3 constants from (y−k)²=4a(x−h); y′=(x+y)² → solution + **maximal interval**; all solutions of y″+2ay′+4y=0 with eˣy bounded ↔ a-set; implicit first integral xy−y⁴/4=C → which C give global positive solutions; exact/homogeneous y′=(x²+y²)/xy with y(e)=e → maximal interval; Bernoulli y′+y=xy³ → interval via transcendental root α |
| 9 | **Classical Algebra & Combinatorics** | 6 | 4 numbers in GP: sum 30, sum of squares 340 → product; Vandermonde-type Σ(−1)ʳ r(r−1) C(10,r)C(12,10−r); MISSISSIPPI with no two S adjacent; min of (a+1/b)(b+1/c)(c+1/a) with a+b+c=1 → 1000/27; Chebyshev P(cosθ)=cos5θ → coefficient in P(P(x)); z=(1+i√3)/(1−i): count n≤100 with z^n in a given quadrant |
| 10 | **Trigonometry** | 5 | arccos(cos3x)+arcsin(sin2x)=π/2 → product of sines of all solutions (branch care!); arctan(λx)+arctan(2λx)+arctan(3λx)=arctan x: λ-interval for exactly 3 roots; ambiguous case: two triangles, areas 2:1 → find b; (sin2x−cos3x)/cosx=0 counting with domain exclusions; arccos((1−x²)/(1+x²))+arctan x=α solved via tan of fractional angles |
| 11 | **Probability / easy anchors** | 1–4 | conditional probability chains P(A\|B), P(A\|B′), P(B\|A′) → P(B\|A); plus 2–4 deliberately easy anchor questions spread in the paper (orthogonal vectors → λ, GP product, conic classification, bijection check) |

### TGT blueprint (school-level) — for `upcoming-tgt` / `old-tgt` papers

Match this distribution (±2 per topic; sums to 90 maths questions). This matches the
TGT syllabus (Subject Code 07) and the existing TGT model papers 01–15:

| # | Topic | Count | Content anchors |
|---|---|---|---|
| 1 | **Commercial Mathematics** | 3 | work-time, SI/CI, banking/tax, speed-time, boats, pipes |
| 2 | **Statistics** | 3 | central tendency, dispersion, coefficient of variation, indices, birth/death rates |
| 3 | **Algebra** | 19 | surds, logarithms, polynomials/HCF, simultaneous equations, determinants & Cramer's rule, matrices to 3×3, theory of equations & symmetric functions, AP/GP/HP, sums of squares/cubes, permutations/combinations, binomial theorem, exponential/log series |
| 4 | **Probability** | 3 | addition/multiplication rules, conditional probability |
| 5 | **Set Theory & Groups** | 9 | set algebra, equivalence relations, mappings (composition, inverse), induction/Peano, groups, homomorphisms, cyclic groups, order of an element, cosets, Lagrange's theorem |
| 6 | **Real Analysis** | 8 | metric spaces, open/closed/derived/dense/perfect sets, Bolzano–Weierstrass, sequences (convergence, Cauchy, monotone), limits, continuity, types of discontinuity, Rolle's theorem |
| 7 | **Trigonometry** | 8 | circular measure, identities, equations, solution of triangles, circumradius/inradius/exradii, inverse circular functions |
| 8 | **Complex Numbers** | 5 | De Moivre, cube roots of unity, hyperbolic/exponential forms, separation into real/imaginary parts, height & distance |
| 9 | **Geometry** | 3 | Baudhayana–Pythagoras, circle & sector, tangents, alternate segment, intersecting chords, congruence/similarity |
| 10 | **Co-ordinate Geometry** | 9 | pair of straight lines & bisectors, standard conics, tangent/normal, chord of contact, polar of conics, sphere/cone/cylinder in 3D |
| 11 | **Calculus & Differential Equations** | 9 | differentiation (incl. tangent/normal, maxima-minima, curve tracing), integration (parts, substitution, partial fractions, definite integrals, areas/volumes), order & degree, first-order first-degree ODEs |
| 12 | **Vector Analysis** | 4 | dot/cross/triple products, work & moment, relative velocity, unit vectors |
| 13 | **Statics** | 4 | equilibrium of three forces, Lami's theorem, general equilibrium conditions, centre of gravity, common catenary |
| 14 | **Dynamics** | 3 | projectiles, plane motion, radial/transverse and tangential/normal acceleration |

### Non-negotiable content rules

1. **This is PG (postgraduate) level, not school level** — **for PGT papers only.** Simple
   interest, trains crossing platforms, crude birth rate, "value of (√5+√3)/(√5−√3)" are
   **TGT/school items — banned for PGT papers** unless used as 2–4 easy anchors in harder
   clothing. **TGT papers invert this:** the TGT syllabus is school-level, so commercial
   mathematics, statistics and elementary algebra ARE the content — but they must still be
   asked at real-exam standard (2+ linked steps, §3 asking patterns), never as
   single-lookup clones of earlier papers.
2. **Mechanics is compulsory** (≈10 Q). Statics (rods, centres of mass, MOI) + dynamics
   (projectiles, central orbits, constrained motion with energy methods).
3. **Abstract and linear algebra are compulsory** (≈18 Q combined). Concrete numbers,
   abstract reasoning: the candidate must *prove something small* mentally, not plug a formula.
4. **Vector calculus is compulsory** (≈10 Q), including at least one Green, one Stokes,
   one conservative/exact-splitting and one singularity/winding question.
5. **Maximal-interval ODE questions** (3–4) are a signature of the real paper. Include them
   (for TGT papers: first-order ODE solving with interval/domain care — integrating factor,
   separable equations with maximal interval of existence — 2–3 per paper).
6. **No template cloning across papers.** Changing numbers in the same stem is not a new
   question. Each paper's questions must differ **structurally**, not just numerically.

---

## 3. Asking patterns (how stems must be phrased)

Measured frequencies in the real paper — reproduce these proportions:

**Mandatory for PGT and TGT alike.** These patterns are transcribed from the real PGT 2026
paper; TGT papers must use the same voice — parameter families, "For which (complete set
of) values…", "Which of the following best describes / equals…", "Evaluate…", "How many…",
"which statement is correct", and reason-based GK stems — while keeping TGT-syllabus
content. Never regress to the bare "The value of X is:" single-lookup stem; every stem
must carry one of these patterns.

| Pattern | Frequency | Example phrasing |
|---|---|---|
| **Parameter family** — λ, t, α in the stem; object varies | ≈11/90 | "Let L_t be the line through P with direction (2+t, 1, 2−t)… What is the **minimum** distance…" |
| **"For which (complete set of) values…"** | ≈11/90 | "For which real λ is the origin a focus of…", "What is the complete set of possible values of rank T²?" |
| **Optimisation over a family** | ≈9/90 | "What is the minimum volume of tetrahedron AB_tC_tD_t?" |
| **Counting** | ≈6/90 | "How many ordered pairs (H,K)…", "How many distinct real zeros does p′′′ have?" |
| **Maximal interval of existence** | ≈4/90 | "What is the maximal interval containing 0 on which the real solution exists?" |
| **"Which statement is correct?"** (analysis of a degenerate system) | ≈2/90 | adj A = O vs consistency of AX=B |
| **Multi-stage construction** | sprinkled | "Construct its two angle bisectors, and then construct the two angle bisectors of that new pair." |
| **Composed definitions** | sprinkled | "define h(x)=exp(∫…), F(x)=∫_{h(x)}^{h(x)²}…; find F″(1)" |

### Stem style rules

- Stems are **self-contained and precise**: define every symbol, state domains
  ("0 < b < a", "0 ≤ t ≤ 1", "with the quotient defined"), state orientations for curve
  integrals, specify "counted with algebraic multiplicity", "in lowest terms", "acute angle".
- Idealisation language for mechanics: "Model the rim as a frictionless point support
  whose reaction is perpendicular to the rod", "under uniform gravity and no air resistance".
- Average stem length 2–5 sentences. One formula display where needed. Never chatty.
- A typical question **chains 2–3 concepts** (e.g. "degree → eliminate constants → order";
  "tangents → chord of contact → distance ratio"; "docking → space-station assembly").
  Single-lookup questions are limited to the few easy anchors.

---

## 4. Option design (distractors)

≈23/90 answers are **exact symbolic forms** (π, √, e, ln, factorials) — not decimals.

Rules:

1. **All four options must be the same "type"** (all sets, all intervals, all exact forms,
   all coordinate pairs). Real examples: `{3,4} / {2,3} / {1,2} / {2,3,4}`;
   `(−K,0) / (−∞,−K) / (−K,0] / [−K,0)`.
2. **Distractors = outputs of predictable errors**, not random numbers:
   - sign error: `−10/3` vs `10/3`, `(19/3, ±10/3)` vs `(37/3, ±10/3)` (all 4 combinations offered);
   - boundary/endpoint error: open vs closed interval versions of the same set;
   - swapped roles: `cos φ` vs `sin φ` of the same value; `65x+78y` vs `78x+65y`;
   - off-by-a-factor: `2a[2√3+ln(2+√3)]` vs `2a[2√3−ln(2+√3)]` vs `a[…]`;
   - a value from stopping one step early (e.g. forgetting the second bisector pass:
     offer the original pair `5x²+2xy−3y²=0` itself as an option).
3. Options ordered randomly; do **not** place the correct answer disproportionately at
   any letter.
4. Never include two options that are mathematically equivalent or simultaneously true.
5. Numeric closeness: distractors should be *plausible magnitudes* (same denominator
   family, same surd family), so elimination by size alone fails.
6. **Bilingual options:** any option containing words (not pure symbols) must carry the
   inline `"English / हिंदी"` form used by the older papers — e.g.
   `"Bal Gangadhar Tilak / बाल गंगाधर तिलक"`. Pure symbolic options (`3xyz`, `h² > ab`,
   `gT²/4`) stay untranslated. Papers 15–19 shipped ~1,100 English-only options that
   had to be retrofitted — write bilingual options at generation time, not later.

---

## 5. GK/GS section blueprint (30 questions)

Real-paper distribution to reproduce:

| Theme | Count | Style observed |
|---|---|---|
| Current affairs (see date floor below) | 8–10 | **Hyper-specific**: named programmes with exact month ("Semicon…", "IndiaAI models EKA-1, Dhir 2B, Dhir 5B — November 2026"), award ceremonies with city+date (Skytrax, London, 18 Sep 2026), Nobel laureates + their field (Halzen — neutrinos), conferences with venue (1st International Maize Conference, Visakhapatnam), corporate/institutional tie-ups (Tata Communications CoE in Tamil Nadu; Japanese bank stake) |
| Science & space | 5–6 | Reason-based, not name-based: *why* L1 halo orbit (continuous Sun view), *what capability* docking enables (modular station assembly), Chandrayaan-3 south pole, EDUSAT purpose, hormones (erythropoietin, Graves ↔ hyperthyroidism) |
| History | 5 | **Primary-source depth**: Charter Act 1813 = ₹1 lakh for education; Uttaramerur inscriptions = election by lot; Rock Edict XIII names Antiochus II Theos; Dholavira = three-part city + reservoirs; Constituent Assembly chosen by provincial assemblies via single transferable vote |
| Polity | 2–3 | Case-law chains: Preamble in Berubari (not part) vs Kesavananda (part); Article 21A = 86th Amendment 2002, ages 6–14 (distractors mix wrong amendment/wrong ages) |
| Economy | 2 | Definitional precision: NI = NNP at market prices − net indirect taxes; GNP − GDP = net factor income from abroad |
| Geography | 2 | Anaimudi = highest Western Ghats peak; 82°30′E near Mirzapur (UP link) |
| Computer / ICT / EdTech | 4–5 | Applied identification: DigiLocker, bits per byte, hyperlink, MOOC definition, UPI purpose — easy but functional, "what does it do", not trivia |

GK rules:
- **TGT papers** use the same reason-based/functional asking style as the PGT paper but a
  simpler mix (30 Q): History & National Movement 5, Polity & Education 5, Economy 5,
  Geography & Population 6, Science & Health 4, Current Affairs, Personalities & Sports 3,
  ICT 2. Keep 3–4 education-flavoured items and include UP-linked facts where possible.
- Education-related threads recur (Charter Act education grant, Article 21A, EDUSAT,
  MOOC) — keep 3–4 education-flavoured GK items per paper.
- Current-affairs items must be verifiable against official sources (PIB, prize
  announcements); include month+year in the stem.
- **CA date floor:** this corpus's current-affairs questions cover only events after
  **August 2026** — do not add questions about earlier events. Before writing a CA
  item, grep the corpus for the same fact: host cities, medal tallies, scores and
  results already established in other papers must not be re-asked under different
  phrasing, and new facts must not contradict them (e.g. corpus canon: India 85
  medals/4th at the 2026 Asian Games, 114 at the Para Games, hockey final 5–1 vs
  Malaysia, ACT 6th title 4–1 vs Japan).
- Distractors for amendments/acts = real neighbouring acts/amendments with plausibly
  confused numbers (42nd vs 86th vs 93rd).

---

## 6. Answer judgement — verification protocol (mandatory)

Every generated question MUST pass all of these before it enters a paper:

1. **Independent solve:** derive the answer by direct computation/proof, *separately
   from the option list*. Write this derivation into the `explanation` field
   (2–4 lines, ending in the exact value).
2. **Uniqueness audit:** check each distractor is definitively false. For set/interval
   answers, test the boundary points explicitly (does the endpoint belong or not?).
   For "which statement" questions, verify the other three statements each contain a
   concrete falsehood.
3. **Numeric cross-check:** where possible, verify symbolically derived answers
   numerically (e.g. evaluate the integral numerically; sample the parameter range at
   interior + exterior points; plug the claimed λ back in). For geometry, verify with
   coordinates. For mechanics, check limiting cases (b→0, θ→0) behave sensibly.
4. **Branch/domain audit (the #1 error source):** inverse-trig principal values,
   "quotient defined" exclusions, multiplicity counting, open vs closed intervals,
   orientation of curves, acute vs obtuse angle conventions. State the convention in
   the stem; apply the same convention in the solution.
5. **Standalone check:** the question must be solvable with only its own stem.
6. **Difficulty check:** solving should need **2+ linked steps** or one genuinely deep
   observation. If a single formula lookup solves it, either upgrade it or count it as
   one of the ≤4 easy anchors.
7. **Dedup check:** no stem may repeat (even paraphrased, even translated) within the
   paper or across papers in the registry; and no structural clone (same template, new
   numbers) across papers.
8. **Balance check (paper level):** topic counts within ±2 of the §2 blueprint;
   answer letters balanced (target exactly 30 each) with **no letter repeating more
   than twice consecutively** (papers 15/16 shipped runs of 6 and 14); ≥20 exact-form
   answers; pattern frequencies ≈ §3 table.

**Fast pre-check (run before the full protocol):** audit every stem textually. Any maths
stem ending in `is:` / `equals:` / `is equal to:` is a near-automatic §3 violation —
rewrite it into "Evaluate…", "Find…", "Determine…", "For which…" voice. Then count how
many stems carry each §3 pattern; if parameter-family + "for which" + optimisation +
counting + maximal-interval + which-statement total under ~40/90, the paper has drifted
to bare-lookup style regardless of how hard the questions feel.

An agent must reject and regenerate any question failing any check — never "fix" a bad
question by changing its marked answer to whatever option seems closest.

---

## 7. Difficulty calibration test

Before finalising a paper, sample 10 random maths questions and ask:

- Would this appear in a B.Sc./M.Sc. examination or NET/GATE-style screening? → must be YES for ≥8.
- Can it be answered in <30 seconds by direct formula substitution? → must be NO for ≥8.
- Does it require combining at least two of: a definition, a theorem, a computation,
  a case analysis? → must be YES for ≥8.

Reference anchors from the real paper (reproduce this level):
- Easy (≤4 per paper): "vectors orthogonal when λ = ?", "4 GP numbers, sum 30, squares 340 → product".
- Medium (~45): tangents from a point → tan θ; Green's theorem on x²≤y≤x; MISSISSIPPI no-two-S.
- Hard (~40): rank of (S−T)² for commuting idempotents with S+T invertible; coefficient
  of x²¹ in P(P(x)) for P(cosθ)=cos5θ; winding-number line integral with two punctures;
  bead-on-wire critical speed with zero-natural-length spring.

### TGT calibration

For TGT papers, sample 10 random maths questions and ask:
- Real UP TGT standard — 2+ linked steps, not a single formula substitution? → YES for ≥8.
- Does it combine at least two of a definition, a theorem and a computation? → YES for ≥8.
- Is the stem phrased in a §3 asking pattern (never a bare "The value of X is:")? → YES for all.

TGT reference anchors (matching papers 01–15): easy — work-rate with two agents, median of
an ordered list; medium — roots differing by 1 → p²=4q+1, homogeneous system → k via
determinant, bisectors of a line-pair; hard — AP terms forming a GP, subgroup generated by
{4,6} = 2ℤ, a²=e ∀a ⇒ abelian, derived set of {1/m + 1/n}.

> **Caveat:** the registry papers 01–16 predate this standard — most of their stems are
> bare "the value of X is" lookups. Use them for *topic* anchors and *difficulty* only;
> calibrate stem phrasing and pattern frequencies against the §3 table, never against
> the phrasing of existing papers.

---

## 8. Output format (JSON, per existing app schema)

```json
{
  "id": <n>,
  "section": "<topic label from §2>",
  "en": "<English stem, LaTeX allowed as in existing papers>",
  "hi": "<faithful Hindi translation>",
  "options": { "A": "<text or \"English / हिंदी\">", "B": "...", "C": "...", "D": "..." },
  "answer": "<letter>",
  "explanation": "<2–4 line derivation ending in the exact value>"
}
```

- **Field name matters:** the app's `resultView.js` renders `q.explanation`. Several
  older papers use `expl` instead — the app silently ignores it and shows a blank
  explanation. Never copy that field name; always use `explanation`.
- Register each paper in `exam-web/data/papers.json` (canonical, active app) with correct
  metadata (question count, marking, duration) and the right `categories` (`pgt`,
  `upcoming-tgt`, `old-tgt`, `maths`, `gs`, `computer`). The paper file itself lives at
  `exam-web/data/<id>.json`. (A legacy copy of the index exists under
  `UP-TGT/practice-app/`, but `exam-web/` is the source of truth.)
- Validate: JSON parses; IDs sequential 1–120; 4 distinct options; one valid answer
  letter; `hi` present; explanation present; then run the §6 protocol summary.

---

## 9. Common failure modes of AI generators (observed in this project — do not repeat)

1. **Template cloning:** same 90 stems re-parameterised across 10 papers. Banned (§2 rule 6).
2. **School-level drift:** compound interest / train-platform / birth-rate questions in a
   PG paper. Banned for PGT papers (§2 rule 1). For TGT papers these items are the syllabus
   — but they must be asked at real-exam standard (§2 TGT blueprint, §7 TGT calibration),
   never as single-lookup clones.
3. **Floor/rounding bugs:** computing ₹1209 when the exact answer is ₹1209.60, with the
   exact value absent from options. §6 step 3 catches this.
4. **Ambiguous facts:** "Ganga of the South" (Kaveri *and* Godavari both defensible),
   "Government of India Act" without a year. Every GK stem must have exactly one
   defensible answer.
5. **Explanation drift:** explanation expanding (4+√2)² while the marked answer is 4+2√2.
   The explanation must derive the *marked* option.
6. **Non-standalone items:** "In the same survey…" chains.
7. **Missing whole domains:** zero mechanics, zero abstract algebra, zero vector calculus.
   The §2 blueprint makes these compulsory.
8. **Multiple-true options:** p-series questions where two listed conditions were both
   true. §6 step 2 catches this.
