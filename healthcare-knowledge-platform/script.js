// ---------- Knowledge base (general education only) ----------
const ARTICLES = [
  {id:"a1",title:"Understanding fever",category:"Common conditions",summary:"What a fever is, why it happens and when to get help.",
   body:["A fever is a temporary rise in body temperature, usually a sign that the body is fighting an infection. In adults, a temperature of about 38 °C (100.4 °F) or higher is generally counted as a fever.",
         "Rest, plenty of fluids and light clothing help most people feel better. Many people use over-the-counter fever reducers, but follow the label and ask a pharmacist or doctor if unsure, especially for children.",
         "Seek medical care quickly for a fever in a baby under 3 months, a fever lasting more than 3 days, or a fever with a stiff neck, confusion, trouble breathing, a severe headache or a rash that does not fade."]},
  {id:"a2",title:"Type 2 diabetes basics",category:"Chronic conditions",summary:"How blood sugar is regulated and ways to lower risk.",
   body:["In type 2 diabetes the body does not use insulin well, so sugar builds up in the blood. Common signs include increased thirst, frequent urination, tiredness and slow-healing wounds, though some people have no symptoms.",
         "Risk is higher with excess weight, low physical activity, family history and older age. Regular activity, a balanced diet rich in vegetables and whole grains, and keeping a healthy weight can lower risk.",
         "Diagnosis needs a blood test. People with diabetes usually work with a care team on diet, activity, monitoring and, where needed, medicines."]},
  {id:"a3",title:"High blood pressure",category:"Chronic conditions",summary:"Why it is called a silent condition and how to manage it.",
   body:["High blood pressure (hypertension) often has no symptoms, yet over time it raises the risk of heart disease, stroke and kidney problems. The only reliable way to know is to have it measured.",
         "Helpful habits include eating less salt, staying active, limiting alcohol, not smoking, managing stress and keeping a healthy weight.",
         "If your readings stay high, a doctor may recommend medicine. Take it as prescribed and do not stop without advice."]},
  {id:"a4",title:"Hand washing that works",category:"Prevention",summary:"A simple habit that prevents many infections.",
   body:["Wash hands with soap and clean water before eating or preparing food, after using the toilet, after coughing or sneezing, and after caring for someone who is ill.",
         "Wet your hands, lather with soap, scrub all surfaces including between fingers and under nails for at least 20 seconds, rinse and dry with a clean towel.",
         "When soap and water are not available, an alcohol-based hand rub with at least 60% alcohol is a useful alternative if hands are not visibly dirty."]},
  {id:"a5",title:"Vaccines and immunization",category:"Prevention",summary:"How vaccines protect you and the people around you.",
   body:["Vaccines train the immune system to recognise a germ without causing the disease. This prepares the body to respond quickly if it meets the real germ later.",
         "High vaccination rates also protect people who cannot be vaccinated, such as newborns or those with weakened immunity.",
         "Schedules differ by country and age. Ask a local clinic or health department which vaccines are recommended for you and your family."]},
  {id:"a6",title:"Healthy sleep habits",category:"Lifestyle",summary:"Practical steps for better sleep.",
   body:["Most adults need about 7 to 9 hours of sleep. Poor sleep is linked to low mood, poor concentration and long-term health problems.",
         "Keep regular sleep and wake times, make the bedroom dark, quiet and cool, avoid caffeine late in the day and switch off screens before bed.",
         "If trouble sleeping lasts for weeks or you snore loudly with pauses in breathing, speak to a doctor."]},
  {id:"a7",title:"Balanced nutrition",category:"Lifestyle",summary:"What a balanced plate looks like.",
   body:["A balanced diet includes vegetables and fruit, whole grains, protein such as pulses, eggs, fish or lean meat, and healthy fats from nuts, seeds or plant oils.",
         "Limit sugary drinks, heavily processed snacks and excess salt. Drink water through the day.",
         "Needs vary with age, health conditions and pregnancy. A registered dietitian can give personal advice."]},
  {id:"a8",title:"Recognising stroke: FAST",category:"Emergency awareness",summary:"Quick signs that need urgent help.",
   body:["FAST stands for Face drooping, Arm weakness, Speech difficulty and Time to call emergency services.",
         "Other warning signs include sudden numbness, confusion, vision loss, dizziness or a sudden severe headache.",
         "Every minute matters. Call emergency services immediately and note the time symptoms started."]},
  {id:"a9",title:"Looking after mental health",category:"Mental wellbeing",summary:"Everyday habits and when to reach out.",
   body:["Mental health affects how we think, feel and act. Regular physical activity, time with people you trust, enough sleep and breaks from stress all help.",
         "Feeling low, anxious or overwhelmed for more than a couple of weeks, or finding daily life hard, is a good reason to talk to a doctor or counsellor.",
         "If you or someone you know may be in danger of self-harm, contact local emergency services or a crisis helpline straight away."]}
];

// ---------- State (saved items and custom articles live in this browser) ----------
const store = {
  get(k, d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
let custom = store.get("hkp_custom", []);
let saved = store.get("hkp_saved", []);
let view = "all", cat = "All", current = null;
const $ = id => document.getElementById(id);
const all = () => [...custom, ...ARTICLES];
const cats = () => [...new Set(all().map(a => a.category))];

// ---------- Rendering ----------
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

function renderFilters(){
  $("filters").innerHTML = ["All", ...cats()].map(c =>
    `<button class="chip ${c===cat?"on":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  $("catSelect").innerHTML = cats().map(c => `<option>${esc(c)}</option>`).join("");
}

function render(){
  $("savedCount").textContent = saved.length;
  $("addView").hidden = view !== "add";
  $("list").hidden = $("filters").hidden = $("count").hidden = view === "add";
  if(view === "add") return;

  const q = $("q").value.trim().toLowerCase();
  let items = all();
  if(view === "saved") items = items.filter(a => saved.includes(a.id));
  if(cat !== "All") items = items.filter(a => a.category === cat);
  if(q) items = items.filter(a => (a.title + " " + a.summary + " " + a.category + " " + a.body.join(" ")).toLowerCase().includes(q));

  $("count").textContent = items.length + (items.length === 1 ? " article" : " articles");
  $("list").innerHTML = items.length ? items.map(a => `
    <button class="card" data-id="${a.id}">
      <span class="cat">${esc(a.category)}</span>
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.summary)}</p>
    </button>`).join("")
    : `<p class="mute">${view==="saved" ? "Nothing saved yet. Open an article and choose Save." : "No articles match. Try a different word or category."}</p>`;
}

function openArticle(id){
  current = all().find(a => a.id === id);
  if(!current) return;
  $("dCat").textContent = current.category;
  $("dTitle").textContent = current.title;
  $("dBody").innerHTML = current.body.map(p => `<p>${esc(p)}</p>`).join("");
  updateSaveBtn();
  $("dlg").showModal();
}
function updateSaveBtn(){ $("dSave").textContent = saved.includes(current.id) ? "Remove from saved" : "Save article"; }

// ---------- Events ----------
$("q").addEventListener("input", () => { if(view === "add") view = "all"; syncTabs(); render(); });
$("filters").addEventListener("click", e => { if(e.target.dataset.cat){ cat = e.target.dataset.cat; renderFilters(); render(); } });
$("list").addEventListener("click", e => { const c = e.target.closest(".card"); if(c) openArticle(c.dataset.id); });
document.querySelector(".tabs").addEventListener("click", e => { if(e.target.dataset.view){ view = e.target.dataset.view; syncTabs(); render(); } });
function syncTabs(){ document.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.view === view)); }

$("dClose").onclick = () => $("dlg").close();
$("dSave").onclick = () => {
  saved = saved.includes(current.id) ? saved.filter(i => i !== current.id) : [...saved, current.id];
  store.set("hkp_saved", saved); updateSaveBtn(); render();
};
$("dCopy").onclick = async () => {
  const text = current.title + "\n\n" + current.body.join("\n\n");
  try{ await navigator.clipboard.writeText(text); $("dCopy").textContent = "Copied"; }
  catch(e){ $("dCopy").textContent = "Copy not available"; }
  setTimeout(() => $("dCopy").textContent = "Copy text", 1500);
};

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  custom.unshift({
    id: "c" + Date.now(), title: f.get("title").trim(), category: f.get("category"),
    summary: f.get("summary").trim(),
    body: f.get("body").split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)
  });
  store.set("hkp_custom", custom);
  e.target.reset(); view = "all"; cat = "All"; syncTabs(); renderFilters(); render();
});

renderFilters();
render();
