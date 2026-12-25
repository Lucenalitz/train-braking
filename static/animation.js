// Side view of the train, moving with the same kinematics as the physics module.
const Animation = (() => {
  const stage = document.getElementById("stage");
  const train = document.getElementById("train");
  const status = document.getElementById("status");
  const play = document.getElementById("play");
  let run = null, frame = 0;

  // State t seconds after the brake command.
  function stateAt(t) {
    const { v0, tr, r } = run;
    if (t <= tr) return { x: v0 * t, v: v0, phase: "Freio acionado, ainda sem efeito" };
    let tau = t - tr;
    if (r.stops) tau = Math.min(tau, r.stop_time - tr);
    const a = r.net_deceleration;
    const v = Math.max(v0 - a * tau, 0);
    const x = r.reaction_distance + v0 * tau - (a * tau * tau) / 2;
    return { x, v, phase: v < 0.01 ? "Parado" : r.stops ? "Freando" : "O freio não segura o trem" };
  }

  function paint(t) {
    const s = stateAt(t);
    const share = Math.min(s.x / run.length, 1);
    // the nose of the train marks its position
    train.style.left = `calc(${share} * (100% - var(--train)))`;
    train.classList.toggle("braking", t > run.tr && s.v > 0.01);
    status.textContent = `${s.phase}: ${fmt(s.v * 3.6)} km/h, ${fmt(s.x)} m, ${fmt(t, 1)} s`;
    return s;
  }

  play.addEventListener("click", () => {
    cancelAnimationFrame(frame);
    let start;
    const step = (now) => {
      start ??= now;
      let t = ((now - start) / 1000) * 5; // 5x real time
      if (run.r.stops) t = Math.min(t, run.r.stop_time);
      const s = paint(t);
      const done = run.r.stops ? t >= run.r.stop_time : s.x >= run.length;
      if (!done) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });

  return {
    load(input, r) {
      cancelAnimationFrame(frame);
      const length = r.stops ? Math.max(r.total_distance, 1) : r.reaction_distance + 2000;
      run = { v0: input.speed_kmh / 3.6, tr: input.response_time_s, r, length };
      stage.hidden = false;
      document.getElementById("end").textContent = `${fmt(length)} m`;
      paint(0);
    },
    clear() {
      cancelAnimationFrame(frame);
      stage.hidden = true;
    },
  };
})();
