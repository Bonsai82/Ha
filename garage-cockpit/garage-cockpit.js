/* Garage Cockpit – Home Assistant dashboard card. All entities come from the card config. */
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ico = (n) => `<ha-icon icon="mdi:${n}"></ha-icon>`;
const fmt = (n, d = 0) =>
  n == null || !Number.isFinite(n) ? "–" : n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const watt = (n) => (n == null ? "–" : Math.abs(n) >= 1000 ? `${fmt(n / 1000, 2)} kW` : `${fmt(n)} W`);
const WICON = { partlycloudy: "weather-partly-cloudy", "clear-night": "weather-night", exceptional: "alert-circle-outline" };
const wicon = (c) => WICON[c] || `weather-${c || "cloudy"}`;
const STOVE = {
  WORK: "Heizt", OFF: "Aus", START: "Startet", "STAND-BY": "Standby", "LOAD PELLET": "Lädt Pellets", "FLAME LIGHT": "Zündet",
  "CLEANING FIRE-POT": "Reinigt Brennschale", "CLEANING FINAL": "Endreinigung", ALARM: "Störung", "ALARM MEM.": "Störung gespeichert",
};
const BURNING = ["WORK", "START", "FLAME LIGHT", "LOAD PELLET", "CLEANING FIRE-POT"];
const DUE = { ok: ["OK", "good"], due_soon: ["Bald fällig", "warn"], overdue: ["Überfällig", "crit"], triggered: ["Fällig", "crit"], paused: ["Pausiert", ""], archived: ["Archiviert", ""] };

const CSS = `
:host{display:block;container-type:inline-size;min-height:100%;color-scheme:dark;
 --ink:#f1f3f7;--ink2:#a5adba;--line:rgba(255,255,255,.09);--tile:rgba(23,27,34,.9);--soft:rgba(255,255,255,.06);
 --accent:#ff8a3d;--grid:#3987e5;--pv:#c98500;--good:#3ccb7f;--warn:#f5b83d;--crit:#ff5d5d;
 --primary-text-color:var(--ink);--secondary-text-color:var(--ink2);--ha-card-background:transparent;--card-background-color:#171b22;
 color:var(--ink);font-family:var(--ha-font-family-body,Roboto,system-ui,sans-serif);
 background:radial-gradient(900px 500px at 8% -5%,rgba(255,120,40,.26),transparent 70%),radial-gradient(900px 600px at 100% 10%,rgba(57,135,229,.2),transparent 70%),#0c0f14}
*{box-sizing:border-box}
.wrap{max-width:1500px;margin:auto;padding:18px;display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
section{background:var(--tile);border:1px solid var(--line);border-radius:22px;padding:18px;position:relative;overflow:hidden;min-width:0;box-shadow:0 10px 30px rgba(0,0,0,.25)}
section:empty{display:none}
#hero{background:none;border:0;box-shadow:none;padding:6px 4px}
@container (min-width:720px){.wrap{grid-template-columns:repeat(2,minmax(0,1fr))}#hero,#chart,#nav{grid-column:1/-1}}
@container (min-width:1120px){.wrap{grid-template-columns:repeat(12,minmax(0,1fr))}
 #alarm,#stove,#flow{grid-column:span 4}#cam{grid-column:span 5}#chart{grid-column:span 7}#light,#ac,#cal,#bikes{grid-column:span 3}}
h2{margin:0 0 14px;font-size:14px;font-weight:600;color:var(--ink2);display:flex;align-items:center;gap:8px}
h2 ha-icon{--mdc-icon-size:18px}h2 .r{margin-left:auto}
button{font:inherit;color:inherit;border:0;background:var(--soft);border-radius:14px;cursor:pointer;min-height:44px;padding:8px 14px;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:background .2s,transform .1s;-webkit-tap-highlight-color:transparent}
button:hover{background:rgba(255,255,255,.12)}button:active{transform:scale(.97)}
:is(button,input,svg,[tabindex]):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.chip{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:4px 11px;font-size:13px;font-weight:500;background:var(--soft);color:var(--ink);white-space:nowrap}
.chip ha-icon{--mdc-icon-size:16px}
.chip.good ha-icon{color:var(--good)}.chip.warn ha-icon{color:var(--warn)}.chip.crit ha-icon{color:var(--crit)}
.row{display:flex;align-items:center;gap:12px}.grow{flex:1;min-width:0}.sub{color:var(--ink2);font-size:13px}
.big{font-size:44px;font-weight:300;line-height:1}.num{font-variant-numeric:tabular-nums}
.cols{display:grid;gap:10px;grid-template-columns:1fr 1fr}
/* hero */
.hero{display:flex;flex-wrap:wrap;gap:18px 40px;align-items:center;justify-content:space-between}
.hello{font-size:26px;font-weight:600}.clock{font-size:64px;font-weight:200;line-height:1;font-variant-numeric:tabular-nums;margin:4px 0}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.wx{display:flex;flex-wrap:wrap;gap:20px;align-items:center}.wx .now{display:flex;align-items:center;gap:12px;background:none;padding:0;text-align:left}
.wx .now ha-icon{--mdc-icon-size:54px;color:#9cc4f5}.days{display:flex;gap:18px;text-align:center;font-size:13px}.days ha-icon{display:block;margin:5px auto;--mdc-icon-size:24px;color:#9cc4f5}
/* alarm */
#alarm{--c:var(--ink2)}#alarm.good{--c:var(--good)}#alarm.warn{--c:var(--accent)}#alarm.crit{--c:var(--crit);border-color:var(--crit)}
.shield{width:104px;height:104px;border-radius:50%;margin:4px auto 12px;display:grid;place-items:center;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);box-shadow:0 0 40px color-mix(in srgb,var(--c) 30%,transparent)}
.shield ha-icon{--mdc-icon-size:50px;color:var(--c)}#alarm.crit .shield{animation:pulse 1s infinite alternate}
@keyframes pulse{to{box-shadow:0 0 70px var(--crit);transform:scale(1.05)}}
.center{text-align:center}.state{font-size:24px;font-weight:600}
#alarm,#stove{display:flex;flex-direction:column}#alarm .center{margin:auto 0}#alarm .cols{margin-top:16px}#stove>button{margin-top:auto}
/* stove */
#stove.on{background:radial-gradient(420px 260px at 82% 108%,rgba(255,106,20,.42),transparent 72%),var(--tile)}
.flame{position:absolute;right:22px;top:50px;width:62px;height:76px;opacity:.16}.on .flame{opacity:1}
.on .flame path{transform-origin:50% 100%;animation:fl 1.1s infinite alternate ease-in-out}.on .flame path:nth-child(2){animation-duration:.8s}.on .flame path:nth-child(3){animation-duration:.6s}
@keyframes fl{from{transform:scale(1,.93) skewX(-2deg)}to{transform:scale(.95,1.05) skewX(3deg)}}
.target{display:flex;align-items:center;justify-content:space-between;background:var(--soft);border-radius:16px;padding:6px;margin:16px 0 12px}
.target b{font-size:22px;font-weight:600}.target button{width:48px;height:48px;padding:0}
.lv{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0 12px}.lv button{border-radius:10px;padding:0}.lv .a{background:#b34a0c}
.pair{display:flex;justify-content:space-between;align-items:center;gap:10px}
/* flow */
.flowsvg{width:100%;display:block}.flowsvg text{fill:var(--ink);font-size:13px;font-weight:600;text-anchor:middle}.flowsvg .l{fill:var(--ink2);font-size:11px;font-weight:400}
.pipe{fill:none;stroke:rgba(255,255,255,.1);stroke-width:3}.run{fill:none;stroke-width:3;stroke-linecap:round;stroke-dasharray:1 14;animation:run var(--t,1.5s) linear infinite}
.run.rev{animation-direction:reverse}@keyframes run{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
.flowsvg .n{cursor:pointer}.flowsvg circle{fill:#1d222b;stroke-width:2}.flowsvg .g{fill:none;stroke-width:1.8;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round}
table{width:100%;color:var(--ink);border-collapse:collapse;font-size:14px}th{font-weight:400;color:var(--ink2);text-align:right;padding:5px 0}td{text-align:right;padding:5px 0;border-top:1px solid var(--line);font-variant-numeric:tabular-nums}
th:first-child,td:first-child{text-align:left}.key{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:7px;vertical-align:middle}
/* camera */
#cam{padding:0;min-height:230px;display:flex;flex-direction:column}#cam h2{padding:14px 18px 0;margin-bottom:12px}#camslot{flex:1;min-height:0;display:grid;align-items:center;background:#0c0f14}
/* chart */
.plot{position:relative;touch-action:pan-y}.plot svg{width:100%;height:230px;display:block}
.plot text{fill:var(--ink2);font-size:11px}.tip{position:absolute;top:0;pointer-events:none;background:#0c0f14;border:1px solid var(--line);border-radius:10px;padding:8px 11px;font-size:12px;white-space:nowrap;display:none}
.tip b{font-size:14px;margin-right:6px}.legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--ink2);margin-bottom:6px}
#chart button{min-height:32px;padding:3px 11px;font-size:13px}.scroll{max-height:256px;overflow:auto}
/* light */
.lamp{border-radius:16px;background:var(--soft);padding:12px;margin-bottom:10px}
.lamp.on{background:linear-gradient(100deg,color-mix(in srgb,var(--lc) 34%,transparent),var(--soft))}
.lamp button.t{background:none;padding:0;justify-content:flex-start;text-align:left;width:100%}.lamp button.t ha-icon{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--soft)}
.lamp.on button.t ha-icon{background:var(--lc);color:var(--li)}
input[type=range]{width:100%;height:28px;margin:8px 0 0;accent-color:var(--accent);cursor:pointer}
/* lists */
.ev{display:flex;gap:12px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}.ev:first-of-type{border:0;padding-top:0}
.date{width:46px;text-align:center;background:var(--soft);border-radius:12px;padding:6px 0;font-size:11px;color:var(--ink2);flex:none}.date b{display:block;font-size:18px;color:var(--ink);line-height:1.1}
.ell{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button.ev{background:none;width:100%;text-align:left;border-radius:0;justify-content:flex-start}
button.ev{padding:9px 0}
#nav{background:none;border:0;box-shadow:none;padding:0;display:flex;flex-wrap:wrap;gap:10px}#nav button{flex:1 1 120px;background:var(--tile);border:1px solid var(--line)}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

class GarageCockpit extends HTMLElement {
  setConfig(c) {
    if (!c.entities) throw new Error("garage-cockpit: 'entities' fehlt");
    this.c = c;
    this.e = c.entities;
    this.html = {};
    this.w = null;
    if (!this.shadowRoot) this.listen(this.attachShadow({ mode: "open" }));
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="wrap">${["hero", "alarm", "stove", "flow", "cam", "chart", "light", "ac", "cal", "bikes", "nav"]
      .map((i) => `<section id="${i}"></section>`).join("")}</div>`;
    if (this._hass) { this.camCard = null; this.camera(); this.draw(); this.drawChart(); }
  }
  listen(root) {
    root.addEventListener("click", (ev) => this.click(ev));
    root.addEventListener("keydown", (ev) => {
      if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("g[data-a]")) { ev.preventDefault(); this.click(ev); }
    });
    root.addEventListener("input", (ev) => { if (ev.target.type === "range") this.drag = true; });
    root.addEventListener("change", (ev) => {
      if (ev.target.type !== "range") return;
      this.drag = false;
      this.call("light", "turn_on", { entity_id: ev.target.dataset.id, brightness_pct: Number(ev.target.value) });
    });
  }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: "full" }; }

  set hass(h) {
    const first = !this._hass;
    const old = this._hass;
    this._hass = h;
    if (this.camCard) this.camCard.hass = h;
    if (first) { if (this.isConnected) this.start(); return; }
    if (this.watched().some((id) => old.states[id] !== h.states[id])) this.draw();
  }
  watched() { return (this.w ??= JSON.stringify(this.c).match(/\b[a-z_]+\.[a-z0-9_]+\b/g)); }
  connectedCallback() { if (this._hass) this.start(); }
  disconnectedCallback() {
    this.timers?.forEach(clearInterval);
    this.timers = null;
    this.unsub?.then((u) => u?.()).catch(() => {});
    this.unsub = null;
  }
  start() {
    if (this.timers) return;
    this.camera();
    this.draw();
    this.timers = [setInterval(() => this.tick(), 1000), setInterval(() => this.load(), 300000)];
    this.load();
    if (this.e.weather)
      this.unsub = this._hass.connection
        .subscribeMessage((m) => { this.fc = m.forecast || []; this.draw(); }, { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: this.e.weather })
        .catch(() => null);
  }
  async load() {
    const now = new Date();
    const h = this._hass;
    const ids = [this.e.grid_power, this.e.pv_power];
    await Promise.all([
      h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(now - 864e5).toISOString(), statistic_ids: ids, period: "5minute", types: ["mean"], units: { power: "W" } })
        .then((r) => { this.stats = ids.map((i) => (r[i] || []).filter((p) => p.mean != null).map((p) => [+new Date(p.start), p.mean])); this.drawChart(); })
        .catch(() => { this.stats ??= [[], []]; this.drawChart(); }),
      h.callApi("GET", `calendars/${this.e.calendar}?start=${now.toISOString()}&end=${new Date(+now + 90 * 864e5).toISOString()}`)
        .then((r) => { this.events = r; }).catch(() => { this.events ??= "err"; }),
    ]);
    this.draw();
  }
  async camera() {
    this.put("cam", `<h2>${ico("cctv")}Kamera<span class="r" id="camchip"></span></h2><div id="camslot"></div>`);
    if (this.camCard || !this.e.camera) return;
    const helpers = await window.loadCardHelpers();
    this.camCard = helpers.createCardElement({ type: "picture-entity", entity: this.e.camera, camera_view: "auto", show_name: false, show_state: false });
    this.camCard.hass = this._hass;
    this.$("camslot").replaceChildren(this.camCard);
  }

  $(id) { return this.shadowRoot.getElementById(id); }
  s(k) { return this._hass.states[this.e[k] || k]; }
  v(k) { const n = parseFloat(this.s(k)?.state); return Number.isFinite(n) ? n : null; }
  put(id, html, cls) {
    const el = this.$(id);
    if (cls !== undefined) el.className = cls;
    if (this.html[id] !== html) { this.html[id] = html; el.innerHTML = html; }
  }
  call(d, s, data) { this._hass.callService(d, s, data); }
  action(tap_action, entity) {
    this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { action: "tap", config: { entity, tap_action } } }));
  }
  click(ev) {
    const b = ev.target.closest("[data-a]");
    if (!b) return;
    const { a, id, v } = b.dataset;
    const run = (svc, data, text) => this.action({ action: "perform-action", perform_action: svc, data, ...(text && { confirmation: { text } }) });
    const e = this.e;
    if (a === "info") this.action({ action: "more-info" }, id);
    else if (a === "nav") this.action({ action: "navigate", navigation_path: v });
    else if (a === "arm") run(e.alarm_arm, {}, "Alarmanlage Garage wirklich scharf schalten?");
    else if (a === "disarm") run(e.alarm_disarm, {}, "Alarmanlage Garage wirklich unscharf schalten?");
    else if (a === "press") run("button.press", { entity_id: id });
    else if (a === "toggle") this.call("light", "toggle", { entity_id: id });
    else if (a === "level") this.call("number", "set_value", { entity_id: e.stove_level, value: Number(v) });
    else if (a === "stove") run("climate.set_hvac_mode", { entity_id: e.stove, hvac_mode: v }, v === "off" ? "Pelletofen wirklich ausschalten?" : "Pelletofen wirklich einschalten?");
    else if (a === "temp") this.setTemp(Number(v));
    else if (a === "table") { this.table = !this.table; this.drawChart(); }
  }
  // Several taps become one write: the stove stores every setpoint in its EEPROM.
  setTemp(step) {
    const at = this.s("stove")?.attributes;
    if (at?.temperature == null) return;
    this.want = Math.min(at.max_temp ?? 40, Math.max(at.min_temp ?? 7, (this.want ?? at.temperature) + step * (at.target_temp_step || 1)));
    this.draw();
    clearTimeout(this.wt);
    this.wt = setTimeout(() => {
      this.call("climate", "set_temperature", { entity_id: this.e.stove, temperature: this.want });
      this.wt = setTimeout(() => { this.want = null; this.draw(); }, 15000);
    }, 1200);
  }
  now(opt) { return new Date().toLocaleString("de-DE", { timeZone: this._hass.config?.time_zone, ...opt }); }
  tick() {
    const c = this.$("clock");
    const t = this.now({ hour: "2-digit", minute: "2-digit" });
    if (c && c.textContent !== t) this.draw();
  }

  draw() {
    if (!this._hass || !this.shadowRoot) return;
    this.hero(); this.alarm(); this.stove(); this.flow(); this.ac(); this.cal(); this.bikes();
    if (!this.drag) this.light();
    this.put("nav", (this.c.links || []).map((l) => `<button data-a="nav" data-v="${esc(l.path)}"><ha-icon icon="${esc(l.icon)}"></ha-icon>${esc(l.name)}</button>`).join(""));
    const m = this.s("motion")?.state === "on", p = this.s("person")?.state === "on";
    this.put("camchip", `<span class="chip ${m || p ? "warn" : ""}">${ico(p ? "account" : m ? "motion-sensor" : "motion-sensor-off")}${p ? "Person erkannt" : m ? "Bewegung" : "Ruhig"}</span>`);
  }
  hero() {
    const h = Number(this.now({ hour: "numeric", hourCycle: "h23" }).replace(/\D/g, ""));
    const hi = h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
    const w = this.s("weather");
    const chip = (k, i, t, cls = "") => this.s(k) ? `<button class="chip ${cls}" style="min-height:34px" data-a="info" data-id="${esc(this.e[k])}">${ico(i)}${t}</button>` : "";
    const wan = this.s("wan")?.state === "on";
    this.put("hero", `<div class="hero"><div><div class="hello">${hi}, ${esc(this._hass.user?.name || "Garage")}</div>
      <div class="clock" id="clock">${this.now({ hour: "2-digit", minute: "2-digit" })}</div><div class="sub">${this.now({ weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
      <div class="chips">${chip("temp", "thermometer", `${fmt(this.v("temp"), 1)} °C innen`)}${chip("humidity", "water-percent", `${fmt(this.v("humidity"))} % Luftfeuchte`)}${chip("wan", wan ? "web" : "web-off", wan ? "Internet online" : "Internet offline", wan ? "good" : "crit")}${chip("shopping", "cart", `${fmt(this.v("shopping"))} auf der Einkaufsliste`)}</div></div>
      ${w ? `<div class="wx"><button class="now" data-a="info" data-id="${esc(this.e.weather)}">${ico(wicon(w.state))}<span><span class="big">${fmt(w.attributes.temperature, 1)}°</span><br><span class="sub">${esc(this._hass.formatEntityState?.(w) ?? w.state)}</span></span></button>
      <div class="days">${(this.fc || []).slice(0, 5).map((d) => `<div><span class="sub">${new Date(d.datetime).toLocaleDateString("de-DE", { weekday: "short" })}</span>${ico(wicon(d.condition))}<b>${fmt(d.temperature)}°</b> <span class="sub">${fmt(d.templow)}°</span></div>`).join("")}</div></div>` : ""}</div>`);
  }
  alarm() {
    const st = this.s("alarm")?.state;
    const [cls, i, sub] = { Unscharf: ["good", "shield-off-outline", "Garage ist nicht gesichert"], Scharf: ["warn", "shield-lock", "Garage ist gesichert"], Home: ["warn", "shield-home", "Teilweise gesichert"], ALARM: ["crit", "alarm-light", "Alarm ausgelöst!"] }[st] || ["", "shield-alert-outline", "Status nicht bekannt"];
    const l = this.s("alarm_last");
    this.put("alarm", `<h2>${ico("shield-home")}Alarmanlage</h2><div class="center"><div class="shield">${ico(i)}</div><div class="state">${esc(st || "Unbekannt")}</div><div class="sub">${sub}</div>
      ${l ? `<div class="sub" style="margin-top:8px">${esc(l.state)} · ${new Date(l.last_changed).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</div>` : ""}</div>
      <div class="cols"><button data-a="arm">${ico("shield-lock")}Scharf</button><button data-a="disarm">${ico("shield-off")}Unscharf</button></div>`, cls);
  }
  stove() {
    const c = this.s("stove");
    if (!c) return this.put("stove", "");
    const st = this.s("stove_status")?.state, al = this.s("stove_alarm")?.state;
    const on = BURNING.includes(st), lvl = this.v("stove_level"), off = c.state === "off";
    const bad = al && !["0", "unknown", "unavailable"].includes(al);
    this.put("stove", `<h2>${ico("fireplace")}Pelletofen<span class="r chip ${bad ? "crit" : ""}">${bad ? `${ico("alert")}Störung ${esc(al)}` : esc(STOVE[st] || st || c.state)}</span></h2>
      <svg class="flame" viewBox="0 0 80 100" aria-hidden="true"><path fill="#e8480c" d="M40 2c6 20 32 32 32 62 0 20-14 34-32 34S8 84 8 64c0-14 8-22 14-30 2 8 5 11 9 13-2-16 1-32 9-45z"/><path fill="#ff8a1f" d="M42 32c4 13 18 20 18 39 0 15-9 26-20 26S20 86 20 72c0-9 5-15 9-20 1 6 4 8 7 9-1-10 1-20 6-29z"/><path fill="#ffd25e" d="M41 58c2 8 9 11 9 23 0 9-5 15-10 15s-10-6-10-14c0-10 8-13 11-24z"/></svg>
      <div class="big num">${fmt(c.attributes.current_temperature, 0)}°</div><div class="sub">am Ofen · Abgas ${fmt(this.v("stove_smoke"))} °C</div>
      <div class="target"><button data-a="temp" data-v="-1" aria-label="Zieltemperatur senken">${ico("minus")}</button><span class="center"><b class="num">${fmt(this.want ?? c.attributes.temperature)} °C</b><br><span class="sub">Zieltemperatur</span></span><button data-a="temp" data-v="1" aria-label="Zieltemperatur erhöhen">${ico("plus")}</button></div>
      <div class="sub">Leistungsstufe</div><div class="lv">${[1, 2, 3, 4, 5].map((n) => `<button data-a="level" data-v="${n}" class="${n === lvl ? "a" : ""}" aria-pressed="${n === lvl}">${n}</button>`).join("")}</div>
      <button style="width:100%" data-a="stove" data-v="${off ? "heat" : "off"}">${ico("power")}${off ? "Einschalten" : "Ausschalten"}</button>`, on ? "on" : "");
  }
  flow() {
    const g = this.v("grid_power"), pv = this.v("pv_power"), ac = this.v("ac_power");
    const home = g == null ? null : Math.max(0, g + (pv || 0));
    const sp = (w) => `${Math.max(0.5, 2.6 - Math.abs(w) / 700).toFixed(1)}s`;
    const pipe = (d, w, col) => `<path class="pipe" d="${d}"/>${Math.abs(w || 0) > 5 ? `<path class="run ${w < 0 ? "rev" : ""}" d="${d}" style="stroke:${col};--t:${sp(w)}"/>` : ""}`;
    const node = (x, y, id, col, glyph, val, lab) => `<g class="n" data-a="info" data-id="${esc(id)}" tabindex="0" role="button" aria-label="${lab} ${val}"><circle cx="${x}" cy="${y}" r="25" stroke="${col}"/><path class="g" transform="translate(${x - 12} ${y - 12})" d="${glyph}"/><text x="${x}" y="${y + 42}">${val}</text><text class="l" x="${x}" y="${y + 56}">${lab}</text></g>`;
    const e = this.e, n = (k) => fmt(this.v(k), 1);
    this.put("flow", `<h2>${ico("lightning-bolt")}Energie jetzt</h2><svg class="flowsvg" viewBox="0 0 340 226">
      ${pipe("M71 32 C120 32 110 92 146 98", pv, "#c98500")}${pipe("M71 144 C120 144 110 112 146 106", g, "#3987e5")}${pipe("M196 102 H269", ac, "#a5adba")}
      ${node(45, 32, e.pv_power, "#c98500", "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.500 18.500 20 20M4 20l1.500-1.500M18.500 5.500 20 4", watt(pv), "Solar")}
      ${node(45, 144, e.grid_power, "#3987e5", "M8 22 12 2l4 20M5 7h14M6 12h12M9 17l6-5M15 17l-6-5", watt(g == null ? null : Math.abs(g)), g < 0 ? "Einspeisung" : "Netzbezug")}
      ${node(171, 102, e.grid_power, "#f1f3f7", "M3 11 12 3l9 8M5 10v11h14V10M9 21v-6h6v6", watt(home), "Garage")}
      ${node(295, 102, e.ac_power, "#a5adba", "M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3l3 3 3-3M9 21l3-3 3 3", watt(ac), "Klimaanlage")}</svg>
      <table><tr><th>kWh</th><th>Heute</th><th>Monat</th><th>Jahr</th></tr>
      <tr><td><i class="key" style="background:var(--grid)"></i>Netzbezug</td><td>${n("use_day")}</td><td>${n("use_month")}</td><td>${n("use_year")}</td></tr>
      <tr><td><i class="key" style="background:var(--pv)"></i>Solar</td><td>${n("pv_day")}</td><td>${n("pv_month")}</td><td>${n("pv_year")}</td></tr></table>`);
  }
  ac() {
    const e = this.e;
    this.put("ac", `<h2>${ico("air-conditioner")}Klimaanlage</h2><button class="now" style="background:none;padding:0;justify-content:flex-start" data-a="info" data-id="${esc(e.ac_power)}"><span class="big num">${watt(this.v("ac_power"))}</span></button><div class="sub" style="margin:8px 0 16px">aktuelle Leistung</div>
      <div class="cols"><button data-a="press" data-id="${esc(e.ac_on)}">${ico("power")}An</button><button data-a="press" data-id="${esc(e.ac_off)}">${ico("power-off")}Aus</button></div>
      <div class="sub" style="margin-top:12px">Gesteuert per Infrarot, ohne Rückmeldung</div>`);
  }
  light() {
    this.put("light", `<h2>${ico("led-strip-variant")}Licht</h2>` + (this.c.lights || []).map((l) => {
      const s = this._hass.states[l.entity], on = s?.state === "on", rgb = s?.attributes.rgb_color || [255, 190, 120];
      const pct = on ? Math.max(1, Math.round((s.attributes.brightness ?? 255) / 2.55)) : 0;
      const ink = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 > 140 ? "#111" : "#fff";
      return `<div class="lamp ${on ? "on" : ""}" style="--lc:rgb(${rgb.map(Number).join()});--li:${ink}"><button class="t" data-a="toggle" data-id="${esc(l.entity)}" aria-pressed="${on}">${ico("led-strip-variant")}<span>${esc(l.name)}<br><span class="sub">${!s || s.state === "unavailable" ? "Nicht erreichbar" : on ? `An · ${pct} %` : "Aus"}</span></span></button>
        ${on ? `<input type="range" min="1" max="100" value="${pct}" data-id="${esc(l.entity)}" aria-label="Helligkeit ${esc(l.name)}">` : ""}</div>`;
    }).join(""));
  }
  cal() {
    const ev = this.events;
    const body = !ev ? `<div class="sub">Lädt …</div>` : ev === "err" ? `<div class="sub">Kalender nicht erreichbar</div>` : !ev.length ? `<div class="sub">Keine Termine in den nächsten 90 Tagen</div>`
      : ev.map((x) => ({ x, all: !!x.start.date, d: new Date(x.start.dateTime || `${x.start.date}T00:00`) })).sort((a, b) => a.d - b.d).slice(0, 4).map(({ x, all, d }) =>
        `<div class="ev"><div class="date"><b>${d.getDate()}</b>${d.toLocaleDateString("de-DE", { month: "short" })}</div><div class="grow"><div class="ell">${esc(x.summary)}</div><div class="sub ell">${d.toLocaleDateString("de-DE", { weekday: "long" })} · ${all ? "ganztägig" : `${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`}</div></div></div>`).join("");
    this.put("cal", `<h2>${ico("calendar")}Termine</h2>${body}`);
  }
  bikes() {
    this.put("bikes", `<h2>${ico("motorbike")}Werkstatt</h2>` + (this.c.maintenance || []).map((m) => {
      const s = this._hass.states[m.entity], [t, cls] = DUE[s?.state] || ["Unbekannt", ""], due = s?.attributes.next_due;
      return `<button class="ev" data-a="info" data-id="${esc(m.entity)}"><div class="grow"><div class="ell">${esc(m.bike)}</div><div class="sub ell">${esc(m.task)}${due ? ` · ${new Date(`${due}T00:00`).toLocaleDateString("de-DE", { month: "short", year: "numeric" })}` : ""}</div></div><span class="chip ${cls}">${ico(cls === "good" ? "check-circle" : "alert-circle")}${t}</span></button>`;
    }).join(""));
  }

  drawChart() {
    const S = this.stats, head = `<h2>${ico("chart-areaspline")}Leistung, letzte 24 Stunden<span class="r"><button data-a="table">${this.table ? "Diagramm" : "Tabelle"}</button></span></h2>`;
    if (!S) return this.put("chart", head + `<div class="sub">Lädt …</div>`);
    if (!S[0].length) return this.put("chart", head + `<div class="sub">Noch keine Messwerte vorhanden</div>`);
    const names = ["Netz", "Solar"], cols = ["#3987e5", "#c98500"], hm = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    if (this.table) {
      const hrs = new Map();
      S.forEach((a, i) => a.forEach(([t, v]) => { const k = Math.floor(t / 36e5) * 36e5; if (!hrs.has(k)) hrs.set(k, [[], []]); hrs.get(k)[i].push(v); }));
      const avg = (a) => (a.length ? watt(a.reduce((x, y) => x + y, 0) / a.length) : "–");
      return this.put("chart", head + `<div class="scroll" tabindex="0"><table><tr><th>Stunde ab</th><th>Netz (Ø)</th><th>Solar (Ø)</th></tr>${[...hrs].sort((a, b) => b[0] - a[0]).map(([k, v]) => `<tr><td>${hm(k)}</td><td>${avg(v[0])}</td><td>${avg(v[1])}</td></tr>`).join("")}</table></div>`);
    }
    const W = 800, H = 230, L = 46, B = 22, t1 = Date.now(), t0 = t1 - 864e5, all = S.flat().map((p) => p[1]);
    const span = Math.max(100, Math.max(0, ...all) - Math.min(0, ...all)), step = [50, 100, 200, 250, 500, 1000, 2000, 5000].find((s) => span / s <= 5) || 10000;
    const lo = Math.floor(Math.min(0, ...all) / step) * step, hi = Math.max(step, Math.ceil(Math.max(0, ...all) / step) * step);
    const X = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - 6), Y = (v) => 10 + ((hi - v) / (hi - lo)) * (H - B - 10);
    // Split at recorder gaps so missing data is not drawn as a line.
    const segs = (a) => a.reduce((r, p) => { const l = r[r.length - 1]; l && p[0] - l[l.length - 1][0] < 9e5 ? l.push(p) : r.push([p]); return r; }, []);
    const line = (a) => a.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
    let g = "";
    for (let v = lo; v <= hi; v += step) g += `<line x1="${L}" x2="${W - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,${v ? 0.07 : 0.3})" vector-effect="non-scaling-stroke"/>`;
    S.forEach((a, i) => segs(a).forEach((q) => {
      g += `<path d="${line(q)}L${X(q[q.length - 1][0])} ${Y(0)}L${X(q[0][0])} ${Y(0)}Z" fill="${cols[i]}" opacity=".14"/><path d="${line(q)}" fill="none" stroke="${cols[i]}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    }));
    let lab = "";
    for (let v = lo; v <= hi; v += step) lab += `<span style="position:absolute;left:0;top:${Y(v) - 8}px">${fmt(v)}</span>`;
    const h0 = new Date(t0); h0.setMinutes(0, 0, 0);
    for (let t = +h0 + 36e5; t < t1; t += 36e5) if (new Date(t).getHours() % 6 === 0) lab += `<span style="position:absolute;bottom:0;left:${(X(t) / W) * 100}%;transform:translateX(-50%)">${hm(t)}</span>`;
    this.put("chart", head + `<div class="legend">${names.map((n, i) => `<span><i class="key" style="background:${cols[i]}"></i>${n}</span>`).join("")}<span>in Watt${lo < 0 ? ", unter 0 = Einspeisung" : ""}</span></div>
      <div class="plot" tabindex="0" role="img" aria-label="Leistungsverlauf Netz und Solar, Werte auch als Tabelle"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}<line id="cur" y1="10" y2="${H - B}" stroke="#f1f3f7" opacity="0" vector-effect="non-scaling-stroke"/></svg><div class="sub" style="font-size:11px;pointer-events:none">${lab}</div><div class="tip" id="tip"></div></div>`);
    const plot = this.shadowRoot.querySelector(".plot"), cur = this.$("cur"), tip = this.$("tip"), pts = S[0];
    let ix = pts.length - 1;
    const near = (a, t) => a.reduce((b, p) => (!b || Math.abs(p[0] - t) < Math.abs(b[0] - t) ? p : b), null);
    const show = () => {
      const t = pts[ix][0], x = X(t);
      cur.setAttribute("x1", x); cur.setAttribute("x2", x); cur.setAttribute("opacity", ".5");
      tip.innerHTML = `<div class="sub">${hm(t)} Uhr</div>` + S.map((a, i) => { const p = near(a, t); return `<div><i class="key" style="background:${cols[i]}"></i><b>${p && Math.abs(p[0] - t) < 6e5 ? watt(p[1]) : "–"}</b>${names[i]}</div>`; }).join("");
      tip.style.cssText = `display:block;${x > W / 2 ? `right:${100 - (x / W) * 100 + 2}%` : `left:${(x / W) * 100 + 2}%`}`;
    };
    const hide = () => { cur.setAttribute("opacity", 0); tip.style.display = "none"; };
    plot.onpointermove = plot.onpointerdown = (ev) => {
      const r = plot.getBoundingClientRect(), t = t0 + ((((ev.clientX - r.left) / r.width) * W - L) / (W - L - 6)) * (t1 - t0);
      ix = pts.indexOf(near(pts, t)); show();
    };
    plot.onpointerleave = plot.onblur = hide;
    plot.onkeydown = (ev) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
      if (d) { ev.preventDefault(); ix = Math.min(pts.length - 1, Math.max(0, ix + d)); show(); }
    };
  }
}
if (!customElements.get("garage-cockpit")) customElements.define("garage-cockpit", GarageCockpit);
window.customCards = window.customCards || [];
window.customCards.push({ type: "garage-cockpit", name: "Garage Cockpit", description: "Gestaltetes Cockpit für die Garage" });
