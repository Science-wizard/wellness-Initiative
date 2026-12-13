/* Wellness Initiative — interactive core. All personal data stays in localStorage on this device. */
"use strict";
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const store = {
  get(k, d) { try { const v = localStorage.getItem("wi-" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("wi-" + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem("wi-" + k); } catch (e) {} }
};
const todayKey = () => new Date().toISOString().slice(0, 10);

/* ============ theme & motion ============ */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const light = t === "light";
  $$("#themeToggle,#themeToggleTop").forEach(b => b.setAttribute("aria-pressed", String(light)));
  const sw = $("#themeSwitch"); if (sw) sw.setAttribute("aria-checked", String(light));
  const lbl = $("#themeLabel"); if (lbl) lbl.textContent = light ? "Evening calm" : "Morning light";
  const top = $("#themeToggleTop span:last-child"); if (top) top.textContent = light ? "Dark" : "Light";
  store.set("theme", t);
}
function toggleTheme() { applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"); }
$("#themeToggle").addEventListener("click", toggleTheme);
$("#themeToggleTop").addEventListener("click", toggleTheme);
$("#themeSwitch").addEventListener("click", toggleTheme);
applyTheme(store.get("theme", "dark"));

function applyMotion(reduced) {
  document.body.classList.toggle("reduce-motion", reduced);
  const sw = $("#motionSwitch"); if (sw) sw.setAttribute("aria-checked", String(reduced));
  store.set("reduceMotion", reduced);
}
$("#motionSwitch").addEventListener("click", () => applyMotion(!store.get("reduceMotion", false)));
applyMotion(store.get("reduceMotion", false) || window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/* ============ greeting & intentions ============ */
(function () {
  const h = new Date().getHours();
  $("#greeting").textContent = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "A quiet evening to you";
})();
const INTENTIONS = [
  "Step outside for a few minutes of daylight — it sets your body clock for tonight.",
  "Drink water according to thirst, and eat one meal without rushing.",
  "Send a kind message to someone you appreciate.",
  "Stretch, breathe, and let your shoulders drop.",
  "Read ten pages of something that feeds your curiosity.",
  "Eat a vegetable at your next meal — colour is nourishment.",
  "Prepare your sleeping space to be dark, quiet and cool.",
  "Take a short walk after your next meal."
];
let intentionIdx = Math.floor(Date.now() / 86400000) % INTENTIONS.length;
function showIntention() { $("#intentionText").textContent = INTENTIONS[intentionIdx % INTENTIONS.length]; }
showIntention();
$("#intentionBtn").addEventListener("click", () => { intentionIdx++; showIntention(); });

/* ============ breathing ============ */
const breath = { running: false, timer: null, cycles: 0,
  phases: [{ label: "Breathe in…", secs: 4, scale: 1.22, count: 4 }, { label: "Hold, gently", secs: 4, scale: 1.22, count: 4 }, { label: "Breathe out…", secs: 6, scale: 1, count: 6 }] };
function breathStep(i) {
  if (!breath.running) return;
  const p = breath.phases[i % 3];
  const orb = $("#breathOrb"), phase = $("#breathPhase"), count = $("#breathCount");
  phase.textContent = p.label;
  orb.style.transitionDuration = p.secs + "s";
  orb.style.transform = "scale(" + p.scale + ")";
  let n = p.secs; count.textContent = n;
  const tick = setInterval(() => { n--; if (n >= 1) count.textContent = n; }, 1000);
  breath.timer = setTimeout(() => {
    clearInterval(tick);
    if (i % 3 === 2) { breath.cycles++; $("#breathCycles").textContent = breath.cycles + (breath.cycles === 1 ? " cycle" : " cycles"); }
    breathStep(i + 1);
  }, p.secs * 1000);
}
$("#breathBtn").addEventListener("click", function () {
  if (breath.running) {
    breath.running = false; clearTimeout(breath.timer);
    $("#breathOrb").style.transform = "scale(1)"; $("#breathOrb").style.transitionDuration = "1s";
    $("#breathPhase").textContent = "Breathe with the circle"; $("#breathCount").textContent = "4";
    this.textContent = "Begin breathing";
  } else {
    breath.running = true; this.textContent = "Rest now"; breathStep(0);
  }
});

/* ============ body systems ============ */
const SYS_VIS = {
  heart: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><g class="anim-beat"><path d="M100 168C52 132 30 102 30 70c0-24 17-40 38-40 13 0 25 7 32 18 7-11 19-18 32-18 21 0 38 16 38 40 0 32-22 62-70 98Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></g><path d="M38 104h38l8-14 12 26 8-12h58" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="anim-flow"/></svg>',
  lungs: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M100 18v44M100 62c-14 4-22 12-24 26M100 62c14 4 22 12 24 26" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g class="anim-breathe"><path d="M74 88C48 100 36 126 40 152c2 14 12 22 26 22h14c8 0 14-6 14-14V102c0-10-8-18-20-14ZM126 88c12-4 20 4 20 14v58c0 8 6 14 14 14h14c14 0 24-8 26-22 4-26-8-52-34-64" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></g><circle cx="70" cy="128" r="4" fill="currentColor" class="anim-pulse-node"/><circle cx="130" cy="128" r="4" fill="currentColor" class="anim-pulse-node"/></svg>',
  gut: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M100 16v30c0 14-10 18-10 32s12 16 12 30-10 18-22 22c-16 6-26 16-26 30 0 16 12 24 26 24 26 0 40-16 40-36 0-12-6-18-6-28" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M62 140c14 10 30 12 46 10 22-3 34-14 38-30" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="anim-flow"/><circle cx="82" cy="158" r="4" fill="currentColor" class="anim-drop"/><circle cx="112" cy="150" r="4" fill="currentColor" class="anim-drop"/></svg>',
  kidney: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M78 34c-22 12-32 34-30 58 2 30 18 52 44 56 18 3 34-4 40-16 4-8 2-16-4-20-8-5-14-4-22-8-14-7-20-20-20-34 0-14 4-26-8-36Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M86 58c10 8 22 10 30 4M84 120c12 6 24 6 34 0" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="anim-flow"/><circle cx="100" cy="150" r="4" fill="currentColor" class="anim-drop"/><circle cx="88" cy="128" r="3.5" fill="currentColor" class="anim-pulse-node"/><circle cx="112" cy="128" r="3.5" fill="currentColor" class="anim-pulse-node"/></svg>',
  endocrine: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><circle cx="100" cy="34" r="14" stroke="currentColor" stroke-width="3"/><circle cx="52" cy="84" r="10" stroke="currentColor" stroke-width="3"/><circle cx="148" cy="84" r="10" stroke="currentColor" stroke-width="3"/><circle cx="100" cy="132" r="16" stroke="currentColor" stroke-width="3"/><path d="M96 48c-18 8-30 16-38 26M104 48c18 8 30 16 38 26M100 50v66" stroke="currentColor" stroke-width="2.5"/><circle cx="100" cy="132" r="5" fill="currentColor" class="anim-pulse-node"/><circle cx="52" cy="84" r="4" fill="currentColor" class="anim-pulse-node"/><circle cx="148" cy="84" r="4" fill="currentColor" class="anim-pulse-node"/></svg>',
  brain: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M100 30c-6-10-20-14-32-8C52 29 44 44 50 58 38 66 34 82 42 96c-4 14 4 28 18 32 8 10 24 12 38 8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M100 30c6-10 20-14 32-8 16 7 24 22 18 36 12 8 16 24 8 38 4 14-4 28-18 32-8 10-24 12-38 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" transform="translate(0,0)"/><path d="M100 34v102" stroke="currentColor" stroke-width="2.5"/><circle cx="72" cy="78" r="4" fill="currentColor" class="anim-pulse-node"/><circle cx="128" cy="66" r="4" fill="currentColor" class="anim-pulse-node"/><circle cx="122" cy="106" r="4" fill="currentColor" class="anim-pulse-node"/></svg>',
  muscle: '<svg viewBox="0 0 200 200" fill="none" aria-hidden="true"><circle cx="100" cy="30" r="13" stroke="currentColor" stroke-width="3"/><path d="M100 44v52M100 62 64 82M100 62l36 20M100 96 72 140l-6 34M100 96l28 44 6 34" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 82l-10-16M136 82l10-16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
};
const SYSTEMS = {
  cardiovascular: { name: "Cardiovascular System", tagline: "Your rivers of life — heart, arteries, veins, capillaries.", color: "#e2a49c", vis: "heart",
    desc: "Your heart beats roughly 100,000 times a day, pumping blood through arteries, capillaries and veins to deliver oxygen and nutrients — and carry waste away. Blood pressure and resting heart rate give clues about how hard the system works.",
    functions: ["Circulation", "Oxygen delivery", "Blood pressure", "Cholesterol transport", "Temperature & nutrient distribution"],
    healthy: ["Regular aerobic movement", "A varied, fibre-rich diet", "Not smoking", "Adequate sleep", "Managing blood pressure & cholesterol with your clinician"],
    problems: ["High blood pressure (often silent)", "Atherosclerosis — narrowed arteries", "High cholesterol", "Heart attack & stroke — learn the warning signs"],
    warning: "Chest pain or pressure, sudden breathlessness, weakness or speech changes — call emergency services immediately. These can signal heart attack or stroke." },
  respiratory: { name: "Respiratory System", tagline: "Every breath exchanges oxygen for carbon dioxide.", color: "#93b8cc", vis: "lungs",
    desc: "Air travels through your trachea into lungs rich with tiny air sacs (alveoli), where oxygen enters the blood and carbon dioxide leaves. Diaphragmatic breathing exercises the main breathing muscle and supports calm.",
    functions: ["Oxygen exchange", "Carbon dioxide removal", "Breathing mechanics", "Acid–base balance support", "Speech & smell"],
    healthy: ["Regular aerobic exercise", "Clean air — avoid smoke exposure", "Good posture for full breaths", "Treating allergies & infections promptly"],
    problems: ["Asthma", "Smoking-related lung damage", "Effects of air pollution", "Chronic respiratory disease"],
    warning: "Sudden difficulty breathing, wheezing that doesn't ease, or lips turning blue — seek emergency care at once." },
  digestive: { name: "Digestive System", tagline: "From first bite to absorbed nutrient.", color: "#e8c39a", vis: "gut",
    desc: "Food moves mouth → oesophagus → stomach → small intestine (where most nutrients absorb) → large intestine (water absorption), with the liver and pancreas aiding digestion. Trillions of gut microbes help process fibre and train immunity.",
    functions: ["Digestion & absorption", "Fibre fermentation", "Liver detoxification support", "Gut microbiome balance", "Hydration via water absorption"],
    healthy: ["Fibre-rich whole foods", "Hydration according to thirst", "Eating slowly & consistently", "Variety — many plants feed many microbes"],
    problems: ["Constipation", "Acid reflux", "Food intolerances", "Irritable bowel symptoms"],
    warning: "Blood in stool, persistent abdominal pain, unexplained weight loss, or bowel habit changes that persist — see a clinician promptly. Don't assume they're harmless." },
  renal: { name: "Renal & Urinary System", tagline: "Silent filters — 180 litres filtered daily, ~1–2 litres of urine made.", color: "#a9c6a0", vis: "kidney",
    desc: "Two kidneys each hold about a million nephrons — microscopic filters that clean blood, balance fluid and electrolytes, and produce urine. Urine travels via ureters to the bladder, then the urethra. Colour shifts most often reflect concentration, food or medication.",
    functions: ["Blood filtration", "Fluid & electrolyte balance", "Urine production", "Blood pressure regulation", "Waste removal"],
    healthy: ["Hydration according to thirst & conditions", "Blood pressure & blood sugar care", "Not smoking", "Prompt care for urinary infections"],
    problems: ["Kidney stones", "Urinary tract infections", "Kidney disease (often silent early)", "Blood in urine"],
    warning: "Visible blood in urine — even painless — must be medically evaluated. Inability to urinate with a painfully full bladder needs urgent care." },
  endocrine: { name: "Endocrine System", tagline: "Hormones — your body's chemical messengers.", color: "#e8c39a", vis: "endocrine",
    desc: "Glands such as the thyroid, pancreas and adrenals release hormones — insulin, cortisol, growth hormone and sex hormones among them — that regulate metabolism, stress, growth and reproduction in fine balance.",
    functions: ["Metabolism regulation", "Blood sugar control (insulin)", "Stress response (cortisol)", "Growth & reproduction", "Energy balance"],
    healthy: ["Regular sleep & movement", "Balanced nutrition", "Stress management", "Guideline testing where indicated"],
    problems: ["Diabetes", "Thyroid disorders", "Hormonal imbalances", "Metabolic syndrome"],
    warning: "Unexplained weight change, persistent fatigue, excessive thirst or frequent urination — discuss with a clinician; testing, not guessing, clarifies." },
  nervous: { name: "Nervous System & Brain", tagline: "86 billion neurons, learning and adapting all life long.", color: "#93b8cc", vis: "brain",
    desc: "Neurons communicate across synapses using neurotransmitters. Sleep consolidates memory; challenge builds new connections (neuroplasticity). Attention, emotion and stress responses all emerge from these networks.",
    functions: ["Perception & movement", "Memory & learning", "Attention", "Emotion & stress response", "Sleep regulation"],
    healthy: ["7–9 hours sleep for most adults", "Regular exercise", "Lifelong learning & novelty", "Stress recovery practices"],
    problems: ["Sleep deprivation", "Chronic stress effects", "Attention difficulties", "Mood & anxiety disorders"],
    warning: "Sudden weakness, face drooping or speech difficulty (stroke signs), confusion, or persistent low mood — seek care promptly. Mental-health struggles deserve professional support." },
  musculoskeletal: { name: "Musculoskeletal System", tagline: "Bones, joints, muscles — your structure and strength.", color: "#a9c6a0", vis: "muscle",
    desc: "206 bones, hundreds of muscles, joints, ligaments and tendons work together for posture, movement and protection. Resistance training grows muscle and supports bone density; mobility protects joints.",
    functions: ["Movement & stability", "Posture", "Bone protection of organs", "Strength & balance", "Injury resilience"],
    healthy: ["Progressive resistance training", "Daily mobility & flexibility", "Adequate protein, calcium & vitamin D (via diet/sun/clinician advice)", "Safe lifting technique"],
    problems: ["Poor posture habits", "Loss of muscle with age (sarcopenia)", "Low bone density", "Joint & tendon injuries"],
    warning: "Joint pain with swelling/fever, sudden injury pain, back pain with leg weakness or bladder changes — seek medical evaluation." }
};
function renderSystem(key) {
  const s = SYSTEMS[key]; if (!s) return;
  $$("#systemTabs button").forEach(b => b.classList.toggle("on", b.dataset.k === key));
  $("#systemPanel").style.setProperty("--sys", s.color);
  $("#sysVisual").innerHTML = SYS_VIS[s.vis];
  $("#sysName").textContent = s.name; $("#sysTagline").textContent = s.tagline; $("#sysDesc").textContent = s.desc;
  $("#sysFunctions").innerHTML = s.functions.map(f => "<span>" + f + "</span>").join("");
  $("#sysHealthy").innerHTML = s.healthy.map(f => "<li>" + f + "</li>").join("");
  $("#sysProblems").innerHTML = s.problems.map(f => "<li>" + f + "</li>").join("");
  $("#sysWarning").textContent = s.warning;
}
$("#systemTabs").innerHTML = Object.keys(SYSTEMS).map(k => '<button type="button" data-k="' + k + '">' + SYSTEMS[k].name.replace(" System", "").replace(" & Brain", "").replace(" & Urinary System", "") + "</button>").join("");
$$("#systemTabs button").forEach(b => b.addEventListener("click", () => renderSystem(b.dataset.k)));
renderSystem("cardiovascular");

/* ============ nutrition: plate builder ============ */
const PLATE = {
  protein: { label: "Protein", color: "var(--rose)", opts: ["Dal / lentils", "Paneer", "Tofu", "Eggs", "Fish", "Chicken", "Chickpea curry"] },
  carb: { label: "Energy", color: "var(--amber)", opts: ["Rice", "Roti / chapati", "Oats", "Millets", "Potato", "Poha"] },
  veg: { label: "Vegetables", color: "var(--sage)", opts: ["Leafy greens", "Mixed sabzi", "Salad & sprouts", "Sambar vegetables", "Seasonal veg"] },
  fat: { label: "Healthy fat", color: "var(--blue)", opts: ["Nuts & seeds", "Groundnut oil", "Olive oil", "Curd / yoghurt", "A little ghee"] }
};
const plateState = { protein: null, carb: null, veg: null, fat: null };
$("#platePicks").innerHTML = Object.keys(PLATE).map(g =>
  '<div class="pick-group"><span>' + PLATE[g].label + '</span>' + PLATE[g].opts.map(o => '<button type="button" data-g="' + g + '" data-v="' + o + '">' + o + "</button>").join("") + "</div>").join("");
function renderPlate() {
  const picked = Object.keys(PLATE).filter(g => plateState[g]);
  const parts = []; let acc = 0;
  const shares = { veg: 40, protein: 25, carb: 25, fat: 10 };
  Object.keys(PLATE).forEach(g => { if (plateState[g]) { parts.push(PLATE[g].color + " " + acc + "% " + (acc + shares[g]) + "%"); acc += shares[g]; } });
  parts.push("var(--panel2) " + acc + "% 100%");
  $("#plate").style.background = "conic-gradient(" + parts.join(",") + ")";
  $("#plateLegend").innerHTML = Object.keys(PLATE).map(g =>
    '<div><b style="background:' + PLATE[g].color + '"></b>' + PLATE[g].label + (plateState[g] ? " — <strong>" + plateState[g] + "</strong>" : " — choose one") + "</div>").join("");
  $("#plateSummary").textContent = picked.length === 4
    ? "A nourishing plate: " + plateState.veg.toLowerCase() + ", " + plateState.protein.toLowerCase() + ", " + plateState.carb.toLowerCase() + " and " + plateState.fat.toLowerCase() + ". Eat slowly, stop when comfortably full."
    : picked.length ? "Lovely start — add " + ["protein", "carb", "veg", "fat"].filter(g => !plateState[g]).map(g => PLATE[g].label.toLowerCase()).join(", ") + " to complete the picture."
    : "Pick a protein, an energy food, vegetables and a healthy fat to begin.";
}
$$("#platePicks button").forEach(b => b.addEventListener("click", () => {
  plateState[b.dataset.g] = b.dataset.v;
  $$('#platePicks button[data-g="' + b.dataset.g + '"]').forEach(x => x.classList.toggle("on", x === b));
  renderPlate();
}));
renderPlate();

/* ============ nutrition: Indian library ============ */
const FOODS = [
  { n: "Idli (2 pc + sambar)", m: "Breakfast", kcal: "~150", p: "5g", c: "30g", f: "1g", fibre: "2g", veg: "vegan", note: "Steamed, light & fermented — gentle on the stomach." },
  { n: "Masala Dosa (medium)", m: "Breakfast", kcal: "~300", p: "6g", c: "48g", f: "9g", fibre: "3g", veg: "vegan", note: "Fermented rice–urad batter with spiced potato." },
  { n: "Upma (1 cup, veg)", m: "Breakfast", kcal: "~220", p: "6g", c: "36g", f: "6g", fibre: "3g", veg: "vegan", note: "Rava with vegetables, mustard tempering." },
  { n: "Poha (1 cup)", m: "Breakfast", kcal: "~200", p: "4g", c: "38g", f: "4g", fibre: "2g", veg: "vegan", note: "Flattened rice, peanuts, turmeric, lemon." },
  { n: "Oats porridge with fruit", m: "Breakfast", kcal: "~250", p: "8g", c: "42g", f: "5g", fibre: "6g", veg: "vegan", note: "Soluble fibre (beta-glucan) supports heart health." },
  { n: "Boiled egg (1)", m: "Breakfast", kcal: "~78", p: "6g", c: "1g", f: "5g", fibre: "0g", veg: "egg", note: "Complete protein, choline, vitamin D." },
  { n: "Moong sprouts chaat", m: "Breakfast", kcal: "~160", p: "9g", c: "24g", f: "2g", fibre: "6g", veg: "vegan", note: "Protein and fibre in a bright, fresh bowl." },
  { n: "Dal + rice + sabzi + curd", m: "Lunch", kcal: "~520", p: "18g", c: "78g", f: "12g", fibre: "9g", veg: "veg", note: "The classic balanced thali — iron, folate, calcium." },
  { n: "Roti (2) + dal + veg curry", m: "Lunch", kcal: "~480", p: "15g", c: "70g", f: "14g", fibre: "10g", veg: "vegan", note: "Whole-grain roti adds fibre and steady energy." },
  { n: "Paneer curry (100g paneer)", m: "Lunch", kcal: "~320", p: "18g", c: "10g", f: "24g", fibre: "2g", veg: "veg", note: "Protein and calcium; balance rich curries with veg." },
  { n: "Fish curry (with rice)", m: "Lunch", kcal: "~450", p: "26g", c: "48g", f: "14g", fibre: "3g", veg: "nonveg", note: "Omega-3 fats support heart and brain health." },
  { n: "Sambar (1 bowl)", m: "Lunch", kcal: "~140", p: "7g", c: "20g", f: "3g", fibre: "5g", veg: "vegan", note: "Toor dal, vegetables, tamarind — Telangana & AP favourite." },
  { n: "Vegetable khichdi", m: "Dinner", kcal: "~380", p: "12g", c: "62g", f: "8g", fibre: "7g", veg: "vegan", note: "Rice, dal and veg in one comforting pot." },
  { n: "Chapati (2) + tofu curry", m: "Dinner", kcal: "~420", p: "20g", c: "52g", f: "14g", fibre: "8g", veg: "vegan", note: "Plant protein with whole grains." },
  { n: "Curd rice with vegetables", m: "Dinner", kcal: "~320", p: "10g", c: "52g", f: "7g", fibre: "3g", veg: "veg", note: "Cooling, probiotic-friendly comfort food." },
  { n: "Gongura / tomato pappu + rice", m: "Lunch", kcal: "~430", p: "13g", c: "68g", f: "10g", fibre: "8g", veg: "vegan", note: "Tangy Andhra–Telangana dal — iron plus vitamin C." }
];
const MEALS = ["All", "Breakfast", "Lunch", "Dinner"];
let foodMeal = "All";
$("#foodMeals").innerHTML = MEALS.map(m => '<button type="button" data-m="' + m + '"' + (m === "All" ? ' class="on"' : "") + ">" + m + "</button>").join("");
$$("#foodMeals button").forEach(b => b.addEventListener("click", () => { foodMeal = b.dataset.m; $$("#foodMeals button").forEach(x => x.classList.toggle("on", x === b)); renderFoods(); }));
$("#foodSearch").addEventListener("input", renderFoods);
function dietOK(f) { const d = store.get("prefs", {}).diet; if (!d || d === "all") return true; if (d === "veg") return f.veg !== "nonveg"; if (d === "vegan") return f.veg === "vegan"; return true; }
function renderFoods() {
  const q = ($("#foodSearch").value || "").toLowerCase();
  const list = FOODS.filter(f => (foodMeal === "All" || f.m === foodMeal) && dietOK(f) && (f.n + f.note).toLowerCase().includes(q));
  $("#foodGrid").innerHTML = list.map(f =>
    '<article class="food-card"><span class="meal">' + f.m + " · " + (f.veg === "vegan" ? "Vegan" : f.veg === "veg" ? "Vegetarian" : f.veg === "egg" ? "Egg" : "Non-veg") + '</span><h4>' + f.n + "</h4><p>" + f.note + '</p><div class="macros"><span><b>' + f.p + "</b> protein</span><span><b>" + f.c + "</b> carbs</span><span><b>" + f.f + "</b> fat</span><span><b>" + f.fibre + '</b> fibre</span></div><span class="kcal">≈ ' + f.kcal + " kcal / serving</span></article>").join("");
  $("#foodEmpty").hidden = list.length > 0;
}
renderFoods();

const NUTRIENTS = {
  "Vitamin A": "Vision, immunity and skin health. Sources: carrots, sweet potato, leafy greens, mango, dairy and eggs.",
  "Vitamin B complex": "Energy metabolism, nerves and blood formation. Sources: whole grains, millets, dal, eggs, leafy greens.",
  "Vitamin C": "Immunity, collagen and iron absorption. Sources: amla, guava, citrus, tomatoes, peppers.",
  "Vitamin D": "Bones, muscles and immunity. Sources: sunlight on skin, fatty fish, fortified foods. Testing guides supplements.",
  "Vitamin E": "Antioxidant protection for cells. Sources: nuts, seeds, vegetable oils, leafy greens.",
  "Vitamin K": "Blood clotting and bone health. Sources: leafy greens, cabbage, oils.",
  "Calcium": "Bones, teeth, nerves, muscles. Sources: milk, curd, paneer, ragi, leafy greens, sesame.",
  "Iron": "Blood oxygen transport. Sources: dal, chickpeas, dates, jaggery, leafy greens (pair with vitamin C).",
  "Magnesium": "Muscle, nerve and bone support. Sources: whole grains, nuts, seeds, leafy greens, banana.",
  "Zinc": "Immunity, wounds, taste and growth. Sources: chickpeas, pumpkin seeds, eggs, meat, whole grains.",
  "Potassium": "Blood pressure and fluid balance. Sources: banana, coconut water, potato, dal, leafy greens.",
  "Iodine": "Thyroid hormones. Sources: iodised salt, seafood, dairy.",
  "Selenium": "Thyroid and antioxidant defence. Sources: Brazil nuts, eggs, fish, whole grains."
};
$("#nutrientChips").innerHTML = Object.keys(NUTRIENTS).map(k => '<button type="button" data-n="' + k + '">' + k + "</button>").join("");
function showNutrient(k) {
  $$("#nutrientChips button").forEach(b => b.classList.toggle("on", b.dataset.n === k));
  $("#nutrientDetail").innerHTML = "<strong>" + k + "</strong><p style='margin:8px 0 0'>" + NUTRIENTS[k] + "</p><p class='soft small' style='margin-top:8px'>Needs vary by age and health. Deficiency symptoms are non-specific — testing, not guessing, guides supplementation.</p>";
}
$$("#nutrientChips button").forEach(b => b.addEventListener("click", () => showNutrient(b.dataset.n)));
showNutrient("Vitamin D");

/* ============ fitness ============ */
const FITS = {
  Push: { muscles: "Chest · Shoulders · Triceps", tip: "Breathe out as you push. Progress by adding small reps or load over weeks — recovery is where muscle grows.", ex: [
    ["Push-ups", "Beginner+", "Bodyweight classic. Elevate hands on a wall or chair to scale down; feet on a step to scale up."],
    ["Bench / floor press", "Intermediate", "Controlled tempo, full range, spotter or safety when heavy."],
    ["Shoulder press", "Intermediate", "Press overhead without arching your lower back."],
    ["Triceps extensions", "Beginner", "Keep elbows still; move only at the forearm."]] },
  Pull: { muscles: "Back · Biceps · Rear shoulders", tip: "Pull with your elbows, not your neck. Squeeze for a breath at the top.", ex: [
    ["Pull-ups / assisted", "Advanced", "Use bands or a machine to build up gradually."],
    ["Rows", "Beginner", "Dumbbell or cable rows — hinge, brace, pull to the ribs."],
    ["Lat pulldowns", "Beginner", "Wide grip, chest tall, pull to upper chest."],
    ["Biceps curls", "Beginner", "No swinging — let the biceps do the work."]] },
  Legs: { muscles: "Quads · Glutes · Hamstrings · Calves", tip: "Strong legs are independence: stairs, chairs, balance. Start with bodyweight and perfect form.", ex: [
    ["Squats", "Beginner", "Feet hip-width, knees tracking over toes, chest proud."],
    ["Lunges", "Beginner", "Step, lower, drive through the front heel."],
    ["Deadlifts (hinge)", "Intermediate", "Hinge at hips with a flat back — learn with light loads."],
    ["Calf raises", "Beginner", "Slow up, pause, slow down — anytime, anywhere."]] },
  Core: { muscles: "Deep trunk · Stability", tip: "Core training protects your back and posture. Move slowly; breathe behind the brace.", ex: [
    ["Planks", "Beginner", "Straight line head-to-heels; build hold time gradually."],
    ["Dead bugs", "Beginner", "Opposite arm/leg with a steady, braced trunk."],
    ["Leg raises", "Intermediate", "Lower slowly without your back arching."],
    ["Side planks", "Intermediate", "Obliques and shoulder stability in one move."]] }
};
$("#fitTabs").innerHTML = Object.keys(FITS).map((k, i) => '<button type="button" data-k="' + k + '"' + (i === 0 ? ' class="on"' : "") + ">" + k + "</button>").join("");
function renderFit(k) {
  $$("#fitTabs button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  const f = FITS[k];
  $("#fitTitle").textContent = k + " training"; $("#fitMuscles").textContent = f.muscles; $("#fitTip").textContent = f.tip;
  $("#fitGrid").innerHTML = f.ex.map(e => '<div class="exercise"><span class="lvl">' + e[1] + "</span><strong>" + e[0] + "</strong><p>" + e[2] + "</p></div>").join("");
}
$$("#fitTabs button").forEach(b => b.addEventListener("click", () => renderFit(b.dataset.k)));
renderFit("Push");
let mobTimer = null;
$("#mobBtn").addEventListener("click", function () {
  if (mobTimer) { clearInterval(mobTimer); mobTimer = null; $("#mobTimer").textContent = "60"; this.textContent = "Start"; return; }
  let s = 60; this.textContent = "Stop"; $("#mobTimer").textContent = s;
  mobTimer = setInterval(() => { s--; $("#mobTimer").textContent = Math.max(s, 0); if (s <= 0) { clearInterval(mobTimer); mobTimer = null; $("#mobBtn").textContent = "Again"; $("#mobTimer").textContent = "✓"; } }, 1000);
});

/* ============ sleep ============ */
let cycles = 5;
$$("#cyclePick button").forEach(b => b.addEventListener("click", () => { cycles = +b.dataset.c; $$("#cyclePick button").forEach(x => x.classList.toggle("on", x === b)); renderWake(); }));
function renderWake() {
  const v = $("#bedtime").value || "22:30";
  const [h, m] = v.split(":").map(Number);
  const mins = h * 60 + m + 15 + cycles * 90;
  const fmt = t => String(Math.floor(t / 60) % 24).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
  $("#wakeResult").innerHTML = "Wake at <strong>" + fmt(mins) + "</strong> for " + cycles + " full cycles (" + (cycles * 1.5) + " hours of sleep) — plenty of both deep sleep and REM. Steady rhythm beats perfection.";
}
$("#bedtime").addEventListener("change", renderWake); renderWake();
function fmtDuration(mins) { const h = Math.floor(mins / 60), m = mins % 60; return h + "h " + String(m).padStart(2, "0") + "m"; }
function renderSleepLog() {
  const log = store.get("sleepLog", []);
  $("#sleepList").innerHTML = log.slice(0, 5).map(e =>
    '<div class="log-item"><span><b>' + e.date + "</b> · " + e.bed + " → " + e.wake + "</span><span>" + fmtDuration(e.mins) + " · " + e.quality + " · energy: " + e.energy.toLowerCase() + "</span></div>").join("")
    || '<p class="soft small">No sleep notes yet. One gentle line is enough — this is observation, not judgement.</p>';
  const last = log[0];
  $("#dashSleep").textContent = last ? fmtDuration(last.mins) : "—";
  $("#dashSleepNote").textContent = last ? last.date + " · " + last.quality.toLowerCase() : "Log sleep in Module 04.";
}
$("#sleepForm").addEventListener("submit", e => {
  e.preventDefault();
  const toMin = t => { const p = t.split(":").map(Number); return p[0] * 60 + p[1]; };
  let mins = toMin($("#logWake").value) - toMin($("#logBed").value); if (mins <= 0) mins += 1440;
  const log = store.get("sleepLog", []);
  log.unshift({ date: todayKey(), bed: $("#logBed").value, wake: $("#logWake").value, mins, quality: $("#logQuality").selectedOptions[0].text, energy: $("#logEnergy").value });
  store.set("sleepLog", log.slice(0, 30)); renderSleepLog();
});

/* ============ mental: scenarios & journal ============ */
const SCENARIOS = {
  "Criticism of your appearance": { text: "Someone criticises your appearance. It stings. How do you process it without letting it decide your self-worth?",
    opts: [["Argue back immediately", "Fast reactions usually defend wounded pride, not truth. Pause first — feelings are information, not orders."],
           ["Separate the comment from your worth, then choose a calm response", "Exactly. Notice the feeling, ask “is this mine to carry?”, and respond to the person — not from the wound."],
           ["Believe it completely and withdraw", "One comment is weather, not climate. Your worth is not up for a vote in a single remark."]] },
  "Someone disappoints you": { text: "A friend lets you down. How do you communicate your feelings without becoming aggressive?",
    opts: [["Give them the silent treatment", "Silence sends a message, but rarely the true one. Words, kindly chosen, give the relationship a chance."],
           ["“I felt hurt when… I needed…” — calm, specific, honest", "That is emotional intelligence in action: naming feelings and needs without attack."],
           ["Pretend it doesn't matter", "Suppressed disappointment tends to leak out later, larger. Honesty now is kinder to you both."]] }
};
$("#scenarioTabs").innerHTML = Object.keys(SCENARIOS).map((k, i) => '<button type="button" data-k="' + k + '"' + (i === 0 ? ' class="on"' : "") + ">" + k + "</button>").join("");
function renderScenario(k) {
  $$("#scenarioTabs button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
  $("#scenarioText").textContent = SCENARIOS[k].text; $("#scenarioFeedback").textContent = "";
  $("#scenarioOpts").innerHTML = SCENARIOS[k].opts.map((o, i) => '<button type="button" data-i="' + i + '">' + o[0] + "</button>").join("");
  $$("#scenarioOpts button").forEach(b => b.addEventListener("click", () => {
    $$("#scenarioOpts button").forEach(x => x.classList.remove("picked")); b.classList.add("picked");
    $("#scenarioFeedback").textContent = SCENARIOS[k].opts[+b.dataset.i][1];
  }));
}
$$("#scenarioTabs button").forEach(b => b.addEventListener("click", () => renderScenario(b.dataset.k)));
renderScenario(Object.keys(SCENARIOS)[0]);

const PROMPTS = ["What made me happy today?", "What challenged me today — and what did it teach me?", "What did I learn today, however small?", "Did I handle my emotions constructively today?", "Did I spend meaningful time with someone?", "What would I like to do a little better tomorrow?"];
let promptIdx = Math.floor(Date.now() / 86400000) % PROMPTS.length;
function showPrompt() { $("#journalPrompt").textContent = "“" + PROMPTS[promptIdx % PROMPTS.length] + "”"; }
showPrompt();
$("#promptBtn").addEventListener("click", () => { promptIdx++; showPrompt(); });
function renderJournal() {
  const entries = store.get("journal", []);
  $("#journalList").innerHTML = entries.slice(0, 4).map(e =>
    '<div class="log-item"><span><b>' + e.date + "</b> — “" + e.prompt + "”</span><span>" + e.text.replace(/</g, "&lt;") + "</span></div>").join("");
  $("#dashJournal").textContent = entries.length;
}
$("#journalSave").addEventListener("click", () => {
  const text = $("#journalText").value.trim(); if (!text) { $("#journalSaved").textContent = "Write a line or two first — even one honest sentence counts."; return; }
  const entries = store.get("journal", []);
  entries.unshift({ date: todayKey(), prompt: PROMPTS[promptIdx % PROMPTS.length], text });
  store.set("journal", entries.slice(0, 60));
  $("#journalText").value = ""; $("#journalSaved").textContent = "Saved — only on this device. Well done for pausing.";
  renderJournal();
});

/* ============ hobbies ============ */
const HOBBIES = [
  { n: "Reading literature", c: "Intellectual", time: "session", cost: "free", place: "indoor", social: "solo", b: "Worlds, empathy and quiet joy — a library card is a superpower." },
  { n: "Chess", c: "Intellectual", time: "session", cost: "free", place: "both", social: "both", b: "Strategy, patience and focus, in sixty-four squares." },
  { n: "Piano", c: "Creative", time: "session", cost: "low", place: "indoor", social: "solo", b: "Expression you can hear. Ten minutes daily beats weekends monthly." },
  { n: "Guitar", c: "Creative", time: "session", cost: "low", place: "indoor", social: "solo", b: "Songs under your fingers, calm in your evenings." },
  { n: "Poetry & creative writing", c: "Creative", time: "short", cost: "free", place: "both", social: "solo", b: "Turn feelings into form. A notebook is enough." },
  { n: "Painting & sketching", c: "Creative", time: "session", cost: "low", place: "both", social: "solo", b: "See the world more slowly, and more truly." },
  { n: "Photography walks", c: "Creative", time: "short", cost: "free", place: "outdoor", social: "solo", b: "Your phone camera plus attention is a studio." },
  { n: "Learning a language", c: "Intellectual", time: "short", cost: "free", place: "both", social: "both", b: "A new language is a new way of being in the world." },
  { n: "Programming", c: "Intellectual", time: "session", cost: "free", place: "indoor", social: "solo", b: "Build things with ideas. Start tiny, ship often." },
  { n: "Astronomy & stargazing", c: "Nature", time: "session", cost: "free", place: "outdoor", social: "both", b: "Perspective, wonder and very dark skies." },
  { n: "Swimming", c: "Physical", time: "session", cost: "low", place: "outdoor", social: "solo", b: "Full-body, joint-kind fitness with a splash of joy." },
  { n: "Cycling", c: "Physical", time: "session", cost: "low", place: "outdoor", social: "both", b: "Transport that strengthens heart, legs and mood." },
  { n: "Hiking", c: "Physical", time: "session", cost: "free", place: "outdoor", social: "both", b: "Nature, movement and earned views." },
  { n: "Gardening", c: "Nature", time: "short", cost: "low", place: "outdoor", social: "solo", b: "Patience you can eat. One pot of herbs is a beginning." },
  { n: "Birdwatching", c: "Nature", time: "short", cost: "free", place: "outdoor", social: "solo", b: "Attention training disguised as delight." },
  { n: "Dancing", c: "Physical", time: "short", cost: "free", place: "both", social: "both", b: "Music, movement and mood — living-room counts." },
  { n: "Book clubs & board games", c: "Social", time: "session", cost: "free", place: "both", social: "together", b: "Conversation and laughter, scheduled kindly." },
  { n: "Cooking with family", c: "Social", time: "session", cost: "low", place: "indoor", social: "together", b: "Recipes, stories and shared tables." },
  { n: "Volunteering", c: "Social", time: "session", cost: "free", place: "both", social: "together", b: "Purpose that reaches beyond yourself." },
  { n: "Yoga & mobility", c: "Physical", time: "short", cost: "free", place: "both", social: "solo", b: "Strength, breath and flexibility in twenty minutes." }
];
let savedHobbies = store.get("hobbies", []);
function hobbyMatch(h) {
  const cat = $("#hobbyCat").value, t = $("#hobbyTime").value, c = $("#hobbyCost").value, p = $("#hobbyPlace").value, s = $("#hobbySocial").value;
  return (cat === "all" || h.c === cat) && (t === "all" || h.time === t) && (c === "all" || h.cost === c) &&
    (p === "all" || h.place === p || h.place === "both") && (s === "all" || h.social === s || h.social === "both");
}
function renderHobbies() {
  const list = HOBBIES.filter(hobbyMatch);
  $("#hobbyGrid").innerHTML = list.map(h => {
    const saved = savedHobbies.includes(h.n);
    return '<article class="food-card"><span class="meal">' + h.c + " · " + (h.time === "short" ? "Under 30 min" : "A relaxed hour+") + " · " + (h.cost === "free" ? "Free" : "Low cost") + "</span><h4>" + h.n + "</h4><p>" + h.b + '</p><button type="button" class="btn btn-ghost btn-small save-btn' + (saved ? " saved" : "") + '" data-n="' + h.n + '">' + (saved ? "Saved ✓" : "Save to my collection") + "</button></article>";
  }).join("");
  $("#hobbyEmpty").hidden = list.length > 0;
  $$("#hobbyGrid .save-btn").forEach(b => b.addEventListener("click", () => {
    const n = b.dataset.n;
    savedHobbies = savedHobbies.includes(n) ? savedHobbies.filter(x => x !== n) : savedHobbies.concat(n);
    store.set("hobbies", savedHobbies); renderHobbies(); renderDashHobbies();
  }));
}
["hobbyCat", "hobbyTime", "hobbyCost", "hobbyPlace", "hobbySocial"].forEach(id => $("#" + id).addEventListener("change", renderHobbies));
function renderDashHobbies() {
  $("#hobbyCount").textContent = savedHobbies.length + " saved";
  $("#dashHobbies").textContent = savedHobbies.length;
  $("#hobbyCollection").innerHTML = savedHobbies.length ? savedHobbies.map(n => "<span>" + n + "</span>").join("") : '<span class="soft">Tap “Save” on a hobby above to begin your collection.</span>';
}
renderHobbies(); renderDashHobbies();

/* ============ preventive: symptoms ============ */
const SYMPTOMS = [
  { n: "Pink or red urine", can: "Blood in urine, or pigments from certain foods (beetroot) and medicines.", seek: "Prompt medical assessment — even once, even painless. Do not wait to see if it happens again.", who: "Primary-care physician or urologist" },
  { n: "Blood in stool", can: "Ranges from minor irritation to bowel conditions needing investigation.", seek: "Prompt evaluation, especially if persistent, dark/tarry, or with pain or weight loss.", who: "Primary-care physician / gastroenterologist" },
  { n: "Persistent cough", can: "Infections, asthma, reflux, allergies and other lung conditions.", seek: "If it lasts beyond a few weeks, worsens, or comes with breathlessness, blood or weight loss.", who: "Primary-care physician / pulmonologist" },
  { n: "Unexplained weight loss", can: "Many causes — thyroid, digestion, mood, infection and others.", seek: "Unintentional loss of ~5% body weight over 6–12 months warrants evaluation.", who: "Primary-care physician" },
  { n: "Persistent fatigue", can: "Sleep debt, anaemia, thyroid, mood, infection and more — symptoms alone can't say which.", seek: "If it persists for weeks despite rest, or limits daily life.", who: "Primary-care physician" },
  { n: "Chest discomfort", can: "Can be heart-related or from muscle, reflux or anxiety — it must be sorted in person.", seek: "New, severe, exertional or pressure-like chest pain: emergency care now.", who: "Emergency services / cardiologist" },
  { n: "Persistent abdominal pain", can: "Digestion, infection, gallbladder, urinary and many other causes.", seek: "Severe, worsening, or with fever, vomiting, blood or weight change — seek care promptly.", who: "Primary-care physician / gastroenterologist" },
  { n: "Changes in vision", can: "Eye strain to serious retinal or neurological causes.", seek: "Sudden vision loss or flashes/floaters with curtain-like shadow: urgent eye care.", who: "Ophthalmologist / emergency care" },
  { n: "Changes in urination", can: "Infection, stones, prostate or kidney conditions, blood-sugar issues.", seek: "Pain, blood, much less urine, or inability to pass urine — promptly; inability with painful fullness is urgent.", who: "Primary-care physician / urologist" }
];
function renderSymptoms() {
  const q = ($("#symSearch").value || "").toLowerCase();
  const list = SYMPTOMS.filter(s => (s.n + s.can).toLowerCase().includes(q));
  $("#symList").innerHTML = list.map(s =>
    "<details class='sym-item'><summary>" + s.n + "</summary><div class='sym-body'><div><strong>What it can potentially indicate</strong>" + s.can + "</div><div><strong>When to seek care</strong>" + s.seek + "</div><div><strong>Who may help</strong>" + s.who + "</div><div><strong>Remember</strong>Symptoms alone cannot establish a diagnosis — this library educates, a clinician evaluates.</div></div></details>").join("");
  $("#symEmpty").hidden = list.length > 0;
}
$("#symSearch").addEventListener("input", renderSymptoms); renderSymptoms();

/* ============ lifestyle generator ============ */
const ROUTINES = {
  student: { Morning: ["Wake at a steady time; daylight soon after", "Breakfast if hungry — protein helps focus", "Plan the three things that matter today"], Afternoon: ["Balanced lunch away from the screen for a few minutes", "Movement breaks between study blocks", "Water according to thirst"], Evening: ["Walk, stretch or train — movement credits your mood", "A hobby or friends, screens dimmed late", "Review tomorrow's first step"], Night: ["Screens down, room dark & cool", "Pack for tomorrow; note one good thing", "Sleep 7–9 hours — memory consolidates there"] },
  professional: { Morning: ["Daylight & a short walk before screens", "Breakfast with protein; plan the day on paper", "Commute actively where you can"], Afternoon: ["Eat lunch properly; stand & move hourly", "Hydrate; daylight at midday boosts alertness", "Batch messages — protect deep work"], Evening: ["Exercise or sport if not done earlier", "Hobby, family, or doing nothing on purpose", "Dinner without rushing"], Night: ["Wind down: dim lights, warm shower", "Reflect: one line in your journal", "Consistent bedtime — tomorrow needs you rested"] },
  shift: { Morning: ["Light soon after waking anchors your clock", "Eat to your shift pattern — steady, not skipped", "Short nap strategy beats all-nighters"], Afternoon: ["Move in daylight on days off to reset rhythm", "Protein-rich meals; limit caffeine near sleep", "Tell family your micro-routines — ask for support"], Evening: ["Gentle stretching; daylight if your shift allows", "Wind-down ritual before daytime sleep: dark room, earplugs", "Keep sleep window consistent across days off"], Night: ["Blackout curtains; phone on silent", "Journal three lines; worries go to paper", "Protect 7+ hours — recovery is safety, not luxury"] },
  family: { Morning: ["Wake a few minutes before the house — daylight & water", "Shared breakfast where days allow", "One kind, unhurried plan for the day"], Afternoon: ["Movement woven into errands & play", "A real lunch, even if brief", "Ten minutes outside with the kids / for yourself"], Evening: ["Cook together; screens off at the table", "Family walk, game or story — connection is health", "Gentle tidy-up as a shared ritual"], Night: ["Calm bedtime routine for everyone, you included", "Lights low; reflect on one good moment", "Guard your own 7–9 hours"] }
};
const ACTIVITY_ADD = { gentle: " Start with 10-minute walks — tiny and daily wins.", steady: " Keep 2–3 strengthening sessions this week.", active: " Progress load or distance gradually; rest is training too." };
const EVENING_ADD = { home: " Protect one quiet hobby slot tonight.", social: " Say yes to one plan with people you trust.", study: " Close the books an hour before bed — rest consolidates learning." };
function renderRoutine() {
  const p = $("#rPersona").value, a = $("#rActivity").value, e = $("#rEvening").value;
  const base = ROUTINES[p];
  $("#dayTimeline").innerHTML = Object.keys(base).map(part => {
    let items = base[part].slice();
    if (part === "Morning") items = items.concat(ACTIVITY_ADD[a].trim());
    if (part === "Evening") items = items.concat(EVENING_ADD[e]);
    return '<div class="day-part"><span>' + part + '</span><ul class="dot-list">' + items.map(i => "<li>" + i + "</li>").join("") + "</ul></div>";
  }).join("");
}
$("#routineForm").addEventListener("submit", ev => { ev.preventDefault(); renderRoutine(); });
["rPersona", "rActivity", "rEvening"].forEach(id => $("#" + id).addEventListener("change", renderRoutine));
renderRoutine();

/* ============ environment checklist ============ */
const ENV_ITEMS = ["Open windows daily for fresh air", "Safe drinking water, stored cleanly", "Dark, quiet sleeping space", "Sun protection ready by the door", "Food stored sealed & labelled", "Workstation set for easy posture", "Some green — a plant or park nearby", "Waste sorted, nothing dumped nearby"];
function renderChecks(containerId, items, stateKey, onChange) {
  const state = store.get(stateKey, {});
  $("#" + containerId).innerHTML = items.map((it, i) =>
    '<label class="check-item' + (state[i] ? " done" : "") + '"><input type="checkbox" data-i="' + i + '"' + (state[i] ? " checked" : "") + "><span>" + it + "</span></label>").join("");
  $$("#" + containerId + " input").forEach(cb => cb.addEventListener("change", () => {
    const s = store.get(stateKey, {}); s[cb.dataset.i] = cb.checked; store.set(stateKey, s);
    cb.closest(".check-item").classList.toggle("done", cb.checked);
    if (onChange) onChange();
  }));
}
function renderEnv() {
  renderChecks("envList", ENV_ITEMS, "env", () => {
    const s = store.get("env", {}); const n = Object.values(s).filter(Boolean).length;
    $("#envCount").textContent = n + " of " + ENV_ITEMS.length;
    $("#envBar").style.width = (n / ENV_ITEMS.length * 100) + "%";
  });
  const s = store.get("env", {}); const n = Object.values(s).filter(Boolean).length;
  $("#envCount").textContent = n + " of " + ENV_ITEMS.length; $("#envBar").style.width = (n / ENV_ITEMS.length * 100) + "%";
}
renderEnv();

/* ============ relationships & focus ============ */
const CONNECT = {
  call: "Call a family member — five unhurried minutes. Ask how they slept, and mean it.",
  friend: "Message one friend and actually meet: a walk beats a hundred reactions.",
  community: "Join one group thing this week — a class, club, volunteering shift, or sports hour.",
  cook: "Cook one simple meal with someone. Recipes travel; so do stories.",
  listen: "Today, listen fully to one person without fixing. Empathy is connection's engine."
};
function pickBtns(id, textId, data, def) {
  $$("#" + id + " button").forEach(b => b.addEventListener("click", () => {
    $$("#" + id + " button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    $("#" + textId).textContent = data[b.dataset.k];
  }));
  const first = $("#" + id + " button"); if (first) { first.classList.add("on"); $("#" + textId).textContent = data[def]; }
}
pickBtns("connectPick", "connectText", CONNECT, "call");
const FOCUS = {
  move: "One walk, one stretch session, or one training day. Movement is medicine you can feel today.",
  sleep: "Same bedtime tonight, screens dimmed an hour before. Protect the night and tomorrow protects itself.",
  eat: "Add one vegetable and one protein to your next meal. Nourishment, not restriction.",
  mind: "Ten minutes of breathing or journaling. Notice, name, soften — you don't have to fix everything now.",
  people: "One call, one message, one shared meal. Connection is a pillar, not a luxury."
};
pickBtns("focusPick", "focusText", FOCUS, "move");

/* ============ habits & dashboard ============ */
const DEFAULT_HABITS = ["Get natural daylight soon after waking", "Move my body — walk, stretch or train", "Eat a vegetable at one meal", "Drink according to thirst through the day", "Read or learn for 10 minutes", "Wind down for a consistent bedtime"];
function renderHabits() {
  const all = store.get("customHabits", []);
  const habits = DEFAULT_HABITS.concat(all);
  const today = store.get("habits-" + todayKey(), {});
  renderChecks("habitList", habits, "habits-" + todayKey(), renderDashHabits);
  const done = Object.values(today).filter(Boolean).length;
  $("#dashHabits").textContent = done + " / " + habits.length;
  $("#dashHabitsNote").textContent = done === 0 ? "Begin with one kind action." : done >= habits.length ? "A full, gentle day — rest well tonight." : done + " done. Showing up counts; tomorrow is fresh.";
  $("#habitGentle").textContent = done === 0 ? "Tick what happened today. Tomorrow is a fresh page." : "Beautiful — small done things compound. Missing one changes nothing about your worth.";
}
function renderDashHabits() {
  const all = store.get("customHabits", []); const habits = DEFAULT_HABITS.concat(all);
  const today = store.get("habits-" + todayKey(), {});
  const done = Object.values(today).filter(Boolean).length;
  $("#dashHabits").textContent = done + " / " + habits.length;
  $("#dashHabitsNote").textContent = done === 0 ? "Begin with one kind action." : done >= habits.length ? "A full, gentle day — rest well tonight." : done + " done. Showing up counts; tomorrow is fresh.";
}
$("#habitForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = $("#habitInput").value.trim(); if (!v) return;
  const all = store.get("customHabits", []); all.push(v); store.set("customHabits", all);
  $("#habitInput").value = ""; renderHabits();
});
$("#habitReset").addEventListener("click", () => { store.del("habits-" + todayKey()); renderHabits(); });
(function renderWeek() {
  const days = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  $("#weekDots").innerHTML = days.map((d, i) => '<div class="' + (i === dow ? "today" : "") + '"><i></i>' + d + "</div>").join("");
})();
renderHabits(); renderSleepLog(); renderJournal();

/* ============ settings ============ */
const prefs = store.get("prefs", {});
if (prefs.age) $("#pAge").value = prefs.age;
if (prefs.activity) $("#pActivity").value = prefs.activity;
if (prefs.diet) $("#pDiet").value = prefs.diet;
if (prefs.fit) $("#pFit").value = prefs.fit;
if (prefs.sleepPref) $("#pSleepPref").value = prefs.sleepPref;
function savePrefs() {
  store.set("prefs", { age: $("#pAge").value, activity: $("#pActivity").value, diet: $("#pDiet").value, fit: $("#pFit").value, sleepPref: $("#pSleepPref").value });
  $("#prefSaved").textContent = "Saved on this device just now. Thank you — suggestions will honour this.";
  renderFoods();
}
["pAge", "pActivity", "pDiet", "pFit", "pSleepPref"].forEach(id => $("#" + id).addEventListener("change", savePrefs));
$("#wipeBtn").addEventListener("click", () => {
  ["theme", "reduceMotion", "sleepLog", "journal", "hobbies", "env", "customHabits", "prefs"].forEach(k => store.del(k));
  store.del("habits-" + todayKey());
  $("#wipeNote").textContent = "Cleared. This page is fresh again — welcome back.";
  savedHobbies = []; renderHobbies(); renderDashHobbies(); renderEnv(); renderHabits(); renderSleepLog(); renderJournal(); renderFoods();
});

/* ============ scroll: reveal + nav active ============ */
if ("IntersectionObserver" in window) {
  const revealObs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-visible"); revealObs.unobserve(en.target); } }), { threshold: 0.08 });
  $$(".reveal").forEach(el => revealObs.observe(el));
} else { $$(".reveal").forEach(el => el.classList.add("is-visible")); }
const navObs = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) $$("#sideNav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
$$("main section").forEach(s => navObs.observe(s));
