// Illustrative scenarios (not data from real trains).
const passengers = { speed_kmh: 160, mass_t: 200, brake_force_kn: 194.4,
  grade_permille: 0, mu: 0.15, response_time_s: 2 };
const SCENARIOS = {
  "Passageiros": passengers,
  "Carga pesada": { ...passengers, speed_kmh: 80, mass_t: 1500, brake_force_kn: 750 },
  "Via molhada": { ...passengers, mu: 0.08 },
};

const $ = (id) => document.getElementById(id);
const form = $("form");
const fmt = (n, digits = 0) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
let chart, latest = 0, timer;

async function update() {
  const request = ++latest;
  const payload = Object.fromEntries([...form.querySelectorAll("input")]
    .map((i) => [i.name, i.value === "" ? null : Number(i.value)]));
  let response, body;
  try {
    response = await fetch("/api/simulate", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    body = await response.json();
  } catch {
    if (request === latest) showFailure("Não foi possível falar com o servidor.");
    return;
  }
  if (request !== latest) return; // a newer request is on its way
  document.querySelectorAll("[data-error]").forEach(
    (e) => { e.textContent = body.errors?.[e.dataset.error] ?? ""; });
  if (!response.ok) return showFailure("Corrija os campos destacados.");
  render(payload, body);
}

function showFailure(message) {
  $("warning").hidden = false;
  $("warning").textContent = message;
  ["distance", "time", "decel", "compare", "per-tonne"].forEach((id) => { $(id).textContent = "—"; });
  $("track").hidden = true;
  chart?.destroy();
  chart = null;
  Animation.clear();
}

function render(input, r) {
  const messages = [];
  if (!r.stops) messages.push("O trem não para nestas condições: o freio não vence a descida.");
  if (r.adhesion_limited) messages.push("A aderência é insuficiente para usar toda a força do freio.");
  $("warning").hidden = messages.length === 0;
  $("warning").textContent = messages.join(" ");
  $("distance").textContent = r.stops ? `${fmt(r.total_distance)} m` : "Não para";
  $("time").textContent = r.stops ? `${fmt(r.stop_time, 1)} s` : "—";
  $("decel").textContent = `${fmt(r.net_deceleration, 3)} m/s²`;
  $("per-tonne").textContent =
    `Equivale a ${fmt(input.brake_force_kn / input.mass_t, 2)} kN por tonelada.`;
  $("track").hidden = !r.stops;
  $("compare").textContent = r.stops
    ? `Cerca de ${fmt(r.total_distance / 105)} campos de futebol: ${fmt(r.reaction_distance)} m até o freio agir (amarelo) e ${fmt(r.braking_distance)} m freando (azul).`
    : "O gráfico mostra os primeiros 2 km de frenagem.";
  if (r.stops) $("reaction").style.width = `${100 * r.reaction_distance / r.total_distance}%`;
  draw(r);
  Animation.load(input, r);
}

function draw(r) {
  const points = r.profile.map(([x, y]) => ({ x, y }));
  const datasets = [{ label: "Velocidade (km/h)", data: points, borderColor: "#2f6690", pointRadius: 0 }];
  if (r.stops) datasets.push({ label: "Ponto de parada", data: [points.at(-1)],
    backgroundColor: "#c8372d", borderColor: "#c8372d", pointRadius: 7 });
  chart?.destroy();
  chart = new Chart($("chart"), {
    type: "line",
    data: { datasets },
    options: { maintainAspectRatio: false, animation: false, scales: {
      x: { type: "linear", title: { display: true, text: "Distância (m)" } },
      y: { beginAtZero: true, title: { display: true, text: "Velocidade (km/h)" } },
    } },
  });
}

function load(name) {
  for (const [key, value] of Object.entries(SCENARIOS[name])) form.elements[key].value = value;
  document.querySelectorAll("#scenarios button").forEach(
    (b) => b.setAttribute("aria-pressed", b.textContent === name));
  update();
}

for (const name of Object.keys(SCENARIOS)) {
  const button = Object.assign(document.createElement("button"), { type: "button", textContent: name });
  button.addEventListener("click", () => load(name));
  $("scenarios").append(button);
}
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("input", () => {
  document.querySelectorAll("#scenarios button").forEach((b) => b.setAttribute("aria-pressed", false));
  clearTimeout(timer);
  timer = setTimeout(update, 250);
});
load("Passageiros");
