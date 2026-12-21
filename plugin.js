const ID = "local.immersive-motion-artwork";

const PREFIX = "[self-motion-art]";

const DB = "local.immersive-motion-artwork.self.v2";

const MAX = 25e6;

const norm = v => String(v ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");

const unref = v => v && v.__v_isRef === true ? v.value : v;

const text = v => typeof v === "string" ? v.trim() : "";

const ids = v => [ v?.id, v?.songId, v?._songId, v?.attributes?.playParams?.id, v?.attributes?.playParams?.catalogId, v?.attributes?.playParams?.libraryId ].filter(Boolean).map(String);

const SM552_DESKTOP_KEY = "cider.desktopLyricsDots";

let sm552DesktopBridge = null;

function sm552DesktopEnabled() {
  try {
    return localStorage.getItem(SM552_DESKTOP_KEY) !== "false";
  } catch {
    return true;
  }
}

const SM555_IMM_KEY = "cider.immersiveLyricsCountdown", SM555_DESK_COUNT = "cider.desktopLyricsCountdown";

const sm555On = k => localStorage.getItem(k) !== "false";

let sm555Raw = null, sm555Wire = null, sm555Cache = null, sm555Load = false, sm555LastPanel = 0;

function sm555IsImmersive(d) {
  return !!d.closest('.player-modal,.immersive-layer,.is-immersive,.lyric-focus-view,.clp-focus,[sfc-name="ImmersiveSingLyrics"],[sfc-name="ImmersiveSingAlong"]');
}

function sm555FindCache() {
  if (sm555Load) return;
  sm555Load = true;
  (async () => {
    const urls = [ ...performance.getEntriesByType("resource").map(e => e.name), ...Array.from(document.querySelectorAll("script[src],link[href]"), e => e.src || e.href) ];
    const url = urls.find(u => u && new URL(u, location.href).origin === location.origin && /\/podrouter-store-[^/]+\.js(?:[?#]|$)/i.test(u));
    if (!url) return;
    const r = await fetch(url);
    if (!r.ok) return;
    const body = await r.text(), a = body.match(/\buseLyricStore\s+as\s+([\w$]+)/)?.[1];
    if (a) {
      const m = await (import(url));
      if (typeof m[a] === "function") sm555Cache = m[a]();
    }
  })().catch(() => {});
}

function sm555GapEnd(start) {
  const info = trackInfo(), keys = new Set([ ...info.trackIds, ...ids(info.ext) ].map(String));
  const raw = sm552DesktopBridge?.last;
  if (raw !== sm555Raw) {
    sm555Raw = raw;
    try {
      sm555Wire = JSON.parse(JSON.parse(raw).v);
    } catch {
      sm555Wire = null;
    }
  }
  const p = sm555Wire;
  if (p && keys.has(String(p.id))) {
    const l = p.lines?.find(x => x.f & 4 && Math.abs(x.s / 1e3 - start) < .15 && x.e > x.s);
    if (l) return l.e / 1e3;
  }
  const rows = unref(sm555Cache?.lyricStore);
  if (Array.isArray(rows)) {
    for (const entry of rows) {
      if (!keys.has(String(entry.songId))) continue;
      const l = entry.lyrics?.find(x => x.empty && Math.abs(Number(x.start) - start) < .15 && Number(x.end) > start);
      if (l) return Number(l.end);
    }
  }
  sm555FindCache();
  return NaN;
}

function sm555FocusSettings() {
  const now = Date.now();
  if (now - sm555LastPanel < 400) return;
  sm555LastPanel = now;
  for (const panel of document.querySelectorAll(".sing-options-panel")) {
    let row = panel.querySelector("[data-sm555-immersive-toggle]");
    if (!row) {
      row = document.createElement("label");
      row.setAttribute("data-sm555-immersive-toggle", "");
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 16px;cursor:pointer;font-size:14px;";
      const title = document.createElement("span");
      title.textContent = "Show instrumental countdown";
      const i = document.createElement("input");
      i.type = "checkbox";
      i.style.cssText = "width:18px;height:18px;accent-color:var(--q-primary,currentColor);";
      i.onchange = () => localStorage.setItem(SM555_IMM_KEY, String(i.checked));
      row.append(title, i);
      (panel.querySelector(".q-list-rounded") || panel).append(row);
    }
    const input = row.querySelector("input");
    if (input) input.checked = sm555On(SM555_IMM_KEY);
  }
}

function sm556GapRows(p) {
  if (!p || ![ "Word", "Line" ].includes(p.timing) || !Array.isArray(p.lines)) return [];
  const valid = l => l && Number.isFinite(l.s) && Number.isFinite(l.e) && l.e > l.s;
  const vocals = p.lines.filter(l => valid(l) && !(l.f & 4) && typeof l.t === "string" && l.t.trim());
  if (!vocals.length) return [];
  return p.lines.filter(l => valid(l) && l.f & 4 && !(l.f & 2) && !String(l.t ?? "").trim() && l.e - l.s >= 1e3 && !vocals.some(v => v.s < l.e && v.e > l.s));
}

function sm556ClockTime(state, p) {
  const c = state?.clock;
  if (!c || String(c.id) !== String(p?.id) || !Number.isFinite(c.pos) || !Number.isFinite(c.ts)) return NaN;
  const age = Date.now() - c.ts;
  if (Math.abs(age) > 864e5) return NaN;
  return Math.max(0, c.pos + (c.playing ? Math.max(0, age) * (Number.isFinite(c.rate) ? c.rate : 1) : 0) - (Number(c.lag) || 0));
}

let sm559Next = 0, sm559Seen = "", sm559Job = "";

function sm559Pick(p) {
  const a = trackInfo(), k = String(p?.id ?? ""), all = [ ...a.trackIds, ...ids(a.ext) ], c = window.__CLS52__;
  if (!sm555On("sm56.desktop") || !k || !all.includes(k) || !c || !a.item) return null;
  const pref = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"), lang = a.item.attributes?.audioLocale, mode = [ a.item.attributes?.playParams?.catalogId, k, ...all ].filter(Boolean).map(x => pref?.getEffectiveProvider?.(String(x), lang)).find(x => x && x !== "auto") || "auto";
  if (mode !== "user" && (!sm555On("sm56.auto") || mode !== "auto" || p.timing === "Word" && p.lines?.some(l => l.w?.length > 1))) return null;
  const r = c.read(a.item), key = k + "|" + mode;
  if (!r && sm559Job !== key && typeof c.resolve === "function") {
    sm559Job = key;
    Promise.resolve(c.resolve(a.item)).catch(() => {});
  }
  return {
    key: key,
    r: r,
    mode: mode
  };
}

function sm559Tick() {
  try {
    if (Date.now() < sm559Next) return;
    sm559Next = Date.now() + 800;
    const b = sm552DesktopBridge;
    if (!b?.active || !b.last || b.cfg?.lyrics === "off") return;
    const x = sm559Pick(JSON.parse(JSON.parse(b.last).v));
    if (x?.r?.ttml && x.r.ttml !== sm559Seen) sm552DesktopReplay();
  } catch {}
}

function sm557Source(p) {
  try {
    if (!sm555On("sm56.desktop") || !sm555On("sm56.auto") && !sm559Pick(p)) return p;
    const x = sm559Pick(p), r = x?.r;
    sm559Seen = r?.ttml || "";
    if (sm555On("sm56.tie") && x?.mode === "auto" && r?.syncType === "line" && p.timing === "Line" && p.lines?.some(l => l.t?.trim() && !(l.f & 4))) return p;
    if (!sm559Seen || ![ "syllable", "word", "line" ].includes(r.syncType)) return sm559Old(p);
    const doc = (new DOMParser).parseFromString(sm559Seen, "application/xml"), ms = v => v ? Math.round(v.endsWith("ms") ? parseFloat(v) : 1e3 * v.replace(/s$/, "").split(":").reduce((n, x) => 60 * n + Number(x), 0)) : NaN, rows = [];
    for (const el of doc.getElementsByTagNameNS("*", "p")) {
      const s = ms(el.getAttribute("begin")), e = ms(el.getAttribute("end")), t = el.textContent;
      if (!(s >= 0 && e > s) || !t.trim()) continue;
      let w = [], i = 0;
      if (r.syncType !== "line") for (const z of el.getElementsByTagNameNS("*", "span")) {
        if (!z.hasAttribute("begin") || z.getElementsByTagNameNS("*", "span").length) continue;
        const u = z.textContent.trim(), a = ms(z.getAttribute("begin")), b = ms(z.getAttribute("end")), j = t.indexOf(u, i);
        if (!u) continue;
        if (j < 0 || !(a >= s - 2 && b > a && a >= (w.at(-1)?.[0] ?? 0))) {
          w = [];
          break;
        }
        if (w.length) w.at(-1)[2] += t.slice(i, j);
        w.push([ a, b, t.slice(w.length ? j : 0, j + u.length) ]);
        i = j + u.length;
      }
      if (w.length) w.at(-1)[2] += t.slice(i);
      rows.push(w.length ? {
        s: s,
        e: Math.max(e, ...w.map(v => v[1])),
        t: t,
        w: w
      } : {
        s: s,
        e: e,
        t: t
      });
    }
    if (!rows.length) return sm559Old(p);
    const lines = [];
    let end = 0;
    for (const l of rows.sort((a, b) => a.s - b.s)) {
      if (l.s - end >= 4e3) lines.push({
        s: end,
        e: l.s,
        t: "",
        f: 4
      });
      lines.push(l);
      end = Math.max(end, l.e);
    }
    return {
      ...p,
      lines: lines,
      timing: rows.some(l => l.w?.length > 1) ? "Word" : "Line"
    };
  } catch {
    return sm559Old(p);
  }
}

function sm559Old(p) {
  try {
    if (!p?.lines?.length || ![ "Word", "Line" ].includes(p.timing)) return p;
    const a = trackInfo(), k = new Set([ p.id, ...a.trackIds, ...ids(a.ext) ].filter(Boolean).map(String)), c = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyric-store")?.lyricStore?.find(x => k.has(String(x.songId)));
    if (c && c.info?.provider !== "User") return p;
    const xml = c?.ttml || window.__CLS52__?.read(a.item)?.ttml;
    if (!xml) return p;
    const doc = (new DOMParser).parseFromString(xml, "application/xml"), ms = v => v ? Math.round(v.endsWith("ms") ? parseFloat(v) : 1e3 * v.replace(/s$/, "").split(":").reduce((n, x) => 60 * n + Number(x), 0)) : NaN, n = t => String(t ?? "").replace(/\s/g, ""), rows = new Map;
    for (const r of doc.getElementsByTagNameNS("*", "p")) rows.set(ms(r.getAttribute("begin")), r);
    let hit = 0, total = 0;
    const lines = p.lines.map(l => {
      if (l.f & 6 || !n(l.t)) return l;
      total++;
      const r = rows.get(l.s) ?? rows.get(l.s - 1) ?? rows.get(l.s + 1);
      if (!r || n(r.textContent) !== n(l.t)) return l;
      hit++;
      let i = 0, w = [];
      for (const z of r.getElementsByTagNameNS("*", "span")) {
        if (!z.hasAttribute("begin") || z.getElementsByTagNameNS("*", "span").length) continue;
        const t = z.textContent.trim(), s = ms(z.getAttribute("begin")), e = ms(z.getAttribute("end")), j = l.t.indexOf(t, i);
        if (!t) continue;
        if (j < 0 || l.t.slice(i, j).trim() || !(s >= l.s - 2 && e > s && s >= (w.at(-1)?.[0] ?? 0))) return l;
        if (w.length) w.at(-1)[2] += l.t.slice(i, j);
        w.push([ s, e, l.t.slice(w.length ? j : 0, j + t.length) ]);
        i = j + t.length;
      }
      if (w.length > (l.w?.length || 0) && !l.t.slice(i).trim()) {
        w.at(-1)[2] += l.t.slice(i);
        return {
          ...l,
          w: w,
          e: Math.max(...w.map(x => x[1]))
        };
      }
      const e = l.w?.length ? Math.max(...l.w.map(x => x[1])) : ms(r.getAttribute("end"));
      return e > l.s && e < l.e ? {
        ...l,
        e: e
      } : l;
    });
    if (!total || hit < total * .7) return p;
    let end = 0;
    const out = [];
    for (const l of lines) {
      if (!(l.f & 6) && n(l.t) && l.s - end >= 4e3) out.push({
        s: end,
        e: l.s,
        t: "",
        f: 4
      });
      out.push(l);
      end = Math.max(end, l.e);
    }
    return {
      ...p,
      lines: out,
      timing: lines.some(l => l.w?.length > 1) ? "Word" : "Line"
    };
  } catch {
    return p;
  }
}

const sm558Fixed = true;

function sm552DesktopMap(p, now = NaN, gaps = sm556GapRows(p)) {
  if (!gaps.length) return p;
  const targets = new Set(gaps), native = p.timing === "Word" && p.lines.some(l => !(l.f & 4) && l.w?.length > 1), active = gaps.find(l => now >= l.s && now < l.e), count = sm555On(SM555_DESK_COUNT);
  return {
    ...p,
    timing: native || active ? "Word" : "Line",
    lines: p.lines.map(l => {
      if (!targets.has(l)) {
        if (native || !l.w) return l;
        const {w: w, ...rest} = l;
        return rest;
      }
      const {s: s, e: e} = l, d = "•", a = Math.round(s + (e - s) / 3), b = Math.round(s + 2 * (e - s) / 3), t = d + (count && active === l ? "  " + Math.ceil((e - now) / 1e3) + " s" : ""), row = {
        s: s,
        e: e,
        t: d + " " + d + " " + t
      };
      if (native || active === l) row.w = [ [ s, a, d + " " ], [ a, b, d + " " ], [ b, e, t ] ];
      return row;
    })
  };
}

let sm560Check = 0, sm560Sig = "";

function sm560Read(p) {
  const a = trackInfo(), keys = [ ...a.trackIds, ...ids(a.ext) ];
  if (!keys.includes(String(p.id))) return [];
  const cache = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyric-store")?.lyricStore || [];
  return cache.filter(c => keys.includes(String(c.songId))).flatMap(c => (c.lyrics || []).filter(l => l.empty && !l.isBackground).map(l => ({
    s: Math.round(l.start * 1e3),
    e: Math.round(l.end * 1e3)
  })));
}

function sm560Tick() {
  try {
    const b = sm552DesktopBridge, p = b?.payload;
    if (!b?.active || p?.timing !== "Line" || !sm552DesktopEnabled() || Date.now() < sm560Check) return;
    sm560Check = Date.now() + 1e3;
    const g = sm560Read(p), sig = JSON.stringify(g);
    if (sig !== sm560Sig && g.length) {
      sm560Sig = sig;
      sm552DesktopReplay();
    }
  } catch {}
}

function sm560Merge(p, raw) {
  try {
    if (p?.timing !== "Line" || !p.lines?.length || !sm552DesktopEnabled()) return p;
    const gap = l => !(l.f & 2) && (!String(l.t ?? "").trim() || /^(?:[.\u2022\u00b7\u25cf]\s*){3}$|^\u2026$/.test(l.t.trim())), stored = sm560Read(p);
    sm560Sig = JSON.stringify(stored);
    const all = [ ...p.lines.filter(gap), ...raw.lines.filter(gap), ...stored ], lines = p.lines.filter(l => !gap(l)).map(l => ({
      ...l
    })).sort((a, b) => a.s - b.s);
    if (!lines.length) return p;
    const out = [];
    let end = 0;
    for (const l of lines) {
      const prev = out.at(-1), g = all.find(x => x.s >= end - 50 && x.s < l.s && x.e - x.s >= 1e3 && Math.abs(x.e - l.s) <= 350) || all.find(x => prev && x.s > prev.s + 150 && x.s < l.s && x.e - x.s >= 1e3 && Math.abs(x.e - l.s) <= 350 && Math.abs(prev.e - l.s) <= 350 && !(prev.f & 2));
      if (g && prev && g.s < end && g.s > prev.s && !(prev.f & 2)) {
        prev.e = g.s;
        end = Math.max(g.s, ...out.map(v => v.e));
      }
      if (l.s - end >= (g ? 1e3 : 4e3)) out.push({
        s: end,
        e: l.s,
        t: "",
        f: 4
      });
      out.push(l);
      end = Math.max(end, l.e);
    }
    const tail = p.lines.find(l => gap(l) && l.s >= end && l.e - l.s >= 1e3);
    if (tail) out.push({
      s: tail.s,
      e: tail.e,
      t: "",
      f: 4
    });
    return {
      ...p,
      lines: out
    };
  } catch {
    return p;
  }
}

function sm556DesktopTick() {
  sm560Tick();
  sm559Tick();
  const s = sm552DesktopBridge;
  if (!s?.active || !s.payload || !s.message || s.cfg?.lyrics === "off" || !sm552DesktopEnabled() || !s.gaps?.length) return;
  const now = sm556ClockTime(s, s.payload);
  if (!Number.isFinite(now)) return;
  const g = s.gaps.find(l => now >= l.s && now < l.e), key = g ? g.s + "|" + Math.ceil((g.e - now) / 1e3) : "idle";
  if (s.countKey === key) return;
  const next = sm552DesktopMap(s.payload, now, s.gaps), candidate = JSON.stringify({
    ...s.message,
    v: JSON.stringify(next)
  });
  if (candidate !== s.sent) {
    try {
      Reflect.apply(s.original, s.webview, [ candidate ]);
      s.sent = candidate;
      s.modified = true;
      s.countUpdates++;
    } catch (e) {
      s.error = String(e);
      return;
    }
  }
  s.countKey = key;
}

function sm556ClassicRemaining(dots, now) {
  if (!Number.isFinite(now) || Number(getComputedStyle(dots).opacity) <= .02 || !visible(dots)) return 0;
  for (let el = dots, i = 0; el && i < 6; el = el.parentElement, i++) {
    const instances = [ el.__vueParentComponent?.props, el.__vnode?.component?.props, el.__vnode?.props ];
    for (const p of instances) {
      if (!p) continue;
      const l = unref(p.lyric), start = Number(unref(p.start ?? l?.start)), end = Number(unref(p.end ?? l?.end)), current = Number(unref(p.current ?? now));
      if (Number.isFinite(start) && Number.isFinite(end) && Number.isFinite(current) && start <= current && current < end) return Math.ceil(end - current);
    }
  }
  const state = sm552DesktopBridge, p = state?.payload, info = trackInfo(), keys = new Set([ ...info.trackIds, ...ids(info.ext) ].map(String));
  if (p && (keys.has(String(p.id)) || String(state.clock?.id) === String(p.id))) {
    const ms = sm556ClockTime(state, p), t = Number.isFinite(ms) ? ms / 1e3 : now;
    const l = p.lines?.find(x => x.f & 4 && Number.isFinite(x.s) && Number.isFinite(x.e) && t >= x.s / 1e3 && t < x.e / 1e3);
    if (l) return Math.ceil(l.e / 1e3 - t);
  }
  const rows = unref(sm555Cache?.lyricStore);
  if (Array.isArray(rows)) {
    for (const entry of rows) {
      if (!keys.has(String(entry.songId))) continue;
      const l = entry.lyrics?.find(x => x.empty && Number(x.start) <= now && now < Number(x.end));
      if (l) return Math.ceil(Number(l.end) - now);
    }
  }
  sm555FindCache();
  return 0;
}

function sm552DesktopStart() {
  if (sm552DesktopBridge) return;
  const webview = window.chrome?.webview;
  const state = {
    active: false,
    webview: webview,
    original: null,
    descriptor: null,
    wrapper: null,
    last: null,
    modified: false,
    messages: 0,
    converted: 0,
    error: null,
    payload: null,
    message: null,
    clock: null,
    cfg: null,
    gaps: [],
    sent: null,
    countKey: null,
    countUpdates: 0
  };
  sm552DesktopBridge = state;
  window.__smDesktopLyricsDots = {
    status: () => ({
      enabled: sm552DesktopEnabled(),
      countdown: sm555On(SM555_DESK_COUNT),
      installed: state.active && webview?.postMessage === state.wrapper,
      messages: state.messages,
      converted: state.converted,
      countUpdates: state.countUpdates,
      clock: !!state.clock,
      error: state.error
    })
  };
  if ((window.__CIDER_IPC__?.version ?? 0) < 2 || typeof webview?.postMessage !== "function") {
    state.error = "Native IPC unavailable";
    return;
  }
  try {
    state.original = webview.postMessage;
    state.descriptor = Object.getOwnPropertyDescriptor(webview, "postMessage");
    state.wrapper = function(...args) {
      const raw = args[0];
      let candidate = raw, matched = false;
      if (state.active && typeof raw === "string" && raw.includes("shell.")) {
        try {
          const m = JSON.parse(raw);
          if (typeof m?.v === "string") {
            if (m.t === "shell.clock") {
              state.clock = JSON.parse(m.v);
            } else if (m.t === "shell.cfg") {
              state.cfg = JSON.parse(m.v);
              if (state.cfg.lyrics === "off") state.clock = null;
            } else if (m.t === "shell.lyrics") {
              const rawP = JSON.parse(m.v), p = sm560Merge(sm557Source(rawP), rawP);
              if (p !== rawP) candidate = JSON.stringify({
                ...m,
                v: JSON.stringify(p)
              });
              matched = true;
              state.payload = p;
              state.message = m;
              state.gaps = sm556GapRows(p);
              state.countKey = null;
              if (sm552DesktopEnabled() && state.gaps.length) {
                const next = sm552DesktopMap(p, sm556ClockTime(state, p), state.gaps);
                candidate = JSON.stringify({
                  ...m,
                  v: JSON.stringify(next)
                });
              }
            }
          }
        } catch (e) {
          state.error = String(e);
          candidate = raw;
        }
      }
      if (candidate !== raw) args[0] = candidate;
      const result = Reflect.apply(state.original, this, args);
      if (matched) {
        state.last = raw;
        state.sent = candidate;
        state.modified = candidate !== raw;
        state.messages++;
        state.converted = state.modified ? state.gaps.length : 0;
      }
      return result;
    };
    try {
      webview.postMessage = state.wrapper;
    } catch {}
    if (webview.postMessage !== state.wrapper) {
      if (state.descriptor && !state.descriptor.configurable) throw Error("Native postMessage is not writable");
      Object.defineProperty(webview, "postMessage", {
        value: state.wrapper,
        writable: true,
        configurable: true,
        enumerable: state.descriptor?.enumerable ?? true
      });
    }
    if (webview.postMessage !== state.wrapper) throw Error("Native postMessage hook unavailable");
    state.active = true;
  } catch (e) {
    state.error = String(e);
  }
}

function sm552DesktopReplay() {
  const s = sm552DesktopBridge;
  if (!s?.active || !s.last) return;
  try {
    Reflect.apply(s.wrapper, s.webview, [ s.last ]);
  } catch (e) {
    s.error = String(e);
  }
}

function sm552DesktopStop() {
  const s = sm552DesktopBridge;
  if (!s) return;
  s.active = false;
  if (s.modified && s.last) try {
    Reflect.apply(s.original, s.webview, [ s.last ]);
  } catch {}
  try {
    if (s.wrapper && s.webview?.postMessage === s.wrapper) {
      if (s.descriptor) Object.defineProperty(s.webview, "postMessage", s.descriptor); else delete s.webview.postMessage;
    }
  } catch {
    try {
      if (s.webview.postMessage === s.wrapper) s.webview.postMessage = s.original;
    } catch {}
  }
  sm552DesktopBridge = null;
  delete window.__smDesktopLyricsDots;
}

function catalogResources(r) {
  const rel = unref(r?.relationships?.catalog);
  return (Array.isArray(rel) ? rel : [ rel ]).flatMap(x => Array.isArray(x?.data) ? x.data : []).filter(x => x && x.type === "albums");
}

const albumIds = v => [ v?.id, v?.attributes?.playParams?.id, v?.attributes?.playParams?.catalogId, v?.attributes?.playParams?.libraryId, ...catalogResources(v).map(x => x.id) ].filter(Boolean).map(String);

const libraryRows = new Map, libraryNames = new Map;

let libraryJob = null, libraryLoadedAt = 0, libraryEpoch = 0, libraryError = "", libraryOrigin = "none";

function indexLibrary(payload) {
  const raw = unref(payload?.libraryAlbums ?? payload?.data ?? payload);
  const rows = Array.isArray(raw) ? raw : raw && typeof raw === "object" ? Object.values(raw) : [];
  let n = 0;
  for (const r of rows) {
    if (!r?.id || !r.attributes?.name || !r.attributes?.artistName || ![ "albums", "library-albums" ].includes(r.type)) continue;
    libraryRows.set(String(r.id), r);
    n++;
  }
  libraryNames.clear();
  for (const r of libraryRows.values()) {
    const k = displayNorm(r.attributes.artistName) + "" + displayNorm(r.attributes.name);
    if (!libraryNames.has(k)) libraryNames.set(k, []);
    libraryNames.get(k).push(r);
  }
  return n;
}

function libraryMatch(info) {
  if (!info) return null;
  for (const k of info.keys ?? []) {
    if (k.startsWith("id:") && libraryRows.has(k.slice(3))) {
      const r = libraryRows.get(k.slice(3));
      if (!info.album || !info.artist || exactAlbum(r, info)) return r;
    }
  }
  const hits = libraryNames.get(displayNorm(info.artist) + "" + displayNorm(info.album)) ?? [];
  if (hits.length === 1) return hits[0];
  const candidates = hits.filter(r => info.year && String(r.attributes?.releaseDate ?? "").startsWith(String(info.year)));
  if (candidates.length === 1) return candidates[0];
  const catIds = new Set(hits.map(r => catalogAlbumId({
    resource: r
  })).filter(Boolean));
  return hits.length > 1 && catIds.size === 1 && hits.every(r => catalogAlbumId({
    resource: r
  })) ? hits[0] : null;
}

function enrichAlbum(info) {
  if (!info) return info;
  const indexed = libraryMatch(info), resource = info.resource ?? indexed ?? info.libraryResource;
  return resource ? {
    ...info,
    album: info.album || text(resource.attributes?.name),
    artist: info.artist || text(resource.attributes?.artistName),
    resource: resource,
    libraryResource: indexed ?? info.libraryResource,
    keys: [ ...new Set([ ...info.keys ?? [], ...albumIds(resource).map(x => "id:" + x), ...albumIds(indexed ?? info.libraryResource).map(x => "id:" + x) ]) ]
  } : info;
}

async function loadLibraryIndex(force = false) {
  if (libraryJob) return libraryJob;
  if (!force && Date.now() - libraryLoadedAt < 12e4) return libraryRows.size;
  const epoch = libraryEpoch;
  libraryJob = (async () => {
    await Promise.resolve();
    try {
      const app = globalThis.CiderApp;
      const pinia = app?.app?.config?.globalProperties?.$pinia;
      const live = pinia?._s?.get?.("library-store");
      const n = indexLibrary(unref(live?.Albums));
      if (n) libraryOrigin = "live library"; else {
        const cached = await (app?.DataStore?.getJSON?.("library/albums"));
        if (epoch !== libraryEpoch) return 0;
        if (indexLibrary(cached)) libraryOrigin = "Cider DataStore library/albums";
      }
      if (!libraryRows.size && typeof app?.v3 === "function" && settings.appleMotionFallback) {
        let offset = 0;
        for (let page = 0; page < 50; page++) {
          if (epoch !== libraryEpoch || !active || !settings.appleMotionFallback) break;
          const res = await app.v3("/v1/me/library/albums", {
            offset: offset,
            limit: 100,
            include: "catalog",
            "art[url]": "f"
          }, {
            suppressServiceIssue: true,
            throwOnHTTPError: true
          });
          if (epoch !== libraryEpoch) return 0;
          const rows = dataArray(res);
          if (!rows.length) break;
          indexLibrary(rows);
          libraryOrigin = "library API";
          offset += rows.length;
          const next = res?.data?.next ?? res?.next;
          if (!next && rows.length < 100) break;
        }
      }
      libraryError = "";
    } catch (e) {
      libraryError = String(e?.message || e).slice(0, 200);
    } finally {
      if (epoch === libraryEpoch) {
        libraryLoadedAt = Date.now();
        libraryJob = null;
        schedule();
      }
    }
    return libraryRows.size;
  })();
  return libraryJob;
}

function hostCustomizationStore(app = globalThis.CiderApp, plugins = globalThis.__PLUGINSYS__, doc = globalThis.document) {
  const vue = app?.app ?? doc?.querySelector?.("#app")?.__vue_app__;
  const provides = vue?._context?.provides;
  const roots = [ app?.store, vue?.config?.globalProperties?.$pinia, plugins?.Stores?.appleMusicStore?._p, plugins?.Stores?.playbackFacadeStore?._p, ...provides ? Reflect.ownKeys(provides).map(k => provides[k]).filter(x => x?._s?.get) : [] ];
  for (const root of roots) {
    const store = root?._s?.get?.("customization-store");
    if (store && typeof store.lookup === "function" && typeof store.pieceFor === "function") return store;
  }
  return null;
}

function registryAlbumIds(info) {
  if (!info) return null;
  info = enrichAlbum(info);
  const resources = [ info.resource, info.libraryResource, info.ar ].filter(Boolean);
  const all = [ ...new Set([ ...resources.flatMap(albumIds), ...(info.keys ?? []).filter(k => k.startsWith("id:")).map(k => k.slice(3)) ]) ];
  const catalogId = catalogAlbumId(info);
  const libraryId = resources.find(r => r.type === "library-albums" && /^[a-z]\.[A-Za-z0-9]{1,64}$/.test(String(r.id)))?.id ?? all.find(v => /^[a-z]\.[A-Za-z0-9]{1,64}$/.test(v));
  return catalogId || libraryId ? {
    kind: "album",
    ...catalogId ? {
      catalogId: catalogId
    } : {},
    ...libraryId ? {
      libraryId: String(libraryId)
    } : {}
  } : null;
}

function registryAssetPath(id) {
  return typeof id === "string" && /^[a-f0-9]{64}$/.test(id) ? "/customizations/assets/" + id : null;
}

function registryImagePaths(piece, width = 600) {
  const original = piece?.image;
  const candidates = [ original, ...Object.values(piece?.derivatives ?? {}) ].filter(x => registryAssetPath(x?.asset) && Number.isFinite(Number(x.width)) && Number(x.width) > 0);
  candidates.sort((a, b) => Math.abs(Math.log(Number(a.width) / width)) - Math.abs(Math.log(Number(b.width) / width)) || Number(b.width) - Number(a.width));
  return [ ...new Set(candidates.map(x => registryAssetPath(x.asset))) ];
}

function registryImage(piece, width = 600) {
  return registryImagePaths(piece, width)[0] ?? null;
}

function registrySlotPiece(store, entry, slot) {
  const r = entry?.record;
  if (r?.kind !== "album") return null;
  const ref = r.artwork?.[slot];
  if (!ref) return null;
  try {
    const p = store.pieceFor(ref);
    return p && p.type === slot && !p.hiddenAt && p.id === ref.id && p.origin === ref.origin ? p : null;
  } catch {
    return null;
  }
}

function registryEntry(store, ids) {
  if (!ids) return null;
  try {
    const e = store.lookup(ids);
    return e?.record?.kind === "album" ? e : null;
  } catch {
    return null;
  }
}

function registryStillSelection(store, ids, width = 600) {
  if (!store || unref(store.available) !== true || !ids) return null;
  const library = ids.libraryId ? registryEntry(store, {
    kind: "album",
    libraryId: ids.libraryId
  }) : null;
  const catalog = ids.catalogId ? registryEntry(store, {
    kind: "album",
    catalogId: ids.catalogId
  }) : null;
  for (const [scope, entry] of [ [ "library", library ], [ "catalog", catalog ] ]) {
    const piece = registrySlotPiece(store, entry, "still");
    const paths = registryImagePaths(piece, width);
    if (paths.length) return {
      entry: entry,
      piece: piece,
      paths: paths,
      scope: scope
    };
  }
  return null;
}

const orphanStillAlbums = new Map, orphanStillAttempts = new Map;

const confirmedStillAlbums = new Map([ [ "l.1bpUv4C", {
  album: "Three Days Grace (Expanded Edition)",
  artist: "Three Days Grace",
  catalogIds: [],
  source: "user-confirmed library identity"
} ] ]);

let orphanStillJob = null, orphanStillEpoch = 0;

function stillRecordLibraryIds(record) {
  return [ ...new Set((record?.ids?.library ?? []).map(x => typeof x === "string" ? x : x?.id).filter(x => typeof x === "string" && /^l\.[A-Za-z0-9]{1,64}$/.test(x))) ];
}

function stillIdentity(id) {
  return orphanStillAlbums.get(id) ?? confirmedStillAlbums.get(id) ?? null;
}

function orphanStillSelection(info, store, width = 600) {
  if (!info || !store || unref(store.available) !== true) return null;
  const ids = registryAlbumIds(info), matches = [];
  for (const [id, r] of unref(store.records)?.entries?.() ?? []) {
    if (r?.kind !== "album" || !r.artwork?.still) continue;
    const entry = {
      id: id,
      record: r
    }, piece = registrySlotPiece(store, entry, "still");
    const paths = registryImagePaths(piece, width);
    if (!paths.length) continue;
    const libraryIds = stillRecordLibraryIds(r);
    for (const libraryId of libraryIds) {
      if (ids?.libraryId === libraryId) {
        matches.push({
          entry: entry,
          piece: piece,
          paths: paths,
          scope: "record-library"
        });
        break;
      }
      const alias = stillIdentity(libraryId);
      if (!alias) continue;
      if (displayNorm(alias.album) !== displayNorm(info.album)) continue;
      const suppliedArtist = displayNorm(info.artist), expectedArtist = displayNorm(alias.artist);
      const confirmed = confirmedStillAlbums.get(libraryId);
      if (suppliedArtist ? suppliedArtist !== expectedArtist : !(confirmed && displayNorm(confirmed.album) === displayNorm(info.album))) continue;
      const cats = [ ...new Set([ ...(r.ids?.catalog ?? []).map(String), ...alias.catalogIds ?? [] ]) ];
      if (ids?.catalogId && cats.length && !cats.includes(String(ids.catalogId))) continue;
      matches.push({
        entry: entry,
        piece: piece,
        paths: paths,
        scope: "resolved-library-album"
      });
      break;
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

async function resolveUnindexedStillRecords(force = false, store = hostCustomizationStore(), client = globalThis.CiderApp) {
  if (orphanStillJob) return orphanStillJob;
  if (!store || unref(store.available) !== true || typeof client?.v3 !== "function") return [];
  const epoch = orphanStillEpoch;
  const ids = new Set;
  for (const [, r] of unref(store.records)?.entries?.() ?? []) {
    if (r?.kind !== "album" || !r.artwork?.still) continue;
    for (const id of stillRecordLibraryIds(r)) {
      if (!libraryRows.has(id) && !confirmedStillAlbums.has(id) && (!orphanStillAttempts.has(id) || force || Date.now() - orphanStillAttempts.get(id).at > 3e5)) ids.add(id);
    }
  }
  if (!ids.size) return [];
  orphanStillJob = (async () => {
    await Promise.resolve();
    const report = [];
    for (const id of ids) {
      if (epoch !== orphanStillEpoch) break;
      const at = Date.now();
      orphanStillAttempts.set(id, {
        at: at,
        state: "loading"
      });
      try {
        const response = await client.v3("/v1/me/library/albums/" + encodeURIComponent(id), {
          include: "catalog"
        }, {
          suppressServiceIssue: true,
          throwOnHTTPError: true
        });
        if (epoch !== orphanStillEpoch) break;
        const row = dataArray(response).find(x => String(x?.id) === id);
        const album = text(row?.attributes?.name), artist = text(row?.attributes?.artistName) || text(catalogResources(row)[0]?.attributes?.artistName);
        if (!album || !artist) {
          orphanStillAlbums.delete(id);
          orphanStillAttempts.set(id, {
            at: at,
            state: "missing identity",
            album: album
          });
          report.push({
            id: id,
            state: "missing identity",
            album: album
          });
          continue;
        }
        const alias = {
          album: album,
          artist: artist,
          catalogIds: catalogResources(row).map(x => String(x.id)),
          source: "library album API"
        };
        orphanStillAlbums.set(id, alias);
        orphanStillAttempts.set(id, {
          at: at,
          state: "resolved",
          album: album,
          artist: artist
        });
        report.push({
          id: id,
          state: "resolved",
          album: album,
          artist: artist
        });
      } catch (e) {
        if (epoch !== orphanStillEpoch) break;
        orphanStillAttempts.set(id, {
          at: at,
          state: "failed",
          error: String(e?.message || e).slice(0, 160)
        });
        report.push({
          id: id,
          state: "failed"
        });
      }
    }
    return report;
  })().finally(() => {
    if (epoch === orphanStillEpoch) {
      orphanStillJob = null;
      schedule();
    }
  });
  return orphanStillJob;
}

function registryArtwork(info, width = 600, store = hostCustomizationStore()) {
  if (!store || unref(store.available) !== true) return null;
  const ids = registryAlbumIds(info);
  const entry = registryEntry(store, ids), selection = registryStillSelection(store, ids, width) ?? orphanStillSelection(info, store, width);
  if (!entry && !selection) return null;
  const still = selection?.piece ?? null, motion = registrySlotPiece(store, entry, "motion");
  return {
    recordId: entry?.id ?? selection?.entry?.id,
    stillRecordId: selection?.entry?.id ?? null,
    stillScope: selection?.scope ?? null,
    still: selection?.paths[0] ?? null,
    stillPaths: selection?.paths ?? [],
    motion: registryAssetPath(motion?.clip?.asset),
    poster: registryImage(motion, width),
    origin: still?.origin ?? motion?.origin ?? null
  };
}

function registryMotionURL(info, width = 600, base = globalThis.location?.href) {
  const path = registryArtwork(info, width)?.motion;
  return path && base ? new URL(path, base).href : null;
}

function registryDiagnostics() {
  const st = hostCustomizationStore();
  const records = unref(st?.records), pieces = unref(st?.pieces);
  const out = {
    available: unref(st?.available) === true,
    storeFound: !!st,
    status: unref(st?.status) ?? "unavailable",
    records: records?.size ?? 0,
    pieces: pieces?.size ?? 0,
    matched: 0,
    still: 0,
    motion: 0,
    albums: []
  };
  for (const r of libraryRows.values()) {
    const info = {
      album: r.attributes?.name,
      artist: r.attributes?.artistName,
      resource: r,
      keys: keysFor(r.attributes?.name, r.attributes?.artistName, albumIds(r))
    };
    const a = registryArtwork(info, 600, st);
    if (!a) continue;
    out.matched++;
    if (a.still) out.still++;
    if (a.motion) out.motion++;
    out.albums.push({
      album: info.album,
      artist: info.artist,
      still: !!a.still,
      motion: !!a.motion
    });
  }
  return out;
}

const keysFor = (album, artist, ids = []) => [ ...new Set([ ...ids.map(x => "id:" + x), ...album && artist ? [ "name:" + norm(artist) + "" + norm(album) ] : [] ]) ];

function trackInfo(store = globalThis.__PLUGINSYS__?.Stores?.appleMusicStore) {
  const item = unref(store?.nowPlayingItem) || unref(store?.nowPlayingExtended);
  if (!item) return {
    album: "",
    artist: "",
    keys: [],
    trackIds: [],
    store: store
  };
  const ext = unref(store?.nowPlayingExtended), trackIds = ids(item);
  const same = ext && (ext === item || ids(ext).some(x => trackIds.includes(x)));
  const a = item.attributes ?? item, b = same ? ext.attributes ?? ext : {};
  const ar = item.relationships?.albums?.data?.[0] ?? (same ? ext.relationships?.albums?.data?.[0] : null);
  const album = text(ar?.attributes?.name) || text(a.albumName) || text(b.albumName) || text(a.albumTitle);
  const artist = text(ar?.attributes?.artistName) || text(a.albumArtistName) || text(b.albumArtistName) || text(a.artistName) || text(b.artistName);
  const ai = [ ...albumIds(ar), ...[ a.albumId, b.albumId ].filter(Boolean).map(String) ];
  return {
    album: album,
    artist: artist,
    keys: keysFor(album, artist, ai),
    trackIds: trackIds,
    store: store,
    item: item,
    ar: ar,
    ext: same ? ext : null
  };
}

function localVideoURL(value, base = globalThis.location?.href) {
  if (typeof value !== "string" || !value || !base) return null;
  try {
    const u = new URL(value, base), origin = new URL(base).origin;
    if (u.origin !== origin) return null;
    if (u.protocol === "blob:" || u.protocol === "http:" || u.protocol === "https:") return u.href;
  } catch {}
  return null;
}

function nativeAssetURL(value, base = globalThis.location?.href) {
  const u = localVideoURL(value, base);
  if (!u) return null;
  try {
    const p = new URL(u).pathname;
    return /^\/customizations\/assets\/[a-f0-9]{64}\/?$/i.test(p) ? u : null;
  } catch {
    return null;
  }
}

function metadataVideo(info) {
  const s = info.store;
  if (!info.trackIds.length) return null;
  const owner = unref(s?.editorialVideoOwnerId);
  const list = [ info.ar?.attributes?.editorialVideo, info.item?.attributes?.editorialVideo, info.ext?.attributes?.editorialVideo ];
  if (owner != null && info.trackIds.includes(String(owner))) list.push(unref(s?.editorialVideo));
  for (const a of list) for (const k of [ "motionDetailSquare", "motionSquareVideo1x1", "motionDetailTall", "motionTallVideo3x4" ]) {
    const u = localVideoURL(a?.[k]?.video);
    if (u && !u.startsWith("blob:") && !/\.m3u8(?:[?#]|$)/i.test(u)) return u;
  }
  if (owner != null && info.trackIds.includes(String(owner))) {
    const u = localVideoURL(unref(s?.currentVideoArtworkUrl));
    if (u && (nativeAssetURL(u) || /\.mp4(?:[?#]|$)/i.test(u) || /\.webm(?:[?#]|$)/i.test(u))) return u;
  }
  return null;
}

function visible(el) {
  try {
    const r = el.getBoundingClientRect();
    return el.isConnected && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden" && getComputedStyle(el).display !== "none";
  } catch {
    return false;
  }
}

function pageResource(el) {
  const possible = [ el.item, el.__vueParentComponent?.props?.item, el.__vueParentComponent?.parent?.props?.item, el.__vueParentComponent?.props?.album, el.__vueParentComponent?.parent?.props?.album ];
  return possible.map(unref).find(v => v && typeof v === "object" && /^(library-)?albums$/.test(v.type ?? "") && v.attributes?.name) || null;
}

function albumHeader(el) {
  if (el.closest(".immersive-artwork,.immersive-layer,.immersive-layer-host,[data-self-motion-overlay]")) return null;
  let node = el;
  for (let i = 0; i < 5 && node; i++, node = node.parentElement) {
    const details = Array.from(node.children ?? []).find(x => x.classList?.contains("album-details"));
    if (details) return {
      root: node,
      details: details
    };
  }
  return null;
}

function sourceOf(video) {
  return video.currentSrc || video.getAttribute("src") || video.src || video.querySelector("source[src]")?.getAttribute("src") || "";
}

const albumIdentityHints = new Map;

function rememberIdentityHint(info) {
  if (!info?.album || !info.artist) return;
  const k = norm(info.album), artist = norm(info.artist);
  let hints = albumIdentityHints.get(k);
  if (!hints) albumIdentityHints.set(k, hints = new Map);
  hints.set(artist, {
    album: info.album,
    artist: info.artist,
    keys: info.keys ?? []
  });
}

function observedAlbums(doc = document, playing = trackInfo(), manualArtist = "") {
  const out = [];
  const seen = new Set;
  for (const video of doc.querySelectorAll("video.animated-artwork-video, .animated video")) {
    if (video.closest("[data-self-motion-overlay],.immersive-artwork,.player-modal")) continue;
    const animation = video.closest(".animated");
    const el = video.closest(".artwork[alt]");
    if (!el || !animation || !el.isConnected) continue;
    const raw = sourceOf(video), url = nativeAssetURL(raw, doc.location.href) || localVideoURL(raw, doc.location.href);
    const header = albumHeader(el);
    if (!url || !nativeAssetURL(raw, doc.location.href) && !header) continue;
    const r = pageResource(el);
    const album = text(r?.attributes?.name) || text(el.getAttribute("alt")) || text(header?.details.querySelector(".title-text")?.textContent);
    if (!album) continue;
    const samePlaying = norm(playing?.album) === norm(album) && !!playing?.artist;
    const hints = albumIdentityHints.get(norm(album));
    const hint = hints?.size === 1 ? [ ...hints.values() ][0] : null;
    const artist = text(r?.attributes?.artistName) || text(header?.details.querySelector(".artist-chips")?.textContent) || text(header?.details.querySelector(".artistLink")?.textContent) || text(manualArtist) || (samePlaying ? playing.artist : "") || hint?.artist || "";
    const keys = keysFor(album, artist, albumIds(r));
    if (artist && samePlaying && norm(artist) === norm(playing.artist)) keys.push(...playing.keys ?? []);
    if (artist && hint && norm(hint.artist) === norm(artist)) keys.push(...hint.keys);
    const identity = norm(album) + "|" + norm(artist) + "|" + url;
    if (seen.has(identity)) continue;
    seen.add(identity);
    const vid = animation.getAttribute("vid") || url;
    out.push({
      album: album,
      artist: artist,
      keys: [ ...new Set(keys) ],
      url: url,
      urls: [ url ],
      ready: video.readyState >= 2,
      vid: vid,
      element: el,
      video: video,
      protocol: new URL(url).protocol,
      hasSrcObject: !!video.srcObject,
      customAsset: !!nativeAssetURL(url, doc.location.href)
    });
  }
  return out;
}

let dbPromise;

function db() {
  if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
    const q = indexedDB.open(DB, 1);
    q.onupgradeneeded = () => q.result.createObjectStore("albums");
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
    q.onblocked = () => reject(new Error("IndexedDB blocked"));
  }).catch(e => {
    dbPromise = null;
    throw e;
  });
  return dbPromise;
}

async function transact(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("albums", mode);
    let value;
    try {
      value = fn(tx.objectStore("albums"));
    } catch (e) {
      reject(e);
      return;
    }
    tx.oncomplete = () => resolve(value?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("DB aborted"));
  });
}

const read = k => transact("readonly", s => s.get(k));

const all = () => transact("readonly", s => s.getAll());

const write = (keys, record) => transact("readwrite", s => {
  for (const k of keys) s.put(record, k);
});

const clear = () => transact("readwrite", s => s.clear());

async function fetchClip(url) {
  if (!localVideoURL(url)) throw new Error("Video source is not local to Cider.");
  const ctl = new AbortController;
  const timeout = setTimeout(() => ctl.abort(), 15e3);
  try {
    const response = await fetch(url, {
      signal: ctl.signal,
      credentials: "same-origin",
      redirect: "error"
    });
    if (!response.ok) throw new Error("Video fetch HTTP " + response.status);
    const length = Number(response.headers.get("content-length"));
    if (length > MAX) throw new Error("Video too large");
    let blob;
    if (response.body?.getReader) {
      const reader = response.body.getReader(), chunks = [];
      let total = 0;
      try {
        while (true) {
          const {done: done, value: value} = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > MAX) {
            await reader.cancel();
            throw new Error("Video too large");
          }
          chunks.push(value);
        }
        blob = new Blob(chunks);
      } finally {
        reader.releaseLock();
      }
    } else blob = await response.blob();
    if (!blob.size || blob.size > MAX) throw new Error("Invalid video size");
    const bytes = new Uint8Array(await blob.slice(0, 32).arrayBuffer());
    const mp4 = bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp";
    const webm = bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163;
    if (!mp4 && !webm) throw new Error("Not a complete MP4/WebM video (possibly a MediaSource URL)");
    return blob.slice(0, blob.size, mp4 ? "video/mp4" : "video/webm");
  } finally {
    clearTimeout(timeout);
  }
}

let active = false, timer = null, observer = null, style = null, menuOff = [], generation = 0, loadedKey = "", loaded = null, objectURL = null, objectBlob = null, lastError = "", lastSaved = "", scheduled = false;

const attempts = new Map, pending = new Set, mounts = new Map;

const settings = {
  enabled: true,
  autoLearn: true,
  previews: true,
  nativeAppBackground: true,
  nativeImmersiveBackground: true,
  fullAlbumBackground: true,
  previewLimit: 0,
  previewLimitRevision: 3,
  aacBadgeFallback: true,
  appleMotionFallback: true,
  localMotionEnabled: true,
  miniPlayerMotion: true,
  localStaticArtwork: true
};

try {
  const old = JSON.parse(localStorage.getItem(DB + ".settings") || "{}");
  Object.assign(settings, old);
  if (old.previewLimitRevision !== 3) {
    settings.previewLimit = 0;
    settings.previewLimitRevision = 3;
  }
} catch {}

settings.autoLearn = true;

settings.previewLimit = 0;

function previewLimit() {
  return 12;
}

const displayNorm = v => norm(v).replace(/[‘’‛`´]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑‒–—−]/g, "-").replace(/\s*([:;,!?])\s*/g, "$1").replace(/\s*\.\s*\.\s*\./g, "...").replace(/\s*-\s*/g, "-");

function lpuEdition(album, artist) {
  if (displayNorm(artist) !== "linkin park") return "";
  let a = displayNorm(album).replace(/^linkin park\s+/, "").trim();
  const hasUnderground = /^(?:lp\s+underground|underground|lpu(?:\s|\d|x))/i.test(a);
  a = a.replace(/^(?:lp\s+|lpu\s*)/, "").trim();
  if (/^(?:hybrid theory ep|hybrid theory \(ep\))$/.test(a)) return "1";
  if (/^mmm\s*\.*\s*cookies(?:[\s:!\-].*)?$/.test(a)) return "8";
  if (a === "a decade underground") return "decade";
  if (a === "songs from the underground") return "songs";
  if (!hasUnderground) return "";
  a = a.replace(/^underground\s*/, "").replace(/^v(?=\d)/, "").replace(/\s*:\s*demos$|\s+demos$/, "").replace(/\.0$/, "").trim();
  const map = {
    x: "10",
    eleven: "11",
    xiii: "13",
    xiv: "14",
    sixteen: "16"
  };
  a = map[a] || a;
  return /^(?:[1-9]|1[0-6])$/.test(a) ? a : "";
}

const aliasKey = (album, artist) => album && artist ? "name:" + displayNorm(artist) + "" + displayNorm(album) : "";

const equivalent = (a, b) => {
  if (!a || !b) return false;
  const x = aliasKey(a.album, a.artist), y = aliasKey(b.album, b.artist);
  return !!x && x === y || !!lpuEdition(a.album, a.artist) && lpuEdition(a.album, a.artist) === lpuEdition(b.album, b.artist);
};

const recordIdentity = r => JSON.stringify([ r.keys?.[0] ?? "", r.updated ?? 0, r.blob?.size ?? 0 ]);

function buildAliasIndex(rows) {
  const out = new Map;
  for (const r of rows) {
    if (!(r.blob instanceof Blob)) continue;
    const edition = lpuEdition(r.album, r.artist);
    for (const k of [ aliasKey(r.album, r.artist), ...edition ? [ "lpu:" + edition ] : [] ]) {
      if (!k) continue;
      const prev = out.get(k);
      if (!prev || Number(r.updated || 0) > Number(prev.updated || 0)) out.set(k, r);
    }
  }
  return out;
}

function saveSettings() {
  try {
    localStorage.setItem(DB + ".settings", JSON.stringify(settings));
  } catch {}
}

function refresh() {
  if (!settings.appleMotionFallback) officialQueue.clear();
  if (active) syncNativeMotion(trackInfo());
  stopNative();
  nativePoster = null;
  nativeFailedKey = "";
  nativeMeshError = "";
  loadedKey = "";
  generation++;
  loaded = null;
  reloadPreviewIndex();
  schedule();
}

async function remember(candidate, force = false) {
  if (!candidate.keys.length || !candidate.url) throw new Error("Album identity or local motion video is not exposed");
  const key = candidate.keys.join("|");
  if (pending.has(key)) return false;
  const fingerprint = key + "|" + candidate.url;
  if (!force && attempts.has(fingerprint) && Date.now() - attempts.get(fingerprint) < 6e4) return false;
  attempts.set(fingerprint, Date.now());
  if (attempts.size > 256) attempts.delete(attempts.keys().next().value);
  pending.add(key);
  try {
    const existing = await read(candidate.keys[0]);
    if (!force && existing?.vid && candidate.vid === existing.vid && existing.assetURL === candidate.url) {
      attempts.set(fingerprint, Infinity);
      if (candidate.keys.some(k => !existing.keys?.includes(k))) {
        const merged = [ ...new Set([ ...existing.keys ?? [], ...candidate.keys ]) ];
        await write(merged, {
          ...existing,
          keys: merged
        });
        reloadPreviewIndex();
      }
      return false;
    }
    let blob, err;
    for (const url of candidate.urls ?? [ candidate.url ]) {
      try {
        blob = await fetchClip(url);
        break;
      } catch (e) {
        err = e;
      }
    }
    if (!blob) throw err ?? new Error("No readable motion file");
    const record = {
      album: candidate.album,
      artist: candidate.artist,
      keys: candidate.keys,
      vid: candidate.vid,
      assetURL: candidate.url,
      blob: blob,
      updated: Date.now()
    };
    await write(candidate.keys, record);
    attempts.set(fingerprint, Infinity);
    lastSaved = candidate.artist + " / " + candidate.album;
    lastError = "";
    console.info(PREFIX, "Saved album motion:", lastSaved, blob.size);
    const now = trackInfo();
    if (now.keys.some(k => candidate.keys.includes(k)) || aliasKey(now.album, now.artist) === aliasKey(candidate.album, candidate.artist)) {
      loadedKey = "";
      generation++;
      loaded = null;
    }
    reloadPreviewIndex();
    schedule();
    return true;
  } catch (e) {
    lastError = String(e?.message || e);
    console.warn(PREFIX, "Could not save artwork:", candidate.album, lastError);
    throw e;
  } finally {
    pending.delete(key);
  }
}

function candidates(info) {
  return observedAlbums(document, info).map(c => {
    if (equivalent(c, info)) c.keys = [ ...new Set([ ...c.keys, ...info.keys ]) ];
    return c;
  });
}

function loadAlbum(info) {
  const key = info.keys.join("|");
  if (key === loadedKey) return;
  loadedKey = key;
  loaded = null;
  const g = ++generation;
  if (!key) return;
  (async () => {
    for (const k of info.keys) {
      const r = await read(k);
      if (g !== generation) return;
      if (r?.blob instanceof Blob) {
        loaded = r;
        schedule();
        return;
      }
    }
  })().catch(e => {
    lastError = String(e?.message || e);
  });
}

function mediaURL(blob) {
  if (blob !== objectBlob) {
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectBlob = blob;
    objectURL = blob ? URL.createObjectURL(blob) : null;
  }
  return objectURL;
}

function source(info) {
  if (!settings.localMotionEnabled) {
    mediaURL(null);
    return null;
  }
  const native = registryMotionURL(info, 1080);
  if (native) {
    mediaURL(null);
    return native;
  }
  const r = matchFor(info);
  if (r?.blob) return mediaURL(r.blob);
  if (loaded?.blob && loadedKey === info.keys.join("|")) return mediaURL(loaded.blob);
  mediaURL(null);
  return metadataVideo(info) || candidates(info).find(c => c.customAsset && c.ready && equivalent(c, info))?.url || null;
}

const previewIndex = new Map, previewURLs = new Map;

let previewAliases = new Map;

let previewRevision = 0, previewIndexLoaded = false;

async function reloadPreviewIndex() {
  const rev = ++previewRevision;
  try {
    const rows = await all();
    if (!active || rev !== previewRevision) return;
    previewIndex.clear();
    for (const r of rows) if (r?.blob instanceof Blob) for (const key of new Set([ ...r.keys ?? [], ...r.bulkExact ? [] : keysFor(r.album, r.artist) ])) previewIndex.set(key, r);
    previewAliases = buildAliasIndex(rows.filter(r => !r.bulkExact));
    previewIndexLoaded = true;
    schedule();
  } catch (e) {
    lastError = String(e?.message || e);
  }
}

const STANDARD_CARD = '.mediaitem-card[item-type="albums"],.mediaitem-card[item-type="library-albums"]';

const RICH_CARD = '.ri-shelf-item[sfc-name="RichAlbumGridItem"],.ri-shelf-item[data-v-3b34dd20],.rich-item-grid .ri-shelf-item,.ri-shelf .ri-shelf-item';

const CARD_SELECTOR = STANDARD_CARD + "," + RICH_CARD;

function previewHosts(doc = document) {
  return [ ...new Set([ ...doc.querySelectorAll(CARD_SELECTOR) ].filter(card => !card.closest(".player-modal,.immersive-layer,[data-self-motion-overlay]")).map(card => card.querySelector(".amac") || card.querySelector(".shelf-artwork:has(img.amac__surface)") || card.querySelector(".artwork:has(img)")).filter(Boolean)) ];
}

function albumResourceForCard(card, host) {
  const valid = r => r && /^(library-)?albums$/.test(r.type ?? "") && r.attributes?.name;
  for (const el of [ card, host ]) {
    const direct = [ el?.item, el?.album ].map(unref).find(valid);
    if (direct) return direct;
    let c = el?.__vueParentComponent;
    for (let i = 0; c && i < 6; i++, c = c.parent) {
      const r = [ c.props?.item, c.props?.album ].map(unref).find(valid);
      if (r) return r;
    }
  }
  return null;
}

function cardInfo(host) {
  const card = host.closest(CARD_SELECTOR);
  if (!card) return null;
  let r = albumResourceForCard(card, host);
  const rich = card.matches(RICH_CARD);
  const album = text(r?.attributes?.name) || text(v52OriginalTitle(card.querySelector(".item-name .title-text .ellipsis"))) || text(v52OriginalTitle(card.querySelector(".item-name .title-text"))) || text(card.querySelector(".item-name")?.getAttribute("title")) || text(card.querySelector(".item-name")?.textContent);
  const artist = text(r?.attributes?.artistName) || text(card.querySelector(".artistLink .title-text")?.getAttribute("title")) || text(card.querySelector(".artistLink .title-text")?.textContent) || text(card.querySelector(".artistLink")?.textContent).replace(/\s*·\s*\d{4}\s*$/, "").trim();
  const keys = keysFor(album, artist, [ ...albumIds(r), ...card.getAttribute("data-item-id") ? [ card.getAttribute("data-item-id") ] : [] ]);
  const year = Number(card.querySelector(".release-year-badge")?.textContent?.trim()) || null;
  const info = enrichAlbum({
    album: album,
    artist: artist,
    keys: keys,
    year: year,
    card: card,
    resource: r,
    layout: rich ? "rich-album-grid" : "mediaitem-card"
  });
  rememberIdentityHint(info);
  return info;
}

function recordFor(keys, album = "", artist = "") {
  for (const k of keys) {
    const r = previewIndex.get(k);
    if (r) return r;
  }
  const e = lpuEdition(album, artist);
  return previewAliases.get(aliasKey(album, artist)) ?? (e ? previewAliases.get("lpu:" + e) : null) ?? null;
}

function matchFor(info) {
  return info ? recordFor(info.keys, info.album, info.artist) : null;
}

function previewURL(record, used) {
  const k = recordIdentity(record);
  used.add(k);
  let u = previewURLs.get(k);
  if (!u) {
    u = URL.createObjectURL(record.blob);
    previewURLs.set(k, u);
  }
  return u;
}

function inViewport(el) {
  if (!visible(el)) return false;
  let r = el.getBoundingClientRect();
  let left = Math.max(0, r.left), right = Math.min(innerWidth, r.right), top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom);
  for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
    const css = getComputedStyle(n);
    if (/auto|scroll|hidden|clip/.test(css.overflowX) || /auto|scroll|hidden|clip/.test(css.overflowY)) {
      const b = n.getBoundingClientRect();
      if (/auto|scroll|hidden|clip/.test(css.overflowX)) {
        left = Math.max(left, b.left);
        right = Math.min(right, b.right);
      }
      if (/auto|scroll|hidden|clip/.test(css.overflowY)) {
        top = Math.max(top, b.top);
        bottom = Math.min(bottom, b.bottom);
      }
    }
  }
  return right - left > 1 && bottom - top > 1;
}

const albumBackdropMarker = "data-sm-album-backdrop";

const albumSurfaceMarker = "data-sm-album-surface";

const albumBackdropCSS = ` .root-layout-container.browser-layer:has(> .top-blurmap[data-sm-album-backdrop]) { background-image: none !important; } .root-layout-container.browser-layer:has(> .top-blurmap[data-sm-album-backdrop])::before { background-image: none !important; background-color: transparent !important; }  [${albumBackdropMarker}], [${albumBackdropMarker}] :is(.blurmap-container,.blurmap-wrapper,.blurmap-gpu) { mask-image: none !important; -webkit-mask-image: none !important; clip-path: none !important; opacity: 1 !important; } [${albumSurfaceMarker}] { background-color: transparent !important; background-image: none !important; } [${albumSurfaceMarker}~="before"]::before, [${albumSurfaceMarker}~="after"]::after { background-color: transparent !important; background-image: none !important; } `;

const albumBackground = {
  backdrop: null,
  header: null,
  surfaces: new Map,
  checkedAt: -Infinity
};

function clearAlbumBackground() {
  albumBackground.backdrop?.removeAttribute(albumBackdropMarker);
  for (const layer of albumBackground.surfaces.keys()) layer.removeAttribute(albumSurfaceMarker);
  albumBackground.surfaces.clear();
  albumBackground.backdrop = null;
  albumBackground.header = null;
  albumBackground.checkedAt = -Infinity;
}

function fullAlbumBackgroundStatus() {
  return {
    enabled: settings.fullAlbumBackground !== false,
    active: !!albumBackground.backdrop?.isConnected,
    surfaces: [ ...albumBackground.surfaces.keys() ].map(el => String(el.className || el.tagName))
  };
}

function albumBackdropContext() {
  const selector = ".root-layout-container.browser-layer";
  const excluded = ".player-modal,.immersive-layer,.mini-player,.miniplayer,.oobe-wrapper,[inert],[hidden]";
  for (const header of document.querySelectorAll(".album-details")) {
    if (header.closest(excluded) || !visible(header)) continue;
    const shell = header.closest(selector);
    const backdrop = shell?.querySelector(":scope > .top-blurmap");
    const renderer = backdrop?.querySelector(".blurmap-container .blurmap");
    if (!renderer || !visible(backdrop) || !visible(renderer)) continue;
    return {
      header: header,
      shell: shell,
      backdrop: backdrop
    };
  }
  return null;
}

function syncFullAlbumBackground() {
  const context = settings.enabled && settings.fullAlbumBackground !== false && albumBackdropContext();
  if (!context) {
    clearAlbumBackground();
    return;
  }
  const {header: header, shell: shell, backdrop: backdrop} = context;
  if (albumBackground.header !== header || albumBackground.backdrop !== backdrop) {
    clearAlbumBackground();
    albumBackground.header = header;
    albumBackground.backdrop = backdrop;
    backdrop.setAttribute(albumBackdropMarker, "");
  }
  const now = performance.now();
  if (now - albumBackground.checkedAt < 160) return;
  albumBackground.checkedAt = now;
  const path = [];
  for (let node = header.parentElement; node && node !== shell; node = node.parentElement) {
    path.push(node);
  }
  const frame = shell.getBoundingClientRect();
  const wide = rect => rect.width >= frame.width * .68;
  const scrollport = path.find(node => wide(node.getBoundingClientRect()) && /^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 4);
  const page = path.findLast(node => !node.contains(backdrop) && wide(node.getBoundingClientRect()));
  const wanted = new Map;
  const checked = new Set;
  function consider(node, onHeaderPath) {
    if (checked.has(node) || node === backdrop || node.contains(backdrop)) return;
    checked.add(node);
    if (node.matches("button,a,canvas,img,video,svg") || node.closest('.artwork,.mediaitem-card,.ri-shelf-item,[role="dialog"],.player-modal,.mini-player,.miniplayer')) return;
    const rect = node.getBoundingClientRect();
    const minHeight = frame.height * (onHeaderPath ? .18 : .24);
    if (!wide(rect) || rect.height < minHeight) return;
    const flags = [];
    for (const pseudo of [ "before", "after" ]) {
      const current = getComputedStyle(node, "::" + pseudo);
      if (current.content !== "none" && current.content !== "normal" && /^(absolute|fixed)$/.test(current.position) && parseFloat(current.width) >= rect.width * .68 && parseFloat(current.height) >= minHeight) flags.push(pseudo);
    }
    const previous = albumBackground.surfaces.get(node) || "";
    const css = getComputedStyle(node);
    if (albumBackground.surfaces.has(node) || flags.length || css.backgroundImage !== "none" || ![ "transparent", "rgba(0, 0, 0, 0)" ].includes(css.backgroundColor)) {
      wanted.set(node, flags.join(" "));
      if (!albumBackground.surfaces.has(node) || previous !== flags.join(" ")) {
        node.setAttribute(albumSurfaceMarker, flags.join(" "));
      }
    }
  }
  for (const node of path) consider(node, true);
  const sampleRoot = scrollport || page;
  if (sampleRoot) {
    const rect = sampleRoot.getBoundingClientRect();
    const left = Math.max(0, rect.left), right = Math.min(innerWidth, rect.right);
    const top = Math.max(0, rect.top), bottom = Math.min(innerHeight, rect.bottom);
    if (right > left && bottom > top) {
      for (const x of [ .15, .55, .85 ]) for (const y of [ .3, .7, .9 ]) {
        const hit = document.elementsFromPoint(left + (right - left) * x, top + (bottom - top) * y).find(node => sampleRoot.contains(node));
        for (let node = hit; node && node !== sampleRoot; node = node.parentElement) consider(node, false);
      }
    }
  }
  for (const [node, flags] of albumBackground.surfaces) {
    if (wanted.has(node)) continue;
    if (sampleRoot?.contains(node) && node.isConnected && !path.includes(node)) wanted.set(node, flags); else node.removeAttribute(albumSurfaceMarker);
  }
  albumBackground.surfaces = wanted;
}

function backgroundTargets(doc = document) {
  const app = [ ...doc.querySelectorAll(".blurmap-container[data-v-3995cd20],.top-blurmap .blurmap-container,.mobile-shell-top-blurmap .blurmap-container") ].filter(el => visible(el) && !el.closest(".oobe-wrapper,.player-modal,.mini-player,.miniplayer"));
  const immersive = [ ...doc.querySelectorAll(".player-modal > .blurmap,.player-modal [data-v-1bff5247].blurmap,.player-modal [data-v-a9a74466].blurmap") ].filter(el => el.isConnected && !el.parentElement?.closest(".player-modal .blurmap"));
  return [ ...new Set([ ...app, ...immersive ]) ];
}

function backgroundModes(doc = document) {
  const targets = backgroundTargets(doc), app = targets.filter(el => !el.closest(".player-modal")), imm = targets.filter(el => el.closest(".player-modal"));
  const mesh = imm.filter(el => el.querySelector(".gradient-mesh"));
  const simple = imm.filter(el => el.querySelector(".simple-immersive-bg"));
  const standard = imm.filter(el => !mesh.includes(el) && !simple.includes(el) && el.querySelector(".blurmap canvas, .blurmap-gpu canvas, canvas"));
  const waitingDefault = [ ...doc.querySelectorAll(".player-modal > img[data-v-1bff5247],.player-modal > img[data-v-a9a74466]") ].some(el => el.isConnected && visible(el.parentElement));
  return {
    app: app.length,
    immersive: imm.length,
    default: standard.length,
    mesh: mesh.length,
    simple: simple.length,
    waitingDefault: waitingDefault
  };
}

let nativeOwner = null, nativeJob = null, nativePoster = null, nativeSerial = 0, nativeFailure = "", nativeFailedKey = "", nativeMeshError = "", nativeLastTarget = 0;

const getField = (store, key) => unref(store?.[key]);

function setField(store, key, value) {
  if (!store || !(key in store)) throw new Error("Native source unavailable: " + key);
  const f = store[key];
  if (f?.__v_isRef === true) f.value = value; else store[key] = value;
  if (getField(store, key) !== value) throw new Error("Native source is read-only: " + key);
}

function originalArtworkURL(info) {
  const raw = info.ext?.attributes?.artwork?.url || info.item?.attributes?.artwork?.url;
  return typeof raw === "string" ? raw.replace(/\{[wh]\}/g, "512").replace(/\{f\}/g, "jpg").replace(/\{c\}/g, "bb") : "";
}

function restoreField(owner, key, info) {
  const saved = owner.fields.get(key);
  owner.fields.delete(key);
  if (!saved) return;
  try {
    if (getField(owner.store, key) !== owner.poster) return;
    const same = info.store === owner.store && info.keys.some(k => owner.keys.includes(k));
    const other = getField(owner.store, key === "currentArtworkUrlHiRes" ? "currentArtworkUrl" : "currentArtworkUrlHiRes");
    const fresh = other && other !== owner.poster && other !== saved.original ? other : originalArtworkURL(info);
    setField(owner.store, key, same ? saved.original : fresh && fresh !== owner.poster ? fresh : "");
  } catch (e) {
    nativeFailure = String(e?.message || e);
  }
}

function restoreMesh(owner) {
  if (owner) owner.mesh = null;
}

function restoreNative(info = trackInfo()) {
  const o = nativeOwner;
  nativeOwner = null;
  if (!o) return;
  restoreMesh(o);
  for (const key of [ ...o.fields.keys() ]) restoreField(o, key, info);
}

function stopNative(info = trackInfo()) {
  nativeSerial++;
  nativeJob?.cancel();
  nativeJob = null;
  restoreNative(info);
  nativeLastTarget = 0;
}

function sampleColors(ctx, w, h) {
  const pixels = ctx.getImageData(0, 0, w, h).data, bins = new Map;
  const stride = Math.max(1, Math.floor(w * h / 4096));
  for (let i = 0; i < w * h; i += stride) {
    const p = i * 4, r = pixels[p], g = pixels[p + 1], b = pixels[p + 2], key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    const v = bins.get(key) || [ 0, 0, 0, 0 ];
    v[0] += r;
    v[1] += g;
    v[2] += b;
    v[3]++;
    bins.set(key, v);
  }
  const palette = [ ...bins.values() ].sort((a, b) => b[3] - a[3]).map(v => v.slice(0, 3).map(c => Math.round(c / v[3])));
  const unique = [];
  for (const c of palette) {
    if (unique.every(x => Math.hypot(...x.map((v, i) => v - c[i])) > 40)) unique.push(c);
    if (unique.length === 5) break;
  }
  if (!unique.length) unique.push([ 58, 58, 68 ]);
  while (unique.length < 5) unique.push(unique[unique.length % Math.max(1, unique.length)]);
  return unique.map(c => c.map(x => x.toString(16).padStart(2, "0")).join(""));
}

function makePoster(url, frame = null) {
  let video = document.createElement("video"), done = false, timer, resolve, reject;
  const promise = new Promise((a, b) => {
    resolve = a;
    reject = b;
  });
  const clean = () => {
    clearTimeout(timer);
    video.onloadeddata = null;
    video.onseeked = null;
    video.onerror = null;
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  const finish = (err, result) => {
    if (done) return;
    done = true;
    clean();
    err ? reject(err) : resolve(result);
  };
  const sample = () => {
    try {
      if (!video.videoWidth || !video.videoHeight) throw new Error("Missing video dimensions");
      const side = Math.min(video.videoWidth, video.videoHeight);
      const c = document.createElement("canvas");
      c.width = c.height = Math.min(512, side);
      const ctx = c.getContext("2d", {
        alpha: false,
        willReadFrequently: true
      });
      ctx.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, c.width, c.height);
      finish(null, {
        poster: c.toDataURL("image/jpeg", .92),
        colors: sampleColors(ctx, c.width, c.height),
        size: c.width
      });
    } catch (e) {
      finish(e);
    }
  };
  video.muted = true;
  video.preload = "auto";
  video.playsInline = true;
  video.onloadeddata = () => {
    const t = Number.isFinite(video.duration) ? frame === null ? Math.min(1, video.duration * .2) : Math.max(0, Math.min(video.duration - .05, video.duration * frame / 100)) : 0;
    if (t > .05 && Math.abs(video.currentTime - t) > .05) {
      video.onseeked = sample;
      try {
        video.currentTime = t;
      } catch {
        sample();
      }
    } else sample();
  };
  video.onerror = () => finish(new Error("Cannot decode motion artwork for native background"));
  timer = setTimeout(() => finish(new Error("Native artwork frame timed out")), 1e4);
  video.src = url;
  video.load();
  return {
    promise: promise,
    cancel: () => finish(new Error("cancelled"))
  };
}

function applyField(owner, key) {
  const current = getField(owner.store, key);
  if (current === owner.poster) return;
  if (!owner.fields.has(key) || owner.fields.get(key).original !== current) owner.fields.set(key, {
    original: current
  });
  setField(owner.store, key, owner.poster);
}

function applyMesh() {
  nativeMeshError = "Gradient Mesh requires internal track metadata; left untouched for safety. Use Default background.";
}

function nativeBackground(info, url, posterOverride = null) {
  const key = info.keys.join("|"), modes = backgroundModes();
  const app = settings.nativeAppBackground && modes.app > 0, imm = settings.nativeImmersiveBackground && (modes.immersive > 0 || modes.waitingDefault);
  if (app || imm) nativeLastTarget = Date.now();
  const transition = !app && !imm && !!nativeOwner && (settings.nativeAppBackground || settings.nativeImmersiveBackground) && Date.now() - nativeLastTarget < 1600;
  const eligible = !!(settings.enabled && (app || imm || transition) && (url || posterOverride) && key && info.store && !document.hidden);
  if (!eligible) {
    if (nativeOwner || nativeJob) stopNative(info);
    return;
  }
  const targetKey = key + "|" + (posterOverride || url);
  if (nativeOwner && (nativeOwner.key !== targetKey || nativeOwner.store !== info.store)) restoreNative(info);
  if (nativeJob && nativeJob.key !== targetKey) {
    nativeSerial++;
    nativeJob.cancel();
    nativeJob = null;
  }
  if (posterOverride && nativePoster?.key !== targetKey) {
    nativePoster = {
      key: targetKey,
      poster: posterOverride
    };
    nativeFailure = "";
  }
  if (nativePoster?.key !== targetKey) {
    if (nativeJob || nativeFailedKey === targetKey) return;
    const serial = ++nativeSerial;
    const job = makePoster(url);
    nativeJob = {
      ...job,
      key: targetKey
    };
    job.promise.then(frame => {
      if (!active || serial !== nativeSerial) return;
      nativePoster = {
        key: targetKey,
        ...frame
      };
      nativeFailure = "";
      schedule();
    }).catch(e => {
      if (serial === nativeSerial) {
        nativeFailure = String(e?.message || e);
        nativeFailedKey = targetKey;
        console.warn(PREFIX, "Native background:", nativeFailure);
      }
    }).finally(() => {
      if (serial === nativeSerial) nativeJob = null;
    });
    return;
  }
  if (nativeFailedKey === targetKey) return;
  try {
    const poster = nativePoster.poster;
    if (!nativeOwner) nativeOwner = {
      store: info.store,
      key: targetKey,
      keys: [ ...info.keys ],
      poster: poster,
      fields: new Map,
      mesh: null
    };
    const o = nativeOwner;
    if (app || imm && !modes.mesh || transition) applyField(o, "currentArtworkUrlHiRes"); else restoreField(o, "currentArtworkUrlHiRes", info);
    if (imm && modes.simple) applyField(o, "currentArtworkUrl"); else if (!transition) restoreField(o, "currentArtworkUrl", info);
    if (imm && modes.mesh) applyMesh(o, info, nativePoster); else if (!transition) restoreMesh(o);
    nativeFailure = "";
  } catch (e) {
    nativeFailure = String(e?.message || e);
    nativeFailedKey = targetKey;
    restoreNative(info);
    console.warn(PREFIX, "Native background:", nativeFailure);
  }
}

const officialCache = new Map, officialInflight = new Map, officialPosters = new Map;

const MOTION_KEYS = [ "motionSquareVideo1x1", "motionDetailSquare", "motionWideVideo21x9", "motionTallVideo3x4", "motionDetailTall" ];

function officialVideoURL(value) {
  if (typeof value !== "string") return null;
  try {
    const u = new URL(value);
    const h = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || u.username || u.password || u.port || !(h.endsWith(".itunes.apple.com") || h.endsWith(".mzstatic.com") || h.endsWith(".apple.com"))) return null;
    if (!/\.(?:mp4|m3u8|webm|mov)$/i.test(u.pathname)) return null;
    return u.href;
  } catch {
    return null;
  }
}

function pickOfficialVideo(...lists) {
  for (const x of lists) {
    const v = unref(x);
    if (!v || typeof v !== "object") continue;
    for (const k of new Set([ ...MOTION_KEYS, ...Object.keys(v).filter(k => /motion/i.test(k)) ])) {
      const item = v[k];
      for (const raw of [ item, item?.video, item?.video?.url, item?.url, item?.videoUrl, item?.hlsUrl ]) {
        const u = officialVideoURL(raw);
        if (u) return u;
      }
    }
  }
  return null;
}

function rememberOfficialPoster(row) {
  const id = String(row?.id ?? "");
  if (!/^\d+$/.test(id)) return;
  const v = row?.attributes?.editorialVideo;
  for (const k of MOTION_KEYS) {
    const raw = v?.[k]?.previewFrame?.url;
    try {
      const u = new URL(raw);
      if (u.protocol === "https:" && !u.username && !u.password && u.hostname.endsWith(".mzstatic.com")) {
        officialPosters.set(id, raw.replace(/\{[wh]\}/g, "600").replace(/\{f\}/g, "jpg").replace(/\{c\}/g, "bb"));
        return;
      }
    } catch {}
  }
}

function exactAlbum(r, info) {
  return displayNorm(r?.attributes?.name) === displayNorm(info.album) && displayNorm(r?.attributes?.artistName) === displayNorm(info.artist);
}

function catalogAlbumId(info) {
  const r = info?.resource ?? info?.ar;
  const catalog = catalogResources(r);
  const candidates = [ ...catalog.map(x => x.id), ...catalogResources(info?.libraryResource).map(x => x.id), info?.libraryResource?.attributes?.playParams?.catalogId, r?.attributes?.playParams?.catalogId, r?.type === "albums" ? r?.id : null, ...(info?.keys ?? []).filter(k => k.startsWith("id:")).map(k => k.slice(3)) ];
  return candidates.map(String).find(v => /^\d+$/.test(v)) ?? null;
}

function officialKey(info) {
  const id = catalogAlbumId(info);
  return id ? "catalog:" + id : info?.album && info?.artist ? "name:" + norm(info.artist) + "" + norm(info.album) : "";
}

function dataArray(response) {
  const a = response?.data?.data ?? response?.data ?? response;
  return Array.isArray(a) ? a : [];
}

function catalogMapRows(response) {
  const root = response?.data?.resources ?? response?.resources;
  const rows = root?.albums;
  return rows && typeof rows === "object" ? Object.entries(rows).map(([id, r]) => ({
    id: id,
    type: "albums",
    ...r && typeof r === "object" ? r : {}
  })) : [];
}

async function lookupLibraryCatalog(info, v3, opts) {
  const libraryId = (info.keys ?? []).find(k => /^id:l\.[\w.-]+$/.test(k))?.slice(3) ?? (info.libraryResource?.type === "library-albums" ? String(info.libraryResource.id) : null);
  if (!libraryId || !/^l\.[\w.-]+$/.test(libraryId)) return null;
  const response = await v3(`/v1/me/library/albums/${encodeURIComponent(libraryId)}`, {
    include: "catalog",
    fields: "id,playParams",
    "format[resources]": "map"
  }, opts);
  const rel = dataArray(response).flatMap(catalogResources);
  const ids = [ ...new Set([ ...rel, ...catalogMapRows(response) ].map(x => String(x.id)).filter(x => /^\d+$/.test(x))) ];
  return ids.length === 1 ? ids[0] : null;
}

async function lookupOfficialAlbum(info, v3 = globalThis.CiderApp?.v3?.bind(globalThis.CiderApp)) {
  if (typeof v3 !== "function") throw new Error("Cider catalog client unavailable");
  info = enrichAlbum(info);
  const query = {
    "extend[albums]": [ "editorialVideo", "editorialArtwork" ],
    "omit[resource]": "autos"
  };
  const opts = {
    suppressServiceIssue: true,
    throwOnHTTPError: true
  };
  const id = catalogAlbumId(info);
  let r;
  if (id) {
    const rows = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${id}`, query, opts));
    r = rows.find(x => String(x.id) === id && x.type === "albums");
  } else {
    const lib = (info?.keys ?? []).find(k => /^id:l\.[\w.-]+$/.test(k))?.slice(3);
    if (lib) {
      const rows = dataArray(await v3(`/v1/me/library/albums/${encodeURIComponent(lib)}`, {
        include: "catalog",
        "extend[albums]": [ "editorialVideo" ]
      }, opts));
      const cat = catalogResources(rows.find(x => x.id === lib));
      if (cat.length === 1 && /^\d+$/.test(String(cat[0].id))) {
        const direct = pickOfficialVideo(cat[0]?.attributes?.editorialVideo);
        if (direct) return direct;
        const rows2 = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${cat[0].id}`, query, opts));
        r = rows2.find(x => x.type === "albums" && String(x.id) === String(cat[0].id));
      }
    }
    if (!r && info.album && info.artist) {
      const mapped = await lookupLibraryCatalog(info, v3, opts).catch(e => {
        if (/429|rate limit/i.test(String(e))) throw e;
        return null;
      });
      if (mapped) {
        const rows = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${mapped}`, query, opts));
        r = rows.find(x => x.type === "albums" && String(x.id) === mapped);
        if (r) return pickOfficialVideo(r.attributes?.editorialVideo);
      }
      try {
        const response = await v3("/v1/me/library/search", {
          term: info.album,
          types: [ "library-albums" ],
          limit: 25
        }, opts);
        const libRows = response?.data?.results?.["library-albums"]?.data ?? response?.results?.["library-albums"]?.data ?? [];
        const hits = [ ...new Map(libRows.filter(x => x.type === "library-albums" && exactAlbum(x, info)).map(x => [ x.id, x ])).values() ];
        if (hits.length === 1) {
          const item = hits[0];
          const libraryId = String(item.id);
          const catId = catalogAlbumId({
            resource: item
          });
          if (catId) {
            const rows = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${catId}`, query, opts));
            r = rows.find(x => x.type === "albums" && String(x.id) === catId);
            if (r) return pickOfficialVideo(r.attributes?.editorialVideo);
          } else if (/^l\.[\w.-]+$/.test(libraryId)) {
            const rows = dataArray(await v3(`/v1/me/library/albums/${encodeURIComponent(libraryId)}`, {
              include: "catalog"
            }, opts));
            const cat = catalogResources(rows.find(x => x.id === libraryId));
            if (cat.length === 1 && /^\d+$/.test(String(cat[0].id))) {
              const direct = pickOfficialVideo(cat[0].attributes?.editorialVideo);
              if (direct) return direct;
              const found = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${cat[0].id}`, query, opts));
              r = found.find(x => x.type === "albums" && String(x.id) === String(cat[0].id));
              if (r) return pickOfficialVideo(r.attributes?.editorialVideo);
            }
          }
        }
      } catch (e) {
        if (/429|rate limit/i.test(String(e))) throw e;
      }
      const response = await v3("/v1/catalog/$STOREFRONT/search", {
        term: info.artist + " " + info.album,
        types: [ "albums" ],
        limit: 25,
        "extend[albums]": [ "editorialVideo" ]
      }, opts);
      const results = response?.data?.results?.albums?.data ?? response?.results?.albums?.data ?? [];
      const matches = [ ...new Map(results.filter(x => x.type === "albums" && exactAlbum(x, info)).map(x => [ x.id, x ])).values() ];
      if (matches.length !== 1) {
        const byYear = matches.filter(x => info.year && String(x.attributes?.releaseDate ?? "").startsWith(String(info.year)));
        if (byYear.length !== 1) return null;
        matches.splice(0, matches.length, byYear[0]);
      }
      const item = matches[0];
      if (!/^\d+$/.test(String(item.id))) return null;
      const direct = pickOfficialVideo(item.attributes?.editorialVideo);
      if (direct) return direct;
      const rows = dataArray(await v3(`/v1/catalog/$STOREFRONT/albums/${item.id}`, query, opts));
      r = rows.find(x => x.type === "albums" && String(x.id) === String(item.id));
    }
  }
  rememberOfficialPoster(r);
  return pickOfficialVideo(r?.attributes?.editorialVideo);
}

const officialQueue = new Map;

let officialBackoffUntil = 0, officialRetryTimer = null;

let libraryMotionJob = null, libraryMotionScannedAt = 0, libraryMotionEpoch = 0;

const libraryMotionIds = new Set;

const libraryMotionReport = {
  total: 0,
  checked: 0,
  found: 0,
  missing: 0,
  batches: 0,
  pendingVerification: 0,
  error: ""
};

function rememberOfficialResult(key, url, ttl = (url ? 36e5 : 36e5)) {
  if (key) officialCache.set(key, {
    url: url,
    until: Date.now() + ttl,
    state: url ? "available" : "no-match"
  });
}

async function lookupOfficialBatch(catalogIds, v3 = globalThis.CiderApp?.v3?.bind(globalThis.CiderApp)) {
  const ids = [ ...new Set(catalogIds.map(String).filter(x => /^\d+$/.test(x))) ];
  if (!ids.length) return new Map;
  if (typeof v3 !== "function") throw Error("Cider catalog client unavailable");
  const query = {
    ids: ids.join(","),
    "extend[albums]": [ "editorialVideo", "editorialArtwork" ],
    "omit[resource]": "autos"
  };
  const response = await v3("/v1/catalog/$STOREFRONT/albums", query, {
    suppressServiceIssue: true,
    throwOnHTTPError: true
  });
  const rows = [ ...dataArray(response), ...catalogMapRows(response) ];
  const wanted = new Set(ids), out = new Map;
  for (const row of rows) if (row?.type === "albums" && wanted.has(String(row.id))) {
    rememberOfficialPoster(row);
    out.set(String(row.id), pickOfficialVideo(row.attributes?.editorialVideo));
  }
  return out;
}

function libraryMotionCandidates(rows = libraryRows.values()) {
  const result = new Map;
  for (const r of rows) {
    const info = {
      album: r.attributes?.name,
      artist: r.attributes?.artistName,
      resource: r,
      keys: keysFor(r.attributes?.name, r.attributes?.artistName, albumIds(r))
    };
    const id = catalogAlbumId(info);
    if (id) result.set(id, info);
  }
  return result;
}

async function scanLibraryMotion(force = false) {
  if (!active || !settings.enabled || !settings.appleMotionFallback) return {
    ...libraryMotionReport
  };
  if (libraryMotionJob) return libraryMotionJob;
  if (!force && Date.now() - libraryMotionScannedAt < 18e4) return {
    ...libraryMotionReport
  };
  const epoch = libraryMotionEpoch;
  libraryMotionJob = (async () => {
    await Promise.resolve();
    try {
      await loadLibraryIndex();
      if (epoch !== libraryMotionEpoch || !active || !settings.appleMotionFallback) return {
        ...libraryMotionReport
      };
      const all = libraryMotionCandidates();
      libraryMotionIds.clear();
      for (const id of all.keys()) libraryMotionIds.add(id);
      const todo = [ ...all.keys() ].filter(id => {
        const e = officialCache.get("catalog:" + id);
        return force || !e || e.until <= Date.now();
      });
      Object.assign(libraryMotionReport, {
        total: all.size,
        checked: all.size - todo.length,
        found: [ ...all.keys() ].filter(id => !!officialCache.get("catalog:" + id)?.url && !todo.includes(id)).length,
        missing: [ ...all.keys() ].filter(id => !todo.includes(id) && officialCache.get("catalog:" + id)?.state === "no-match").length,
        batches: 0,
        pendingVerification: 0,
        error: ""
      });
      for (let i = 0; i < todo.length; i += 20) {
        if (epoch !== libraryMotionEpoch || !active || !settings.appleMotionFallback) break;
        const chunk = todo.slice(i, i + 20);
        let results;
        try {
          results = await lookupOfficialBatch(chunk);
          libraryMotionReport.batches++;
        } catch (e) {
          libraryMotionReport.error = String(e?.message || e).slice(0, 200);
          if (/429|rate limit/i.test(libraryMotionReport.error)) {
            officialBackoffUntil = Date.now() + 3e4;
            break;
          }
          results = new Map;
        }
        if (epoch !== libraryMotionEpoch || !active || !settings.appleMotionFallback) break;
        for (const id of chunk) {
          const key = "catalog:" + id, url = results.get(id), previous = officialCache.get(key);
          if (url) {
            rememberOfficialResult(key, url);
            officialQueue.delete(key);
            libraryMotionReport.checked++;
            libraryMotionReport.found++;
          } else if (previous?.url && previous.until > Date.now()) {
            libraryMotionReport.checked++;
            libraryMotionReport.found++;
          } else if (previous?.state === "no-match" && previous.until > Date.now() && !force) {
            libraryMotionReport.checked++;
            libraryMotionReport.missing++;
          } else if (!officialInflight.has(key)) {
            officialCache.delete(key);
            officialQueue.set(key, all.get(id));
            libraryMotionReport.pendingVerification++;
          }
        }
        schedule();
        pumpOfficial();
        if (i + 20 < todo.length) await new Promise(r => setTimeout(r, 200));
      }
      for (const r of libraryRows.values()) {
        if (epoch !== libraryMotionEpoch || !active || !settings.appleMotionFallback) break;
        const info = {
          album: r.attributes?.name,
          artist: r.attributes?.artistName,
          resource: r,
          keys: keysFor(r.attributes?.name, r.attributes?.artistName, albumIds(r))
        };
        if (!catalogAlbumId(info)) cachedOfficial(info, true);
      }
    } catch (e) {
      libraryMotionReport.error = String(e?.message || e).slice(0, 200);
    } finally {
      if (epoch === libraryMotionEpoch) {
        libraryMotionScannedAt = Date.now();
        libraryMotionJob = null;
        schedule();
      }
    }
    return {
      ...libraryMotionReport
    };
  })();
  return libraryMotionJob;
}

function pumpOfficial() {
  if (!active || !settings.enabled || !settings.appleMotionFallback) {
    officialQueue.clear();
    return;
  }
  if (Date.now() < officialBackoffUntil) {
    if (!officialRetryTimer) officialRetryTimer = setTimeout(() => {
      officialRetryTimer = null;
      pumpOfficial();
    }, Math.max(1, officialBackoffUntil - Date.now()));
    return;
  }
  while (officialInflight.size < 3 && officialQueue.size) {
    const [k, info] = officialQueue.entries().next().value;
    officialQueue.delete(k);
    const current = officialCache.get(k);
    if (current && current.until > Date.now()) continue;
    const promise = lookupOfficialAlbum(info).then(url => {
      officialCache.set(k, {
        url: url,
        until: Date.now() + 36e5,
        state: url ? "available" : "no-match"
      });
    }).catch(e => {
      const message = String(e?.message || e);
      if (/429|rate limit/i.test(message)) officialBackoffUntil = Date.now() + 3e4;
      officialCache.set(k, {
        url: null,
        until: Date.now() + 3e4,
        state: "error",
        error: message.slice(0, 200)
      });
    }).finally(() => {
      officialInflight.delete(k);
      schedule();
      pumpOfficial();
    });
    officialInflight.set(k, promise);
  }
}

function cachedOfficial(info, request = false) {
  if (!settings.appleMotionFallback || !info) return null;
  const k = officialKey(info);
  if (!k) return null;
  const entry = officialCache.get(k);
  if (entry && entry.until > Date.now()) return entry.url;
  if (request && active && settings.enabled && (!document.hidden || hasVisibleMiniPlayer()) && !(libraryMotionJob && k.startsWith("catalog:") && libraryMotionIds.has(k.slice(8))) && !officialInflight.has(k) && (!libraryJob || k.startsWith("catalog:") || libraryRows.size)) {
    if (!officialQueue.has(k)) officialQueue.set(k, info);
    pumpOfficial();
  }
  return null;
}

function officialCardVideo(info, request = false) {
  if (!settings.appleMotionFallback || !info) return null;
  info = enrichAlbum(info);
  const r = info.resource;
  return pickOfficialVideo(r?.attributes?.editorialVideo, ...catalogResources(r).map(x => x?.attributes?.editorialVideo)) || nativeCardAppleURL(info) || cachedOfficial(info, request);
}

function officialTrackVideo(info, request = false, ignoreSetting = false) {
  if (!settings.appleMotionFallback && !ignoreSetting || !info) return null;
  const s = info.store;
  const owner = unref(s?.editorialVideoOwnerId);
  const matches = owner != null && info.trackIds.includes(String(owner));
  return pickOfficialVideo(info.ar?.attributes?.editorialVideo, info.item?.attributes?.editorialVideo, info.ext?.attributes?.editorialVideo, matches ? unref(s?.editorialVideo) : null) || (matches ? officialVideoURL(unref(s?.currentVideoArtworkUrl)) : null) || cachedOfficial(info, request);
}

function appleMotionStatus() {
  return {
    nativeAssembler: {
      active: assemblerJobs.size,
      queued: assemblerQueue.length,
      workerAvailable: !!artworkWorkerPath()
    },
    libraryScan: {
      ...libraryMotionReport,
      running: !!libraryMotionJob
    },
    playback: [ ...officialPlayback.values() ],
    libraryIndex: {
      count: libraryRows.size,
      source: libraryOrigin,
      error: libraryError,
      loading: !!libraryJob
    },
    enabled: !!settings.appleMotionFallback,
    clientAvailable: typeof globalThis.CiderApp?.v3 === "function",
    pending: officialInflight.size,
    queued: officialQueue.size,
    localEnabled: !!settings.localMotionEnabled,
    available: [ ...officialCache ].filter(([, v]) => v.url).length,
    lookups: [ ...officialCache ].map(([key, v]) => ({
      key: key,
      state: v.state,
      error: v.error ?? null
    }))
  };
}

let hlsModulePromise;

function hlsModulePath(doc = globalThis.document, perf = globalThis.performance) {
  const origin = doc?.location?.origin;
  if (!origin) return null;
  const sources = [ ...(perf?.getEntriesByType?.("resource") ?? []).map(r => r.name), ...Array.from(doc.querySelectorAll?.('link[rel="modulepreload"][href],script[src]') ?? []).map(x => x.href || x.src) ];
  for (const raw of sources) {
    try {
      const u = new URL(raw, origin);
      if (u.origin === origin && /^\/assets\/hls\.js-[\w-]+\.js$/.test(u.pathname)) return u.href;
    } catch {}
  }
  return null;
}

function hlsImportFromSource(source, base) {
  const match = String(source).match(/['"](?:\.\/|\/assets\/)(hls\.js-[\w-]+\.js)['"]/);
  return match ? new URL("/assets/" + match[1], base).href : null;
}

async function discoverHlsModule(doc = document, perf = performance, fetcher = fetch) {
  const loaded = hlsModulePath(doc, perf);
  if (loaded) return loaded;
  const origin = doc.location.origin;
  const raw = [ ...Array.from(doc.querySelectorAll("script[type=module][src]")).map(e => e.src), ...perf.getEntriesByType("resource").map(e => e.name) ];
  const candidates = [ ...new Set(raw) ].filter(x => {
    try {
      const u = new URL(x, origin);
      return u.origin === origin && /^\/assets\/(?:index|bundle|main)[\w.-]*\.js$/.test(u.pathname);
    } catch {
      return false;
    }
  }).slice(0, 6);
  for (const path of candidates) {
    try {
      const res = await fetcher(path, {
        credentials: "same-origin"
      });
      if (!res.ok) continue;
      const source = await res.text();
      const found = hlsImportFromSource(source, origin);
      if (found) return found;
    } catch {}
  }
  throw Error("Cider HLS module not found in loaded frontend");
}

async function loadHostHls() {
  if (!hlsModulePromise) hlsModulePromise = (async () => {
    const path = await discoverHlsModule();
    const m = await (import(path));
    try {
      if (typeof m.n === "function" && !m.n.Events) m.n();
    } catch {}
    const H = [ m.default, m.Hls, m.t, ...Object.values(m) ].find(v => typeof v === "function" && typeof v.isSupported === "function" && v.Events);
    if (!H?.isSupported()) throw Error("Host HLS unsupported");
    return H;
  })().catch(e => {
    hlsModulePromise = null;
    throw e;
  });
  return hlsModulePromise;
}

const officialPlayback = new Map;

function noteMotion(m, state, error = "") {
  if (!officialVideoURL(m.url)) return;
  const key = m.kind + "|" + m.url;
  const u = new URL(m.url);
  officialPlayback.set(key, {
    kind: m.kind,
    format: u.pathname.split(".").pop(),
    host: u.hostname,
    state: state,
    error: String(error).slice(0, 200)
  });
  if (officialPlayback.size > 300) officialPlayback.delete(officialPlayback.keys().next().value);
}

function compatibleHlsLevels(levels, mediaSource = globalThis.MediaSource) {
  return levels.map((level, index) => ({
    level: level,
    index: index
  })).filter(({level: level}) => {
    const codec = level.videoCodec;
    if (!codec || !mediaSource?.isTypeSupported) return true;
    try {
      return mediaSource.isTypeSupported('video/mp4; codecs="' + codec + '"');
    } catch {
      return false;
    }
  });
}

function selectHlsLevel(levels, width, mediaSource = globalThis.MediaSource) {
  const supported = compatibleHlsLevels(levels, mediaSource);
  if (!supported.length) return -1;
  const avc = supported.filter(({level: level}) => /^(avc1|avc3)/i.test(level.videoCodec || ""));
  const pool = avc.length ? avc : supported;
  pool.sort((a, b) => {
    const aw = a.level.width || 0, bw = b.level.width || 0;
    return Math.abs(aw - width) - Math.abs(bw - width) || (a.level.bitrate || 0) - (b.level.bitrate || 0);
  });
  return pool[0].index;
}

function hlsURL(url) {
  try {
    return /\.m3u8$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

function artworkWorkerPath(doc = globalThis.document, perf = globalThis.performance) {
  const origin = doc?.location?.origin;
  if (!origin) return null;
  const sources = [ ...(perf?.getEntriesByType?.("resource") ?? []).map(r => r.name), ...Array.from(doc.querySelectorAll?.("script[src]") ?? []).map(e => e.src) ];
  for (const raw of sources) {
    try {
      const u = new URL(raw, origin);
      if (u.origin !== origin) continue;
      if (/^\/assets\/animatedArtwork\.worker-[\w-]+\.js$/.test(u.pathname)) return u.href;
      if (u.pathname === "/assets/bundle-DesuVZnu.js") return new URL("/assets/animatedArtwork.worker-CstisYBC.js", origin).href;
    } catch {}
  }
  return null;
}

let artworkWorker = null, artworkWorkerId = 0;

const assemblerQueue = [], assemblerJobs = new Map;

function assemblePump() {
  if (!artworkWorker) return;
  while (assemblerJobs.size < 3 && assemblerQueue.length) {
    const j = assemblerQueue.shift();
    if (j.cancelled) continue;
    assemblerJobs.set(j.id, j);
    j.timer = setTimeout(() => {
      if (!assemblerJobs.delete(j.id)) return;
      try {
        artworkWorker?.postMessage({
          type: "cancel",
          id: j.id
        });
      } catch {}
      j.reject(Error("Native artwork assembler timeout"));
      assemblePump();
    }, 32e3);
    try {
      artworkWorker.postMessage({
        type: "assemble",
        id: j.id,
        masterUrl: j.url,
        targetWidth: j.width,
        hevcAllowed: false
      });
    } catch (e) {
      clearTimeout(j.timer);
      assemblerJobs.delete(j.id);
      j.reject(e);
    }
  }
}

function stopAssembler(reason = "Native artwork assembler stopped") {
  const old = artworkWorker;
  artworkWorker = null;
  try {
    old?.terminate();
  } catch {}
  for (const j of assemblerJobs.values()) {
    clearTimeout(j.timer);
    j.reject(Error(reason));
  }
  assemblerJobs.clear();
  for (const j of assemblerQueue.splice(0)) j.reject(Error(reason));
}

function assembleArtwork(url, width) {
  const path = artworkWorkerPath();
  if (!path || !hlsURL(url) || !officialVideoURL(url) || typeof Worker !== "function") return null;
  try {
    if (!artworkWorker) {
      artworkWorker = new Worker(path, {
        type: "module"
      });
      artworkWorker.addEventListener("message", e => {
        const data = e.data, j = assemblerJobs.get(data?.id);
        if (!j) return;
        assemblerJobs.delete(j.id);
        clearTimeout(j.timer);
        if (data.type === "success" && data.blob instanceof Blob && data.blob.size > 0 && data.blob.size <= 32e6) j.resolve(data.blob); else j.reject(Error(String(data.stage ?? "assemble") + ": " + String(data.message ?? "Native worker could not assemble MP4")));
        assemblePump();
      });
      artworkWorker.addEventListener("error", () => stopAssembler("Native artwork worker error"));
    }
  } catch {
    return null;
  }
  const j = {
    id: ++artworkWorkerId,
    url: url,
    width: width,
    cancelled: false
  };
  const promise = new Promise((resolve, reject) => {
    j.resolve = resolve;
    j.reject = reject;
  });
  assemblerQueue.push(j);
  assemblePump();
  return {
    promise: promise,
    cancel() {
      if (j.cancelled) return;
      j.cancelled = true;
      const i = assemblerQueue.indexOf(j);
      if (i >= 0) assemblerQueue.splice(i, 1);
      if (assemblerJobs.delete(j.id)) {
        clearTimeout(j.timer);
        try {
          artworkWorker?.postMessage({
            type: "cancel",
            id: j.id
          });
        } catch {}
      }
      j.reject(Error("Artwork assembly cancelled"));
      assemblePump();
    }
  };
}

function attachMotion(el, m) {
  if (!hlsURL(m.url)) {
    attachMotionHls(el, m);
    return;
  }
  const width = Math.max(240, Math.min(m.kind === "preview" ? 720 : 1080, Math.round((el.clientWidth || 300) * Math.min(globalThis.devicePixelRatio || 1, 2))));
  const job = assembleArtwork(m.url, width);
  if (!job) {
    attachMotionHls(el, m);
    return;
  }
  m.assembly = job;
  noteMotion(m, "assembling native MP4");
  job.promise.then(blob => {
    if (mounts.get(el) !== m) return;
    m.assembly = null;
    m.assembledURL = URL.createObjectURL(blob);
    m.video.src = m.assembledURL;
    m.video.play().catch(e => noteMotion(m, "play rejected", e?.message || e));
  }).catch(e => {
    if (mounts.get(el) !== m) return;
    m.assembly = null;
    noteMotion(m, "HLS fallback", e?.message || e);
    attachMotionHls(el, m);
  });
}

function attachMotionHls(el, m) {
  const v = m.video;
  noteMotion(m, "loading");
  const fail = reason => {
    if (mounts.get(el) !== m) return;
    m.failed = true;
    m.failedAt = Date.now();
    m.overlay.dataset.ready = "false";
    lastError = String(reason);
    noteMotion(m, "failed", reason);
    if (m.hls) {
      m.hls.destroy();
      m.hls = null;
    }
  };
  const native = () => {
    v.src = m.url;
    v.play().catch(e => noteMotion(m, "play rejected", e?.message || e));
  };
  if (!hlsURL(m.url)) {
    native();
    return;
  }
  loadHostHls().then(H => {
    if (mounts.get(el) !== m) return;
    const h = new H({
      autoStartLoad: false,
      enableWebVTT: false,
      enableCEA708Captions: false,
      backBufferLength: 0,
      maxBufferLength: 8,
      maxMaxBufferLength: 16,
      capLevelToPlayerSize: false,
      emeEnabled: false,
      startLevel: -1
    });
    m.hls = h;
    h.on(H.Events.ERROR, (_, data) => {
      if (data.fatal && mounts.get(el) === m) fail(data.details || data.type || "HLS fatal error");
    });
    h.on(H.Events.MANIFEST_PARSED, () => {
      if (mounts.get(el) !== m) return;
      const target = Math.max(240, Math.min(m.kind === "preview" ? 720 : 1080, Math.round((el.clientWidth || 300) * Math.min(devicePixelRatio || 1, 2))));
      const level = selectHlsLevel(h.levels || [], target);
      if (level < 0) {
        fail("No supported HLS video codec");
        return;
      }
      h.startLevel = level;
      h.loadLevel = level;
      h.autoLevelCapping = level;
      h.startLoad(0);
      v.play().catch(e => noteMotion(m, "play rejected", e?.message || e));
    });
    h.attachMedia(v);
    h.loadSource(m.url);
  }).catch(e => {
    if (mounts.get(el) !== m) return;
    if (v.canPlayType?.("application/vnd.apple.mpegurl")) native(); else fail(e?.message || e);
  });
}

function nativeCardAppleURL(info) {
  for (const v of info?.card?.querySelectorAll("video") ?? []) {
    if (v.closest("[data-self-motion-overlay]")) continue;
    const u = officialVideoURL(sourceOf(v));
    if (u) return u;
  }
  return null;
}

function directCardVideo(info) {
  if (!info) return null;
  const native = registryMotionURL(info, 600);
  if (native) return native;
  const catalog = catalogResources(info.resource);
  const lists = [ info.resource?.attributes?.editorialVideo, ...catalog.map(r => r?.attributes?.editorialVideo) ];
  for (const a of lists) for (const k of [ "motionSquareVideo1x1", "motionDetailSquare", "motionWideVideo21x9", "motionTallVideo3x4", "motionDetailTall" ]) {
    const u = localVideoURL(a?.[k]?.video);
    if (u && !u.startsWith("blob:") && !/\.m3u8(?:[?#]|$)/i.test(u)) return u;
  }
  for (const v of info.card?.querySelectorAll("video") ?? []) {
    if (v.closest("[data-self-motion-overlay]")) continue;
    const u = localVideoURL(sourceOf(v));
    if (u && !u.startsWith("blob:") && !/\.m3u8(?:[?#]|$)/i.test(u)) return u;
  }
  return null;
}

const STATIC_KEY = DB + ".static-artwork.v1";

const staticIndex = new Map, staticMounts = new Map, staticFailed = new Map;

const staticBlobPaths = new Map, staticBlobJobs = new Map, staticProbeReport = new Map;

let staticProbeEpoch = 0;

function staticKeys(info) {
  if (!info) return [];
  const a = aliasKey(info.album, info.artist);
  return [ ...new Set([ ...(info.keys ?? []).filter(k => typeof k === "string" && k.startsWith("id:")), ...a ? [ a ] : [] ]) ];
}

function staticAsset(value, base = globalThis.location?.href) {
  const u = nativeAssetURL(typeof value === "string" ? value : value?.url, base);
  if (!u) return null;
  return new URL(u).pathname;
}

function staticRecordFor(info) {
  for (const key of staticKeys(info)) {
    const r = staticIndex.get(key);
    if (r && (!r.album || !info.album || !r.artist || !info.artist || equivalent(r, info))) return r;
  }
  return null;
}

function persistStatic() {
  try {
    localStorage.setItem(STATIC_KEY, JSON.stringify([ ...new Set(staticIndex.values()) ]));
  } catch (e) {
    lastError = "Static artwork storage: " + String(e?.message || e);
  }
}

function loadStatic() {
  try {
    const rows = JSON.parse(localStorage.getItem(STATIC_KEY) || "[]");
    if (!Array.isArray(rows)) return;
    for (const r of rows) {
      const path = staticAsset(r?.path);
      if (!path || !Array.isArray(r?.keys)) continue;
      const record = {
        album: text(r.album),
        artist: text(r.artist),
        keys: staticKeys(r),
        path: path
      };
      for (const k of record.keys) staticIndex.set(k, record);
    }
  } catch {}
}

function saveStatic(info, path, base = globalThis.location?.href) {
  path = staticAsset(path, base);
  const keys = staticKeys(info);
  if (!path || !keys.length) return false;
  const prev = staticRecordFor(info);
  if (prev?.path === path && keys.every(k => prev.keys.includes(k))) return false;
  const r = {
    album: info.album,
    artist: info.artist,
    keys: [ ...new Set([ ...prev?.path === path ? prev.keys : [], ...keys ]) ],
    path: path
  };
  for (const k of r.keys) staticIndex.set(k, r);
  staticFailed.delete(path);
  persistStatic();
  return true;
}

function resourceStatic(r, base) {
  return staticAsset(r?.attributes?.artwork, base) || staticAsset(r?.artwork, base) || catalogResources(r).map(x => staticAsset(x.attributes?.artwork, base)).find(Boolean) || null;
}

function imageStatic(el, base) {
  if (!el || el.closest?.("[data-self-static-artwork],[data-self-motion-overlay]")) return null;
  const raw = el.currentSrc || el.getAttribute?.("src") || el.src;
  const p = staticAsset(raw, base) || staticBlobPaths.get(raw) || staticAsset(el.getAttribute?.("data-original-src"), base) || staticAsset(el.getAttribute?.("data-mfx"), base);
  return p && el.complete && el.naturalWidth > 0 && el.naturalHeight > 0 ? p : null;
}

function artworkPropStatic(el, base) {
  let c = el?.__vueParentComponent;
  for (let i = 0; c && i < 5; i++, c = c.parent) {
    for (const value of [ c.props?.artwork, c.props?.url, c.props?.artworkOverride ]) {
      const p = staticAsset(unref(value), base);
      if (p) return p;
    }
  }
  return null;
}

function cardStatic(info, host, base = host?.ownerDocument?.location?.href ?? globalThis.location?.href) {
  if (!info) return null;
  const registered = registryArtwork(info, 600);
  if (registered?.still) return registered.still;
  for (const img of host?.querySelectorAll("img") ?? []) {
    const p = imageStatic(img, base) || artworkPropStatic(img, base);
    if (p) return p;
  }
  return artworkPropStatic(host, base) || resourceStatic(info.resource, base) || resourceStatic(info.libraryResource, base);
}

function observedStatic(doc = document, playing = trackInfo(), manualArtist = "") {
  const out = [];
  const base = doc.location.href;
  for (const el of doc.querySelectorAll(".artwork[alt]")) {
    if (el.closest(".player-modal,.immersive-layer,.immersive-artwork,[data-self-motion-overlay],[data-self-static-artwork]," + CARD_SELECTOR)) continue;
    const header = albumHeader(el);
    const r = pageResource(el);
    const album = text(r?.attributes?.name) || text(el.getAttribute("alt"));
    if (!album) continue;
    const hints = albumIdentityHints.get(norm(album));
    const hint = hints?.size === 1 ? [ ...hints.values() ][0] : null;
    const same = norm(playing?.album) === norm(album) && !!playing?.artist;
    if (!header && !r && !el.closest(".album-artwork") && !same && !hint && !manualArtist) continue;
    const artist = text(r?.attributes?.artistName) || text(header?.details.querySelector(".artist-chips")?.textContent) || text(header?.details.querySelector(".artistLink")?.textContent) || text(manualArtist) || (same ? playing.artist : "") || hint?.artist || "";
    let keys = keysFor(album, artist, albumIds(r));
    if (same && norm(artist) === norm(playing.artist)) keys.push(...playing.keys ?? []);
    if (hint && norm(hint.artist) === norm(artist)) keys.push(...hint.keys);
    const info = {
      album: album,
      artist: artist,
      keys: [ ...new Set(keys) ]
    };
    const images = [ ...el.querySelectorAll("img") ];
    const path = images.map(img => imageStatic(img, base) || artworkPropStatic(img, base)).find(Boolean) || artworkPropStatic(el, base) || resourceStatic(r, base) || resourceStatic(libraryMatch(info), base);
    if (path && staticKeys(info).length) out.push({
      ...info,
      path: path
    });
  }
  if (playing?.album && staticKeys(playing).length) {
    const path = resourceStatic(playing.ar, base);
    if (path) out.push({
      ...playing,
      path: path
    });
  }
  return out;
}

function staticCardIdentity(info, host) {
  if (!info || !host) return info;
  const card = info.card ?? host.closest?.(CARD_SELECTOR);
  if (!card) return info;
  const album = text(card.querySelector?.(".item-name .title-text .ellipsis")?.textContent) || text(card.querySelector?.(".item-name .title-text")?.textContent) || text(card.querySelector?.(".item-name")?.getAttribute?.("title")) || text(card.querySelector?.(".item-name")?.textContent);
  const artist = text(card.querySelector?.(".artistLink .title-text")?.getAttribute?.("title")) || text(card.querySelector?.(".artistLink .title-text")?.textContent) || text(card.querySelector?.(".artistLink")?.textContent).replace(/\s*·\s*\d{4}\s*$/, "").trim();
  if (!album) return info;
  return {
    ...info,
    album: album,
    artist: artist || info.artist || ""
  };
}

function staticChoice(info, host, learn = true) {
  info = staticCardIdentity(info, host);
  if (!settings.localStaticArtwork || !info) return null;
  const registered = registryArtwork(info, 600);
  if (registered?.still) {
    return registered.stillPaths.find(p => !(staticFailed.get(p) > Date.now())) ?? null;
  }
  const imported = b53StillChoice(info);
  if (imported) return imported;
  const direct = cardStatic(info, host);
  if (direct) {
    if (staticFailed.get(direct) > Date.now()) return null;
    if (learn && settings.autoLearn) saveStatic(info, direct);
    return direct;
  }
  if (registered) return null;
  const p = staticRecordFor(info)?.path;
  return p && !(staticFailed.get(p) > Date.now()) ? p : null;
}

const staticRenderErrors = new Map;

function staticDetach(host) {
  const m = staticMounts.get(host);
  if (!m) return;
  staticMounts.delete(host);
  m.img.remove();
  if (m.positioned) host.removeAttribute("data-self-static-host");
}

function staticMount(host, path) {
  const old = staticMounts.get(host);
  if (old?.path === path && old.img.parentElement === host) return;
  if (old) staticDetach(host);
  const img = host.ownerDocument.createElement("img");
  img.setAttribute("data-self-static-artwork", "");
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.draggable = false;
  const positioned = (host.ownerDocument.defaultView || window).getComputedStyle(host).position === "static";
  if (positioned) host.setAttribute("data-self-static-host", "");
  const m = {
    img: img,
    path: path,
    positioned: positioned
  };
  staticMounts.set(host, m);
  img.addEventListener("load", () => {
    if (staticMounts.get(host) === m && img.naturalWidth > 0) {
      img.dataset.ready = "true";
      staticRenderErrors.delete(path);
    }
  });
  img.addEventListener("error", () => {
    if (staticMounts.get(host) !== m) return;
    staticFailed.set(path, Date.now() + 3e5);
    staticRenderErrors.set(path, "Image load failed; trying another registered size if available");
    staticDetach(host);
    schedule();
  });
  host.append(img);
  img.src = new URL(path, host.ownerDocument.location.href).href;
}

function isStaticCoverHost(host) {
  return !!host?.matches?.(".amac,.shelf-artwork,.artwork") && !!host.querySelector?.("img:not([data-self-static-artwork])");
}

function syncStaticPreviews(playing, immersiveOpen) {
  const targets = new Map;
  if (settings.enabled && (settings.localStaticArtwork || v5.localMotionStaticLibrary) && !document.hidden) {
    if (settings.localStaticArtwork && settings.autoLearn && unref(hostCustomizationStore()?.available) !== true) for (const r of observedStatic(document, playing)) saveStatic(r, r.path);
    if (!immersiveOpen) for (const host of previewHosts(document)) {
      if (!isStaticCoverHost(host)) continue;
      const info = cardInfo(host);
      const path = localLibraryPoster(info, host) || staticChoice(info, host);
      if (path) targets.set(host, path);
    }
  }
  for (const host of staticMounts.keys()) if (!targets.has(host)) staticDetach(host);
  for (const [host, path] of targets) staticMount(host, path);
}

function staticArtworkStatus() {
  return {
    registry: registryDiagnostics(),
    libraryIndex: {
      count: libraryRows.size,
      source: libraryOrigin,
      error: libraryError
    },
    blobProbes: [ ...staticProbeReport.values() ],
    pendingBlobProbes: staticBlobJobs.size,
    enabled: !!settings.localStaticArtwork,
    saved: [ ...new Set(staticIndex.values()) ].map(r => ({
      album: r.album,
      artist: r.artist,
      path: r.path
    })),
    active: staticMounts.size,
    ready: [ ...staticMounts.values() ].filter(m => m.img.dataset.ready === "true").length,
    observed: observedStatic().map(r => ({
      album: r.album,
      artist: r.artist,
      path: r.path
    })),
    albumImages: [ ...document.querySelectorAll(".artwork[alt] img") ].filter(i => !i.closest("[data-self-static-artwork],[data-self-motion-overlay]")).map(i => ({
      album: i.closest(".artwork[alt]")?.getAttribute("alt"),
      sourceType: (i.currentSrc || i.src || "").split(":")[0],
      asset: imageStatic(i, location.href),
      propAsset: artworkPropStatic(i, location.href),
      loaded: i.complete && i.naturalWidth > 0
    })),
    cards: previewHosts().map(host => {
      const c = cardInfo(host);
      return {
        album: c?.album,
        artist: c?.artist,
        direct: cardStatic(c, host),
        cached: staticRecordFor(c)?.path ?? null,
        ready: staticMounts.get(host)?.img.dataset.ready === "true"
      };
    })
  };
}

function eligiblePreviews() {
  return previewHosts().filter(inViewport).map(host => ({
    host: host,
    info: cardInfo(host)
  }));
}

function learnDirect(info, url) {
  if (!nativeAssetURL(url) || !settings.localMotionEnabled || !settings.autoLearn || !url || !info?.keys.length || matchFor(info) || pending.size >= 2) return;
  remember({
    ...info,
    url: url,
    urls: [ url ],
    vid: url,
    ready: true
  }).catch(() => {});
}

function previewTargets(used) {
  const targets = new Map;
  if (!settings.previews || document.hidden) return targets;
  const limit = previewLimit();
  if (settings.appleMotionFallback) for (const host of previewHosts()) {
    const c = cardInfo(host);
    if (c?.keys.length && !(settings.localMotionEnabled && (matchFor(c) || directCardVideo(c))) && !staticChoice(c, host)) officialCardVideo(c, true);
  }
  for (const {host: host, info: info} of eligiblePreviews()) {
    if (!info?.keys.length || localLibrarySource(info, host)) continue;
    const registered = settings.localMotionEnabled ? registryMotionURL(info, 600) : null, record = settings.localMotionEnabled && !registered ? matchFor(info) : null, direct = settings.localMotionEnabled && !record ? registered || directCardVideo(info) : null, url = record ? previewURL(record, used) : direct || (staticChoice(info, host) ? null : officialCardVideo(info, true));
    if (direct && !registered) learnDirect(info, direct);
    const preferred = url;
    if (preferred && targets.size < limit) targets.set(host, {
      url: preferred,
      kind: "preview"
    });
  }
  return targets;
}

function previewDiagnostics() {
  return previewHosts().map(host => {
    const c = cardInfo(host), m = mounts.get(host), sm = staticMounts.get(host), visibleNow = inViewport(host), cached = !!(settings.localMotionEnabled && matchFor(c)), direct = !!(settings.localMotionEnabled && directCardVideo(c)), official = !!officialCardVideo(c), immersive = [ ...document.querySelectorAll(".player-modal") ].some(visible);
    return {
      layout: c?.layout,
      album: c?.album,
      artist: c?.artist,
      keys: c?.keys,
      visible: visibleNow,
      hasCachedMotion: cached,
      hasDirectMotion: direct || official,
      hasAppleMusicMotion: official,
      hasLocalStatic: !!(settings.localStaticArtwork && (cardStatic(c, host) || staticRecordFor(c))),
      staticMounted: !!sm,
      staticReady: sm?.img.dataset.ready === "true",
      appleLookup: officialInflight.has(officialKey(c)) ? "loading" : officialQueue.has(officialKey(c)) ? "queued" : officialCache.get(officialKey(c))?.state ?? null,
      mounted: !!m,
      ready: m?.overlay.dataset.ready === "true",
      playing: !!m && !m.video.paused && !m.failed,
      reason: !settings.enabled || !settings.previews ? "disabled" : !visibleNow ? "outside viewport" : !c?.keys.length ? "album identity missing" : !cached && !direct && !official ? sm?.img.dataset.ready === "true" ? "local static cover" : "no cached or direct video; check existing-upload recovery" : m?.failed ? "video decode failed" : m ? m.video.paused ? "playback paused" : m.overlay.dataset.ready === "true" ? "playing" : "loading" : immersive ? "Immersive View open" : previewLimit() !== Infinity ? "limit or pending mount" : "pending mount"
    };
  });
}

function detach(el) {
  const m = mounts.get(el);
  if (!m) return;
  mounts.delete(el);
  if (m.frame !== undefined) m.video.cancelVideoFrameCallback?.(m.frame);
  m.assembly?.cancel();
  m.assembly = null;
  m.hls?.destroy();
  m.video.pause();
  m.video.removeAttribute("src");
  m.video.load();
  if (m.assembledURL) URL.revokeObjectURL(m.assembledURL);
  m.overlay.remove();
  if (m.changedPosition && el.style.position === "relative") el.style.position = m.oldPosition;
}

function mount(el, url, kind = "immersive") {
  let m = mounts.get(el);
  if (m?.url === url && m.kind === kind && m.overlay.parentElement === el && (!m.failed || !officialVideoURL(url) || Date.now() - (m.failedAt || 0) < 6e4)) {
    if (!m.failed && !m.assembly && m.video.readyState >= 2 && m.video.paused && !el.ownerDocument.hidden && (!v5.smartPause || miniHostVisible(el)) && !v51MusicPaused()) m.video.play().catch(() => {});
    return m;
  }
  if (m) detach(el);
  const doc = el.ownerDocument, overlay = doc.createElement("div"), video = doc.createElement("video");
  overlay.setAttribute("data-self-motion-overlay", "");
  overlay.dataset.kind = kind;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = kind === "library" ? "metadata" : "auto";
  video.disablePictureInPicture = true;
  video.setAttribute("aria-hidden", "true");
  overlay.setAttribute("aria-hidden", "true");
  overlay.append(video);
  const oldPosition = el.style.position, changedPosition = (doc.defaultView || window).getComputedStyle(el).position === "static";
  if (changedPosition) el.style.position = "relative";
  m = {
    overlay: overlay,
    video: video,
    url: url,
    kind: kind,
    oldPosition: oldPosition,
    changedPosition: changedPosition,
    failed: false
  };
  mounts.set(el, m);
  const rendered = () => {
    m.frame = undefined;
    if (mounts.get(el) === m && !m.failed && video.readyState >= 2) {
      overlay.dataset.ready = "true";
      noteMotion(m, "ready");
    }
  };
  const frame = () => {
    if (mounts.get(el) !== m || m.frame !== undefined) return;
    if (typeof video.requestVideoFrameCallback === "function") m.frame = video.requestVideoFrameCallback(rendered); else rendered();
  };
  video.addEventListener("loadeddata", frame);
  video.addEventListener("playing", frame);
  video.addEventListener("error", () => {
    if (mounts.get(el) !== m) return;
    if (m.assembledURL) {
      URL.revokeObjectURL(m.assembledURL);
      m.assembledURL = null;
      noteMotion(m, "HLS fallback", "Native MP4 decode failed");
      attachMotionHls(el, m);
      return;
    }
    m.failed = true;
    m.failedAt = Date.now();
    overlay.dataset.ready = "false";
    lastError = kind + " video failed to decode: " + (video.error?.message || video.error?.code || "unknown");
    noteMotion(m, "failed", lastError);
    console.warn(PREFIX, lastError);
  });
  el.append(overlay);
  attachMotion(el, m);
  return m;
}

const AAC_FALLBACK_CLASS = "self-motion-aac256-fallback";

function playbackQualityStore(doc = globalThis.document, plugins = globalThis.__PLUGINSYS__) {
  const apple = plugins?.Stores?.appleMusicStore;
  const direct = plugins?.Stores?.playbackFacadeStore;
  if (direct?.player) return direct;
  const root = doc?.querySelector?.("#app") || doc?.querySelector?.("[data-v-app]");
  const pinia = root?.__vue_app__?.config?.globalProperties?.$pinia;
  for (const p of [ apple?._p, pinia ]) {
    const store = p?._s?.get?.("playback-facade");
    if (store?.player) return store;
  }
  return null;
}

function unknown256Quality(player) {
  const flavor = String(unref(player?.flavor) ?? "").trim().toLowerCase();
  return !!player && Number(unref(player.bitrate)) === 256 && [ "", "unk", "unknown", "unk_high" ].includes(flavor);
}

function syncAacBadge(doc = globalThis.document, store = playbackQualityStore(doc), enabled = settings.enabled && settings.aacBadgeFallback) {
  if (!doc?.querySelectorAll) return 0;
  const allowed = enabled && unknown256Quality(store?.player);
  let count = 0;
  for (const el of doc.querySelectorAll(".quality-badge,." + AAC_FALLBACK_CLASS)) {
    const match = allowed && el.matches(".badge-container .quality-badge:not(.quality-badge--svg)") && el.textContent.trim() === "???";
    el.classList.toggle(AAC_FALLBACK_CLASS, !!match);
    if (match) count++;
  }
  return count;
}

const aacTooltipOriginals = new Map;

function syncAacTooltip(doc = globalThis.document, allowed = false) {
  const label = "High Quality (AAC 256kbps)";
  for (const [node, original] of aacTooltipOriginals) {
    if (!node.isConnected) {
      aacTooltipOriginals.delete(node);
      continue;
    }
    if (!allowed || node.nodeValue !== label) {
      if (node.nodeValue === label) node.nodeValue = original;
      aacTooltipOriginals.delete(node);
    }
  }
  if (!allowed || !doc?.querySelectorAll) return 0;
  let count = 0;
  for (const el of doc.querySelectorAll(".c-tooltip__content")) {
    if (el.textContent.trim() === label && [ ...el.childNodes ].some(n => aacTooltipOriginals.has(n))) {
      count++;
      continue;
    }
    if (!/^Unknown High Quality\s*\(256\s*kbps\)$/i.test(el.textContent.trim())) continue;
    const nodes = [ ...el.childNodes ].filter(n => n.nodeType === 3 && /^Unknown High Quality\s*\(256\s*kbps\)$/i.test(n.nodeValue.trim()));
    if (nodes.length !== 1) continue;
    const n = nodes[0];
    aacTooltipOriginals.set(n, n.nodeValue);
    n.nodeValue = label;
    count++;
  }
  return count;
}

function aacBadgeStatus() {
  const p = playbackQualityStore()?.player;
  return {
    enabled: !!settings.aacBadgeFallback,
    storeAvailable: !!p,
    flavor: unref(p?.flavor) ?? null,
    bitrate: unref(p?.bitrate) ?? null,
    matched: document.querySelectorAll("." + AAC_FALLBACK_CLASS).length,
    displayOnly: true
  };
}

const MINI_ROOT = '[sfc-name="MiniPlayerLayout"]';

const MINI_ART = MINI_ROOT + " .square-artwork .mp-artwork-crossfade," + MINI_ROOT + " .compact-artwork .mp-artwork-crossfade";

const MINI_STYLE = "self-motion-mini-player-style";

const miniWindows = new Map;

let miniOpenOriginal = null, miniOpenWrapper = null;

function isMiniPlayerOpenURL(raw) {
  try {
    const u = new URL(String(raw), "http://localhost/");
    return u.protocol === "about:" && u.pathname === "blank" && new URLSearchParams(u.hash.split("?")[1] || "").get("title") === "Cider - Mini Player";
  } catch {
    return false;
  }
}

function miniArtworkHosts(doc) {
  return [ ...new Set(doc?.querySelectorAll?.(MINI_ART) || []) ];
}

function miniHostVisible(el) {
  try {
    const doc = el.ownerDocument, win = doc.defaultView, r = el.getBoundingClientRect();
    if (!el.isConnected || doc.hidden || r.width <= 0 || r.height <= 0 || !win) return false;
    for (let n = el; n && n !== doc.body; n = n.parentElement) {
      const css = win.getComputedStyle(n);
      if (css.display === "none" || css.visibility === "hidden" || css.opacity === "0" || n.hasAttribute?.("inert")) return false;
    }
    return r.right > 0 && r.bottom > 0 && r.left < win.innerWidth && r.top < win.innerHeight;
  } catch {
    return false;
  }
}

function miniDocuments() {
  const docs = [ document ];
  for (const [w, state] of miniWindows) {
    try {
      if (w.closed) {
        untrackMiniWindow(w);
        continue;
      }
      const doc = w.document;
      if (doc?.body) {
        if (state.doc !== doc) {
          state.doc = doc;
          state.observer?.disconnect();
          state.observer = null;
        }
        if (!state.observer) {
          state.observer = new MutationObserver(records => {
            if (records.some(r => !r.target.closest?.("[data-self-motion-overlay]") && [ ...r.addedNodes, ...r.removedNodes ].some(n => n.nodeType === 1 && !n.matches?.("[data-self-motion-overlay]")))) schedule();
          });
          state.observer.observe(doc.body, {
            childList: true,
            subtree: true
          });
        }
        docs.push(doc);
      }
    } catch {
      untrackMiniWindow(w);
    }
  }
  return [ ...new Set(docs) ];
}

function hasVisibleMiniPlayer() {
  return miniDocuments().some(d => miniArtworkHosts(d).some(miniHostVisible));
}

function ensureMiniStyle(doc) {
  if (doc.getElementById(MINI_STYLE)) return;
  const st = doc.createElement("style");
  st.id = MINI_STYLE;
  st.textContent = `${MINI_ART} {isolation:isolate} [data-self-motion-overlay][data-kind="miniplayer"]{position:absolute!important;inset:0!important;z-index:2!important;pointer-events:none!important;overflow:hidden;border-radius:inherit;opacity:0;background:#000;transition:opacity .15s ease}[data-self-motion-overlay][data-kind="miniplayer"][data-ready="true"]{opacity:1}[data-self-motion-overlay][data-kind="miniplayer"]>video{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;display:block!important;pointer-events:none!important}`;
  (doc.head || doc.documentElement).append(st);
}

function miniPlayerTargets(targets, url, local, docs = miniDocuments()) {
  if (!settings.enabled || !settings.miniPlayerMotion || !url) return targets;
  for (const doc of docs) {
    for (const host of miniArtworkHosts(doc)) {
      if (!miniHostVisible(host)) continue;
      const native = [ ...host.querySelectorAll("video") ].some(v => !v.closest("[data-self-motion-overlay]") && v.readyState >= 2 && !v.paused && !hiddenNativeMotion.has(v));
      if (!local && native) continue;
      ensureMiniStyle(doc);
      targets.set(host, {
        url: url,
        kind: "miniplayer"
      });
    }
  }
  return targets;
}

function miniPlayerStatus() {
  const docs = miniDocuments();
  return {
    enabled: !!settings.miniPlayerMotion,
    popouts: miniWindows.size,
    hosts: docs.flatMap(d => miniArtworkHosts(d).map(el => {
      const m = mounts.get(el);
      return {
        layout: el.closest(".square-artwork") ? "square" : "compact",
        visible: miniHostVisible(el),
        mounted: !!m,
        ready: m?.overlay.dataset.ready === "true",
        playing: !!m && !m.video.paused && !m.failed
      };
    })),
    sourceAvailable: !!(settings.enabled && trackInfo().keys.length && (settings.localMotionEnabled && (matchFor(trackInfo()) || loaded?.blob || metadataVideo(trackInfo())) || officialTrackVideo(trackInfo())))
  };
}

function untrackMiniWindow(w) {
  const state = miniWindows.get(w);
  if (!state) return;
  miniWindows.delete(w);
  state.observer?.disconnect();
  try {
    w.clearInterval(state.timer);
    w.removeEventListener("beforeunload", state.close);
    w.removeEventListener("resize", schedule);
    w.document.removeEventListener("visibilitychange", schedule);
    w.document.getElementById(MINI_STYLE)?.remove();
  } catch {}
  for (const el of [ ...mounts.keys() ]) if (el.ownerDocument === state.doc) detach(el);
}

function trackMiniWindow(w) {
  if (!w || miniWindows.has(w)) return;
  try {
    const state = {
      doc: w.document,
      observer: null,
      timer: null,
      close: () => untrackMiniWindow(w)
    };
    miniWindows.set(w, state);
    w.addEventListener("beforeunload", state.close, {
      once: true
    });
    w.addEventListener("resize", schedule);
    w.document.addEventListener("visibilitychange", schedule);
    state.timer = w.setInterval(() => {
      if (active && document.hidden) tick(); else if (active) schedule();
    }, 550);
    schedule();
  } catch {
    untrackMiniWindow(w);
  }
}

function installMiniWindowHook() {
  if (miniOpenWrapper || typeof window.open !== "function") return;
  miniOpenOriginal = window.open;
  const original = miniOpenOriginal;
  miniOpenWrapper = function(...args) {
    const result = Reflect.apply(original, this, args);
    if (active && result && isMiniPlayerOpenURL(args[0])) trackMiniWindow(result);
    return result;
  };
  try {
    window.open = miniOpenWrapper;
  } catch {
    miniOpenWrapper = null;
    miniOpenOriginal = null;
  }
}

function removeMiniWindowHook() {
  if (window.open === miniOpenWrapper && miniOpenOriginal) window.open = miniOpenOriginal;
  miniOpenOriginal = null;
  miniOpenWrapper = null;
  for (const w of [ ...miniWindows.keys() ]) untrackMiniWindow(w);
  document.getElementById(MINI_STYLE)?.remove();
}

const hiddenNativeMotion = new Map;

function nativeMotionKind(v, info) {
  const raw = sourceOf(v) || "";
  if (nativeAssetURL(raw)) return "local";
  if (officialVideoURL(raw)) return "apple";
  for (let c = v.__vueParentComponent, i = 0; c && i < 6; i++, c = c.parent) {
    for (const value of [ c.props?.url, c.props?.video ]) {
      const u = unref(value);
      if (typeof u !== "string") continue;
      if (nativeAssetURL(u)) return "local";
      if (officialVideoURL(u)) return "apple";
    }
  }
  if (typeof raw === "string" && raw.startsWith("blob:") && info) {
    const local = metadataVideo(info), apple = officialTrackVideo(info, false, true);
    if (local && !apple) return "local";
    if (apple && !local) return "apple";
  }
  return "unknown";
}

function shouldHideNative(kind, local, apple) {
  return kind === "local" ? !local : kind === "apple" ? !apple : !local && !apple;
}

function restoreNativeMotion() {
  for (const [v, old] of hiddenNativeMotion) {
    if (v.style.display === "none") v.style.display = old;
    if (v.paused && !v.error && miniHostVisible(v) && !v51MusicPaused()) v.play().catch(() => {});
  }
  hiddenNativeMotion.clear();
}

function syncNativeMotion(info) {
  if (!settings.enabled || settings.localMotionEnabled && settings.appleMotionFallback && !v5.localMotionStaticLibrary) {
    restoreNativeMotion();
    return;
  }
  const seen = new Set;
  for (const doc of miniDocuments()) {
    for (const v of doc.querySelectorAll("video.animated-artwork-video,.artwork .animated video,.immersive-artwork video,.mp-artwork-crossfade video")) {
      if (v.closest("[data-self-motion-overlay]")) continue;
      seen.add(v);
      const playingRegion = v.closest(".immersive-artwork,.mp-artwork-crossfade");
      const kind = nativeMotionKind(v, playingRegion ? info : null);
      const card = v.closest(CARD_SELECTOR);
      const host = card?.querySelector(".amac,.shelf-artwork,.artwork");
      const staticLocal = !!(host && localLibrarySource(cardInfo(host), host));
      const albumInfo = nativeAlbumInfo(v, info);
      const preferStill = v5.priority === "static" && settings.localStaticArtwork && !!registryArtwork(albumInfo)?.still;
      const preferApple = v5.priority === "apple" && kind === "local" && !!(playingRegion ? officialTrackVideo(info) : officialCardVideo(albumInfo));
      const hide = staticLocal || preferStill || preferApple || shouldHideNative(kind, settings.localMotionEnabled, settings.appleMotionFallback);
      if (hide) {
        if (!hiddenNativeMotion.has(v)) hiddenNativeMotion.set(v, v.style.display);
        if (v.style.display !== "none") v.style.display = "none";
        if (!v.paused) v.pause();
      } else if (hiddenNativeMotion.has(v)) {
        const old = hiddenNativeMotion.get(v);
        hiddenNativeMotion.delete(v);
        if (v.style.display === "none") v.style.display = old;
        if (v.paused && !v.error && miniHostVisible(v) && !v51MusicPaused()) v.play().catch(() => {});
      }
    }
  }
  for (const [v, old] of hiddenNativeMotion) if (!seen.has(v)) {
    if (v.style.display === "none") v.style.display = old;
    hiddenNativeMotion.delete(v);
  }
}

function tick() {
  if (!active || document.hidden && !miniWindows.size) return;
  try {
    syncFullAlbumBackground();
    b53BoldTick();
    const aacCount = syncAacBadge();
    syncAacTooltip(document, aacCount > 0);
    const info = trackInfo();
    rememberIdentityHint(info);
    if (settings.enabled && settings.localStaticArtwork && libraryLoadedAt) resolveUnindexedStillRecords().catch(() => {});
    if (settings.enabled && (settings.appleMotionFallback || settings.localStaticArtwork || settings.localMotionEnabled) && (!libraryLoadedAt || Date.now() - libraryLoadedAt > 12e4)) loadLibraryIndex().catch(() => {});
    if (settings.enabled && settings.appleMotionFallback && (!libraryMotionScannedAt || Date.now() - libraryMotionScannedAt > 18e4)) scanLibraryMotion().catch(() => {});
    if (settings.enabled && settings.localMotionEnabled && settings.autoLearn && !document.hidden) {
      for (const c of candidates(info)) if (c.customAsset && !registryMotionURL(c) && c.keys.length && c.url && (c.ready || /\.(?:mp4|webm)(?:[?#]|$)/i.test(c.url))) remember(c).catch(() => {});
    }
    loadAlbum(info);
    const local = settings.enabled && info.keys.length ? source(info) : null;
    const official = settings.enabled && info.keys.length && !local ? officialTrackVideo(info, true) : null;
    const url = local || official;
    if (settings.enabled && settings.localMotionEnabled && settings.autoLearn && previewIndexLoaded && !document.hidden && !matchFor(info)) {
      const direct = metadataVideo(info);
      if (direct) learnDirect(info, direct);
    }
    syncNativeMotion(info);
    const used = new Set, targets = settings.enabled ? previewTargets(used) : new Map;
    const immersiveOpen = [ ...document.querySelectorAll(".player-modal") ].some(visible);
    if (immersiveOpen) targets.clear();
    if (url && !document.hidden && (local || !mergedEnabled(MERGE_METEORA) || !isM564(info.album, info.artist))) {
      for (const el of document.querySelectorAll(".immersive-artwork")) if (visible(el) && !el.parentElement?.closest(".immersive-artwork")) {
        const native = [ ...el.querySelectorAll("video") ].some(v => !v.closest("[data-self-motion-overlay]") && v.readyState >= 2 && !v.paused && !hiddenNativeMotion.has(v));
        if (local || !native) targets.set(el, {
          url: url,
          kind: "immersive"
        });
      }
    }
    miniPlayerTargets(targets, url, !!local);
    try {
      const k = "sm562Meteora", on = settings.enabled && mergedEnabled(MERGE_METEORA) && mergedEnabled("cider.miniArtworkFix") && isM564(info.album, info.artist);
      const u = sm562Cover;
      syncFsr564(on);
      for (const d of miniDocuments()) {
        let t = d.getElementById(k);
        if (!on) {
          t?.remove();
          continue;
        }
        if (!t) {
          t = d.createElement("style");
          t.id = k;
          d.head.append(t);
        }
        const cover564 = u || m564URL;
        if (t.smURL !== cover564) {
          t.textContent = ".immersive-artwork img,.player-modal .player-artwork img{content:url(" + m564URL + ")!important;visibility:visible!important}.immersive-artwork video.animated-artwork-video:not([data-self-motion-overlay] video){visibility:hidden!important}.square-artwork .mp-artwork-crossfade img:not(.square-veil-image),.compact-artwork .mp-artwork-crossfade img:not(.square-veil-image){content:url(" + cover564 + ")!important;visibility:visible!important}";
          t.smURL = cover564;
        }
      }
    } catch (e) {
      console.warn("Meteora MiniPlayer", e);
    }
    const registered = registryArtwork(info, 1080);
    const registeredPoster = (settings.localMotionEnabled && registered?.motion ? registered.poster : null) || (settings.localStaticArtwork ? registered?.still : null);
    const officialPoster = !local && url && settings.appleMotionFallback ? officialPosters.get(catalogAlbumId(enrichAlbum(info))) : null;
    nativeBackground(info, local, registeredPoster ? new URL(registeredPoster, location.href).href : officialPoster || null);
    for (const el of mounts.keys()) if (!targets.has(el)) detach(el);
    syncStaticPreviews(info, immersiveOpen);
    for (const [el, t] of targets) mount(el, t.url, t.kind);
    v5MediaTick();
    if (Date.now() - v52Last >= 900) {
      v52Last = Date.now();
      v52NativeMenuProbe();
      if (Date.now() - lyricRecoveryAt >= 2600) {
        lyricRecoveryAt = Date.now();
        try {
          globalThis.CiderApp?.personalUploadNative?.recoverLyrics?.();
        } catch (e) {
          console.debug(PREFIX, "Lyrics recovery", e);
        }
      }
      while (localPosterCache.size > 80) localPosterCache.delete(localPosterCache.keys().next().value);
    }
    for (const [k, u] of previewURLs) if (![ ...mounts.values() ].some(m => m.url === u)) {
      URL.revokeObjectURL(u);
      previewURLs.delete(k);
    }
  } catch (e) {
    lastError = String(e?.message || e);
    console.warn(PREFIX, lastError);
  }
}

function schedule() {
  if (!active || scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    tick();
  });
}

function installStyle() {
  style = document.createElement("style");
  style.textContent = `${albumBackdropCSS}[data-self-static-host]{position:relative!important}[data-self-static-artwork]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;pointer-events:none!important;z-index:2!important;opacity:0;border-radius:inherit;display:block!important}[data-self-static-artwork][data-ready="true"]{opacity:1;background:var(--artworkPlaceholder,transparent)}[data-self-motion-overlay]{position:absolute!important;inset:0!important;z-index:5;pointer-events:none;overflow:hidden;border-radius:inherit;opacity:0;background:#000;transition:opacity .15s ease}[data-self-motion-overlay][data-ready="true"]{opacity:1}[data-self-motion-overlay]>video{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover!important;display:block!important;pointer-events:none}[data-self-motion-overlay][data-kind="preview"]{z-index:3!important;transition:opacity .15s ease;border-radius:inherit}.self-motion-dialog{color:inherit;background:var(--q-dark,#242424);border:1px solid #8886;border-radius:12px;padding:20px;max-width:min(660px,90vw);max-height:85vh;overflow:auto}.self-motion-dialog button{background:#8883;color:inherit;border:1px solid #8885;border-radius:6px;padding:7px 10px;cursor:pointer;margin:4px}.self-motion-dialog label{display:block;margin:10px 0}.self-motion-dialog pre{white-space:pre-wrap;overflow-wrap:anywhere} .quality-badge.self-motion-aac256-fallback{font-size:0!important;line-height:0!important;padding:0!important;width:22px!important;height:18px!important;opacity:1!important;display:inline-grid!important;place-items:center!important}.quality-badge.self-motion-aac256-fallback::after{content:"";display:block;width:22px;height:18px;background:url('/cider-assets/aac-256.svg') center/contain no-repeat;grid-area:1/1;pointer-events:none}body.body--light .quality-badge.self-motion-aac256-fallback::after{filter:invert(1)}body.body--light .player-modal .quality-badge.self-motion-aac256-fallback::after{filter:none}.c-metadata.badges-glass .quality-badge.self-motion-aac256-fallback{width:auto!important;padding:0 3px!important}.c-metadata.badges-glass .quality-badge.self-motion-aac256-fallback::after{width:20px;height:16px}`;
  (document.head || document.documentElement).append(style);
}

async function status() {
  const info = trackInfo(), records = await all().catch(() => []);
  return {
    enabled: settings.enabled,
    autoLearn: settings.autoLearn,
    nowPlaying: {
      artist: info.artist,
      album: info.album,
      keys: info.keys
    },
    observed: candidates(info).map(c => ({
      artist: c.artist,
      album: c.album,
      hasVideoElement: !!c.video,
      hasLocalVideo: !!c.customAsset,
      sourceProtocol: c.protocol,
      hasSrcObject: c.hasSrcObject,
      ready: c.ready,
      vid: c.vid,
      keys: c.keys
    })),
    saved: [ ...new Map(records.map(r => [ r.keys?.[0], {
      album: r.album,
      artist: r.artist,
      bytes: r.blob?.size
    } ])).values() ],
    version: "5.6.4",
    staticArtwork: staticArtworkStatus(),
    appleMotion: appleMotionStatus(),
    miniPlayer: miniPlayerStatus(),
    aacBadge: aacBadgeStatus(),
    previewsEnabled: settings.previews,
    backgroundEnabled: settings.nativeAppBackground,
    nativeAppBackground: {
      enabled: settings.nativeAppBackground,
      targets: backgroundTargets().length,
      active: !!nativeOwner,
      mode: "native Cider renderer / artwork frame",
      modes: backgroundModes(),
      fields: nativeOwner ? [ ...nativeOwner.fields.keys() ] : [],
      meshActive: !!nativeOwner?.mesh,
      meshError: nativeMeshError,
      immersiveEnabled: settings.nativeImmersiveBackground,
      pending: !!nativeJob,
      error: nativeFailure
    },
    previewIndexLoaded: previewIndexLoaded,
    previewLimit: settings.previewLimit,
    activePreviews: [ ...mounts.values() ].filter(m => m.kind === "preview").length,
    activeImmersiveRegions: [ ...mounts.values() ].filter(m => m.kind === "immersive").length,
    activeBackgrounds: nativeOwner ? 1 : 0,
    readyPreviews: [ ...mounts.values() ].filter(m => m.kind === "preview" && m.overlay.dataset.ready === "true").length,
    previewCards: previewDiagnostics(),
    renderedAlbumCards: document.querySelectorAll(CARD_SELECTOR).length,
    sourceAvailable: !!(settings.localMotionEnabled && (matchFor(info)?.blob || loaded?.blob || metadataVideo(info)) || officialTrackVideo(info)),
    lastSaved: lastSaved,
    lastError: lastError
  };
}

function showSettings() {
  if (document.querySelector(".self-motion-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "self-motion-dialog";
  const root = document.createElement("div");
  dialog.append(root);
  const close = document.createElement("button");
  close.textContent = "Close settings";
  close.className = "sm5-close";
  close.onclick = () => dialog.close();
  dialog.prepend(close);
  dialog.addEventListener("close", () => dialog.remove(), {
    once: true
  });
  document.body.append(dialog);
  settingsPanel(root);
  dialog.style.cssText = "width:min(900px,94vw);max-width:94vw;max-height:90vh;padding:0;box-sizing:border-box;overflow:auto;border-radius:16px;";
  dialog.showModal();
}

const SETTINGS_TAG = "self-motion-art-settings";

function registerSettings() {
  if (!customElements.get(SETTINGS_TAG)) customElements.define(SETTINGS_TAG, class extends HTMLElement {
    connectedCallback() {
      settingsPanel(this);
    }
  });
}

function setup() {
  if (active) return;
  active = true;
  b53Load();
  v52Start();
  mergedSetup();
  startGhostFix();
  sm552DesktopStart();
  startLyricsCountdown();
  loadStatic();
  registerSettings();
  installStyle();
  installMiniWindowHook();
  const menu = globalThis.__PLUGINSYS__?.Components?.MainMenu;
  if (menu?.addMenuItem) {
    const item = {
      label: "Immersive Self-Uploaded Artwork",
      onClick: showSettings
    };
    const off = menu.addMenuItem(item);
    menuOff.push(typeof off === "function" ? off : () => menu.removeMenuItem?.(item));
  }
  const start = () => {
    if (!active || observer || !document.body) return;
    observer = new MutationObserver(records => {
      const sel = ".artwork,.animated,.album-details,.immersive-artwork,.amac,.mediaitem-card,.ri-shelf-item,.rich-item-grid,.player-modal,.blurmap,.top-blurmap,.mobile-shell-top-blurmap,.blurmap-container,.c-tooltip,.c-tooltip__content";
      if (records.some(r => {
        if (r.target.nodeType === 1 && r.target.closest?.("[data-self-motion-overlay],[data-self-static-artwork]")) return false;
        if (r.type === "attributes") return !!r.target.closest?.(sel);
        if (r.target.closest?.(".c-tooltip__content")) return true;
        return [ ...r.addedNodes, ...r.removedNodes ].some(n => n.nodeType === 1 && (n.matches?.(sel) || n.querySelector?.(sel)));
      })) schedule();
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [ "src", "alt", "vid", "data-item-id", "title" ]
    });
    schedule();
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start, {
    once: true
  });
  timer = setInterval(tick, 850);
  document.addEventListener("scroll", schedule, {
    capture: true,
    passive: true
  });
  window.addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", schedule);
  reloadPreviewIndex();
  window.addEventListener("pagehide", teardown, {
    once: true
  });
  window.__SELF_MOTION_ART__ = {
    uploadedSoundFor: () => undefined,
    watchUploadedSound: () => () => {},
    uploadedSoundTitleCandidate: () => false,
    uploadedSoundTitleTarget: () => null,
    uploadedSoundLoadTrack: async () => null,
    renderSoundMeters: () => {},
    lyricsRecoveryEnabled: () => active && settings.enabled,
    refresh: refresh,
    showSettings: showSettings,
    status: () => ({
      version: "5.6.4",
      active: active,
      lastError: lastError,
      albumBackground: fullAlbumBackgroundStatus()
    })
  };
  console.info(PREFIX, "Ready v5.6.4; Mini Player + album previews + native backgrounds in both views; Apple Music fallback; no video background overlay.");
  tick();
}

function teardown() {
  syncFsr564(false);
  for (const d of miniDocuments()) d.getElementById("sm562Meteora")?.remove();
  clearAlbumBackground();
  b53BoldClear();
  b53Stop();
  v52Stop();
  for (const doc of miniDocuments()) for (const k of [ "intensity", "blur", "glow", "speed" ]) doc.documentElement?.style.removeProperty("--sm51-edm-" + k);
  mergedTeardown();
  window.__persistentGhostFix?.stop();
  window.__lyricsCountdown?.stop();
  sm552DesktopStop();
  restoreV5Media();
  clearLocalPosterJobs();
  localPosterCache.clear();
  orphanStillEpoch++;
  orphanStillJob = null;
  orphanStillAlbums.clear();
  orphanStillAttempts.clear();
  for (const el of [ ...mounts.keys() ]) detach(el);
  stopAssembler();
  officialPosters.clear();
  libraryMotionEpoch++;
  libraryMotionJob = null;
  libraryMotionScannedAt = 0;
  libraryMotionIds.clear();
  officialPlayback.clear();
  libraryEpoch++;
  libraryJob = null;
  libraryLoadedAt = 0;
  libraryRows.clear();
  libraryNames.clear();
  staticProbeEpoch++;
  staticBlobJobs.clear();
  staticBlobPaths.clear();
  staticProbeReport.clear();
  restoreNativeMotion();
  officialQueue.clear();
  clearTimeout(officialRetryTimer);
  officialRetryTimer = null;
  syncAacTooltip(globalThis.document, false);
  syncAacBadge(globalThis.document, null, false);
  active = false;
  for (const el of [ ...staticMounts.keys() ]) staticDetach(el);
  staticIndex.clear();
  staticFailed.clear();
  staticRenderErrors.clear();
  removeMiniWindowHook();
  stopNative();
  nativePoster = null;
  nativeFailedKey = "";
  generation++;
  previewRevision++;
  previewIndexLoaded = false;
  previewIndex.clear();
  previewAliases.clear();
  clearInterval(timer);
  document.removeEventListener("scroll", schedule, true);
  window.removeEventListener("resize", schedule);
  observer?.disconnect();
  observer = null;
  document.removeEventListener("visibilitychange", schedule);
  window.removeEventListener("pagehide", teardown);
  for (const el of [ ...mounts.keys() ]) detach(el);
  mediaURL(null);
  for (const u of previewURLs.values()) URL.revokeObjectURL(u);
  previewURLs.clear();
  for (const off of menuOff.splice(0)) try {
    off();
  } catch {}
  style?.remove();
  document.querySelector(".self-motion-dialog")?.close();
  delete window.__SELF_MOTION_ART__;
}

export default {
  name: "Immersive Self-Uploaded Artwork",
  identifier: ID,
  ce_prefix: "self-motion-art",
  version: "5.6.4",
  author: "Local",
  description: "Artwork, Custom EDM, lyrics countdown and targeted Cider fixes",
  pluginKitVersion: 4,
  SettingsElement: SETTINGS_TAG,
  setup: setup,
  teardown: teardown
};

function startGhostFix() {
  window.__ghostShift?.stop();
  window.__ghostGridFix?.stop();
  window.__ghostAlbumFilter?.stop();
  window.__ciderGhostFix?.stop();
  window.__persistentGhostFix?.stop();
  const blocked = /^(Tyranny of Souls$|Accident of Birth \(2026 Remix\)$|The Chemical Wedding(?:\s*\(|$))/i;
  let backups = new Map;
  let lastCards = [];
  let lastKey = "";
  let lastRoot = null;
  function restore() {
    for (const [el, props] of backups) {
      for (const [p, v, priority] of props) {
        if (v) el.style.setProperty(p, v, priority); else el.style.removeProperty(p);
      }
    }
    backups.clear();
  }
  function change(el, property, value) {
    if (!backups.has(el)) backups.set(el, []);
    backups.get(el).push([ property, el.style.getPropertyValue(property), el.style.getPropertyPriority(property) ]);
    el.style.setProperty(property, value, "important");
  }
  const ghostKey = "local.immersive-motion-artwork.ghostAlbumsEnabled";
  function autoGhost() {
    return false;
  }
  function update() {
    if (localStorage.getItem(ghostKey) === "false") {
      restore();
      lastKey = "";
      lastRoot = null;
      lastCards = [];
      return;
    }
    const root = document.querySelector(".albums-q-page .rich-item-grid");
    if (!root || !root.clientWidth) {
      restore();
      lastRoot = null;
      lastKey = "";
      lastCards = [];
      return;
    }
    const cards = [ ...root.querySelectorAll(".ri-shelf-item") ];
    const titles = cards.map(c => c.querySelector(".item-name")?.textContent.trim() || "");
    const key = JSON.stringify([ localStorage.getItem("cider.autoGhostAlbums"), cards.map(autoGhost), root.clientWidth, root.clientHeight, cards.map(c => c.offsetWidth), titles ]);
    if (root === lastRoot && key === lastKey && cards.length === lastCards.length && cards.every((c, i) => c === lastCards[i])) return;
    restore();
    lastRoot = root;
    lastKey = key;
    lastCards = cards;
    const hidden = cards.filter((c, i) => blocked.test(titles[i]) || autoGhost(c));
    if (!hidden.length) return;
    const wrappers = [ ...root.querySelectorAll(".ri-shelf, .ri-shelf-row") ];
    if (wrappers.some(el => getComputedStyle(el).overflow !== "visible")) return;
    const slots = cards.map(c => c.getBoundingClientRect());
    const visible = cards.filter(c => !hidden.includes(c));
    visible.forEach((card, i) => {
      const from = slots[cards.indexOf(card)];
      const rows = [ ...root.querySelectorAll(".ri-shelf-row") ].map(r => [ ...r.querySelectorAll(".ri-shelf-item") ]).filter(r => r.length);
      const cols = Math.max(...rows.map(r => r.length));
      const ref = rows.find(r => r.length === cols);
      const ri = Math.floor(i / cols);
      const ci = i % cols;
      const count = Math.min(cols, visible.length - ri * cols);
      const a = slots[cards.indexOf(ref[0])];
      const b = slots[cards.indexOf(ref.at(-1))];
      const step = cols > 1 ? (b.left - a.left) / (cols - 1) : a.width;
      const center = (a.left + b.right) / 2;
      const to = {
        left: center + (ci - (count - 1) / 2) * step - from.width / 2,
        top: slots[cards.indexOf(rows[ri][0])].top
      };
      const x = to.left - from.left;
      const y = to.top - from.top;
      if (x || y) {
        change(card, "translate", `${x}px ${y}px`);
      }
    });
    hidden.forEach(card => {
      change(card, "visibility", "hidden");
      change(card, "pointer-events", "none");
    });
  }
  const timer = setInterval(update, 750);
  function resize() {
    lastKey = "";
    update();
  }
  window.addEventListener("resize", resize);
  window.__persistentGhostFix = {
    stop() {
      clearInterval(timer);
      window.removeEventListener("resize", resize);
      restore();
    },
    status() {
      return {
        active: true,
        hidden: lastCards.filter(c => blocked.test(c.querySelector(".item-name")?.textContent.trim() || "")).length
      };
    }
  };
  update();
  console.log("[Ghost Album Fix] Loaded");
}

function startLyricsCountdown() {
  window.__lyricsCountdown?.stop();
  const key = "cider.lyricsCountdown", sel = ".clp-countdown-ext";
  const labels = new Map;
  const syncs = new Map, syncStyle = document.createElement("style");
  syncStyle.textContent = `:is(.clp-main,.lyric-text):has(>.clp-countdown-ext[data-sm557-sync]){display:inline-flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important} :is(.clp-main,.lyric-text):has(>.clp-countdown-ext[data-sm557-sync])>:is(.clp-dots,.lyric-dots){margin-inline:0!important;flex:none!important} .clp-countdown-ext[data-sm557-sync]{position:relative!important;left:auto!important;top:auto!important;display:inline-block!important;align-self:center!important;flex:0 0 5ch!important;inline-size:5ch!important;line-height:1!important;white-space:nowrap!important;letter-spacing:normal!important;text-align:left!important;font-variant-numeric:tabular-nums!important;transform-origin:left center!important;margin-inline-start:var(--sm557-gap,8px)!important;font-size:max(var(--sm557-size,15px),.3em)!important}`;
  (document.head || document.documentElement).append(syncStyle);
  function unbindImmersive(dots) {
    const previous = syncs.get(dots);
    if (previous) {
      previous.observer.disconnect();
      syncs.delete(dots);
    }
  }
  function syncImmersive(dots, label, cfg) {
    label.setAttribute("data-sm557-sync", "");
    label.style.setProperty("--sm557-gap", cfg.gap + "px");
    label.style.setProperty("--sm557-size", cfg.size + "px");
    const prior = syncs.get(dots);
    if (prior?.label === label) return;
    if (prior) unbindImmersive(dots);
    const apply = () => {
      const t = dots.style.transform || "none", o = dots.style.opacity || "1";
      if (label.style.transform !== t) label.style.transform = t;
      if (label.style.opacity !== o) label.style.opacity = o;
    };
    const observer = new MutationObserver(apply);
    observer.observe(dots, {
      attributes: true,
      attributeFilter: [ "style" ]
    });
    syncs.set(dots, {
      label: label,
      observer: observer
    });
    apply();
  }
  function resetImmersive(dots, label) {
    if (!label.hasAttribute("data-sm557-sync")) return;
    unbindImmersive(dots);
    label.removeAttribute("data-sm557-sync");
    label.style.removeProperty("--sm557-gap");
    label.style.removeProperty("--sm557-size");
    label.style.opacity = ".9";
  }
  function clear() {
    for (const dots of syncs.keys()) unbindImmersive(dots);
    for (const label of labels.values()) label.remove();
    labels.clear();
    document.querySelectorAll(sel).forEach(e => e.remove());
  }
  function time() {
    const stores = window.__PLUGINSYS__?.Stores;
    const f = stores?.playbackFacadeStore;
    for (const player of [ f?.player, f, stores?.appleMusicStore ]) {
      for (const t of [ player?.currentPlaybackTime, player?.currentTime, player?.time?.currentTime, player?.playbackTime ]) {
        const n = typeof t === "object" ? t?.value : t;
        if (typeof n === "number" && Number.isFinite(n) && n >= 0) return n;
      }
    }
    return NaN;
  }
  function fallback(dots) {
    const line = dots.closest(".clp-interlude[data-clp-start]");
    if (!line) return 0;
    const now = time(), start = Number(line.dataset.clpStart);
    if (!Number.isFinite(now) || !Number.isFinite(start) || now < start) return 0;
    const actual = sm555GapEnd(start);
    if (Number.isFinite(actual)) return now < actual ? Math.ceil(actual - now) : 0;
    let scope = line.parentElement, lines = [];
    for (let i = 0; scope && i < 5; i++, scope = scope.parentElement) {
      lines = [ ...scope.querySelectorAll(".clp-line[data-clp-start]:not(.clp-interlude)") ];
      if (lines.length) break;
    }
    const next = Math.min(...lines.map(l => Number(l.dataset.clpStart)).filter(t => Number.isFinite(t) && t > start));
    return Number.isFinite(next) && now < next ? Math.ceil(next - now) : 0;
  }
  function update() {
    sm556DesktopTick();
    sm555FocusSettings();
    if (!sm555On(key) && !sm555On(SM555_IMM_KEY)) {
      clear();
      return;
    }
    const wanted = new Set, cfg = countdownConfig();
    for (const dots of document.querySelectorAll(".clp-dots,.lyric-dots")) {
      const immersive = sm555IsImmersive(dots);
      if (!sm555On(immersive ? SM555_IMM_KEY : key)) continue;
      const native = dots.getAttribute("data-sm551-remaining");
      const seconds = native === null ? dots.classList.contains("lyric-dots") ? sm556ClassicRemaining(dots, time()) : fallback(dots) : Number(native);
      if (!Number.isFinite(seconds) || seconds <= 0 || !dots.parentElement) continue;
      wanted.add(dots);
      let label = labels.get(dots);
      if (!label || !label.isConnected) {
        label = document.createElement("span");
        label.className = "clp-countdown-ext";
        label.setAttribute("aria-hidden", "true");
        label.style.cssText = "position:absolute;margin:0;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;color:inherit;opacity:.9;pointer-events:none;align-self:center;";
        dots.after(label);
        labels.set(dots, label);
      }
      if (immersive) {
        syncImmersive(dots, label, cfg);
        const value = Math.ceil(seconds) + " s";
        if (label.textContent !== value) label.textContent = value;
        continue;
      }
      resetImmersive(dots, label);
      label.style.fontSize = cfg.size + "px";
      const g = cfg.gap, dx = dots.offsetLeft, dy = dots.offsetTop, dw = dots.offsetWidth, dh = dots.offsetHeight;
      const positions = {
        right: [ dx + dw + g, dy + dh / 2, "translateY(-50%)" ],
        left: [ dx - g, dy + dh / 2, "translate(-100%,-50%)" ],
        above: [ dx + dw / 2, dy - Math.max(0, g - 3), "translate(-50%,-100%)" ],
        below: [ dx + dw / 2, dy + dh + Math.max(0, g - 3), "translateX(-50%)" ]
      };
      const pos = positions[cfg.position] || positions.right;
      label.style.left = pos[0] + "px";
      label.style.top = pos[1] + "px";
      label.style.transform = pos[2];
      const value = Math.ceil(seconds) + " s";
      if (label.textContent !== value) label.textContent = value;
    }
    for (const [dots, label] of labels) if (!wanted.has(dots) || !dots.isConnected) {
      unbindImmersive(dots);
      label.remove();
      labels.delete(dots);
    }
  }
  const timer = setInterval(() => {
    try {
      update();
    } catch (e) {
      console.debug("[Lyrics Countdown]", e);
    }
  }, 100);
  window.__lyricsCountdown = {
    stop() {
      clearInterval(timer);
      clear();
      syncStyle.remove();
      document.querySelectorAll("[data-sm555-immersive-toggle]").forEach(e => e.remove());
    },
    status() {
      return {
        immersiveEnabled: sm555On(SM555_IMM_KEY),
        enabled: localStorage.getItem(key) !== "false",
        currentTime: time(),
        labels: labels.size
      };
    }
  };
}

const V5_KEY = DB + ".v5", GHOST_KEY = "local.immersive-motion-artwork.ghostAlbumsEnabled", COUNT_KEY = "cider.lyricsCountdown.custom", PROFILES_KEY = "cider.lyricsCountdown.profiles";

const COUNT_DEFAULTS = {
  size: 15,
  opacity: 90,
  color: "#ffffff",
  position: "right",
  format: "seconds",
  gap: 8,
  glow: 0,
  weight: "600",
  fade: 0
};

function readJSON5(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

const v5 = {
  fallback: true,
  smartPause: true,
  localMotionStaticLibrary: !!readJSON5(V5_KEY, {}).localMotionStaticLibrary,
  albums: readJSON5(V5_KEY, {}).albums ?? [],
  priority: "local",
  frame: 0,
  offset: 0
};

if (!Array.isArray(v5.albums)) v5.albums = [];

function saveV5() {
  localStorage.setItem(V5_KEY, JSON.stringify(v5));
  if (!v5.localMotionStaticLibrary) clearLocalPosterJobs();
  schedule();
}

function nativeAlbumInfo(video, playing) {
  if (video.closest(".immersive-artwork,.mp-artwork-crossfade")) return playing;
  const card = video.closest(CARD_SELECTOR);
  if (card) {
    const host = card.querySelector(".shelf-artwork,.artwork,.amac");
    if (host) return cardInfo(host);
  }
  const p = pageResource(video);
  if (p && [ "albums", "library-albums" ].includes(p.type)) return {
    album: p.attributes?.name,
    artist: p.attributes?.artistName,
    keys: keysFor(p.attributes?.name, p.attributes?.artistName, albumIds(p))
  };
  return null;
}

const v5Paused = new Set, v5FallbackImages = new Map;

function restoreV5Image(img, old) {
  if (img.style.getPropertyValue("visibility") === "visible" && img.style.getPropertyPriority("visibility") === "important") {
    if (old[0]) img.style.setProperty("visibility", old[0], old[1]); else img.style.removeProperty("visibility");
  }
}

function restoreV5Media() {
  for (const [i, old] of v5FallbackImages) restoreV5Image(i, old);
  v5FallbackImages.clear();
  for (const v of v5Paused) if (v.isConnected && !hiddenNativeMotion.has(v) && !v.error) v.play().catch(() => {});
  v5Paused.clear();
}

function v5MediaTick() {
  if (!settings.enabled) {
    restoreV5Media();
    return;
  }
  const wanted = new Set, videos = new Set;
  for (const [el, m] of mounts) {
    videos.add(m.video);
    if (v5.fallback && m.failed) wanted.add(el);
  }
  for (const doc of miniDocuments()) for (const v of doc.querySelectorAll("video.animated-artwork-video,.artwork .animated video,.immersive-artwork video,.mp-artwork-crossfade video")) {
    if (v.closest("[data-self-motion-overlay]")) continue;
    videos.add(v);
    if (v5.fallback && v.error) {
      const host = v.closest(".mp-artwork-crossfade,.immersive-artwork,.artwork");
      if (host && !host.querySelector('[data-self-motion-overlay][data-ready="true"]')) wanted.add(host);
    }
  }
  const images = new Set;
  for (const host of wanted) {
    if (host.closest(".square-artwork") && localStorage.getItem("cider.miniArtworkFix") === "false") continue;
    for (const img of host.querySelectorAll("img")) {
      if (!img.complete || !img.naturalWidth || img.closest("[data-self-motion-overlay]") || img.matches(".square-veil-image")) continue;
      images.add(img);
      if (!v5FallbackImages.has(img) && img.ownerDocument.defaultView.getComputedStyle(img).visibility === "hidden") {
        v5FallbackImages.set(img, [ img.style.getPropertyValue("visibility"), img.style.getPropertyPriority("visibility") ]);
        img.style.setProperty("visibility", "visible", "important");
      }
    }
  }
  for (const [img, old] of v5FallbackImages) if (!images.has(img)) {
    restoreV5Image(img, old);
    v5FallbackImages.delete(img);
  }
  for (const v of videos) {
    const host = v.closest("[data-self-motion-overlay]")?.parentElement ?? v.closest(".artwork,.immersive-artwork,.mp-artwork-crossfade") ?? v;
    const shouldPause = !miniHostVisible(host) && !hiddenNativeMotion.has(v);
    if (shouldPause) {
      if (!v.paused) {
        v5Paused.add(v);
        v.pause();
      }
    } else if (v5Paused.delete(v) && !hiddenNativeMotion.has(v) && !v.error && v.isConnected) v.play().catch(() => {});
  }
  for (const v of v5Paused) if (!videos.has(v)) v5Paused.delete(v);
}

function profileFor(dots) {
  return dots.closest('.player-modal,.immersive-layer,[sfc-name="ImmersiveSingLyrics"],[sfc-name="ImmersiveSingAlong"],.immersive-artwork') ? "immersive" : "sidebar";
}

function countdownConfig() {
  const old = readJSON5(COUNT_KEY, {});
  return {
    ...COUNT_DEFAULTS,
    size: Math.max(8, Math.min(48, Number(old.size) || 15)),
    gap: Math.max(0, Math.min(40, Number(old.gap ?? 8) || 0)),
    position: [ "right", "left", "above", "below" ].includes(old.position) ? old.position : "right",
    color: "inherit",
    weight: "600",
    opacity: 90,
    glow: 0,
    fade: 0,
    format: "seconds"
  };
}

const localPosterCache = new Map, localPosterJobs = new Map;

function libraryAlbumHost(host) {
  const card = host?.closest?.(CARD_SELECTOR);
  return !!card && !card.closest(".player-modal,.immersive-layer,.mp-artwork-crossfade") && !!(card.closest('.albums-q-page,.albums-page,[sfc-name="LibraryAlbums"]') || card.matches('.mediaitem-card[item-type="library-albums"]'));
}

function localLibrarySource(info, host) {
  if (!settings.enabled || !v5.localMotionStaticLibrary || !info?.keys?.length || !libraryAlbumHost(host)) return null;
  const registered = registryArtwork(info, 600);
  if (registered?.motion) return {
    key: registered.motion,
    url: new URL(registered.motion, host.ownerDocument.location.href).href,
    poster: registered.poster
  };
  const record = matchFor(info);
  if (record?.blob instanceof Blob) return {
    key: "cached:" + recordIdentity(record),
    blob: record.blob
  };
  const direct = nativeAssetURL(directCardVideo(info));
  return direct ? {
    key: direct,
    url: direct
  } : null;
}

function clearLocalPosterJobs() {
  for (const job of localPosterJobs.values()) {
    job.cancel();
  }
  localPosterJobs.clear();
}

function localLibraryPoster(info, host) {
  const source = localLibrarySource(info, host);
  if (!source) return null;
  if (!v5.frame && source.poster && !(staticFailed.get(source.poster) > Date.now())) return source.poster;
  const cached = localPosterCache.get(source.key);
  if (cached?.poster) return cached.poster;
  if (cached?.retryAt > Date.now() || localPosterJobs.has(source.key) || localPosterJobs.size >= 2 || !inViewport(host)) return null;
  let owned = null, job;
  try {
    const url = source.blob ? owned = URL.createObjectURL(source.blob) : source.url;
    job = makePoster(url, v5.frame || null);
  } catch {
    if (owned) URL.revokeObjectURL(owned);
    return null;
  }
  localPosterJobs.set(source.key, job);
  job.promise.then(result => {
    if (localPosterJobs.get(source.key) !== job || !active || !v5.localMotionStaticLibrary) return;
    localPosterCache.set(source.key, {
      poster: result.poster
    });
    while (localPosterCache.size > 64) localPosterCache.delete(localPosterCache.keys().next().value);
  }).catch(() => {
    if (localPosterJobs.get(source.key) === job) {
      localPosterCache.set(source.key, {
        retryAt: Date.now() + 3e5
      });
      while (localPosterCache.size > 64) localPosterCache.delete(localPosterCache.keys().next().value);
    }
  }).finally(() => {
    if (owned) URL.revokeObjectURL(owned);
    if (localPosterJobs.get(source.key) === job) localPosterJobs.delete(source.key);
    schedule();
  });
  return null;
}

const MERGE_EDM = "local.custom-edm.enabled", MERGE_METEORA = "local.meteora-artwork-fix.enabled", MERGE_VIEWPORT = "local.viewport-menus.enabled";

const mergedErrors = {};

const mergedEnabled = k => {
  try {
    return localStorage.getItem(k) !== "false";
  } catch {
    return true;
  }
};

const mergedSet = (k, v) => localStorage.setItem(k, String(!!v));

const mergedEDM = (() => {
  const css = '[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic { filter: drop-shadow(0px 10px 20px rgb(0 0 0 / 30%)); }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric_fade-enter-active { transition: opacity 0.5s var(--ease_smoothEase), transform 0.5s var(--ease_smoothEase), filter 0.2s var(--ease_smoothEase) !important; }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric_fade-leave-active { transition: opacity 0.3s var(--ease_smoothEase), transform calc(var(--lyric-duration) / 3) var(--ease_smoothEase), filter 0.5s var(--ease_smoothEase) !important; }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric_fade-enter-from { opacity: 0; transform: translateY(50%) perspective(500px) translateZ(-100px) translateX(calc(10% * var(--util-mod-2))) rotateX(20deg) !important; filter: blur(15px) brightness(1.5); }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric_fade-leave-to { opacity: 0; transform: translateY(-30%) perspective(500px) translateZ(-300px) rotateX(-20deg) scale(0.8) !important; filter: blur(20px) brightness(0.5); }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line.has-syllables { position: relative; --defaultColor: rgb(180 180 180 / 90%); --progressColor: rgb(255 255 255 / 100%); color: var(--defaultColor); }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line.has-syllables::after { content: none !important; display: none !important; }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line { animation: edm-breathe var(--lyric-duration) 1 var(--ease_smoothEase) forwards; }\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line-container[util-mod-2="true"] .lyric-line { animation: edm-breathe2 var(--lyric-duration) 1 var(--ease_smoothEase) forwards; }\n@keyframes edm-breathe { 0% { transform: perspective(200px) skewY(-1deg) translateZ(-30px) scale(0.95); filter: hue-rotate(0deg); } 50% { transform: perspective(200px) skewY(0.5deg) translateZ(10px) scale(1.05); filter: hue-rotate(180deg); } 100% { transform: perspective(200px) skewY(0deg) translateZ(0px) scale(1); filter: hue-rotate(360deg); } }\n@keyframes edm-breathe2 { 0% { transform: perspective(200px) skewY(1deg) translateZ(-30px) scale(0.95); filter: hue-rotate(0deg); } 50% { transform: perspective(200px) skewY(-0.5deg) translateZ(10px) scale(1.05); filter: hue-rotate(-180deg); } 100% { transform: perspective(200px) skewY(0deg) translateZ(0px) scale(1); filter: hue-rotate(-360deg); } }';
  const ID = "local.custom-edm";
  const KEY = ID + ".enabled";
  const RECOVERY = ID + ".engineRecovery";
  const ROOT = '[sfc-name="ImmersiveSingLyrics"].lyricView';
  const STYLE = "custom-edm-plugin-css";
  const PANEL = ".sing-options-panel";
  const styles = new Map;
  let enabled = true, previous = null, scheduled = false, running = false;
  let lastError = null, observer, timer, cfg;
  const menu = [];
  function read(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  }
  function write(k, v) {
    try {
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch {}
  }
  function tree() {
    return cfg.getRef();
  }
  function documents() {
    const result = [ document ];
    for (const frame of document.querySelectorAll("iframe")) {
      try {
        if (frame.contentDocument?.body) result.push(frame.contentDocument);
      } catch {}
    }
    return result;
  }
  function save() {
    try {
      Promise.resolve(cfg.saveConfig()).catch(e => console.warn("[Custom EDM] save", e));
    } catch (e) {
      console.warn("[Custom EDM] save", e);
    }
  }
  function repairLegacyStyle() {
    const conf = tree()?.components?.ImmersiveSingAlong;
    if (conf?.MotionStyle === "custom-edm") {
      conf.MotionStyle = "default";
      save();
    }
  }
  function restoreEngine() {
    if (previous === null) return;
    const lyrics = tree()?.lyrics;
    if (lyrics?.singEngine === "classic") lyrics.singEngine = previous;
    previous = null;
    write(RECOVERY, null);
  }
  function useClassic() {
    const lyrics = tree()?.lyrics;
    if (!lyrics || typeof lyrics.singEngine !== "string") return;
    if (previous === null && lyrics.singEngine !== "classic") {
      previous = lyrics.singEngine;
      write(RECOVERY, previous);
      lyrics.singEngine = "classic";
    }
  }
  function addStyle(doc) {
    let node = styles.get(doc);
    if (!node || !node.isConnected) {
      node = doc.createElement("style");
      node.id = STYLE;
      node.textContent = css.replaceAll("blur(15px)", "blur(calc(15px * var(--sm51-edm-blur,1)))").replaceAll("blur(20px)", "blur(calc(20px * var(--sm51-edm-blur,1)))").replaceAll("hue-rotate(180deg)", "hue-rotate(calc(180deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(-180deg)", "hue-rotate(calc(-180deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(360deg)", "hue-rotate(calc(360deg * var(--sm51-edm-intensity,1)))").replaceAll("hue-rotate(-360deg)", "hue-rotate(calc(-360deg * var(--sm51-edm-intensity,1)))").replaceAll("edm-breathe var(--lyric-duration)", "edm-breathe calc(var(--lyric-duration) / var(--sm51-edm-speed,1))").replaceAll("edm-breathe2 var(--lyric-duration)", "edm-breathe2 calc(var(--lyric-duration) / var(--sm51-edm-speed,1))") + `\n[sfc-name="ImmersiveSingLyrics"][data-custom-edm-plugin="active"].lyricView.classic .lyric-line.has-syllables {text-shadow:0 0 var(--sm51-edm-glow,0px) currentColor;}`;
      (doc.head || doc.documentElement).append(node);
      styles.set(doc, node);
    }
  }
  function clearRoot(root) {
    root.removeAttribute("data-custom-edm-plugin");
  }
  function panelButton(doc, panel) {
    let row = panel.querySelector("[data-custom-edm-control]");
    if (!row) {
      row = doc.createElement("div");
      row.dataset.customEdmControl = "1";
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 24px;margin:6px 12px;border-top:1px solid rgba(255,255,255,.13)";
      const label = doc.createElement("div");
      const title = doc.createElement("div");
      title.textContent = "Custom EDM";
      title.style.fontWeight = "600";
      const note = doc.createElement("div");
      note.textContent = "Custom lyrics animation (plugin)";
      note.style.cssText = "font-size:12px;opacity:.65";
      label.append(title, note);
      const button = doc.createElement("button");
      button.type = "button";
      button.style.cssText = "color:inherit;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:7px 14px;cursor:pointer";
      button.addEventListener("click", () => setEnabled(!enabled));
      row.append(label, button);
      panel.append(row);
    }
    const button = row.querySelector("button");
    const text = enabled ? "On" : "Off";
    if (button.textContent !== text) button.textContent = text;
    button.setAttribute("aria-pressed", String(enabled));
  }
  function sync() {
    if (!running) return;
    try {
      const docs = documents();
      const roots = docs.flatMap(d => Array.from(d.querySelectorAll(ROOT)));
      if (enabled && roots.length) useClassic(); else restoreEngine();
      for (const doc of docs) {
        for (const panel of doc.querySelectorAll(PANEL)) panelButton(doc, panel);
        if (enabled && doc.querySelector(ROOT)) addStyle(doc); else {
          styles.get(doc)?.remove();
          styles.delete(doc);
        }
        for (const root of doc.querySelectorAll(ROOT)) {
          if (enabled && root.classList.contains("classic")) {
            if (root.getAttribute("data-custom-edm-plugin") !== "active") root.setAttribute("data-custom-edm-plugin", "active");
          } else if (root.hasAttribute("data-custom-edm-plugin")) clearRoot(root);
        }
      }
      lastError = null;
    } catch (e) {
      lastError = String(e);
      console.warn("[Custom EDM]", e);
    }
  }
  function schedule() {
    if (scheduled || !running) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      sync();
    });
  }
  function setEnabled(value) {
    enabled = !!value;
    write(KEY, String(enabled));
    sync();
    return status();
  }
  function status() {
    const doc = documents().find(d => d.querySelector(ROOT)) || document;
    const view = doc.querySelector(ROOT), line = view?.querySelector(".lyric-line.active") || view?.querySelector(".lyric-line");
    const cs = line ? doc.defaultView.getComputedStyle(line) : null;
    return {
      loaded: running,
      enabled: enabled,
      focusView: !!view,
      classicRenderer: !!view?.classList.contains("classic"),
      stylesheet: !!doc.getElementById(STYLE),
      engine: tree()?.lyrics?.singEngine,
      nativeMotionStyle: tree()?.components?.ImmersiveSingAlong?.MotionStyle,
      animation: cs?.animationName ?? null,
      duration: cs?.animationDuration ?? null,
      karaokeProgress: cs?.getPropertyValue("--lyric-duration-completion-rate")?.trim() || null,
      wordByWord: !!view?.querySelector(".lyric-word"),
      nativeWordCount: view?.querySelectorAll(".lyric-word").length ?? 0,
      duplicateOverlay: line ? doc.defaultView.getComputedStyle(line, "::after").content : null,
      error: lastError
    };
  }
  function stop() {
    running = false;
    observer?.disconnect();
    clearInterval(timer);
    restoreEngine();
    for (const d of documents()) {
      for (const root of d.querySelectorAll(ROOT + "[data-custom-edm-plugin]")) clearRoot(root);
      for (const row of d.querySelectorAll("[data-custom-edm-control]")) row.remove();
    }
    for (const style of styles.values()) style.remove();
    styles.clear();
    for (const remove of menu.splice(0)) remove();
    window.removeEventListener("pagehide", stop);
    delete window.CustomEDM;
  }
  const module = {
    name: "Custom EDM",
    identifier: ID,
    version: "1.0.1",
    author: "Local",
    description: "Custom immersive lyrics animation",
    pluginKitVersion: "4",
    setup() {
      if (window.CustomEDM?.stop) window.CustomEDM.stop();
      cfg = window.CiderApp?.config;
      if (typeof cfg?.getRef !== "function") throw new Error("Unsupported Cider config API");
      enabled = read(KEY) !== "false";
      const recover = read(RECOVERY);
      if (recover && tree()?.lyrics?.singEngine === "classic") tree().lyrics.singEngine = recover;
      write(RECOVERY, null);
      repairLegacyStyle();
      running = true;
      const api = window.__PLUGINSYS__?.Components;
      for (const name of [ "ImmersiveMenu" ]) {
        const target = api?.[name];
        if (!target?.addMenuItem) continue;
        const item = {
          label: "Custom EDM – toggle",
          onClick: () => setEnabled(!enabled)
        };
        const remove = target.addMenuItem(item);
        menu.push(typeof remove === "function" ? remove : () => target.removeMenuItem?.(item));
      }
      observer = new MutationObserver(schedule);
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: [ "class" ],
        characterData: true
      });
      timer = setInterval(schedule, 500);
      window.addEventListener("pagehide", stop, {
        once: true
      });
      window.CustomEDM = {
        status: status,
        enable: () => setEnabled(true),
        disable: () => setEnabled(false),
        stop: stop
      };
      sync();
      console.info("[Custom EDM] Plugin loaded. Use CustomEDM.status() to verify.");
    }
  };
  return {
    setup: () => module.setup(),
    stop: stop,
    status: status,
    setEnabled: setEnabled
  };
})();

const fsr564 = new Map;

function syncFsr564(on) {
  const hosts = new Set(on ? document.querySelectorAll(".immersive-artwork .immersive-artwork-fsr.rendered:has(canvas.fsr-canvas)") : []);
  for (const [h, i] of fsr564) if (!hosts.has(h) || i.parentNode !== h) {
    i.remove();
    if (i.fixed564 && h.style.position === "relative") h.style.position = i.old564;
    fsr564.delete(h);
  }
  for (const h of hosts) {
    if (fsr564.has(h)) continue;
    const i = new Image;
    i.alt = "";
    i.style.cssText = "position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;z-index:10!important;pointer-events:none!important;border-radius:inherit!important;opacity:0!important";
    i.onload = () => i.style.setProperty("opacity", "1", "important");
    i.old564 = h.style.position;
    i.fixed564 = getComputedStyle(h).position === "static";
    if (i.fixed564) h.style.position = "relative";
    fsr564.set(h, i);
    h.appendChild(i);
    i.src = m564URL;
  }
}

const m564URL = "http://127.0.0.1:10767/plugins/local.immersive-motion-artwork/assets/Meteora-Square.jpg?v=564";

function isM564(a, r) {
  return norm(a) === "meteora (20th anniversary edition)" && norm(r || trackInfo().artist).includes("linkin park");
}

const mergedMeteora = (() => {
  let stopped = false, runtimeStarted = false;
  const runtimeObservers = [], runtimeCleanup = [];
  let hideStyle = null;
  const trackObserver = fn => {
    const o = new MutationObserver(fn);
    runtimeObservers.push(o);
    return o;
  };
  const BASE = "https://is1-ssl.mzstatic.com/image/thumb/";
  const OLD = "Music211/v4/fb/08/42/fb0842b6-da12-f856-2bc7-fe8029dc80c2/093624856634.jpg";
  const NEW = "Video126/v4/c0/fb/8a/c0fb8ae5-df9f-303a-d5f6-509426bda11d/Joba261dc7b-4039-4c7f-9093-26960f0a4aad-143978922-PreviewImage_preview_image_nonvideo_sdr-Time1675288840199.png";
  const NEW_URL = BASE + NEW + "/1000x1000bb.png";
  const TALL = "Video116/v4/7a/ef/0e/7aef0e3a-7236-3f75-a64c-a61da5c52dd3/Job8099c899-4895-47d0-b145-3b531256018d-143978865-PreviewImage_preview_image_nonvideo_sdr-Time1675288771168.png";
  const TALL_URL = BASE + TALL + "/1200x1600bb.png";
  const WIN_SQ_URL = BASE + NEW + "/600x600sr.png";
  const WIN_TALL_URL = BASE + NEW + "/840x1120bf.jpeg?l=en-GB";
  const heroMode = () => "local-square";
  const heroUrl = () => "http://127.0.0.1:10767/plugins/local.immersive-motion-artwork/assets/Meteora-Square.jpg";
  const TALL_RATIO = 1.15;
  const Bcol = {
    bgColor: "#010a09",
    textColor1: "#72d1ea",
    textColor2: "#13b7d4",
    textColor3: "#5ba9bd",
    textColor4: "#1094ab"
  };
  const KEY = "meteoraFixRefs";
  const LIMIT = 30;
  let debug = false;
  let refA = null, blobB = null, blobTall = null, extra = [];
  let playerBad = false;
  let sessionBad = null;
  const mine = new Set, seen = new Map;
  const log = (...a) => console.log("[meteora-fix]", ...a);
  const fixStr = s => s.split(OLD).join(NEW);
  const hasOld = s => typeof s === "string" && s.includes(OLD);
  try {
    extra = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (e) {
    extra = [];
  }
  const saveExtra = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(extra));
    } catch (e) {}
  };
  const fp = async src => {
    const i = new Image;
    i.src = src;
    await i.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 16;
    const x = c.getContext("2d");
    x.drawImage(i, 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data, v = [];
    for (let k = 0; k < d.length; k += 4) v.push((d[k] + d[k + 1] + d[k + 2]) / 3);
    return v;
  };
  const dist = (v, r) => v.reduce((a, x, k) => a + Math.abs(x - r[k]), 0) / v.length;
  const minDist = v => Math.min(dist(v, refA), ...extra.map(r => dist(v, r)));
  const distOf = async s => {
    let d = seen.get(s);
    if (d === undefined) {
      if (!refA) return 999;
      try {
        d = minDist(await fp(s));
      } catch (e) {
        d = 999;
      }
      seen.set(s, d);
    }
    return d;
  };
  const isBad = async s => await distOf(s) < LIMIT;
  const isTall = el => {
    try {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height / r.width > TALL_RATIO;
    } catch (e) {
      return false;
    }
  };
  const freshBlob = el => {
    const u = URL.createObjectURL(blobTall && el && isTall(el) ? blobTall : blobB);
    mine.add(u);
    return u;
  };
  const patchArtworkList = list => (list || []).map(a => ({
    ...a,
    src: hasOld(a.src) ? fixStr(a.src) : a.src
  }));
  function hookMediaSession() {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    const Orig = MediaMetadata;
    try {
      window.MediaMetadata = class extends Orig {
        constructor(init) {
          if (init && Array.isArray(init.artwork) && init.artwork.some(a => hasOld(a.src))) {
            init = {
              ...init,
              artwork: patchArtworkList(init.artwork)
            };
            if (debug) log("MediaMetadata patched");
          }
          super(init);
        }
      };
    } catch (e) {}
    const wrappedMetadata = window.MediaMetadata;
    runtimeCleanup.push(() => {
      if (window.MediaMetadata === wrappedMetadata) window.MediaMetadata = Orig;
    });
    const desc = Object.getOwnPropertyDescriptor(MediaSession.prototype, "metadata");
    if (!desc || !desc.set) return;
    Object.defineProperty(MediaSession.prototype, "metadata", {
      configurable: true,
      enumerable: desc.enumerable,
      get() {
        return desc.get.call(this);
      },
      set(m) {
        const self = this;
        if (m && isM564(m.album, m.artist)) {
          m = new Orig({
            title: m.title,
            artist: m.artist,
            album: m.album,
            artwork: [ {
              src: m564URL,
              type: "image/jpeg"
            } ]
          });
          sessionBad = false;
        } else if (m && m.artwork && m.artwork.length) {
          const srcs = m.artwork.map(a => a.src);
          if (srcs.some(hasOld)) {
            m = new Orig({
              title: m.title,
              artist: m.artist,
              album: m.album,
              artwork: patchArtworkList(m.artwork)
            });
            sessionBad = true;
            syncColors();
            if (debug) log("mediaSession artwork patched (url)");
          } else {
            sessionBad = false;
            const blobSrc = srcs.find(s => typeof s === "string" && s.startsWith("blob:") && !mine.has(s));
            if (blobSrc) {
              const meta = m;
              isBad(blobSrc).then(bad => {
                if (stopped || !bad || desc.get.call(self) !== meta) return;
                sessionBad = true;
                syncColors();
                desc.set.call(self, new Orig({
                  title: meta.title,
                  artist: meta.artist,
                  album: meta.album,
                  artwork: [ {
                    src: WIN_SQ_URL,
                    sizes: "600x600",
                    type: "image/png"
                  } ]
                }));
                if (debug) log("mediaSession artwork patched (blob)");
              });
            }
            syncColors();
          }
        }
        desc.set.call(this, m);
      }
    });
    const wrappedDesc = Object.getOwnPropertyDescriptor(MediaSession.prototype, "metadata");
    runtimeCleanup.push(() => {
      if (Object.getOwnPropertyDescriptor(MediaSession.prototype, "metadata")?.set === wrappedDesc?.set) Object.defineProperty(MediaSession.prototype, "metadata", desc);
    });
  }
  function patchNowPlaying(obj) {
    if (obj?.t !== "ps.nowPlaying") return false;
    const str = typeof obj.v === "string";
    let v = str ? JSON.parse(obj.v) : obj.v;
    if (!v || !isM564(v.Album || v.album || v.albumName, v.AlbumArtist || v.Artist || v.artist)) return false;
    v = {
      ...v,
      Artwork: m564URL
    };
    delete v.HeroArtwork;
    delete v.heroArtwork;
    if ("artwork" in v) v.artwork = m564URL;
    obj.v = str ? JSON.stringify(v) : v;
    console.info("[Meteora] Desktop", v.Artwork);
    return true;
  }
  function hookWebViewHost() {
    const wv = window.chrome && window.chrome.webview;
    if (!wv) return;
    const patchMsg = msg => {
      try {
        const isStr = typeof msg === "string";
        const s = isStr ? msg : msg && typeof msg === "object" ? JSON.stringify(msg) : null;
        if (s === null) return msg;
        if (debug && /artwork|mzstatic/i.test(s)) log("host msg:", s.slice(0, 1500));
        let obj = null;
        try {
          obj = JSON.parse(s);
        } catch (e) {}
        if (obj && typeof obj === "object" && patchNowPlaying(obj)) return isStr ? JSON.stringify(obj) : obj;
        if (hasOld(s)) {
          if (debug) log("host msg patched");
          return isStr ? fixStr(s) : JSON.parse(fixStr(s));
        }
      } catch (e) {}
      return msg;
    };
    for (const fn of [ "postMessage", "postMessageWithAdditionalObjects" ]) {
      const orig = wv[fn];
      if (typeof orig !== "function") continue;
      const wrapped = function(msg, ...rest) {
        return orig.call(this, patchMsg(msg), ...rest);
      };
      try {
        wv[fn] = wrapped;
      } catch (e) {}
      if (wv[fn] !== wrapped) {
        try {
          Object.defineProperty(wv, fn, {
            value: wrapped,
            configurable: true,
            writable: true
          });
        } catch (e) {}
      }
      runtimeCleanup.push(() => {
        if (wv[fn] === wrapped) {
          try {
            wv[fn] = orig;
          } catch {}
          if (wv[fn] === wrapped) try {
            Object.defineProperty(wv, fn, {
              value: orig,
              configurable: true,
              writable: true
            });
          } catch {}
        }
      });
    }
  }
  function syncColors() {
    const bad = sessionBad === null ? playerBad : sessionBad || playerBad;
    if (!bad) return;
    document.querySelectorAll('[style*="--nowPlaying-bgColor"]').forEach(el => {
      for (const k in Bcol) {
        if (el.style.getPropertyValue("--nowPlaying-" + k).trim().toLowerCase() !== Bcol[k]) el.style.setProperty("--nowPlaying-" + k, Bcol[k]);
      }
    });
  }
  const URL_RE = /url\((['"]?)(.*?)\1\)/g;
  async function checkImg(img) {
    if (stopped || img.matches("[data-self-static-artwork]") || img.closest("[data-self-motion-overlay]")) return;
    const s = img.src;
    if (!s.startsWith("blob:")) return;
    if (img.dataset.mfx === s) return;
    const inPlayer = !!img.closest(".player-artwork, [class*='mini'] [class*='artwork'], [class*='artwork'][class*='mini']");
    if (mine.has(s)) {
      img.dataset.mfx = s;
      if (inPlayer) {
        playerBad = true;
        syncColors();
      }
      return;
    }
    const bad = await isBad(s);
    if (stopped || img.src !== s) return;
    if (inPlayer) {
      playerBad = bad;
      syncColors();
    }
    if (bad) {
      const u = freshBlob(img);
      img.dataset.mfx = u;
      img.src = u;
    } else img.dataset.mfx = s;
  }
  function quickFix(el) {
    for (const a of [ "src", "srcset", "style" ]) {
      const v = el.getAttribute(a);
      if (hasOld(v)) el.setAttribute(a, fixStr(v));
    }
  }
  function quickScan(root) {
    if (root.nodeType !== 1) return;
    quickFix(root);
    root.querySelectorAll("img, source, [style]").forEach(quickFix);
  }
  function handleImg(img) {
    quickFix(img);
    if (img.dataset.mfx && img.dataset.mfx !== img.src) delete img.dataset.mfx;
    checkImg(img);
  }
  async function checkStyle(el, retry = true) {
    const st = el.getAttribute("style");
    if (!st || !st.includes("blob:")) return;
    const blobs = [ ...st.matchAll(URL_RE) ].map(m => m[2]).filter(u => u.startsWith("blob:") && !mine.has(u));
    if (!blobs.length) return;
    let out = st, changed = false;
    for (const u of blobs) {
      if (await isBad(u)) {
        out = out.split(u).join(freshBlob(el));
        changed = true;
      }
    }
    if (stopped || !changed) return;
    if (el.getAttribute("style") === st) el.setAttribute("style", out); else if (retry) checkStyle(el, false);
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    quickScan(root);
    if (root.tagName === "IMG") handleImg(root); else root.querySelectorAll("img").forEach(handleImg);
    if (root.hasAttribute("style")) checkStyle(root);
    root.querySelectorAll("[style]").forEach(el => checkStyle(el));
  }
  async function start() {
    if (stopped || runtimeStarted || window.__meteoraFix) return;
    runtimeStarted = true;
    window.__meteoraFix = true;
    const style = hideStyle = document.createElement("style");
    style.textContent = 'img[src^="blob:"]:not([data-mfx]):not(.square-artwork img):not([data-self-static-artwork]):not([data-self-motion-overlay] img){visibility:hidden !important}';
    (document.head || document.documentElement).appendChild(style);
    trackObserver(syncColors).observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: [ "style" ]
    });
    trackObserver(recs => {
      for (const r of recs) {
        if (r.type === "attributes") quickFix(r.target); else for (const n of r.addedNodes) quickScan(n);
      }
    }).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [ "src", "srcset", "style" ]
    });
    quickScan(document.body);
    const getBlob = async u => {
      const r = await fetch(u);
      if (!r.ok) throw r.status;
      return r.blob();
    };
    for (let tries = 0; !stopped; tries++) {
      try {
        const a = URL.createObjectURL(await getBlob(BASE + OLD + "/64x64bb.jpg"));
        refA = await fp(a);
        URL.revokeObjectURL(a);
        blobB = await getBlob(NEW_URL);
        try {
          blobTall = await getBlob(TALL_URL);
        } catch (e) {
          blobTall = null;
          console.warn("[meteora-fix] tall artwork not loaded, using square", e);
        }
        break;
      } catch (e) {
        if (tries >= 10) {
          style.remove();
          console.warn("[meteora-fix] download failed, image swap disabled", e);
          return;
        }
        await new Promise(r => setTimeout(r, 3e3));
      }
    }
    if (stopped) return;
    trackObserver(recs => {
      for (const r of recs) {
        if (r.type === "attributes") {
          if (r.target.tagName === "IMG") handleImg(r.target); else if (r.attributeName === "style") checkStyle(r.target);
          continue;
        }
        for (const n of r.addedNodes) scan(n);
      }
    }).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [ "src", "srcset", "style" ]
    });
    const recheckAll = () => {
      seen.clear();
      document.querySelectorAll('img[src^="blob:"]').forEach(img => {
        if (!mine.has(img.src)) delete img.dataset.mfx;
        checkImg(img);
      });
      document.querySelectorAll("[style]").forEach(el => checkStyle(el));
    };
    const learnClick = async e => {
      if (!(e.altKey && e.shiftKey)) return;
      const q = "img[src^='blob:']";
      const tg = e.target;
      const img = tg.tagName === "IMG" ? tg : tg.querySelector?.(q) || tg.parentElement?.querySelector?.(q);
      if (!img || !img.src.startsWith("blob:") || mine.has(img.src)) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        extra.push(await fp(img.src));
        saveExtra();
        recheckAll();
        log("new reference saved (" + extra.length + ")");
      } catch (err) {
        console.warn("[meteora-fix] could not read image", err);
      }
    };
    document.addEventListener("click", learnClick, true);
    runtimeCleanup.push(() => document.removeEventListener("click", learnClick, true));
    window.meteoraFixReset = () => {
      extra = [];
      saveExtra();
      log("learned references cleared, restart Cider");
    };
    scan(document.body);
    log("running, learned refs: " + extra.length + ", hero: " + heroMode() + ", mediaSession: " + ("mediaSession" in navigator) + ", webview host: " + !!(window.chrome && window.chrome.webview));
  }
  function boot() {
    stopped = false;
    if (window.__meteoraHooks !== true) {
      window.__meteoraHooks = true;
      window.meteoraFixDebug = (on = true) => {
        debug = !!on;
        log("debug " + (debug ? "on" : "off"));
      };
      window.meteoraFixHero = () => heroUrl();
      try {
        hookMediaSession();
      } catch (e) {
        console.warn("[meteora-fix] mediaSession hook failed", e);
      }
      try {
        hookWebViewHost();
      } catch (e) {
        console.warn("[meteora-fix] webview hook failed", e);
      }
    }
    if (document.body) start(); else {
      document.addEventListener("DOMContentLoaded", start, {
        once: true
      });
      runtimeCleanup.push(() => document.removeEventListener("DOMContentLoaded", start));
    }
  }
  const meta = {
    name: "Meteora Artwork Fix",
    identifier: "local.meteora-artwork-fix",
    description: "Replaces the wrong Meteora (20th Anniversary Edition) artwork everywhere, incl. miniplayer and Windows media flyout.",
    version: "1.8.0",
    author: "Maty",
    repo: "https://github.com/",
    ce_prefix: "mtrfix4k8q2x7m1z9c3r5t6w",
    pluginKitVersion: "4.0.0",
    setup() {
      boot();
      log("setup called");
    }
  };
  const plugin = {
    ...meta,
    plugin: meta
  };
  function stop() {
    stopped = true;
    runtimeStarted = false;
    for (const o of runtimeObservers.splice(0)) o.disconnect();
    for (const fn of runtimeCleanup.splice(0).reverse()) try {
      fn();
    } catch {}
    hideStyle?.remove();
    hideStyle = null;
    window.__miniArtworkSwitch?.stop();
    delete window.__miniArtworkSwitch;
    delete window.__meteoraFix;
    delete window.__meteoraHooks;
    delete window.meteoraFixDebug;
    delete window.meteoraFixHero;
    delete window.meteoraFixReset;
  }
  function startModule() {
    boot();
    (() => {
      window.__miniArtworkSwitch?.stop();
      function sync() {
        let s = document.getElementById("cider-mini-toggle-off");
        if (document.querySelector(".square-artwork") && localStorage.getItem("cider.miniArtworkFix") === "false") {
          if (!s) {
            s = document.createElement("style");
            s.id = "cider-mini-toggle-off";
            s.textContent = '.square-artwork img[src^="blob:"]:not([data-mfx]):not([data-self-static-artwork]):not([data-self-motion-overlay] img){visibility:hidden!important}';
            document.head.appendChild(s);
          }
        } else {
          s?.remove();
        }
      }
      const timer = setInterval(sync, 500);
      window.addEventListener("storage", sync);
      window.__miniArtworkSwitch = {
        stop() {
          clearInterval(timer);
          window.removeEventListener("storage", sync);
          document.getElementById("cider-mini-toggle-off")?.remove();
        }
      };
      sync();
    })();
  }
  return {
    start: startModule,
    stop: stop,
    status: () => ({
      running: runtimeStarted,
      hero: heroMode(),
      learnedReferences: extra.length,
      referenceReady: !!refA
    }),
    hero: mode => window.meteoraFixHero?.(mode),
    reset: () => window.meteoraFixReset?.()
  };
})();

let mergedMeteoraStarted = false, mergedViewportStarted = false, viewportPrevious = null;

function mergedTry(name, fn) {
  try {
    const r = fn();
    delete mergedErrors[name];
    return r;
  } catch (e) {
    mergedErrors[name] = String(e?.message || e);
    console.warn(PREFIX, name, e);
  }
}

function mergedEarly() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (mergedEnabled(MERGE_METEORA) && !mergedMeteoraStarted) mergedTry("meteora", () => {
    mergedMeteora.start();
    mergedMeteoraStarted = true;
  });
  if (!mergedViewportStarted) mergedTry("viewport", () => {
    viewportPrevious = sessionStorage.getItem("viewport-ctx-menus");
    if (mergedEnabled(MERGE_VIEWPORT)) {
      sessionStorage.setItem("viewport-ctx-menus", "true");
      mergedViewportStarted = true;
    } else if (viewportPrevious === "true") {
      sessionStorage.removeItem("viewport-ctx-menus");
    }
  });
}

function mergedSetup() {
  mergedTry("lyricSources", () => {
    if (!window.__CLS52__ && mergedEnabled("sm564.enabled")) (ls564 ??= make564()).start();
  });
  mergedEarly();
  mergedTry("edm", () => mergedEDM.setup());
}

function mergedTeardown() {
  mergedTry("lyricSources", () => ls564?.stop());
  mergedTry("edm", () => mergedEDM.stop());
  if (mergedMeteoraStarted) mergedTry("meteora", () => mergedMeteora.stop());
  mergedMeteoraStarted = false;
  if (mergedViewportStarted) mergedTry("viewport", () => {
    if (viewportPrevious === null) sessionStorage.removeItem("viewport-ctx-menus"); else sessionStorage.setItem("viewport-ctx-menus", viewportPrevious);
  });
  mergedViewportStarted = false;
}

function mergedSubgroup(parent, title, description) {
  const box = document.createElement("div");
  box.className = "sm5-subgroup";
  const h = document.createElement("h3");
  h.textContent = title;
  const p = document.createElement("p");
  box.append(h);
  if (description) {
    p.textContent = description;
    box.append(p);
  }
  parent.append(box);
  return box;
}

function mergedRestartNote(parent) {
  let p = parent.querySelector(".sm5-restart");
  if (!p) {
    p = document.createElement("p");
    p.className = "sm5-restart";
    p.setAttribute("role", "status");
    parent.append(p);
  }
  p.textContent = "Saved — restart Cider to apply.";
}

function enhanceMergedSettings(root, groups, head, intro) {
  head.textContent = "Immersive Self-Uploaded Artwork";
  intro.textContent = "Motion artwork, lyrics, player and interface — unified settings.";
  const header = document.createElement("div");
  header.className = "sm5-header";
  const version = document.createElement("span");
  version.className = "sm5-version";
  version.textContent = "5.6.4";
  const label = document.createElement("div");
  label.append(head, intro);
  header.append(label, version);
  root.prepend(header);
  const toolbar = document.createElement("div");
  toolbar.className = "sm5-toolbar";
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Find a setting…";
  search.setAttribute("aria-label", "Search plugin settings");
  const all = document.createElement("button");
  all.type = "button";
  all.textContent = "Expand all";
  const collapse = document.createElement("button");
  collapse.type = "button";
  collapse.textContent = "Collapse all";
  toolbar.append(search, all, collapse);
  header.after(toolbar);
  const uiKey = DB + ".settingsSections";
  const prefs = readJSON5(uiKey, {});
  const descriptions = {
    Artwork: "Sources, local covers & animation display",
    Lyrics: "Countdown, Desktop Lyrics & Custom EDM",
    "Lyric Sources": "Providers, priority, timing & cache",
    "Library fixes": "Ghost albums, alignment & song text",
    Interface: "Mini Player, AAC badge, Meteora & web menus",
    "Backup & settings": "Manual backup and settings export"
  };
  const sections = Object.entries(groups).map(([name, body]) => {
    const d = body.parentElement, summary = d.querySelector("summary");
    const nameEl = document.createElement("span");
    nameEl.textContent = name;
    const desc = document.createElement("small");
    desc.textContent = descriptions[name] || "";
    const chevron = document.createElement("span");
    chevron.className = "sm5-chevron";
    chevron.textContent = "›";
    summary.replaceChildren(nameEl, desc, chevron);
    if (typeof prefs[name] === "boolean") d.open = prefs[name];
    d.addEventListener("toggle", () => {
      if (!search.value.trim()) {
        prefs[name] = d.open;
        try {
          localStorage.setItem(uiKey, JSON.stringify(prefs));
        } catch {}
      }
    });
    return {
      name: name,
      body: body,
      d: d
    };
  });
  all.onclick = () => sections.forEach(({d: d}) => d.open = true);
  collapse.onclick = () => sections.forEach(({d: d}) => d.open = false);
  const empty = document.createElement("p");
  empty.className = "sm5-empty";
  empty.textContent = "No matching settings.";
  empty.hidden = true;
  root.append(empty);
  let savedOpen = null;
  search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    if (q && !savedOpen) savedOpen = sections.map(x => x.d.open);
    root.classList.toggle("sm5-searching", !!q);
    const terms = q.split(/\s+/u).filter(Boolean);
    let matches = 0;
    for (const [i, {name: name, body: body, d: d}] of sections.entries()) {
      const text = (name + " " + body.textContent).toLowerCase();
      const match = terms.every(term => text.includes(term));
      d.hidden = !match;
      if (match) {
        matches++;
        if (q) d.open = true; else if (savedOpen) d.open = savedOpen[i];
      }
    }
    if (!q) savedOpen = null;
    empty.hidden = matches !== 0;
  };
  const css = document.createElement("style");
  css.textContent = `\n.sm5-settings{--sm-border:color-mix(in srgb,currentColor 15%,transparent);--sm-soft:color-mix(in srgb,currentColor 5%,transparent);--sm-accent:var(--q-primary,#d9c79e);font-size:13px;line-height:1.45;min-width:0;}\n.sm5-settings *{box-sizing:border-box}.sm5-header{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin:0 0 20px}.sm5-header h2{font-size:23px!important;line-height:1.2;margin:0 0 7px!important;font-weight:650;letter-spacing:-.5px}.sm5-header p{opacity:.65;margin:0;font-size:12px}.sm5-version{font-size:11px;font-weight:600;border:1px solid var(--sm-border);background:var(--sm-soft);border-radius:20px;padding:5px 9px;white-space:nowrap}.sm5-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 15px}.sm5-toolbar input{flex:1;min-width:140px}.sm5-settings button{font:inherit!important;color:inherit!important;background:var(--sm-soft)!important;border:1px solid var(--sm-border)!important;border-radius:8px!important;padding:8px 12px!important;margin:4px 5px 4px 0!important;cursor:pointer;min-height:34px;white-space:normal;transition:background .15s}.sm5-settings button:hover{background:color-mix(in srgb,currentColor 12%,transparent)!important}.sm5-toolbar button{margin:0!important}.sm5-settings button:disabled{opacity:.5;cursor:default}.sm5-settings :is(button,input,select,summary):focus-visible{outline:2px solid var(--sm-accent);outline-offset:2px}.sm5-settings .sm5-section{border:1px solid var(--sm-border);border-radius:12px;margin:0 0 10px;overflow:hidden;background:var(--sm-soft)}.sm5-settings .sm5-section[hidden],.sm5-settings [hidden]{display:none!important}.sm5-settings .sm5-section>summary{list-style:none;display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center;cursor:pointer;background:transparent;padding:15px 16px;font-weight:650;font-size:14px}.sm5-settings summary::-webkit-details-marker{display:none}.sm5-settings summary small{grid-row:2;grid-column:1;opacity:.62;font-size:11px;font-weight:400}.sm5-chevron{grid-column:2;grid-row:1/3;font-size:24px;line-height:1;opacity:.65;transition:transform .15s}.sm5-section[open] .sm5-chevron{transform:rotate(90deg)}.sm5-settings .sm5-body{border-top:1px solid var(--sm-border);padding:5px 16px 15px;min-width:0}.sm5-settings .sm5-body>p,.sm5-subgroup>p{font-size:12px;opacity:.72;margin:8px 0}.sm5-settings .sm5-body label:has(>input[type=checkbox]){display:flex!important;flex-direction:row-reverse;justify-content:space-between;align-items:center;gap:16px!important;padding:12px 0!important;margin:0!important;min-height:44px;border-bottom:1px solid var(--sm-border)!important;font-size:13px;cursor:pointer}.sm5-settings input[type=checkbox]{appearance:none!important;display:inline-block!important;position:relative!important;flex:0 0 35px;width:35px!important;height:20px!important;min-width:35px;margin:0!important;border-radius:12px!important;border:1px solid #8886!important;background:#8885!important;cursor:pointer;vertical-align:middle}.sm5-settings input[type=checkbox]::before{content:'';position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#f8f8f8;box-shadow:0 1px 3px #0004;transition:transform .15s}.sm5-settings input[type=checkbox]:checked{background:var(--sm-accent)!important;border-color:transparent!important}.sm5-settings input[type=checkbox]:checked::before{transform:translateX(15px)}.sm5-settings .sm5-field{display:grid!important;grid-template-columns:minmax(125px,1fr) minmax(100px,1fr);gap:14px;padding:10px 0!important;margin:0!important;border-bottom:1px solid var(--sm-border);align-items:center;min-width:0}.sm5-settings :is(select,input[type=search],input[type=number],.sm5-field input[type=text]){font:inherit!important;color:inherit!important;background:color-mix(in srgb,currentColor 7%,transparent)!important;border:1px solid var(--sm-border)!important;border-radius:7px!important;padding:8px 10px!important;min-height:34px;max-width:100%;width:100%;color-scheme:light dark}.sm5-settings select option{color:CanvasText!important;background:Canvas!important}.sm5-settings input[type=range]{accent-color:var(--sm-accent);margin:0!important;width:100%!important}.sm5-settings input[type=color]{width:46px!important;height:28px!important;padding:2px!important;border:1px solid var(--sm-border);border-radius:6px;justify-self:end;cursor:pointer}.sm5-settings .sm5-preview{background:radial-gradient(ellipse at 20% 20%,#97664d,#45271f 65%,#201919);min-height:116px;border:1px solid #ffffff16;border-radius:12px}.sm5-subgroup{border:1px solid var(--sm-border);border-radius:10px;padding:12px;margin:14px 0 4px;background:var(--sm-soft)}.sm5-subgroup h3{font-size:14px;margin:0 0 5px;font-weight:650}.sm5-settings .sm5-restart{opacity:1;color:inherit;border-left:2px solid var(--sm-accent);padding-left:8px}.sm5-settings pre{background:var(--sm-soft);border-radius:8px;padding:10px;font:11px/1.5 monospace;max-height:350px;overflow:auto}.sm5-settings pre:empty{display:none}.self-motion-dialog>.sm5-close{display:block;margin:12px 16px 0 auto!important}.sm5-empty{padding:16px;text-align:center;opacity:.65}@media(max-width:450px){.sm5-settings{padding:12px!important}.sm5-settings .sm5-body{padding:4px 10px 12px}.sm5-settings .sm5-field{grid-template-columns:1fr;gap:6px}.sm5-header h2{font-size:18px!important}.sm5-toolbar input{flex-basis:100%}}\n`;
  root.append(css);
}

mergedEarly();

function v51MusicPaused() {
  return false;
}

function v51Download(blob, name) {
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
}

const v51Keys = [ "sm564.enabled", "cider.cls52.cacheEnabled", "sm56.auto", "sm56.tie", "sm56.retry", "sm56.desktop", SM552_DESKTOP_KEY, GHOST_KEY, "cider.miniArtworkFix", "cider.lyricsCountdown", COUNT_KEY, V5_KEY, DB + ".settings", MERGE_EDM, MERGE_METEORA, MERGE_VIEWPORT, "meteoraFixRefs", DB + ".settingsSections", DB + ".boldLibrary" ];

function v51Snapshot() {
  return Object.fromEntries(v51Keys.map(k => [ k, localStorage.getItem(k) ]));
}

function v51Restore(values, validateOnly = false) {
  if (!values || typeof values !== "object") throw Error("Invalid settings");
  for (const k of v51Keys) {
    if (!Object.hasOwn(values, k)) continue;
    const v = values[k];
    if (v !== null && (typeof v !== "string" || v.length > 2e6)) throw Error("Invalid setting: " + k);
    if (v !== null && [ COUNT_KEY, V5_KEY, DB + ".settings", DB + ".settingsSections", "meteoraFixRefs" ].includes(k)) JSON.parse(v);
  }
  if (validateOnly) return;
  for (const k of v51Keys) if (Object.hasOwn(values, k)) {
    const v = values[k];
    v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  }
}

function v51Unique(rows) {
  return [ ...new Map(rows.filter(r => r.blob instanceof Blob).map(r => [ recordIdentity(r), r ])).values() ];
}

async function v51Backup() {
  const rows = v51Unique(await all());
  const encoder = new TextEncoder, parts = [], metadata = [];
  let total = 0;
  for (const r of rows) {
    const {blob: blob, ...rest} = r;
    metadata.push({
      ...rest,
      bytes: blob.size,
      mime: blob.type
    });
    parts.push(blob);
    total += blob.size;
  }
  const manifest = encoder.encode(JSON.stringify({
    version: 1,
    values: v51Snapshot(),
    records: metadata
  }));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, manifest.length, true);
  v51Download(new Blob([ "CIDER51\n", size, manifest, ...parts ], {
    type: "application/octet-stream"
  }), "cider-plugin-5.5.0-backup.ciderbackup");
  return {
    records: rows.length,
    bytes: total
  };
}

async function v51ImportBackup(file) {
  if (!file || file.size < 12) throw Error("Invalid file");
  const h = await file.slice(0, 12).arrayBuffer();
  if ((new TextDecoder).decode(h.slice(0, 8)) !== "CIDER51\n") throw Error("Invalid backup signature");
  const len = new DataView(h).getUint32(8, true);
  if (len < 2 || len > 16e6 || 12 + len > file.size) throw Error("Invalid manifest");
  const j = JSON.parse(await file.slice(12, 12 + len).text());
  if (j.version !== 1 || !Array.isArray(j.records) || j.records.length > 1e4) throw Error("Invalid records");
  let pos = 12 + len;
  const pending = [];
  for (const r of j.records) {
    if (!Array.isArray(r.keys) || !r.keys.length || !r.keys.every(k => typeof k === "string" && k.length < 1e3 && /^(id:|name:|lpu:)/.test(k)) || typeof r.album !== "string" || typeof r.artist !== "string" || !Number.isSafeInteger(r.bytes) || r.bytes < 1 || pos + r.bytes > file.size) throw Error("Invalid record");
    const {bytes: bytes, mime: mime, ...rest} = r;
    pending.push({
      ...rest,
      blob: file.slice(pos, pos + bytes, typeof mime === "string" ? mime : "video/mp4")
    });
    pos += bytes;
  }
  if (pos !== file.size) throw Error("Unexpected trailing data");
  v51Restore(j.values, true);
  if (!confirm("Restore plugin settings and merge cached artwork? Existing records with the same keys will be replaced.")) return;
  await transact("readwrite", st => {
    for (const r of pending) for (const k of r.keys) st.put(r, k);
  });
  v51Restore(j.values);
  alert("Restored. Restart Cider.");
}

const v52Styles = new Map;

let lyricRecoveryAt = 0, v52Last = 0, v52Error = "", v52Click = null, v52Provider = null, v52MenuState = "Open the native lyrics menu once to identify its trigger.", v52Observer = null, v52ProviderFrame = 0;

function v52NativeMenuProbe() {
  const pane = document.querySelector(".lyrics-platter-panel__surface");
  if (pane && v52Click && performance.now() - v52Click.at < 1500 && v52Click.el.isConnected && !pane.contains(v52Click.el)) {
    v52Provider = v52Click.el;
    v52Click = null;
  }
  const el = v52Provider;
  if (!el) {
    return;
  }
  if (!el.isConnected) {
    v52MenuState = "Native trigger unmounted by Cider. A host-renderer change is required.";
    return;
  }
  const cs = getComputedStyle(el);
  v52MenuState = cs.display === "none" || cs.visibility === "hidden" || el.hidden ? "Native trigger mounted but hidden." : el.disabled || el.getAttribute("aria-disabled") === "true" ? "Native trigger disabled by Cider." : "Native trigger mounted.";
  if (el.parentElement && visible(el.parentElement) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && el.getAttribute("aria-haspopup") && !el.hidden) {
    el.classList.toggle("sm52-native-lyrics-trigger", cs.display === "none" || cs.visibility === "hidden" || el.classList.contains("sm52-native-lyrics-trigger"));
  } else el.classList.remove("sm52-native-lyrics-trigger");
}

function v52ClickCapture(e) {
  const el = e.target?.closest?.('button,[role="button"]');
  if (el && !document.querySelector(".lyrics-platter-panel__surface") && !el.closest(".sm5-settings") && (/^(Apple Music|Community|Musixmatch|LRCLIB|Genius|Spotify|NetEase|Local|No lyrics|Lyrics)(?:\s|$)/i.test(el.textContent.trim()) || el.getAttribute("aria-haspopup") === "menu")) v52Click = {
    el: el,
    at: performance.now()
  };
}

function v52Start() {
  const css = document.createElement("style");
  css.textContent = ".sm52-native-lyrics-trigger{display:inline-flex!important;visibility:visible!important}";
  (document.head || document.documentElement).append(css);
  v52Styles.set(document, css);
  document.addEventListener("click", v52ClickCapture, true);
  if (document.body) {
    v52Observer = new MutationObserver(records => {
      if (v52Provider || v52Click) {
        if (v52ProviderFrame) return;
        v52ProviderFrame = requestAnimationFrame(() => {
          v52ProviderFrame = 0;
          try {
            v52NativeMenuProbe();
          } catch (e) {
            v52Error = String(e);
          }
        });
      }
    });
    v52Observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [ "hidden", "class", "disabled", "aria-disabled" ]
    });
  }
}

function v52Stop() {
  v52Observer?.disconnect();
  v52Observer = null;
  cancelAnimationFrame(v52ProviderFrame);
  v52ProviderFrame = 0;
  document.removeEventListener("click", v52ClickCapture, true);
  v52Provider?.classList.remove("sm52-native-lyrics-trigger");
  v52Provider = null;
  v52Click = null;
  for (const s of v52Styles.values()) s.remove();
  v52Styles.clear();
}

function v52OriginalTitle(el) {
  return el?.textContent;
}

let b53StillDB = null, b53StillIndex = new Map, b53StillURLs = new Map, b53Epoch = 0;

function b53DB() {
  if (!b53StillDB) b53StillDB = new Promise((resolve, reject) => {
    const q = indexedDB.open(DB + ".bulk-still", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("still");
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
    q.onblocked = () => reject(Error("Still store blocked"));
  }).catch(e => {
    b53StillDB = null;
    throw e;
  });
  return b53StillDB;
}

async function b53Txn(mode, fn) {
  const db = await b53DB();
  return new Promise((resolve, reject) => {
    const t = db.transaction("still", mode);
    let q;
    try {
      q = fn(t.objectStore("still"));
    } catch (e) {
      reject(e);
      return;
    }
    t.oncomplete = () => resolve(q?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || Error("Still transaction aborted"));
  });
}

async function b53Load() {
  const epoch = ++b53Epoch;
  try {
    const rows = await b53Txn("readonly", s => s.getAll());
    if (epoch !== b53Epoch || !active) return;
    for (const u of b53StillURLs.values()) URL.revokeObjectURL(u);
    b53StillURLs.clear();
    b53StillIndex = new Map(rows.map(r => [ r.id, r ]));
    schedule();
  } catch (e) {
    lastError = String(e);
  }
}

function b53Imported(info) {
  for (const k of info?.keys ?? []) {
    if (k.startsWith("id:") && b53StillIndex.has(k.slice(3))) return b53StillIndex.get(k.slice(3));
  }
  return null;
}

function b53StillChoice(info) {
  const r = b53Imported(info);
  if (!r || registryArtwork(info, 600)?.still) return null;
  if (!b53StillURLs.has(r.id)) b53StillURLs.set(r.id, URL.createObjectURL(r.blob));
  const u = b53StillURLs.get(r.id);
  return staticFailed.get(u) > Date.now() ? null : u;
}

function b53Stop() {
  b53Epoch++;
  for (const u of b53StillURLs.values()) URL.revokeObjectURL(u);
  b53StillURLs.clear();
  b53StillIndex.clear();
}

let b53Bold = new Map, b53BoldLast = 0, b53BoldCount = {
  tracks: 0,
  durations: 0,
  albums: 0
};

const B53_BOLD_KEY = DB + ".boldLibrary";

function b53BoldEnabled() {
  return localStorage.getItem(B53_BOLD_KEY) !== "false";
}

function b53RestoreBold(el, old) {
  b54RestoreTypography(el, old);
}

function b53BoldClear() {
  for (const [el, old] of b53Bold) b53RestoreBold(el, old);
  b53Bold.clear();
}

function b53BoldTick(force = false) {
  if (!b53BoldEnabled()) {
    b53BoldClear();
    return;
  }
  if (!force && Date.now() - b53BoldLast < 900) return;
  b53BoldLast = Date.now();
  const targets = new Set;
  const counts = {
    tracks: 0,
    durations: 0,
    albums: 0
  };
  const add = (el, kind) => {
    if (!el || targets.has(el) || el.closest(".sm5-settings,[data-self-motion-overlay],.player-modal,.clp-line") || !el.textContent.trim()) return;
    targets.add(el);
    counts[kind]++;
    if (b53Bold.has(el)) return;
    const snapshot = b54Typography(el, kind, {});
    if (Object.keys(snapshot).length) b53Bold.set(el, snapshot);
  };
  for (const row of document.querySelectorAll('.c-listitem[data-item-type="songs"],.c-listitem[data-item-type="library-songs"],.c-listitem[data-item-type="local-songs"],.ri-list-item:has(.time),.c-listitem:has(.time),[role="row"]:has(.time),tr:has(.time)')) {
    const duration = row.querySelector(".time");
    const time = duration?.textContent.trim() ?? "";
    const owner = '.c-listitem,.ri-list-item,[role="row"],tr';
    const skip = 'button,svg,[aria-hidden="true"],.title-badges,.title-edition,.artist,.album,.subtitle,.time,.duration,.track-number,[data-column="artist"],[data-column="album"]';
    const findTitle = selector => [ ...row.querySelectorAll(selector) ].find(x => x.closest(owner) === row && !x.closest(skip) && x.textContent.trim());
    const primary = findTitle(".title-with-badges .title-text,.content .title-text,.song-title,.track-title,.song-name,.track-name");
    const title = primary || findTitle('.title-text,.title-with-badges,.content .title,.title,[data-column="title"],[data-column="name"],[data-column="song"],[data-field="name"],[data-field="title"]');
    if (title) {
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!n.data.trim() || el.closest(skip)) continue;
        add(el, "tracks");
        if (!primary) break;
      }
    }
    if (!duration || !/^(?:\d{1,2}:)?\d{1,3}:\d{2}$/.test(time)) continue;
    const timeLeaves = [ ...duration.querySelectorAll("span,div") ].filter(x => x.childElementCount === 0 && /^(?:\d{1,2}:)?\d{1,3}:\d{2}$/.test(x.textContent.trim()));
    if (timeLeaves.length) for (const leaf of timeLeaves) add(leaf, "durations"); else add(duration, "durations");
  }
  for (const el of document.querySelectorAll('.track-list .ri-list-item:is([data-item-type="library-songs"],[data-item-type="songs"],[data-item-type="local-songs"]) .title-section.marquee-group .title-with-badges .c-marquee.title-text > span.c-marquee__track')) {
    if (!el.textContent.trim()) continue;
    add(el, "tracks");
    if (getComputedStyle(el).fontWeight !== "700") {
      if (!b53Bold.has(el)) b53Bold.set(el, {
        value: el.style.getPropertyValue("font-weight"),
        priority: el.style.getPropertyPriority("font-weight"),
        applied: "700"
      });
      el.style.setProperty("font-weight", "700", "important");
    }
  }
  for (const [el, old] of b53Bold) if (!targets.has(el) || !el.isConnected) {
    b53RestoreBold(el, old);
    b53Bold.delete(el);
  }
  b53BoldCount = counts;
}

function b54Typography(el, kind, old) {
  const w = Number(getComputedStyle(el).fontWeight);
  if (Number.isFinite(w) && w < (kind === "tracks" ? 700 : 600)) {
    old.value = el.style.getPropertyValue("font-weight");
    old.priority = el.style.getPropertyPriority("font-weight");
    old.applied = "700";
    el.style.setProperty("font-weight", "700", "important");
  }
  return old;
}

function b54RestoreTypography(el, old) {
  for (const [p, ap, v, pr] of [ [ "font-weight", "applied", "value", "priority" ], [ "font-size", "appliedSize", "size", "sizePriority" ], [ "line-height", "appliedLH", "lh", "lhPriority" ] ]) if (old[ap] && el.style.getPropertyValue(p) === old[ap] && el.style.getPropertyPriority(p) === "important") {
    if (old[v]) el.style.setProperty(p, old[v], old[pr]); else el.style.removeProperty(p);
  }
}

function settingsPanel(root) {
  root.replaceChildren();
  root.classList.add("sm5-settings");
  root.style.cssText = "display:block;width:100%;max-width:880px;padding:20px;box-sizing:border-box;color:inherit";
  const head = document.createElement("h2"), intro = document.createElement("p");
  root.append(head, intro);
  const css = document.createElement("style");
  css.textContent = `.sm5-section{border:1px solid #8884;border-radius:9px;margin:10px 0;overflow:hidden}.sm5-section>summary{padding:13px;cursor:pointer;font-weight:600;background:#8881}.sm5-body{padding:8px 12px}.sm5-field{display:grid;grid-template-columns:minmax(100px,1fr) minmax(90px,1fr);gap:12px;align-items:center;padding:8px 0;font-size:13px}.sm5-body select,.sm5-body input[type=number]{background:Canvas;color:CanvasText;border:1px solid #8886;border-radius:5px;padding:6px;min-width:0;width:100%;box-sizing:border-box}.sm5-body input[type=range]{width:100%;min-width:0}.sm5-body button{color:inherit;background:#8882;border:1px solid #8886;border-radius:6px;padding:8px 10px;cursor:pointer;margin:4px}.sm5-body pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:420px;overflow:auto}.sm5-body label{display:block;margin:7px 0}.sm5-body input[type=search]{width:100%;box-sizing:border-box;padding:8px}`;
  root.append(css);
  const groups = {};
  function section(name, open = false) {
    const d = document.createElement("details"), sum = document.createElement("summary"), body = document.createElement("div");
    d.className = "sm5-section";
    sum.textContent = name;
    body.className = "sm5-body";
    d.open = open;
    d.append(sum, body);
    root.append(d);
    groups[name] = body;
    return body;
  }
  const art = section("Artwork", true), lyrics = section("Lyrics"), sources564 = section("Lyric Sources"), lib = section("Library fixes"), fix = section("Interface"), backup = section("Backup & settings");
  function check(parent, label, value, fn) {
    const l = document.createElement("label"), i = document.createElement("input");
    i.type = "checkbox";
    i.checked = !!value;
    i.onchange = () => fn(i.checked);
    l.append(i, document.createTextNode(" " + label));
    parent.append(l);
    return i;
  }
  function button(parent, name, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function storageToggle(parent, label, key) {
    return check(parent, label, localStorage.getItem(key) !== "false", v => localStorage.setItem(key, String(v)));
  }
  const gen = mergedSubgroup(art, "Artwork sources", "Native uploads take priority. Official artwork is used when no local animation is available.");
  for (const [key, label] of [ [ "enabled", "Enable plugin artwork and library extensions" ], [ "previews", "Animate album previews" ], [ "localMotionEnabled", "Animate local / self-uploaded artwork" ], [ "localStaticArtwork", "Show local / self-uploaded static album covers" ], [ "appleMotionFallback", "Animate official Apple Music artwork" ], [ "miniPlayerMotion", "Animate artwork in Mini Player" ], [ "nativeAppBackground", "Use artwork for native app background" ], [ "nativeImmersiveBackground", "Use artwork for native Immersive background" ] ]) check(gen, label, settings[key], v => {
    settings[key] = v;
    saveSettings();
    refresh();
  });
  check(gen, "Keep Immersive Background across album pages", settings.fullAlbumBackground !== false, v => {
    settings.fullAlbumBackground = v;
    saveSettings();
    syncFullAlbumBackground();
  });
  check(gen, "Show local animated artwork as static covers in library", v5.localMotionStaticLibrary, v => {
    v5.localMotionStaticLibrary = v;
    saveV5();
  });
  const edm = mergedSubgroup(lyrics, "Custom EDM", "Original classic-renderer animation style.");
  check(edm, "Enable Custom EDM", mergedEnabled(MERGE_EDM), v => {
    mergedSet(MERGE_EDM, v);
    mergedTry("edmToggle", () => mergedEDM.setEnabled(v));
  });
  const box564 = mergedSubgroup(sources564, "Provider settings", "Dazaike · 0.1.2+local.561");
  check(box564, "Enable integrated Lyric Sources (restart required)", mergedEnabled("sm564.enabled"), v => localStorage.setItem("sm564.enabled", String(v)));
  if (ls564 && window.__CLS52__) {
    check(box564, "Cache lyrics locally", localStorage.getItem("cider.cls52.cacheEnabled") === "true", v => localStorage.setItem("cider.cls52.cacheEnabled", String(v)));
    button(box564, "Clear lyrics cache", () => window.__CLS52__.clear());
    box564.append(document.createElement("sm564-settings"));
  } else box564.append(window.__CLS52__ ? "Disable standalone Lyric Sources and restart Cider." : "Lyric Sources is inactive. Check the switch and restart Cider.");
  const lsPanel = mergedSubgroup(sources564, "Lyrics source priority", "In Auto, prefer Apple Music word timing. Use Lyric Sources when it offers better timing.");
  for (const [k, label] of [ [ "auto", "Automatically switch lyrics sources" ], [ "tie", "Keep Apple Music when both sources are line by line" ], [ "retry", "Retry when lyrics are missing" ], [ "desktop", "Use Lyric Sources timing on desktop" ] ]) check(lsPanel, label, sm555On("sm56." + k), v => {
    localStorage.setItem("sm56." + k, String(v));
    sm559Job = "";
    sm559Seen = "";
    window.__CLS52__?.applyPriority?.();
    sm552DesktopReplay();
  });
  const count = mergedSubgroup(lyrics, "Instrumental countdown", "Shows whole seconds next to instrumental dots.");
  storageToggle(count, "Show lyrics countdown", "cider.lyricsCountdown");
  const desktop = mergedSubgroup(lyrics, "Desktop Lyrics", "Instrumental indicators for the Windows desktop overlay.");
  check(desktop, "Show instrumental dots", sm552DesktopEnabled(), v => {
    localStorage.setItem(SM552_DESKTOP_KEY, String(v));
    sm552DesktopReplay();
  });
  check(desktop, "Show instrumental countdown", sm555On(SM555_DESK_COUNT), v => {
    localStorage.setItem(SM555_DESK_COUNT, String(v));
    sm552DesktopReplay();
  });
  const immersive = mergedSubgroup(lyrics, "Immersive Lyrics", "Countdown beside the native instrumental dots.");
  storageToggle(immersive, "Show instrumental countdown", SM555_IMM_KEY);
  const cfg = countdownConfig();
  const save = () => localStorage.setItem(COUNT_KEY, JSON.stringify({
    size: cfg.size,
    gap: cfg.gap,
    position: cfg.position
  }));
  for (const [k, label, min, max] of [ [ "size", "Text size (px)", 8, 48 ], [ "gap", "Distance from dots (px)", 0, 40 ] ]) {
    const l = document.createElement("label"), i = document.createElement("input"), t = document.createElement("span");
    i.type = "range";
    i.min = min;
    i.max = max;
    i.value = cfg[k];
    const update = () => t.textContent = label + ": " + i.value;
    i.oninput = () => {
      cfg[k] = Number(i.value);
      save();
      update();
    };
    update();
    l.className = "sm5-field";
    l.append(t, i);
    count.append(l);
  }
  const pos = document.createElement("select");
  for (const v of [ "right", "left", "above", "below" ]) {
    const o = document.createElement("option");
    o.value = v;
    o.textContent = v;
    pos.append(o);
  }
  pos.value = cfg.position;
  pos.onchange = () => {
    cfg.position = pos.value;
    save();
  };
  const posLabel = document.createElement("label");
  posLabel.className = "sm5-field";
  posLabel.append(document.createTextNode("Position"), pos);
  count.append(posLabel);
  storageToggle(lib, "Hide ghost albums", GHOST_KEY);
  check(lib, "Bold song names and durations (opt-out)", b53BoldEnabled(), v => {
    localStorage.setItem(B53_BOLD_KEY, String(v));
    if (v) b53BoldTick(true); else b53BoldClear();
  });
  storageToggle(fix, "Fix Square Mini Player artwork", "cider.miniArtworkFix");
  check(fix, "Show AAC 256 badge for unknown 256 kbps (assumed, display only)", settings.aacBadgeFallback, v => {
    settings.aacBadgeFallback = v;
    saveSettings();
    schedule();
  });
  check(fix, "Meteora artwork fix (restart required)", mergedEnabled(MERGE_METEORA), v => {
    mergedSet(MERGE_METEORA, v);
    mergedRestartNote(fix);
  });
  check(fix, "Viewport context menus (restart required)", mergedEnabled(MERGE_VIEWPORT), v => {
    mergedSet(MERGE_VIEWPORT, v);
    mergedRestartNote(fix);
  });
  button(backup, "Export plugin artwork & settings backup", async () => {
    try {
      const r = await v51Backup();
      alert("Exported " + r.records + " cached videos and settings.");
    } catch (e) {
      alert(e.message);
    }
  });
  button(backup, "Restore plugin backup", () => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = ".ciderbackup";
    i.onchange = () => v51ImportBackup(i.files[0]).catch(e => alert(e.message));
    i.click();
  });
  button(backup, "Export settings", () => v51Download(new Blob([ JSON.stringify({
    schema: 1,
    values: v51Snapshot()
  }, null, 2) ], {
    type: "application/json"
  }), "cider-plugin-settings-5.6.4.json"));
  button(backup, "Import settings", () => {
    const i = document.createElement("input");
    i.type = "file";
    i.accept = ".json";
    i.onchange = async () => {
      try {
        const f = i.files[0];
        if (!f || f.size > 4e6) throw Error("Invalid settings file");
        const pkg = JSON.parse(await f.text());
        if (pkg.schema !== 1 && pkg.version !== 1) throw Error("Unsupported settings");
        v51Restore(pkg.values, true);
        if (confirm("Import settings? Restart Cider afterwards.")) v51Restore(pkg.values);
      } catch (e) {
        alert(e.message);
      }
    };
    i.click();
  });
  enhanceMergedSettings(root, groups, head, intro);
}

const sm562Cover = "data:image/jpeg;base64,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7obmGSNC4r8NSVfEAA9qg4/OwVD3kuxPjTpe7qPwZg9EFZJlE4L+5CaygvUBRtyTSmZN99y9hQA/GsQnR9rbhzdm1A+OTMkGNbC277fHyL4lbVhFJ7CXrz3x646K2X2xBfp5PXy1q0wbpLBi8MNhu/ehQz7Lf4/zx5+/83/zzzzxysANExnS0HATcRBie5/FvS0kUNHOaZ//AMN4P888o98d898888OXWKczrlsUEZmm+cf74CXiq0K25+G08888898894c88988uX/69MvlwfeRWBI+L/fX9hxY2ySv1788Y0888888888Ox598VrNkTwFX8rGw+cHYmkteK/ZMtIVZnAW888884AS018M43yNw98F45EZqiZ0Nt6O7M3NCzjdS+ooMJJ308888+qW7qyK48ZPVfdwQS9uqMp6g7b3H7RgxXlQFBDFQwA698888/QQjycgAa8rzJ0kSQJAfXlqXPm7R8jNnvi+hrG8k/Kjc88987QkDFQWZq68UYpwCTLKSmuUwhr6/kAUsayKSMNszGo3W91914w2le3H1S8q8qAzUAbSU1unA4cw46nAvS0zvh1LVAEbm8x857OA97c067JOHlw0sxF1xslx2mVuv3RYGYBVu9aPxa9Lf9sc8rFz2yr3ko9ofhIH97yg36FUy4Ksb1ZRQc26SGiJvh9+gq8888LdC3+90U8sdNBJodwldA12V5EE2urfiWem4+gMV8lFNPZX848/iPD380L/Y/d4ooe+qtBu0V7e8RJZcpoGePbfldtRQx9+y8898yzHDHPffDLfLZIwY7sDuJ7e5v3VQeQgzFYbN51+0DNTNE898DFk4ZTYGwDX4zCZiv0XiRcg/zzNAVMGUUQnxP/b7oKxepqf28tM8ts9cccOlNMtKMdyCOJ51X3cG2D1TvER6JyvIB5r+vPQtt+X43z898+zik886Zk1fF3adProcf6HbueoRadYFd+WmyTlOfEX8dpKU884r0hcJRCheyBr9d0BxvB7IiornSfgjBtBIU+gwrVRU8888887NA0wG0zMZNGVglogzqHSy1QC9f1wAjUJJ/JM+418gy888+8+/J66GB/SUhdldP/A/yBlmRFnntC6mP7xz330//wDDmcrud/Tpq/Vx2Xu2ccpft2dWcDtumhKBjlt1yzOElSTZbMk8aG03cMJWWvFIYEV7sCgE1JgDIRE2NDnbFjTwVxjO/wAqb05sFc3CB+7UocD3Ere0Be57T4OFVizYGdXrnQE6nz/dIAGZJ7ShwGD3NXIYE6ZBytItvAe6dqVvyWGheM3fO54agunpOjB6u9PPb3F/w45I/wB9JHkmf9/8qMsvfcOOc89c8e9P/wD/AN6wz54428453037rBm237zDwJw85QTTV8xAWv5NgoMTMvXSPEFmlrIgFv3WckObzp3WS5ADs638AjMiFdRQucvej9KLgqF4ozhpgMfj8tLn9+hv/wC6QV90MQ81EWUvvXea9PpMGyWD55q2s6Oyg3nAFd3C/W6gxdkBpsO4ZqkbI2wJkJJhe1PflNDNMkzOlcNomuWHu6J3bzSOzWoRwueMxnHj14quj/w5EP8AcRSOpZWl/wBpNup9sg65ojsZuqJjNYRT37zxNb/nFMyrixhT5/fykAg91C7kM4KVPDbYddKlTPY5cKKMUD/xy5y6tZQGI6yJBaRzYLFRdypgCtdOZo7dFDsuuGUl3JZKuP35zzzw5074rYlMNFQN51Y665tPAN/fzX3Wr018uGo7/j/y74737nzzzjzzy8676UEK61frL5yz6dUd7y8uqhIBLITghEzszby4/wC8998+8888809sUoqCpEe6c889vLTdI8898vOe+cWuOYHe89+29u8898988888s68990988sd8cTg/e/8APPPfPLPPPPPLPvfPfv8Azz33zzz73zzzzz37zzzxzz3zx9zz3zzzzzzz733zzzz3zz33/8QAKREBAAIBAgMJAQEBAQAAAAAAAQARITFBEFFhIHGBkaGxwdHw4fEwQP/aAAgBAwEBPxDRH2pkks5kYpAPAQQcIUWLwFmXEr5Q4lhTZC7L6RnQpjNwxHWDTxmCZ5ibKLiiKJbhcvgRbuhaBnI4IwtDeMvhV5srzlobZZyY674I7yc4M0gzhOBIpCnBJIIbR4GiWQRalOjfWNOkITV1e0sWluez9RA1j7SsRERvHgUrlCba98uWlpaISkgPadlgOXHJSwNV4TrT0jGEuDBwi8tBkQ4JwHn4CRS48uOIpMbozOBnR7eUdwx5n2TGb9i4UyzLZjHKNeabLKQvBlwYmrHXs6boSvARUqISmaELOTF9jyfiBawly+Cy5eJcHMJaKYtxYxmgtm44FgtExDhmUymj0n5lzUb8pemo/fvmZ7Vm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";

let ls564;

function make564() {
  const process = {
    env: {
      NODE_ENV: "production"
    }
  };
  const {validateTTML: validateTTML, proposeTiming: proposeTiming} = (() => {
    function timeMs(raw) {
      if (typeof raw !== "string" || !raw.trim()) return null;
      const s = raw.trim();
      const offset = /^(\d+(?:\.\d+)?)(ms|s|m|h)?$/.exec(s);
      if (offset) return Number(offset[1]) * ({
        ms: 1,
        s: 1e3,
        m: 6e4,
        h: 36e5
      }[offset[2]] ?? 1e3);
      if (!/^\d{1,3}(?::\d{2}){1,2}(?:\.\d+)?$/.test(s)) return null;
      const parts = s.split(":").map(Number);
      return parts.slice(1).some(value => value >= 60) ? null : parts.reduce((n, v) => n * 60 + v, 0) * 1e3;
    }
    const normalized = text => String(text).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const role = node => node.getAttributeNS("http://www.w3.org/ns/ttml#metadata", "role") ?? node.getAttribute("ttm:role");
    const agent = node => node.getAttributeNS("http://www.w3.org/ns/ttml#metadata", "agent") ?? node.getAttribute("ttm:agent") ?? "main";
    const by = (node, tag) => [ ...node.getElementsByTagNameNS("*", tag) ];
    const timingAttributes = [ "begin", "end", "dur" ];
    const timing = node => {
      const begin = timeMs(node.getAttribute("begin")), end = timeMs(node.getAttribute("end")), dur = timeMs(node.getAttribute("dur"));
      const invalid = timingAttributes.some(name => node.hasAttribute(name) && timeMs(node.getAttribute(name)) == null) || node.hasAttribute("end") && node.hasAttribute("dur") && begin != null && end != null && dur != null && Math.abs(end - begin - dur) > 20;
      return {
        begin: begin,
        end: end ?? (begin != null && dur != null ? begin + dur : null),
        invalid: invalid
      };
    };
    function validateTTML(ttml, duration = 0) {
      if (typeof ttml !== "string" || !ttml.trim() || ttml.length > 4e6 || /<!DOCTYPE/i.test(ttml)) return null;
      const document = (new DOMParser).parseFromString(ttml, "application/xml");
      if (document.querySelector("parsererror") || document.documentElement?.localName !== "tt") return null;
      const lines = by(document, "p").filter(p => normalized(p.textContent));
      if (!lines.length) return null;
      const issues = [], anchors = [], last = new Map;
      let timed = 0, words = 0;
      for (const p of lines) {
        const {begin: begin, end: end, invalid: invalid} = timing(p), voice = agent(p);
        if (invalid || begin == null && end != null) issues.push("Invalid line times");
        if (begin != null) {
          timed++;
          if (end != null && end <= begin || begin < (last.get(voice) ?? 0) || duration && (begin > duration + 700 || end != null && end > duration + 1e3)) issues.push("Invalid line times");
          last.set(voice, begin);
          if (!role(p)) anchors.push({
            text: normalized(p.textContent),
            begin: begin
          });
        }
        const spans = by(p, "span").filter(s => !role(s) && !role(s.parentElement) && !by(s, "span").some(x => x.hasAttribute("begin")) && normalized(s.textContent));
        const candidates = spans.filter(x => timingAttributes.some(name => x.hasAttribute(name)));
        let previous = -Infinity, previousBegin = -Infinity, correct = 0, bad = 0;
        for (const word of candidates) {
          const {begin: start, end: finish, invalid: invalid} = timing(word);
          if (invalid || start == null || finish == null || finish <= start || start < previousBegin || start < previous - 130 || begin != null && start < begin - 250 || end != null && finish > end + 280 || duration && finish > duration + 700) {
            bad++;
            continue;
          }
          previous = finish;
          previousBegin = start;
          correct++;
        }
        if (bad) issues.push("Invalid, missing or overlapping word times");
        if (correct >= 2 && bad === 0) words++;
      }
      const forcedNone = document.documentElement.getAttribute("itunes:timing") === "None";
      const syncType = !forcedNone && !issues.length && words >= Math.min(3, lines.length) && words >= Math.ceil(timed * .55) ? "syllable" : timed > 0 && !forcedNone && !issues.includes("Invalid line times") ? "line" : "none";
      return {
        ttml: ttml,
        document: document,
        syncType: syncType,
        issues: [ ...new Set(issues) ],
        lineCount: lines.length,
        anchors: anchors,
        language: document.documentElement.getAttribute("xml:lang") || "en"
      };
    }
    const median = values => [ ...values ].sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const fit = (points, scale) => {
      const offset = median(points.map(([source, target]) => target - source * scale));
      const errors = points.map(([source, target]) => Math.abs(target - (source * scale + offset)));
      const sorted = [ ...errors ].sort((a, b) => a - b);
      return {
        scale: scale,
        offset: offset,
        errors: errors,
        median: median(sorted),
        p85: sorted[Math.floor(.85 * (sorted.length - 1))]
      };
    };
    function proposeTiming(original, reference, duration) {
      if (!Number.isFinite(duration) || duration < 1e3) return {
        reason: "A reliable recording duration is required."
      };
      if (original === reference) return {
        reason: "The original and reference timing already agree."
      };
      const a = validateTTML(original, duration), b = validateTTML(reference, duration);
      if (!a || !b || a.syncType === "none" || b.syncType === "none" || a.issues.length || b.issues.length) return {
        reason: "Two valid timed texts are required."
      };
      const unique = list => {
        const counts = new Map;
        for (const line of list) {
          const key = line.text;
          counts.set(key, counts.has(key) ? null : line.begin);
        }
        return counts;
      };
      const x = unique(a.anchors), y = unique(b.anchors);
      const points = [ ...x ].filter(([key, start]) => key.length >= 8 && start != null && y.get(key) != null).map(([key, start]) => [ start, y.get(key) ]).sort((a, b) => a[0] - b[0]);
      const span = (points.at(-1)?.[0] ?? 0) - (points[0]?.[0] ?? 0);
      if (points.length < 6 || points.length < .55 * Math.max(a.anchors.length, b.anchors.length) || span < Math.max(12e3, duration * .45) || points.some((p, i) => i && (p[1] <= points[i - 1][1] || p[0] <= points[i - 1][0]))) return {
        reason: "The texts lack consistent, widely spaced matching anchors."
      };
      const spread = points.filter((_, i) => i === points.length - 1 || i % Math.ceil(points.length / 40) === 0), slopes = [];
      for (let i = 0; i < spread.length; i++) for (let j = i + 1; j < spread.length; j++) if (spread[j][0] - spread[i][0] > 1e4) slopes.push((spread[j][1] - spread[i][1]) / (spread[j][0] - spread[i][0]));
      const slope = median(slopes);
      if (!Number.isFinite(slope) || Math.abs(slope - 1) > .035) return {
        reason: "The timing suggests a different recording or edit."
      };
      const constant = fit(points, 1), drift = fit(points, slope);
      const model = Math.abs(slope - 1) * span >= 230 && drift.p85 + 90 < constant.p85 && drift.median + 35 < constant.median ? drift : constant;
      const {scale: scale, offset: offset} = model;
      if (Math.abs(offset) > 6500 || model.p85 > 290 || model.errors.some((error, i) => error > 800 && (i === 0 || i === points.length - 1 || model.errors[i - 1] > 500))) return {
        reason: "Timing differences suggest inconsistent edits or an incorrect reference."
      };
      if (Math.abs(offset) < 210 && scale === 1) return {
        reason: "The timing already agrees within the review threshold."
      };
      const root = a.document.documentElement;
      const apple = root.hasAttribute("itunes:timing") || Array.from(root.attributes).some(attr => attr.value === "http://music.apple.com/lyric-ttml-internal");
      if (!apple && a.document.querySelector('body[begin],body[end],div[begin],div[end],[timeContainer="seq"]')) return {
        reason: "Relative container timing needs manual review."
      };
      for (const element of a.document.querySelectorAll("body[begin],body[end],body[dur],div[begin],div[end],div[dur],p,span")) for (const attribute of timingAttributes) {
        if (!element.hasAttribute(attribute)) continue;
        const value = timeMs(element.getAttribute(attribute));
        if (value == null) return {
          reason: "An unsupported timing format needs manual editing."
        };
        const next = value * scale + (attribute === "dur" ? 0 : offset);
        if (next < -80 || duration && next > duration + 500) return {
          reason: "The proposed correction moves timing outside the recording."
        };
        element.setAttribute(attribute, `${(Math.max(0, next) / 1e3).toFixed(3)}s`);
      }
      const ttml = (new XMLSerializer).serializeToString(a.document), result = validateTTML(ttml, duration);
      if (!result || result.issues.length || result.syncType !== a.syncType) return {
        reason: "The proposal did not preserve the original timing structure."
      };
      const lines = a.anchors.slice(0, 160).map((line, i) => ({
        text: line.text,
        before: line.begin,
        after: result.anchors[i]?.begin ?? Math.max(0, line.begin * scale + offset),
        reference: y.get(line.text) ?? null
      }));
      return {
        ttml: ttml,
        original: original,
        kind: scale === 1 ? "offset" : "drift",
        offsetMs: Math.round(offset),
        driftPerMinuteMs: Math.round((scale - 1) * 6e4),
        anchors: points.length,
        medianErrorMs: Math.round(model.median),
        lines: lines
      };
    }
    return {
      validateTTML: validateTTML,
      proposeTiming: proposeTiming
    };
  })();
  (function() {
    try {
      if (typeof document < "u") {
        var e = document.createElement("style");
        e.appendChild(document.createTextNode(`.cls-settings[data-v-7cf3c5ee]{flex-direction:column;gap:12px;max-width:720px;display:flex}.hint[data-v-7cf3c5ee]{opacity:.7;margin:0}.row[data-v-7cf3c5ee]{align-items:center;gap:8px;display:flex}.sources[data-v-7cf3c5ee]{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.sources li[data-v-7cf3c5ee]{background:#7f7f7f1f;border-radius:8px;align-items:center;gap:10px;padding:6px 10px;display:flex}.text[data-v-7cf3c5ee]{flex-direction:column;flex:1;min-width:0;display:flex}.text small[data-v-7cf3c5ee]{opacity:.6;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.state[data-v-7cf3c5ee]{opacity:.7;font-size:11px}button[data-v-7cf3c5ee]{cursor:pointer}.key[data-v-7cf3c5ee]{flex-direction:column;gap:4px;display:flex}.blocked[data-v-7cf3c5ee]{opacity:.7;font-size:12px}.log[data-v-7cf3c5ee]{opacity:.8;white-space:pre-wrap;margin:0;font-size:11px}\n/*$vite$:1*/`)), 
        document.head.appendChild(e);
      }
    } catch (a) {
      console.error("vite-plugin-css-injected-by-js", a);
    }
  })();
  var J0 = (e, n) => () => (n || (e((n = {
    exports: {}
  }).exports, n, n.exports), e = null), n.exports);
  function Zn(e) {
    const n = Object.create(null);
    for (const s of e.split(",")) n[s] = 1;
    return s => s in n;
  }
  var Oe = process.env.NODE_ENV !== "production" ? Object.freeze({}) : {}, Dr = process.env.NODE_ENV !== "production" ? Object.freeze([]) : [], Qe = () => {}, Cd = () => !1, is = e => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Yi = e => e.startsWith("onUpdate:"), Me = Object.assign, uc = (e, n) => {
    const s = e.indexOf(n);
    s > -1 && e.splice(s, 1);
  }, Z0 = Object.prototype.hasOwnProperty, _e = (e, n) => Z0.call(e, n), J = Array.isArray, qn = e => ss(e) === "[object Map]", So = e => ss(e) === "[object Set]", up = e => ss(e) === "[object Date]", ne = e => typeof e == "function", Te = e => typeof e == "string", _n = e => typeof e == "symbol", ye = e => e !== null && typeof e == "object", cc = e => (ye(e) || ne(e)) && ne(e.then) && ne(e.catch), Ad = Object.prototype.toString, ss = e => Ad.call(e), ac = e => ss(e).slice(8, -1), Go = e => ss(e) === "[object Object]", fc = e => Te(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ui = Zn(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), X0 = Zn("bind,cloak,else-if,else,for,html,if,model,on,once,pre,show,slot,text,memo"), jo = e => {
    const n = Object.create(null);
    return s => n[s] || (n[s] = e(s));
  }, Q0 = /-\w/g, ct = jo(e => e.replace(Q0, n => n.slice(1).toUpperCase())), ew = /\B([A-Z])/g, Wt = jo(e => e.replace(ew, "-$1").toLowerCase()), zo = jo(e => e.charAt(0).toUpperCase() + e.slice(1)), Ar = jo(e => e ? `on${zo(e)}` : ""), Cn = (e, n) => !Object.is(e, n), ri = (e, ...n) => {
    for (let s = 0; s < e.length; s++) e[s](...n);
  }, Co = (e, n, s, i = !1) => {
    Object.defineProperty(e, n, {
      configurable: !0,
      enumerable: !1,
      writable: i,
      value: s
    });
  }, pc = e => {
    const n = parseFloat(e);
    return isNaN(n) ? e : n;
  }, cp = e => {
    const n = Te(e) ? Number(e) : NaN;
    return isNaN(n) ? e : n;
  }, ap, os = () => ap || (ap = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
  function dc(e) {
    if (J(e)) {
      const n = {};
      for (let s = 0; s < e.length; s++) {
        const i = e[s], l = Te(i) ? iw(i) : dc(i);
        if (l) for (const u in l) n[u] = l[u];
      }
      return n;
    } else if (Te(e) || ye(e)) return e;
  }
  var tw = /;(?![^(]*\))/g, nw = /:([^]+)/, rw = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
  function iw(e) {
    const n = {};
    return e.replace(rw, s => s.startsWith("/*") ? "" : s).split(tw).forEach(s => {
      if (s) {
        const i = s.split(nw);
        i.length > 1 && (n[i[0].trim()] = i[1].trim());
      }
    }), n;
  }
  function hc(e) {
    let n = "";
    if (Te(e)) n = e; else if (J(e)) for (let s = 0; s < e.length; s++) {
      const i = hc(e[s]);
      i && (n += i + " ");
    } else if (ye(e)) for (const s in e) e[s] && (n += s + " ");
    return n.trim();
  }
  var sw = "html,body,base,head,link,meta,style,title,address,article,aside,footer,header,hgroup,h1,h2,h3,h4,h5,h6,nav,section,div,dd,dl,dt,figcaption,figure,picture,hr,img,li,main,ol,p,pre,ul,a,b,abbr,bdi,bdo,br,cite,code,data,dfn,em,i,kbd,mark,q,rp,rt,ruby,s,samp,small,span,strong,sub,sup,time,u,var,wbr,area,audio,map,track,video,embed,object,param,source,canvas,script,noscript,del,ins,caption,col,colgroup,table,thead,tbody,td,th,tr,button,datalist,fieldset,form,input,label,legend,meter,optgroup,option,output,progress,select,textarea,details,dialog,menu,summary,template,blockquote,iframe,tfoot", ow = "svg,animate,animateMotion,animateTransform,circle,clipPath,color-profile,defs,desc,discard,ellipse,feBlend,feColorMatrix,feComponentTransfer,feComposite,feConvolveMatrix,feDiffuseLighting,feDisplacementMap,feDistantLight,feDropShadow,feFlood,feFuncA,feFuncB,feFuncG,feFuncR,feGaussianBlur,feImage,feMerge,feMergeNode,feMorphology,feOffset,fePointLight,feSpecularLighting,feSpotLight,feTile,feTurbulence,filter,foreignObject,g,hatch,hatchpath,image,line,linearGradient,marker,mask,mesh,meshgradient,meshpatch,meshrow,metadata,mpath,path,pattern,polygon,polyline,radialGradient,rect,set,solidcolor,stop,switch,symbol,text,textPath,title,tspan,unknown,use,view", lw = "annotation,annotation-xml,maction,maligngroup,malignmark,math,menclose,merror,mfenced,mfrac,mfraction,mglyph,mi,mlabeledtr,mlongdiv,mmultiscripts,mn,mo,mover,mpadded,mphantom,mprescripts,mroot,mrow,ms,mscarries,mscarry,msgroup,msline,mspace,msqrt,msrow,mstack,mstyle,msub,msubsup,msup,mtable,mtd,mtext,mtr,munder,munderover,none,semantics", uw = Zn(sw), cw = Zn(ow), aw = Zn(lw), fw = "itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", pw = Zn(fw);
  function Md(e) {
    return !!e || e === "";
  }
  function dw(e, n, s) {
    if (e.length !== n.length) return !1;
    let i = !0;
    for (let l = 0; i && l < e.length; l++) i = Yo(e[l], n[l], s);
    return i;
  }
  function fp(e, n, s) {
    if (e.size !== n.size) return !1;
    const i = Array.from(n), l = new Uint8Array(i.length);
    for (const u of e) {
      let a = -1;
      for (let f = 0; f < i.length; f++) if (!l[f] && Yo(u, i[f], s)) {
        a = f;
        break;
      }
      if (a < 0) return !1;
      l[a] = 1;
    }
    return !0;
  }
  function hw(e, n, s) {
    let i = qn(e), l = qn(n);
    if (i || l || (i = So(e), l = So(n), i || l)) return i && l ? fp(e, n, s) : !1;
    if (Object.keys(e).length !== Object.keys(n).length) return !1;
    for (const u in e) {
      const a = e.hasOwnProperty(u), f = n.hasOwnProperty(u);
      if (a && !f || !a && f || !Yo(e[u], n[u], s)) return !1;
    }
    return String(e) === String(n);
  }
  function pp(e, n, s, i) {
    s || (s = [ new Map, new Map ]);
    const [l, u] = s;
    if (l.has(e) || u.has(n)) return l.get(e) === n && u.get(n) === e;
    l.set(e, n), u.set(n, e);
    const a = i(e, n, s);
    return l.delete(e), u.delete(n), a;
  }
  function Yo(e, n, s) {
    if (e === n) return !0;
    let i = up(e), l = up(n);
    return i || l ? i && l ? e.getTime() === n.getTime() : !1 : (i = _n(e), l = _n(n), 
    i || l ? e === n : (i = J(e), l = J(n), i || l ? i && l ? pp(e, n, s, dw) : !1 : (i = ye(e), 
    l = ye(n), i || l ? !i || !l ? !1 : pp(e, n, s, hw) : String(e) === String(n))));
  }
  var Td = e => !!(e && e.__v_isRef === !0), Mr = e => Te(e) ? e : e == null ? "" : J(e) || ye(e) && (e.toString === Ad || !ne(e.toString)) ? Td(e) ? Mr(e.value) : JSON.stringify(e, Dd, 2) : String(e), Dd = (e, n) => Td(n) ? Dd(e, n.value) : qn(n) ? {
    [`Map(${n.size})`]: [ ...n.entries() ].reduce((s, [i, l], u) => (s[Eu(i, u) + " =>"] = l, 
    s), {})
  } : So(n) ? {
    [`Set(${n.size})`]: [ ...n.values() ].map(s => Eu(s))
  } : _n(n) ? Eu(n) : ye(n) && !J(n) && !Go(n) ? String(n) : n, Eu = (e, n = "") => {
    var s;
    return _n(e) ? `Symbol(${(s = e.description) != null ? s : n})` : e;
  };
  function vn(e, ...n) {
    console.warn(`[Vue warn] ${e}`, ...n);
  }
  var ut, gw = class {
    constructor(e = !1) {
      this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], 
      this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && ut && (ut.active ? (this.parent = ut, 
      this.index = (ut.scopes || (ut.scopes = [])).push(this) - 1) : (this._active = !1, 
      this._warnOnRun = !1));
    }
    get active() {
      return this._active;
    }
    pause() {
      if (this._active) {
        this._isPaused = !0;
        let e, n;
        if (this.scopes) {
          const s = this.scopes.slice();
          for (e = 0, n = s.length; e < n; e++) s[e].pause();
        }
        for (e = 0, n = this.effects.length; e < n; e++) this.effects[e].pause();
      }
    }
    resume() {
      if (this._active && this._isPaused) {
        this._isPaused = !1;
        let e, n;
        if (this.scopes) {
          const i = this.scopes.slice();
          for (e = 0, n = i.length; e < n; e++) i[e].resume();
        }
        const s = this.effects.slice();
        for (e = 0, n = s.length; e < n; e++) s[e].resume();
      }
    }
    run(e) {
      if (this._active) {
        const n = ut;
        try {
          return ut = this, e();
        } finally {
          ut = n;
        }
      } else process.env.NODE_ENV !== "production" && this._warnOnRun && vn("cannot run an inactive effect scope.");
    }
    on() {
      ++this._on === 1 && (this.prevScope = ut, ut = this);
    }
    off() {
      if (this._on > 0 && --this._on === 0) {
        if (ut === this) ut = this.prevScope; else {
          let e = ut;
          for (;e; ) {
            if (e.prevScope === this) {
              e.prevScope = this.prevScope;
              break;
            }
            e = e.prevScope;
          }
        }
        this.prevScope = void 0;
      }
    }
    stop(e) {
      if (this._active) {
        this._active = !1;
        let n, s;
        for (n = 0, s = this.effects.length; n < s; n++) this.effects[n].stop();
        for (this.effects.length = 0, n = 0, s = this.cleanups.length; n < s; n++) this.cleanups[n]();
        if (this.cleanups.length = 0, this.scopes) {
          const i = this.scopes.slice();
          for (n = 0, s = i.length; n < s; n++) i[n].stop(!0);
          this.scopes.length = 0;
        }
        if (!this.detached && this.parent && !e) {
          const i = this.parent.scopes.pop();
          i && i !== this && (this.parent.scopes[this.index] = i, i.index = this.index);
        }
        this.parent = void 0;
      }
    }
  };
  function _w() {
    return ut;
  }
  var Ne, wu = new WeakSet, Id = class {
    constructor(e) {
      this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, 
      this.cleanup = void 0, this.scheduler = void 0, ut && (ut.active ? ut.effects.push(this) : this.flags &= -2);
    }
    pause() {
      this.flags |= 64;
    }
    resume() {
      this.flags & 64 && (this.flags &= -65, wu.has(this) && (wu.delete(this), this.trigger()));
    }
    notify() {
      this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pd(this);
    }
    run() {
      if (!(this.flags & 1)) return this.fn();
      this.flags |= 2, dp(this), Ld(this);
      const e = Ne, n = gn;
      Ne = this, gn = !0;
      try {
        return this.fn();
      } finally {
        process.env.NODE_ENV !== "production" && Ne !== this && vn("Active effect was not restored correctly - this is likely a Vue internal bug."), 
        Vd(this), Ne = e, gn = n, this.flags &= -3;
      }
    }
    stop() {
      if (this.flags & 1) {
        for (let e = this.deps; e; e = e.nextDep) vc(e);
        this.deps = this.depsTail = void 0, dp(this), this.onStop && this.onStop(), this.flags &= -2;
      }
    }
    trigger() {
      this.flags & 64 ? wu.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
    }
    runIfDirty() {
      Bu(this) && this.run();
    }
    get dirty() {
      return Bu(this);
    }
  }, Rd = 0, Wi, Bi;
  function Pd(e, n = !1) {
    if (e.flags |= 8, n) {
      e.next = Bi, Bi = e;
      return;
    }
    e.next = Wi, Wi = e;
  }
  function gc() {
    Rd++;
  }
  function _c() {
    if (--Rd > 0) return;
    if (Bi) {
      let n = Bi;
      for (Bi = void 0; n; ) {
        const s = n.next;
        n.next = void 0, n.flags &= -9, n = s;
      }
    }
    let e;
    for (;Wi; ) {
      let n = Wi;
      for (Wi = void 0; n; ) {
        const s = n.next;
        if (n.next = void 0, n.flags &= -9, n.flags & 1) try {
          n.trigger();
        } catch (i) {
          e || (e = i);
        }
        n = s;
      }
    }
    if (e) throw e;
  }
  function Ld(e) {
    for (let n = e.deps; n; n = n.nextDep) n.version = -1, n.prevActiveLink = n.dep.activeLink, 
    n.dep.activeLink = n;
  }
  function Vd(e) {
    let n, s = e.depsTail, i = s;
    for (;i; ) {
      const l = i.prevDep;
      i.version === -1 ? (i === s && (s = l), vc(i), vw(i)) : n = i, i.dep.activeLink = i.prevActiveLink, 
      i.prevActiveLink = void 0, i = l;
    }
    e.deps = n, e.depsTail = s;
  }
  function Bu(e) {
    for (let n = e.deps; n; n = n.nextDep) if (n.dep.version !== n.version || n.dep.computed && ($d(n.dep.computed) || n.dep.version !== n.version)) return !0;
    return !!e._dirty;
  }
  function $d(e) {
    if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qi) || (e.globalVersion = qi, 
    !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Bu(e)))) return;
    e.flags |= 2;
    const n = e.dep, s = Ne, i = gn;
    Ne = e, gn = !0;
    try {
      Ld(e);
      const l = e.fn(e._value);
      (n.version === 0 || Cn(l, e._value)) && (e.flags |= 128, e._value = l, n.version++);
    } catch (l) {
      throw n.version++, l;
    } finally {
      Ne = s, gn = i, Vd(e), e.flags &= -3;
    }
  }
  function vc(e, n = !1) {
    const {dep: s, prevSub: i, nextSub: l} = e;
    if (i && (i.nextSub = l, e.prevSub = void 0), l && (l.prevSub = i, e.nextSub = void 0), 
    process.env.NODE_ENV !== "production" && s.subsHead === e && (s.subsHead = l), s.subs === e && (s.subs = i, 
    !i && s.computed)) {
      s.computed.flags &= -5;
      for (let u = s.computed.deps; u; u = u.nextDep) vc(u, !0);
    }
    !n && ! --s.sc && s.map && s.map.delete(s.key);
  }
  function vw(e) {
    const {prevDep: n, nextDep: s} = e;
    n && (n.nextDep = s, e.prevDep = void 0), s && (s.prevDep = n, e.nextDep = void 0);
  }
  var gn = !0, Fd = [];
  function tn() {
    Fd.push(gn), gn = !1;
  }
  function nn() {
    const e = Fd.pop();
    gn = e === void 0 ? !0 : e;
  }
  function dp(e) {
    const {cleanup: n} = e;
    if (e.cleanup = void 0, n) {
      const s = Ne;
      Ne = void 0;
      try {
        n();
      } finally {
        Ne = s;
      }
    }
  }
  var qi = 0, mw = class {
    constructor(e, n) {
      this.sub = e, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
    }
  }, mc = class {
    constructor(e) {
      this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, 
      this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0, process.env.NODE_ENV !== "production" && (this.subsHead = void 0);
    }
    track(e) {
      if (!Ne || !gn || Ne === this.computed) return;
      let n = this.activeLink;
      if (n === void 0 || n.sub !== Ne) n = this.activeLink = new mw(Ne, this), Ne.deps ? (n.prevDep = Ne.depsTail, 
      Ne.depsTail.nextDep = n, Ne.depsTail = n) : Ne.deps = Ne.depsTail = n, Ud(n); else if (n.version === -1 && (n.version = this.version, 
      n.nextDep)) {
        const s = n.nextDep;
        s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = Ne.depsTail, 
        n.nextDep = void 0, Ne.depsTail.nextDep = n, Ne.depsTail = n, Ne.deps === n && (Ne.deps = s);
      }
      return process.env.NODE_ENV !== "production" && Ne.onTrack && Ne.onTrack(Me({
        effect: Ne
      }, e)), n;
    }
    trigger(e) {
      this.version++, qi++, this.notify(e);
    }
    notify(e) {
      gc();
      try {
        if (process.env.NODE_ENV !== "production") for (let n = this.subsHead; n; n = n.nextSub) n.sub.onTrigger && !(n.sub.flags & 8) && n.sub.onTrigger(Me({
          effect: n.sub
        }, e));
        for (let n = this.subs; n; n = n.prevSub) n.sub.notify() && n.sub.dep.notify();
      } finally {
        _c();
      }
    }
  };
  function Ud(e) {
    if (e.dep.sc++, e.sub.flags & 4) {
      const n = e.dep.computed;
      if (n && !e.dep.subs) {
        n.flags |= 20;
        for (let i = n.deps; i; i = i.nextDep) Ud(i);
      }
      const s = e.dep.subs;
      s !== e && (e.prevSub = s, s && (s.nextSub = e)), process.env.NODE_ENV !== "production" && e.dep.subsHead === void 0 && (e.dep.subsHead = e), 
      e.dep.subs = e;
    }
  }
  var Hu = new WeakMap, Rr = Symbol(process.env.NODE_ENV !== "production" ? "Object iterate" : ""), ku = Symbol(process.env.NODE_ENV !== "production" ? "Map keys iterate" : ""), Ji = Symbol(process.env.NODE_ENV !== "production" ? "Array iterate" : "");
  function Xe(e, n, s) {
    if (gn && Ne) {
      let i = Hu.get(e);
      i || Hu.set(e, i = new Map);
      let l = i.get(s);
      l || (i.set(s, l = new mc), l.map = i, l.key = s), process.env.NODE_ENV !== "production" ? l.track({
        target: e,
        type: n,
        key: s
      }) : l.track();
    }
  }
  function An(e, n, s, i, l, u) {
    const a = Hu.get(e);
    if (!a) {
      qi++;
      return;
    }
    const f = p => {
      p && (process.env.NODE_ENV !== "production" ? p.trigger({
        target: e,
        type: n,
        key: s,
        newValue: i,
        oldValue: l,
        oldTarget: u
      }) : p.trigger());
    };
    if (gc(), n === "clear") a.forEach(f); else {
      const p = J(e), v = p && fc(s);
      if (p && s === "length") {
        const m = Number(i);
        a.forEach((b, O) => {
          (O === "length" || O === Ji || !_n(O) && O >= m) && f(b);
        });
      } else switch ((s !== void 0 || a.has(void 0)) && f(a.get(s)), v && f(a.get(Ji)), 
      n) {
       case "add":
        p ? v && f(a.get("length")) : (f(a.get(Rr)), qn(e) && f(a.get(ku)));
        break;

       case "delete":
        p || (f(a.get(Rr)), qn(e) && f(a.get(ku)));
        break;

       case "set":
        qn(e) && f(a.get(Rr));
      }
    }
    _c();
  }
  function ni(e) {
    const n = ce(e);
    return n === e || (Xe(n, "iterate", Ji), xt(e)) ? n : rn(e) ? Jn(e) ? n.map(s => dr(sn(s))) : n.map(dr) : n.map(sn);
  }
  function qo(e) {
    return Xe(e = ce(e), "iterate", Ji), e;
  }
  function On(e, n) {
    return rn(e) ? dr(Jn(e) ? sn(n) : n) : sn(n);
  }
  var yw = {
    __proto__: null,
    [Symbol.iterator]() {
      return xu(this, Symbol.iterator, e => On(this, e));
    },
    concat(...e) {
      return ni(this).concat(...e.map(n => J(n) ? ni(n) : n));
    },
    entries() {
      return xu(this, "entries", e => (e[1] = On(this, e[1]), e));
    },
    every(e, n) {
      return Hn(this, "every", e, n, void 0, arguments);
    },
    filter(e, n) {
      return Hn(this, "filter", e, n, s => s.map(i => On(this, i)), arguments);
    },
    find(e, n) {
      return Hn(this, "find", e, n, s => On(this, s), arguments);
    },
    findIndex(e, n) {
      return Hn(this, "findIndex", e, n, void 0, arguments);
    },
    findLast(e, n) {
      return Hn(this, "findLast", e, n, s => On(this, s), arguments);
    },
    findLastIndex(e, n) {
      return Hn(this, "findLastIndex", e, n, void 0, arguments);
    },
    forEach(e, n) {
      return Hn(this, "forEach", e, n, void 0, arguments);
    },
    includes(...e) {
      return Nu(this, "includes", e);
    },
    indexOf(...e) {
      return Nu(this, "indexOf", e);
    },
    join(e) {
      return ni(this).join(e);
    },
    lastIndexOf(...e) {
      return Nu(this, "lastIndexOf", e);
    },
    map(e, n) {
      return Hn(this, "map", e, n, void 0, arguments);
    },
    pop() {
      return Ii(this, "pop");
    },
    push(...e) {
      return Ii(this, "push", e);
    },
    reduce(e, ...n) {
      return gp(this, "reduce", e, n);
    },
    reduceRight(e, ...n) {
      return gp(this, "reduceRight", e, n);
    },
    shift() {
      return Ii(this, "shift");
    },
    some(e, n) {
      return Hn(this, "some", e, n, void 0, arguments);
    },
    splice(...e) {
      return Ii(this, "splice", e);
    },
    toReversed() {
      return ni(this).toReversed();
    },
    toSorted(e) {
      return ni(this).toSorted(e);
    },
    toSpliced(...e) {
      return ni(this).toSpliced(...e);
    },
    unshift(...e) {
      return Ii(this, "unshift", e);
    },
    values() {
      return xu(this, "values", e => On(this, e));
    }
  };
  function xu(e, n, s) {
    const i = qo(e), l = i[n], u = l.call(i);
    if (i !== e && !xt(e)) {
      if (u[Symbol.toStringTag] === "Array Iterator") {
        const a = Object.create(Object.getPrototypeOf(u));
        return a.next = () => hp(u.next(), s), l !== Wd[n] && Object.defineProperties(a, {
          return: {
            get() {
              const f = u.return;
              return typeof f == "function" ? f.bind(u) : f;
            }
          },
          throw: {
            get() {
              const f = u.throw;
              return typeof f == "function" ? f.bind(u) : f;
            }
          }
        }), a;
      }
      u._next = u.next, u.next = () => hp(u._next(), s);
    }
    return u;
  }
  function hp(e, n) {
    return e.done || (e.value = n(e.value)), e;
  }
  var Wd = Array.prototype;
  function Hn(e, n, s, i, l, u) {
    const a = qo(e), f = a !== e && !xt(e), p = a[n];
    if (p !== Wd[n]) {
      const b = p.apply(e, u);
      return f ? sn(b) : b;
    }
    let v = s;
    a !== e && (f ? v = function(b, O) {
      return s.call(this, On(e, b), O, e);
    } : s.length > 2 && (v = function(b, O) {
      return s.call(this, b, O, e);
    }));
    const m = p.call(a, v, i);
    return f && l ? l(m) : m;
  }
  function gp(e, n, s, i) {
    const l = qo(e), u = l !== e && !xt(e);
    let a = s, f = !1;
    l !== e && (u ? (f = i.length === 0, a = function(v, m, b) {
      return f && (f = !1, v = On(e, v)), s.call(this, v, On(e, m), b, e);
    }) : s.length > 3 && (a = function(v, m, b) {
      return s.call(this, v, m, b, e);
    }));
    const p = l[n](a, ...i);
    return f ? On(e, p) : p;
  }
  function Nu(e, n, s) {
    const i = ce(e);
    Xe(i, "iterate", Ji);
    const l = i[n](...s);
    return (l === -1 || l === !1) && Ao(s[0]) ? (s[0] = ce(s[0]), i[n](...s)) : l;
  }
  function Ii(e, n, s = []) {
    tn(), gc();
    const i = ce(e)[n].apply(e, s);
    return _c(), nn(), i;
  }
  var bw = Zn("__proto__,__v_isRef,__isVue"), Bd = new Set(Object.getOwnPropertyNames(Symbol).filter(e => e !== "arguments" && e !== "caller").map(e => Symbol[e]).filter(_n));
  function Ew(e) {
    _n(e) || (e = String(e));
    const n = ce(this);
    return Xe(n, "has", e), n.hasOwnProperty(e);
  }
  var Hd = class {
    constructor(e = !1, n = !1) {
      this._isReadonly = e, this._isShallow = n;
    }
    get(e, n, s) {
      if (n === "__v_skip") return e.__v_skip;
      const i = this._isReadonly, l = this._isShallow;
      if (n === "__v_isReactive") return !i;
      if (n === "__v_isReadonly") return i;
      if (n === "__v_isShallow") return l;
      if (n === "__v_raw") return s === (i ? l ? Yd : zd : l ? jd : Gd).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(s) ? e : void 0;
      const u = J(e);
      if (!i) {
        let f;
        if (u && (f = yw[n])) return f;
        if (n === "hasOwnProperty") return Ew;
      }
      const a = Reflect.get(e, n, ze(e) ? e : s);
      if ((_n(n) ? Bd.has(n) : bw(n)) || (i || Xe(e, "get", n), l)) return a;
      if (ze(a)) {
        const f = u && fc(n) ? a : a.value;
        return i && ye(f) ? Gu(f) : f;
      }
      return ye(a) ? i ? Gu(a) : ls(a) : a;
    }
  }, kd = class extends Hd {
    constructor(e = !1) {
      super(!1, e);
    }
    set(e, n, s, i) {
      let l = e[n];
      const u = J(e) && fc(n);
      if (!this._isShallow) {
        const p = rn(l);
        if (!xt(s) && !rn(s) && (l = ce(l), s = ce(s)), !u && ze(l) && !ze(s)) return p ? (process.env.NODE_ENV !== "production" && vn(`Set operation on key "${String(n)}" failed: target is readonly.`, e[n]), 
        !0) : (l.value = s, !0);
      }
      const a = u ? Number(n) < e.length : _e(e, n), f = Reflect.set(e, n, s, ze(e) ? e : i);
      return e === ce(i) && f && (a ? Cn(s, l) && An(e, "set", n, s, l) : An(e, "add", n, s)), 
      f;
    }
    deleteProperty(e, n) {
      const s = _e(e, n), i = e[n], l = Reflect.deleteProperty(e, n);
      return l && s && An(e, "delete", n, void 0, i), l;
    }
    has(e, n) {
      const s = Reflect.has(e, n);
      return (!_n(n) || !Bd.has(n)) && Xe(e, "has", n), s;
    }
    ownKeys(e) {
      return Xe(e, "iterate", J(e) ? "length" : Rr), Reflect.ownKeys(e);
    }
  }, Kd = class extends Hd {
    constructor(e = !1) {
      super(!0, e);
    }
    set(e, n) {
      return process.env.NODE_ENV !== "production" && vn(`Set operation on key "${String(n)}" failed: target is readonly.`, e), 
      !0;
    }
    deleteProperty(e, n) {
      return process.env.NODE_ENV !== "production" && vn(`Delete operation on key "${String(n)}" failed: target is readonly.`, e), 
      !0;
    }
  }, ww = new kd, xw = new Kd, Nw = new kd(!0), Ow = new Kd(!0), Ku = e => e, oo = e => Reflect.getPrototypeOf(e);
  function Sw(e, n, s) {
    return function(...i) {
      const l = this.__v_raw, u = ce(l), a = qn(u), f = e === "entries" || e === Symbol.iterator && a, p = e === "keys" && a, v = l[e](...i), m = s ? Ku : n ? dr : sn;
      return !n && Xe(u, "iterate", p ? ku : Rr), Me(Object.create(v), {
        next() {
          const {value: b, done: O} = v.next();
          return O ? {
            value: b,
            done: O
          } : {
            value: f ? [ m(b[0]), m(b[1]) ] : m(b),
            done: O
          };
        }
      });
    };
  }
  function lo(e) {
    return function(...n) {
      if (process.env.NODE_ENV !== "production") {
        const s = n[0] ? `on key "${n[0]}" ` : "";
        vn(`${zo(e)} operation ${s}failed: target is readonly.`, ce(this));
      }
      return e === "delete" ? !1 : e === "clear" ? void 0 : this;
    };
  }
  function Cw(e, n) {
    const s = {
      get(i) {
        const l = this.__v_raw, u = ce(l), a = ce(i);
        e || (Cn(i, a) && Xe(u, "get", i), Xe(u, "get", a));
        const {has: f} = oo(u), p = n ? Ku : e ? dr : sn;
        if (f.call(u, i)) return p(l.get(i));
        if (f.call(u, a)) return p(l.get(a));
        l !== u && l.get(i);
      },
      get size() {
        const i = this.__v_raw;
        return !e && Xe(ce(i), "iterate", Rr), i.size;
      },
      has(i) {
        const l = this.__v_raw, u = ce(l), a = ce(i);
        return e || (Cn(i, a) && Xe(u, "has", i), Xe(u, "has", a)), i === a ? l.has(i) : l.has(i) || l.has(a);
      },
      forEach(i, l) {
        const u = this, a = u.__v_raw, f = ce(a), p = n ? Ku : e ? dr : sn;
        return !e && Xe(f, "iterate", Rr), a.forEach((v, m) => i.call(l, p(v), p(m), u));
      }
    };
    return Me(s, e ? {
      add: lo("add"),
      set: lo("set"),
      delete: lo("delete"),
      clear: lo("clear")
    } : {
      add(i) {
        const l = ce(this), u = oo(l), a = ce(i), f = !n && !xt(i) && !rn(i) ? a : i;
        return u.has.call(l, f) || Cn(i, f) && u.has.call(l, i) || Cn(a, f) && u.has.call(l, a) || (l.add(f), 
        An(l, "add", f, f)), this;
      },
      set(i, l) {
        !n && !xt(l) && !rn(l) && (l = ce(l));
        const u = ce(this), {has: a, get: f} = oo(u);
        let p = a.call(u, i);
        p ? process.env.NODE_ENV !== "production" && _p(u, a, i) : (i = ce(i), p = a.call(u, i));
        const v = f.call(u, i);
        return u.set(i, l), p ? Cn(l, v) && An(u, "set", i, l, v) : An(u, "add", i, l), 
        this;
      },
      delete(i) {
        const l = ce(this), {has: u, get: a} = oo(l);
        let f = u.call(l, i);
        f ? process.env.NODE_ENV !== "production" && _p(l, u, i) : (i = ce(i), f = u.call(l, i));
        const p = a ? a.call(l, i) : void 0, v = l.delete(i);
        return f && An(l, "delete", i, void 0, p), v;
      },
      clear() {
        const i = ce(this), l = i.size !== 0, u = process.env.NODE_ENV !== "production" ? qn(i) ? new Map(i) : new Set(i) : void 0, a = i.clear();
        return l && An(i, "clear", void 0, void 0, u), a;
      }
    }), [ "keys", "values", "entries", Symbol.iterator ].forEach(i => {
      s[i] = Sw(i, e, n);
    }), s;
  }
  function Jo(e, n) {
    const s = Cw(e, n);
    return (i, l, u) => l === "__v_isReactive" ? !e : l === "__v_isReadonly" ? e : l === "__v_isShallow" ? n : l === "__v_raw" ? i : Reflect.get(_e(s, l) && l in i ? s : i, l, u);
  }
  var Aw = {
    get: Jo(!1, !1)
  }, Mw = {
    get: Jo(!1, !0)
  }, Tw = {
    get: Jo(!0, !1)
  }, Dw = {
    get: Jo(!0, !0)
  };
  function _p(e, n, s) {
    const i = ce(s);
    if (i !== s && n.call(e, i)) {
      const l = ac(e);
      vn(`Reactive ${l} contains both the raw and reactive versions of the same object${l === "Map" ? " as keys" : ""}, which can lead to inconsistencies. Avoid differentiating between the raw and reactive versions of an object and only use the reactive version if possible.`);
    }
  }
  var Gd = new WeakMap, jd = new WeakMap, zd = new WeakMap, Yd = new WeakMap;
  function Iw(e) {
    switch (e) {
     case "Object":
     case "Array":
      return 1;

     case "Map":
     case "Set":
     case "WeakMap":
     case "WeakSet":
      return 2;

     default:
      return 0;
    }
  }
  function ls(e) {
    return rn(e) ? e : Zo(e, !1, ww, Aw, Gd);
  }
  function Rw(e) {
    return Zo(e, !1, Nw, Mw, jd);
  }
  function Gu(e) {
    return Zo(e, !0, xw, Tw, zd);
  }
  function Mn(e) {
    return Zo(e, !0, Ow, Dw, Yd);
  }
  function Zo(e, n, s, i, l) {
    if (!ye(e)) return process.env.NODE_ENV !== "production" && vn(`value cannot be made ${n ? "readonly" : "reactive"}: ${String(e)}`), 
    e;
    if (e.__v_raw && !(n && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
    const u = l.get(e);
    if (u) return u;
    const a = Iw(ac(e));
    if (a === 0) return e;
    const f = new Proxy(e, a === 2 ? i : s);
    return l.set(e, f), f;
  }
  function Jn(e) {
    return rn(e) ? Jn(e.__v_raw) : !!(e && e.__v_isReactive);
  }
  function rn(e) {
    return !!(e && e.__v_isReadonly);
  }
  function xt(e) {
    return !!(e && e.__v_isShallow);
  }
  function Ao(e) {
    return e ? !!e.__v_raw : !1;
  }
  function ce(e) {
    const n = e && e.__v_raw;
    return n ? ce(n) : e;
  }
  function Pw(e) {
    return !_e(e, "__v_skip") && Object.isExtensible(e) && Co(e, "__v_skip", !0), e;
  }
  var sn = e => ye(e) ? ls(e) : e, dr = e => ye(e) ? Gu(e) : e;
  function ze(e) {
    return e ? e.__v_isRef === !0 : !1;
  }
  function Lw(e) {
    return Vw(e, !1);
  }
  function Vw(e, n) {
    return ze(e) ? e : new $w(e, n);
  }
  var $w = class {
    constructor(e, n) {
      this.dep = new mc, this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? e : ce(e), 
      this._value = n ? e : sn(e), this.__v_isShallow = n;
    }
    get value() {
      return process.env.NODE_ENV !== "production" ? this.dep.track({
        target: this,
        type: "get",
        key: "value"
      }) : this.dep.track(), this._value;
    }
    set value(e) {
      const n = this._rawValue, s = this.__v_isShallow || xt(e) || rn(e);
      e = s ? e : ce(e), Cn(e, n) && (this._rawValue = e, this._value = s ? e : sn(e), 
      process.env.NODE_ENV !== "production" ? this.dep.trigger({
        target: this,
        type: "set",
        key: "value",
        newValue: e,
        oldValue: n
      }) : this.dep.trigger());
    }
  };
  function pt(e) {
    return ze(e) ? e.value : e;
  }
  var Fw = {
    get: (e, n, s) => n === "__v_raw" ? e : pt(Reflect.get(e, n, s)),
    set: (e, n, s, i) => {
      const l = e[n];
      return ze(l) && !ze(s) ? (l.value = s, !0) : Reflect.set(e, n, s, i);
    }
  };
  function qd(e) {
    return Jn(e) ? e : new Proxy(e, Fw);
  }
  var Uw = class {
    constructor(e, n, s) {
      this.fn = e, this.setter = n, this._value = void 0, this.dep = new mc(this), this.__v_isRef = !0, 
      this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qi - 1, 
      this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
    }
    notify() {
      if (this.flags |= 16, !(this.flags & 8) && Ne !== this) return Pd(this, !0), !0;
      process.env.NODE_ENV;
    }
    get value() {
      const e = process.env.NODE_ENV !== "production" ? this.dep.track({
        target: this,
        type: "get",
        key: "value"
      }) : this.dep.track();
      return $d(this), e && (e.version = this.dep.version), this._value;
    }
    set value(e) {
      this.setter ? this.setter(e) : process.env.NODE_ENV !== "production" && vn("Write operation failed: computed value is readonly");
    }
  };
  function Ww(e, n, s = !1) {
    let i, l;
    ne(e) ? i = e : (i = e.get, l = e.set);
    const u = new Uw(i, l, s);
    return process.env.NODE_ENV !== "production" && n && !s && (u.onTrack = n.onTrack, 
    u.onTrigger = n.onTrigger), u;
  }
  var uo = {}, Mo = new WeakMap, Tr = void 0;
  function Bw(e, n = !1, s = Tr) {
    if (s) {
      let i = Mo.get(s);
      i || Mo.set(s, i = []), i.push(e);
    } else process.env.NODE_ENV !== "production" && !n && vn("onWatcherCleanup() was called when there was no active watcher to associate with.");
  }
  function Hw(e, n, s = Oe) {
    const {immediate: i, deep: l, once: u, scheduler: a, augmentJob: f, call: p} = s, v = z => {
      (s.onWarn || vn)("Invalid watch source: ", z, "A watch source can only be a getter/effect function, a ref, a reactive object, or an array of these types.");
    }, m = z => l ? z : xt(z) || l === !1 || l === 0 ? Yn(z, 1) : Yn(z);
    let b, O, A, K, L = !1, Z = !1;
    if (ze(e) ? (O = () => e.value, L = xt(e)) : Jn(e) ? (O = () => m(e), L = !0) : J(e) ? (Z = !0, 
    L = e.some(z => Jn(z) || xt(z)), O = () => e.map(z => {
      if (ze(z)) return z.value;
      if (Jn(z)) return m(z);
      if (ne(z)) return p ? p(z, 2) : z();
      process.env.NODE_ENV !== "production" && v(z);
    })) : ne(e) ? n ? O = p ? () => p(e, 2) : e : O = () => {
      if (A) {
        tn();
        try {
          A();
        } finally {
          nn();
        }
      }
      const z = Tr;
      Tr = b;
      try {
        return p ? p(e, 3, [ K ]) : e(K);
      } finally {
        Tr = z;
      }
    } : (O = Qe, process.env.NODE_ENV !== "production" && v(e)), n && l) {
      const z = O, Ie = l === !0 ? 1 / 0 : l;
      O = () => Yn(z(), Ie);
    }
    const pe = _w(), X = () => {
      b.stop(), pe && pe.active && uc(pe.effects, b);
    };
    if (u && n) {
      const z = n;
      n = (...Ie) => {
        try {
          return z(...Ie);
        } finally {
          X();
        }
      };
    }
    let ie = Z ? new Array(e.length).fill(uo) : uo;
    const tt = z => {
      if (!(!(b.flags & 1) || !b.dirty && !z)) if (n) {
        const Ie = b.run();
        if (z || l || L || (Z ? Ie.some(($e, Fe) => Cn($e, ie[Fe])) : Cn(Ie, ie))) {
          const $e = Tr;
          tn();
          try {
            A && A(), Tr = b;
            const Fe = [ Ie, ie === uo ? void 0 : Z && ie[0] === uo ? [] : ie, K ];
            ie = Ie, p ? p(n, 3, Fe) : n(...Fe);
          } finally {
            Tr = $e, nn();
          }
        }
      } else b.run();
    };
    return f && f(tt), b = new Id(O), b.scheduler = a ? () => a(tt, !1) : tt, K = z => Bw(z, !1, b), 
    A = b.onStop = () => {
      const z = Mo.get(b);
      if (z) {
        if (p) p(z, 4); else for (const Ie of z) Ie();
        Mo.delete(b);
      }
    }, process.env.NODE_ENV !== "production" && (b.onTrack = s.onTrack, b.onTrigger = s.onTrigger), 
    n ? i ? tt(!0) : ie = b.run() : a ? a(tt.bind(null, !0), !0) : b.run(), X.pause = b.pause.bind(b), 
    X.resume = b.resume.bind(b), X.stop = X, X;
  }
  function Yn(e, n = 1 / 0, s) {
    if (n <= 0 || !ye(e) || e.__v_skip || (s = s || new Map, (s.get(e) || 0) >= n)) return e;
    if (s.set(e, n), n--, ze(e)) Yn(e.value, n, s); else if (J(e)) for (let i = 0; i < e.length; i++) Yn(e[i], n, s); else if (So(e) || qn(e)) e.forEach(i => {
      Yn(i, n, s);
    }); else if (Go(e)) {
      for (const i in e) Yn(e[i], n, s);
      for (const i of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, i) && Yn(e[i], n, s);
    }
    return e;
  }
  var Pr = [];
  function go(e) {
    Pr.push(e);
  }
  function _o() {
    Pr.pop();
  }
  var Ou = !1;
  function B(e, ...n) {
    if (Ou) return;
    Ou = !0, tn();
    const s = Pr.length ? Pr[Pr.length - 1].component : null, i = s && s.appContext.config.warnHandler, l = kw();
    if (i) di(i, s, 11, [ e + n.map(u => {
      var a, f;
      return (f = (a = u.toString) == null ? void 0 : a.call(u)) != null ? f : JSON.stringify(u);
    }).join(""), s && s.proxy, l.map(({vnode: u}) => `at <${ps(s, u.type)}>`).join(`\n`), l ]); else {
      const u = [ `[Vue warn]: ${e}`, ...n ];
      l.length && u.push(`\n`, ...Kw(l)), console.warn(...u);
    }
    nn(), Ou = !1;
  }
  function kw() {
    let e = Pr[Pr.length - 1];
    if (!e) return [];
    const n = [];
    for (;e; ) {
      const s = n[0];
      s && s.vnode === e ? s.recurseCount++ : n.push({
        vnode: e,
        recurseCount: 0
      });
      const i = e.component && e.component.parent;
      e = i && i.vnode;
    }
    return n;
  }
  function Kw(e) {
    const n = [];
    return e.forEach((s, i) => {
      n.push(...i === 0 ? [] : [ `\n` ], ...Gw(s));
    }), n;
  }
  function Gw({vnode: e, recurseCount: n}) {
    const s = n > 0 ? `... (${n} recursive calls)` : "", i = e.component ? e.component.parent == null : !1, l = ` at <${ps(e.component, e.type, i)}`, u = ">" + s;
    return e.props ? [ l, ...jw(e.props), u ] : [ l + u ];
  }
  function jw(e) {
    const n = [], s = Object.keys(e);
    return s.slice(0, 3).forEach(i => {
      n.push(...Jd(i, e[i]));
    }), s.length > 3 && n.push(" ..."), n;
  }
  function Jd(e, n, s) {
    return Te(n) ? (n = JSON.stringify(n), s ? n : [ `${e}=${n}` ]) : typeof n == "number" || typeof n == "boolean" || n == null ? s ? n : [ `${e}=${n}` ] : ze(n) ? (n = Jd(e, ce(n.value), !0), 
    s ? n : [ `${e}=Ref<`, n, ">" ]) : ne(n) ? [ `${e}=fn${n.name ? `<${n.name}>` : ""}` ] : (n = ce(n), 
    s ? n : [ `${e}=`, n ]);
  }
  var yc = {
    sp: "serverPrefetch hook",
    bc: "beforeCreate hook",
    c: "created hook",
    bm: "beforeMount hook",
    m: "mounted hook",
    bu: "beforeUpdate hook",
    u: "updated",
    bum: "beforeUnmount hook",
    um: "unmounted hook",
    a: "activated hook",
    da: "deactivated hook",
    ec: "errorCaptured hook",
    rtc: "renderTracked hook",
    rtg: "renderTriggered hook",
    0: "setup function",
    1: "render function",
    2: "watcher getter",
    3: "watcher callback",
    4: "watcher cleanup function",
    5: "native event handler",
    6: "component event handler",
    7: "vnode hook",
    8: "directive hook",
    9: "transition hook",
    10: "app errorHandler",
    11: "app warnHandler",
    12: "ref function",
    13: "async component loader",
    14: "scheduler flush",
    15: "component update",
    16: "app unmount cleanup function"
  };
  function di(e, n, s, i) {
    try {
      return i ? e(...i) : e();
    } catch (l) {
      us(l, n, s);
    }
  }
  function mn(e, n, s, i) {
    if (ne(e)) {
      const l = di(e, n, s, i);
      return l && cc(l) && l.catch(u => {
        us(u, n, s);
      }), l;
    }
    if (J(e)) {
      const l = [];
      for (let u = 0; u < e.length; u++) l.push(mn(e[u], n, s, i));
      return l;
    } else process.env.NODE_ENV !== "production" && B(`Invalid value type passed to callWithAsyncErrorHandling(): ${typeof e}`);
  }
  function us(e, n, s, i = !0) {
    const l = n ? n.vnode : null, {errorHandler: u, throwUnhandledErrorInProduction: a} = n && n.appContext.config || Oe;
    if (n) {
      let f = n.parent;
      const p = n.proxy, v = process.env.NODE_ENV !== "production" ? yc[s] : `https://vuejs.org/error-reference/#runtime-${s}`;
      for (;f; ) {
        const m = f.ec;
        if (m) {
          for (let b = 0; b < m.length; b++) if (m[b](e, p, v) === !1) return;
        }
        f = f.parent;
      }
      if (u) {
        tn(), di(u, null, 10, [ e, p, v ]), nn();
        return;
      }
    }
    zw(e, s, l, i, a);
  }
  function zw(e, n, s, i = !0, l = !1) {
    if (process.env.NODE_ENV !== "production") {
      const u = yc[n];
      if (s && go(s), B(`Unhandled error${u ? ` during execution of ${u}` : ""}`), s && _o(), 
      i) throw e;
      console.error(e);
    } else {
      if (l) throw e;
      console.error(e);
    }
  }
  var wt = [], pn = -1, Sn = [], fr = null, ii = 0, Zd = Promise.resolve(), To = null, Yw = 100;
  function Xd(e) {
    const n = To || Zd;
    return e ? n.then(this ? e.bind(this) : e) : n;
  }
  function qw(e) {
    let n = pn + 1, s = wt.length;
    for (;n < s; ) {
      const i = n + s >>> 1, l = wt[i], u = Zi(l);
      u < e || u === e && l.flags & 2 ? n = i + 1 : s = i;
    }
    return n;
  }
  function Xo(e) {
    if (!(e.flags & 1)) {
      const n = Zi(e), s = wt[wt.length - 1];
      !s || !(e.flags & 2) && n >= Zi(s) ? wt.push(e) : wt.splice(qw(n), 0, e), e.flags |= 1, 
      Qd();
    }
  }
  function Qd() {
    To || (To = Zd.then(rh));
  }
  function eh(e) {
    if (!J(e)) fr && e.id === -1 ? fr.splice(ii + 1, 0, e) : e.flags & 1 || (Sn.push(e), 
    e.flags |= 1); else for (let n = 0; n < e.length; n++) Sn.push(e[n]);
    Qd();
  }
  function th(e, n, s, i = pn + 1) {
    for (process.env.NODE_ENV !== "production" && (s = s || new Map); i < wt.length; i++) {
      const l = wt[i];
      if (l && l.flags & 2) {
        if (e && l.id !== e.uid || n !== void 0 && !(l.id >= n) || process.env.NODE_ENV !== "production" && bc(s, l)) continue;
        wt.splice(i, 1), i = e ? i - 1 : pn, l.flags & 4 && (l.flags &= -2), l(), l.flags & 4 || (l.flags &= -2);
      }
    }
  }
  function nh(e, n, s = 0) {
    if (Sn.length) {
      let i = Sn, l = 0;
      if (n) {
        i = [];
        for (let a = 0; a < Sn.length; a++) {
          const f = Sn[a];
          (f.i !== void 0 ? !f.i || f.i.uid < s : n.has(f)) ? Sn[l++] = f : i.push(f);
        }
      }
      const u = [ ...new Set(i) ].sort((a, f) => Zi(a) - Zi(f));
      if (Sn.length = l, fr) {
        for (let a = 0; a < u.length; a++) fr.push(u[a]);
        return;
      }
      for (fr = u, process.env.NODE_ENV !== "production" && (e = e || new Map), ii = 0; ii < fr.length; ii++) {
        const a = fr[ii];
        process.env.NODE_ENV !== "production" && bc(e, a) || (a.flags & 4 && (a.flags &= -2), 
        a.flags & 8 || a(), a.flags &= -2);
      }
      fr = null, ii = 0;
    }
  }
  var Su = !1;
  function Jw(e, n) {
    if (Su) {
      e();
      return;
    }
    const s = n === void 0 ? void 0 : new Set(Sn);
    e(), Su = !0;
    try {
      th(void 0, n), nh(void 0, s, n);
    } finally {
      Su = !1;
    }
  }
  var Zi = e => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
  function rh(e) {
    process.env.NODE_ENV !== "production" && (e = e || new Map);
    const n = process.env.NODE_ENV !== "production" ? s => bc(e, s) : Qe;
    try {
      for (pn = 0; pn < wt.length; pn++) {
        const s = wt[pn];
        if (s && !(s.flags & 8)) {
          if (process.env.NODE_ENV !== "production" && n(s)) continue;
          s.flags & 4 && (s.flags &= -2), di(s, s.i, s.i ? 15 : 14), s.flags & 4 || (s.flags &= -2);
        }
      }
    } finally {
      for (;pn < wt.length; pn++) {
        const s = wt[pn];
        s && (s.flags &= -2);
      }
      pn = -1, wt.length = 0, nh(e), To = null, (wt.length || Sn.length) && rh(e);
    }
  }
  function bc(e, n) {
    const s = e.get(n) || 0;
    if (s > Yw) {
      const i = n.i, l = i && kh(i.type);
      return us(`Maximum recursive updates exceeded${l ? ` in component <${l}>` : ""}. This means you have a reactive effect that is mutating its own dependencies and thus recursively triggering itself. Possible sources include component template, render function, updated hook or watcher source function.`, null, 10), 
      !0;
    }
    return e.set(n, s + 1), !1;
  }
  var Bt = !1, vp = e => {
    try {
      return Bt;
    } finally {
      Bt = e;
    }
  }, vo = new Map;
  process.env.NODE_ENV !== "production" && (os().__VUE_HMR_RUNTIME__ = {
    createRecord: Cu(ih),
    rerender: Cu(Qw),
    reload: Cu(ex)
  });
  var $r = new Map;
  function Zw(e) {
    const n = e.type.__hmrId;
    let s = $r.get(n);
    s || (ih(n, e.type), s = $r.get(n)), s.instances.add(e);
  }
  function Xw(e) {
    $r.get(e.type.__hmrId).instances.delete(e);
  }
  function ih(e, n) {
    return $r.has(e) ? !1 : ($r.set(e, {
      initialDef: Do(n),
      instances: new Set
    }), !0);
  }
  function Do(e) {
    return Kh(e) ? e.__vccOpts : e;
  }
  function Qw(e, n) {
    const s = $r.get(e);
    s && (s.initialDef.render = n, [ ...s.instances ].forEach(i => {
      n && (i.render = n, Do(i.type).render = n), i.renderCache = [], Bt = !0, i.job.flags & 8 || i.update(), 
      Bt = !1;
    }));
  }
  function ex(e, n) {
    const s = $r.get(e);
    if (!s) return;
    n = Do(n), mp(s.initialDef, n);
    const i = [ ...s.instances ];
    for (let l = 0; l < i.length; l++) {
      const u = i[l], a = Do(u.type);
      let f = vo.get(a);
      f || (a !== s.initialDef && mp(a, n), vo.set(a, f = new Set)), f.add(u), u.appContext.propsCache.delete(u.type), 
      u.appContext.emitsCache.delete(u.type), u.appContext.optionsCache.delete(u.type), 
      u.ceReload ? (f.add(u), u.ceReload(n.styles), f.delete(u)) : u.parent ? Xo(() => {
        u.job.flags & 8 || (Bt = !0, u.parent.update(), Bt = !1, f.delete(u));
      }) : u.appContext.reload ? u.appContext.reload() : typeof window < "u" ? window.location.reload() : console.warn("[HMR] Root or manually mounted instance modified. Full reload required."), 
      u.root.ce && u !== u.root && u.root.ce._removeChildStyle(a);
    }
    eh(() => {
      vo.clear();
    });
  }
  function mp(e, n) {
    Me(e, n);
    for (const s in e) s !== "__file" && !(s in n) && delete e[s];
  }
  function Cu(e) {
    return (n, s) => {
      try {
        return e(n, s);
      } catch (i) {
        console.error(i), console.warn("[HMR] Something went wrong during Vue component hot-reload. Full reload required.");
      }
    };
  }
  var hn, Vi = [], ju = !1;
  function cs(e, ...n) {
    hn ? hn.emit(e, ...n) : ju || Vi.push({
      event: e,
      args: n
    });
  }
  function Ec(e, n) {
    var s, i;
    hn = e, hn ? (hn.enabled = !0, Vi.forEach(({event: l, args: u}) => hn.emit(l, ...u)), 
    Vi = []) : typeof window < "u" && window.HTMLElement && !((i = (s = window.navigator) == null ? void 0 : s.userAgent) != null && i.includes("jsdom")) ? ((n.__VUE_DEVTOOLS_HOOK_REPLAY__ = n.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push(l => {
      Ec(l, n);
    }), setTimeout(() => {
      hn || (n.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, ju = !0, Vi = []);
    }, 3e3)) : (ju = !0, Vi = []);
  }
  function tx(e, n) {
    cs("app:init", e, n, {
      Fragment: Ut,
      Text: as,
      Comment: Dt,
      Static: Eo
    });
  }
  function nx(e) {
    cs("app:unmount", e);
  }
  var rx = wc("component:added"), sh = wc("component:updated"), ix = wc("component:removed"), sx = e => {
    hn && typeof hn.cleanupBuffer == "function" && !hn.cleanupBuffer(e) && ix(e);
  };
  function wc(e) {
    return n => {
      cs(e, n.appContext.app, n.uid, n.parent ? n.parent.uid : void 0, n);
    };
  }
  var ox = oh("perf:start"), lx = oh("perf:end");
  function oh(e) {
    return (n, s, i) => {
      cs(e, n.appContext.app, n.uid, n, s, i);
    };
  }
  function ux(e, n, s) {
    cs("component:emit", e.appContext.app, e, n, s);
  }
  var ht = null, lh = null;
  function Io(e) {
    const n = ht;
    return ht = e, lh = e && e.type.__scopeId || null, n;
  }
  function cx(e, n = ht, s) {
    if (!n || e._n) return e;
    const i = (...l) => {
      i._d && Ip(-1);
      const u = Io(n), a = Vr.length;
      let f;
      try {
        f = e(...l);
      } finally {
        for (let p = Vr.length; p > a; p--) Ih();
        Io(u), i._d && Ip(1);
      }
      return process.env.NODE_ENV !== "production" && sh(n), f;
    };
    return i._n = !0, i._c = !0, i._d = !0, i;
  }
  function uh(e) {
    X0(e) && B("Do not use built-in directive ids as custom directive id: " + e);
  }
  function ax(e, n) {
    if (ht === null) return process.env.NODE_ENV !== "production" && B("withDirectives can only be used inside render functions."), 
    e;
    const s = il(ht), i = e.dirs || (e.dirs = []);
    for (let l = 0; l < n.length; l++) {
      let [u, a, f, p = Oe] = n[l];
      u && (ne(u) && (u = {
        mounted: u,
        updated: u
      }), u.deep && Yn(a), i.push({
        dir: u,
        instance: s,
        value: a,
        oldValue: void 0,
        arg: f,
        modifiers: p
      }));
    }
    return e;
  }
  function Or(e, n, s, i) {
    const l = e.dirs, u = n && n.dirs;
    for (let a = 0; a < l.length; a++) {
      const f = l[a];
      u && (f.oldValue = u[a].value);
      let p = f.dir[i];
      p && (tn(), mn(p, s, 8, [ e.el, f, e, n ]), nn());
    }
  }
  function fx(e, n) {
    if (process.env.NODE_ENV !== "production" && (!Ze || Ze.isMounted) && B("provide() can only be used inside setup()."), 
    Ze) {
      let s = Ze.provides;
      const i = Ze.parent && Ze.parent.provides;
      i === s && (s = Ze.provides = Object.create(i)), s[e] = n;
    }
  }
  function mo(e, n, s = !1) {
    const i = Uh();
    if (i || ai) {
      let l = ai ? ai._context.provides : i ? i.parent == null || i.ce ? i.vnode.appContext && i.vnode.appContext.provides : i.parent.provides : void 0;
      if (l && e in l) return l[e];
      if (arguments.length > 1) return s && ne(n) ? n.call(i && i.proxy) : n;
      process.env.NODE_ENV !== "production" && B(`injection "${String(e)}" not found.`);
    } else process.env.NODE_ENV !== "production" && B("inject() can only be used inside setup() or functional components.");
  }
  var px = Symbol.for("v-scx"), dx = () => {
    {
      const e = mo(px);
      return e || process.env.NODE_ENV !== "production" && B("Server rendering context not provided. Make sure to only call useSSRContext() conditionally in the server build."), 
      e;
    }
  };
  function yo(e, n, s) {
    return process.env.NODE_ENV !== "production" && !ne(n) && B("`watch(fn, options?)` signature has been moved to a separate API. Use `watchEffect(fn, options?)` instead. `watch` now only supports `watch(source, cb, options?) signature."), 
    ch(e, n, s);
  }
  function ch(e, n, s = Oe) {
    const {immediate: i, deep: l, flush: u, once: a} = s;
    process.env.NODE_ENV !== "production" && !n && (i !== void 0 && B('watch() "immediate" option is only respected when using the watch(source, callback, options?) signature.'), 
    l !== void 0 && B('watch() "deep" option is only respected when using the watch(source, callback, options?) signature.'), 
    a !== void 0 && B('watch() "once" option is only respected when using the watch(source, callback, options?) signature.'));
    const f = Me({}, s);
    process.env.NODE_ENV !== "production" && (f.onWarn = B);
    const p = n && i || !n && u !== "post";
    let v;
    if (es) {
      if (u === "sync") {
        const A = dx();
        v = A.__watcherHandles || (A.__watcherHandles = []);
      } else if (!p) {
        const A = () => {};
        return A.stop = Qe, A.resume = Qe, A.pause = Qe, A;
      }
    }
    const m = Ze;
    f.call = (A, K, L) => mn(A, m, K, L);
    let b = !1;
    u === "post" ? f.scheduler = A => {
      A.i = m, Mt(A, m && m.suspense);
    } : u !== "sync" && (b = !0, f.scheduler = (A, K) => {
      K ? A() : Xo(A);
    }), f.augmentJob = A => {
      n && (A.flags |= 4), b && (A.flags |= 2, m && (A.id = m.uid, A.i = m));
    };
    const O = Hw(e, n, f);
    return es && (v ? v.push(O) : p && O()), O;
  }
  function hx(e, n, s) {
    const i = this.proxy, l = Te(e) ? e.includes(".") ? ah(i, e) : () => i[e] : e.bind(i, i);
    let u;
    ne(n) ? u = n : (u = n.handler, s = n);
    const a = fs(this), f = ch(l, u.bind(i), s);
    return a(), f;
  }
  function ah(e, n) {
    const s = n.split(".");
    return () => {
      let i = e;
      for (let l = 0; l < s.length && i; l++) i = i[s[l]];
      return i;
    };
  }
  var gx = Symbol("_vte"), Qo = e => e.__isTeleport, Au = Symbol("_leaveCb");
  function _x(e) {
    let n = e[0];
    if (e.length > 1) {
      let s = !1;
      for (const i of e) if (i.type !== Dt) {
        if (process.env.NODE_ENV !== "production" && s) {
          B("<transition> can only be used on a single element or component. Use <transition-group> for lists.");
          break;
        }
        if (n = i, s = !0, process.env.NODE_ENV === "production") break;
      }
    }
    return n;
  }
  function fh(e) {
    if (!el(e)) return Qo(e.type) && e.children ? _x(e.children) : e;
    if (e.component) return e.component.subTree;
    const {shapeFlag: n, children: s} = e;
    if (s) {
      if (n & 16) return s[0];
      if (n & 32 && ne(s.default)) return s.default();
    }
  }
  function Ro(e, n) {
    if (e.shapeFlag & 6 && e.component) {
      e.transition = n;
      const s = e.component.subTree;
      Ro(Qo(s.type) && fh(s) || s, n);
    } else if (e.shapeFlag & 128) e.ssContent.transition = n.clone(e.ssContent), e.ssFallback.transition = n.clone(e.ssFallback); else if (e.transition = n, 
    e.type === Ut && J(e.children)) {
      const s = hi(e.children, !1);
      s && Ro(s, n);
    }
  }
  function zu(e) {
    if (e.component) return zu(e.component.subTree);
    if (e.type === Ut) {
      const n = J(e.children) && hi(e.children, !1);
      return n ? zu(n) : void 0;
    }
    if (e.type !== Dt) return e;
  }
  function ph(e, n) {
    return ne(e) ? Me({
      name: e.name
    }, n, {
      setup: e
    }) : e;
  }
  function dh(e) {
    e.ids = [ e.ids[0] + e.ids[2]++ + "-", 0, 0 ];
  }
  var yp = new WeakSet;
  function bp(e, n) {
    let s;
    return !!((s = Object.getOwnPropertyDescriptor(e, n)) && !s.configurable);
  }
  var Po = new WeakMap;
  function Hi(e, n, s, i, l = !1) {
    if (J(e)) {
      e.forEach((L, Z) => Hi(L, n && (J(n) ? n[Z] : n), s, i, l));
      return;
    }
    if (ki(i) && !l) {
      i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Hi(e, n, s, i.component.subTree);
      return;
    }
    const u = i.shapeFlag & 4 ? il(i.component) : i.el, a = l ? null : u, {i: f, r: p} = e;
    if (process.env.NODE_ENV !== "production" && !f) {
      B("Missing ref owner context. ref cannot be used on hoisted vnodes. A vnode with ref must be created inside the render function.");
      return;
    }
    const v = n && n.r, m = f.refs === Oe ? f.refs = {} : f.refs, b = f.setupState, O = ce(b), A = b === Oe ? Cd : L => process.env.NODE_ENV !== "production" && (_e(O, L) && !ze(O[L]) && B(`Template ref "${L}" used on a non-ref value. It will not work in the production build.`), 
    yp.has(O[L])) || bp(m, L) ? !1 : _e(O, L), K = (L, Z) => !(process.env.NODE_ENV !== "production" && yp.has(L) || Z && bp(m, Z));
    if (v != null && v !== p) {
      if (Ep(n), Te(v)) m[v] = null, A(v) && (b[v] = null); else if (ze(v)) {
        const L = n;
        K(v, L.k) && (v.value = null), L.k && (m[L.k] = null);
      }
    }
    if (ne(p)) di(p, f, 12, [ a, m ]); else {
      const L = Te(p), Z = ze(p);
      if (L || Z) {
        const pe = () => {
          if (e.f) {
            const X = L ? A(p) ? b[p] : m[p] : K(p) || !e.k ? p.value : m[e.k];
            if (l) J(X) && uc(X, u); else if (J(X)) X.includes(u) || X.push(u); else if (L) m[p] = [ u ], 
            A(p) && (b[p] = m[p]); else {
              const ie = [ u ];
              K(p, e.k) && (p.value = ie), e.k && (m[e.k] = ie);
            }
          } else L ? (m[p] = a, A(p) && (b[p] = a)) : Z ? (K(p, e.k) && (p.value = a), e.k && (m[e.k] = a)) : process.env.NODE_ENV !== "production" && B("Invalid template ref type:", p, `(${typeof p})`);
        };
        if (a) {
          const X = () => {
            pe(), Po.delete(e);
          };
          X.id = -1, Po.set(e, X), Mt(X, s);
        } else Ep(e), pe();
      } else process.env.NODE_ENV !== "production" && B("Invalid template ref type:", p, `(${typeof p})`);
    }
  }
  function Ep(e) {
    const n = Po.get(e);
    n && (n.flags |= 8, Po.delete(e));
  }
  var N1 = os().requestIdleCallback || (e => setTimeout(e, 1)), O1 = os().cancelIdleCallback || (e => clearTimeout(e)), ki = e => !!e.type.__asyncLoader, el = e => e.type.__isKeepAlive;
  function vx(e, n) {
    hh(e, "a", n);
  }
  function mx(e, n) {
    hh(e, "da", n);
  }
  function hh(e, n, s = Ze) {
    const i = e.__wdc || (e.__wdc = () => {
      let l = s;
      for (;l; ) {
        if (l.isDeactivated) return;
        l = l.parent;
      }
      return e();
    });
    if (tl(n, i, s), s) {
      let l = s.parent;
      for (;l && l.parent; ) el(l.parent.vnode) && yx(i, n, s, l), l = l.parent;
    }
  }
  function yx(e, n, s, i) {
    const l = tl(n, e, i, !0);
    gh(() => {
      uc(i[n], l);
    }, s);
  }
  function tl(e, n, s = Ze, i = !1) {
    if (s) {
      const l = s[e] || (s[e] = []), u = n.__weh || (n.__weh = (...a) => {
        tn();
        const f = fs(s), p = mn(n, s, e, a);
        return f(), nn(), p;
      });
      return i ? l.unshift(u) : l.push(u), u;
    } else process.env.NODE_ENV !== "production" && B(`${Ar(yc[e].replace(/ hook$/, ""))} is called when there is no active component instance to be associated with. Lifecycle injection APIs can only be used during execution of setup(). If you are using async setup(), make sure to register lifecycle hooks before the first await statement.`);
  }
  var Xn = e => (n, s = Ze) => {
    (!es || e === "sp") && tl(e, (...i) => n(...i), s);
  }, bx = Xn("bm"), Ex = Xn("m"), wx = Xn("bu"), xx = Xn("u"), Nx = Xn("bum"), gh = Xn("um"), Ox = Xn("sp"), Sx = Xn("rtg"), Cx = Xn("rtc");
  function Ax(e, n = Ze) {
    tl("ec", e, n);
  }
  var Mx = Symbol.for("v-ndc");
  function Tx(e, n, s, i) {
    let l;
    const u = s && s[i], a = J(e);
    if (a || Te(e)) {
      const f = a && Jn(e);
      let p = !1, v = !1;
      f && (p = !xt(e), v = rn(e), e = qo(e)), l = new Array(e.length);
      for (let m = 0, b = e.length; m < b; m++) l[m] = n(p ? v ? dr(sn(e[m])) : sn(e[m]) : e[m], m, void 0, u && u[m]);
    } else if (typeof e == "number") if (!Number.isInteger(e) || e < 0) process.env.NODE_ENV !== "production" && B(`The v-for range expects a positive integer value but got ${e}.`), 
    l = []; else {
      l = new Array(e);
      for (let f = 0; f < e; f++) l[f] = n(f + 1, f, void 0, u && u[f]);
    } else if (ye(e)) if (e[Symbol.iterator]) l = Array.from(e, (f, p) => n(f, p, void 0, u && u[p])); else {
      const f = Object.keys(e);
      l = new Array(f.length);
      for (let p = 0, v = f.length; p < v; p++) {
        const m = f[p];
        l[p] = n(e[m], m, p, u && u[p]);
      }
    } else l = [];
    return s && (s[i] = l), l;
  }
  var Yu = e => e ? Wh(e) ? il(e) : Yu(e.parent) : null, Dx = e => {
    let n = !1;
    for (;;) {
      if (e.patchFlag > 0 && e.patchFlag & 2048) {
        const l = hi(e.children);
        if (!l) return;
        e = l, n = !0;
        continue;
      }
      const s = e.component;
      if (s && s.subTree) {
        e = s.subTree;
        continue;
      }
      const i = e.suspense;
      if (i && i.activeBranch) {
        e = i.activeBranch;
        continue;
      }
      return n ? e.el : void 0;
    }
  }, Ix = e => {
    const n = e.subTree && Dx(e.subTree);
    return n === void 0 ? e.vnode.el : n;
  }, Lr = Me(Object.create(null), {
    $: e => e,
    $el: e => process.env.NODE_ENV !== "production" ? Ix(e) : e.vnode.el,
    $data: e => e.data,
    $props: e => process.env.NODE_ENV !== "production" ? Mn(e.props) : e.props,
    $attrs: e => process.env.NODE_ENV !== "production" ? Mn(e.attrs) : e.attrs,
    $slots: e => process.env.NODE_ENV !== "production" ? Mn(e.slots) : e.slots,
    $refs: e => process.env.NODE_ENV !== "production" ? Mn(e.refs) : e.refs,
    $parent: e => Yu(e.parent),
    $root: e => Yu(e.root),
    $host: e => e.ce,
    $emit: e => e.emit,
    $options: e => Nc(e),
    $forceUpdate: e => e.f || (e.f = () => {
      Xo(e.update);
    }),
    $nextTick: e => e.n || (e.n = Xd.bind(e.proxy)),
    $watch: e => hx.bind(e)
  }), xc = e => e === "_" || e === "$", Mu = (e, n) => e !== Oe && !e.__isScriptSetup && _e(e, n), _h = {
    get({_: e}, n) {
      if (n === "__v_skip") return !0;
      const {ctx: s, setupState: i, data: l, props: u, accessCache: a, type: f, appContext: p} = e;
      if (process.env.NODE_ENV !== "production" && n === "__isVue") return !0;
      if (n[0] !== "$") {
        const O = a[n];
        if (O !== void 0) switch (O) {
         case 1:
          return i[n];

         case 2:
          return l[n];

         case 4:
          return s[n];

         case 3:
          return u[n];
        } else {
          if (Mu(i, n)) return a[n] = 1, i[n];
          if (l !== Oe && _e(l, n)) return a[n] = 2, l[n];
          if (_e(u, n)) return a[n] = 3, u[n];
          if (s !== Oe && _e(s, n)) return a[n] = 4, s[n];
          qu && (a[n] = 0);
        }
      }
      const v = Lr[n];
      let m, b;
      if (v) return n === "$attrs" ? (Xe(e.attrs, "get", ""), process.env.NODE_ENV !== "production" && Vo()) : process.env.NODE_ENV !== "production" && n === "$slots" && Xe(e, "get", n), 
      v(e);
      if ((m = f.__cssModules) && (m = m[n])) return m;
      if (s !== Oe && _e(s, n)) return a[n] = 4, s[n];
      if (b = p.config.globalProperties, _e(b, n)) return b[n];
      process.env.NODE_ENV !== "production" && ht && (!Te(n) || n.indexOf("__v") !== 0) && (l !== Oe && xc(n[0]) && _e(l, n) ? B(`Property ${JSON.stringify(n)} must be accessed via $data because it starts with a reserved character ("$" or "_") and is not proxied on the render context.`) : e === ht && B(`Property ${JSON.stringify(n)} was accessed during render but is not defined on instance.`));
    },
    set({_: e}, n, s) {
      const {data: i, setupState: l, ctx: u} = e;
      return Mu(l, n) ? (l[n] = s, !0) : process.env.NODE_ENV !== "production" && l.__isScriptSetup && _e(l, n) ? (B(`Cannot mutate <script setup> binding "${n}" from Options API.`), 
      !1) : i !== Oe && _e(i, n) ? (i[n] = s, !0) : _e(e.props, n) ? (process.env.NODE_ENV !== "production" && B(`Attempting to mutate prop "${n}". Props are readonly.`), 
      !1) : n[0] === "$" && n.slice(1) in e ? (process.env.NODE_ENV !== "production" && B(`Attempting to mutate public property "${n}". Properties starting with $ are reserved and readonly.`), 
      !1) : (process.env.NODE_ENV !== "production" && n in e.appContext.config.globalProperties ? Object.defineProperty(u, n, {
        enumerable: !0,
        configurable: !0,
        value: s
      }) : u[n] = s, !0);
    },
    has({_: {data: e, setupState: n, accessCache: s, ctx: i, appContext: l, props: u, type: a}}, f) {
      let p;
      return !!(s[f] || e !== Oe && f[0] !== "$" && _e(e, f) || Mu(n, f) || _e(u, f) || _e(i, f) || _e(Lr, f) || _e(l.config.globalProperties, f) || (p = a.__cssModules) && p[f]);
    },
    defineProperty(e, n, s) {
      return s.get != null ? e._.accessCache[n] = 0 : _e(s, "value") && this.set(e, n, s.value, null), 
      Reflect.defineProperty(e, n, s);
    }
  };
  process.env.NODE_ENV !== "production" && (_h.ownKeys = e => (B("Avoid app logic that relies on enumerating keys on a component instance. The keys will be empty in production mode to avoid performance overhead."), 
  Reflect.ownKeys(e)));
  function Rx(e) {
    const n = {};
    return Object.defineProperty(n, "_", {
      configurable: !0,
      enumerable: !1,
      get: () => e
    }), Object.keys(Lr).forEach(s => {
      Object.defineProperty(n, s, {
        configurable: !0,
        enumerable: !1,
        get: () => Lr[s](e),
        set: Qe
      });
    }), n;
  }
  function Px(e) {
    const {ctx: n, propsOptions: [s]} = e;
    s && Object.keys(s).forEach(i => {
      Object.defineProperty(n, i, {
        enumerable: !0,
        configurable: !0,
        get: () => e.props[i],
        set: Qe
      });
    });
  }
  function Lx(e) {
    const {ctx: n, setupState: s} = e;
    Object.keys(ce(s)).forEach(i => {
      if (!s.__isScriptSetup) {
        if (xc(i[0])) {
          B(`setup() return property ${JSON.stringify(i)} should not start with "$" or "_" which are reserved prefixes for Vue internals.`);
          return;
        }
        Object.defineProperty(n, i, {
          enumerable: !0,
          configurable: !0,
          get: () => s[i],
          set: Qe
        });
      }
    });
  }
  function wp(e) {
    return J(e) ? e.reduce((n, s) => (n[s] = null, n), {}) : e;
  }
  function Vx() {
    const e = Object.create(null);
    return (n, s) => {
      e[s] ? B(`${n} property "${s}" is already defined in ${e[s]}.`) : e[s] = n;
    };
  }
  var qu = !0;
  function $x(e) {
    const n = Nc(e), s = e.proxy, i = e.ctx;
    qu = !1, n.beforeCreate && xp(n.beforeCreate, e, "bc");
    const {data: l, computed: u, methods: a, watch: f, provide: p, inject: v, created: m, beforeMount: b, mounted: O, beforeUpdate: A, updated: K, activated: L, deactivated: Z, beforeDestroy: pe, beforeUnmount: X, destroyed: ie, unmounted: tt, render: z, renderTracked: Ie, renderTriggered: $e, errorCaptured: Fe, serverPrefetch: Pe, expose: gt, inheritAttrs: Kt, components: It, directives: Ur, filters: gs} = n, yn = process.env.NODE_ENV !== "production" ? Vx() : null;
    if (process.env.NODE_ENV !== "production") {
      const [he] = e.propsOptions;
      if (he) for (const de in he) yn("Props", de);
    }
    if (v && Fx(v, i, yn), a) for (const he in a) {
      const de = a[he];
      ne(de) ? (process.env.NODE_ENV !== "production" ? Object.defineProperty(i, he, {
        value: de.bind(s),
        configurable: !0,
        enumerable: !0,
        writable: !0
      }) : i[he] = de.bind(s), process.env.NODE_ENV !== "production" && yn("Methods", he)) : process.env.NODE_ENV !== "production" && B(`Method "${he}" has type "${typeof de}" in the component definition. Did you reference the function correctly?`);
    }
    if (l) {
      process.env.NODE_ENV !== "production" && !ne(l) && B("The data option must be a function. Plain object usage is no longer supported.");
      const he = l.call(s, s);
      if (process.env.NODE_ENV !== "production" && cc(he) && B("data() returned a Promise - note data() cannot be async; If you intend to perform data fetching before component renders, use async setup() + <Suspense>."), 
      !ye(he)) process.env.NODE_ENV !== "production" && B("data() should return an object."); else if (e.data = ls(he), 
      process.env.NODE_ENV !== "production") for (const de in he) yn("Data", de), xc(de[0]) || Object.defineProperty(i, de, {
        configurable: !0,
        enumerable: !0,
        get: () => he[de],
        set: Qe
      });
    }
    if (qu = !0, u) for (const he in u) {
      const de = u[he], _t = ne(de) ? de.bind(s, s) : ne(de.get) ? de.get.bind(s, s) : Qe;
      process.env.NODE_ENV !== "production" && _t === Qe && B(`Computed property "${he}" has no getter.`);
      const Gt = !ne(de) && ne(de.set) ? de.set.bind(s) : process.env.NODE_ENV !== "production" ? () => {
        B(`Write operation failed: computed property "${he}" is readonly.`);
      } : Qe, gr = Gh({
        get: _t,
        set: Gt
      });
      Object.defineProperty(i, he, {
        enumerable: !0,
        configurable: !0,
        get: () => gr.value,
        set: on => gr.value = on
      }), process.env.NODE_ENV !== "production" && yn("Computed", he);
    }
    if (f) for (const he in f) vh(f[he], i, s, he);
    if (p) {
      const he = ne(p) ? p.call(s) : p;
      Reflect.ownKeys(he).forEach(de => {
        fx(de, he[de]);
      });
    }
    m && xp(m, e, "c");
    function st(he, de) {
      J(de) ? de.forEach(_t => he(_t.bind(s))) : de && he(de.bind(s));
    }
    if (st(bx, b), st(Ex, O), st(wx, A), st(xx, K), st(vx, L), st(mx, Z), st(Ax, Fe), 
    st(Cx, Ie), st(Sx, $e), st(Nx, X), st(gh, tt), st(Ox, Pe), J(gt)) if (gt.length) {
      const he = e.exposed || (e.exposed = {});
      gt.forEach(de => {
        Object.defineProperty(he, de, {
          get: () => s[de],
          set: _t => s[de] = _t,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
    z && e.render === Qe && (e.render = z), Kt != null && (e.inheritAttrs = Kt), It && (e.components = It), 
    Ur && (e.directives = Ur), Pe && dh(e);
  }
  function Fx(e, n, s = Qe) {
    J(e) && (e = Ju(e));
    for (const i in e) {
      const l = e[i];
      let u;
      ye(l) ? "default" in l ? u = mo(l.from || i, l.default, !0) : u = mo(l.from || i) : u = mo(l), 
      ze(u) ? Object.defineProperty(n, i, {
        enumerable: !0,
        configurable: !0,
        get: () => u.value,
        set: a => u.value = a
      }) : n[i] = u, process.env.NODE_ENV !== "production" && s("Inject", i);
    }
  }
  function xp(e, n, s) {
    mn(J(e) ? e.map(i => i.bind(n.proxy)) : e.bind(n.proxy), n, s);
  }
  function vh(e, n, s, i) {
    let l = i.includes(".") ? ah(s, i) : () => s[i];
    if (Te(e)) {
      const u = n[e];
      ne(u) ? yo(l, u) : process.env.NODE_ENV !== "production" && B(`Invalid watch handler specified by key "${e}"`, u);
    } else if (ne(e)) yo(l, e.bind(s)); else if (ye(e)) if (J(e)) e.forEach(u => vh(u, n, s, i)); else {
      const u = ne(e.handler) ? e.handler.bind(s) : n[e.handler];
      ne(u) ? yo(l, u, e) : process.env.NODE_ENV !== "production" && B(`Invalid watch handler specified by key "${e.handler}"`, u);
    } else process.env.NODE_ENV !== "production" && B(`Invalid watch option: "${i}"`, e);
  }
  function Nc(e) {
    const n = e.type, {mixins: s, extends: i} = n, {mixins: l, optionsCache: u, config: {optionMergeStrategies: a}} = e.appContext, f = u.get(n);
    let p;
    return f ? p = f : !l.length && !s && !i ? p = n : (p = {}, l.length && l.forEach(v => Lo(p, v, a, !0)), 
    Lo(p, n, a)), ye(n) && u.set(n, p), p;
  }
  function Lo(e, n, s, i = !1) {
    const {mixins: l, extends: u} = n;
    u && Lo(e, u, s, !0), l && l.forEach(a => Lo(e, a, s, !0));
    for (const a in n) if (i && a === "expose") process.env.NODE_ENV !== "production" && B('"expose" option is ignored when declared in mixins or extends. It should only be declared in the base component itself.'); else {
      const f = Ux[a] || s && s[a];
      e[a] = f ? f(e[a], n[a]) : n[a];
    }
    return e;
  }
  var Ux = {
    data: Np,
    props: Op,
    emits: Op,
    methods: $i,
    computed: $i,
    beforeCreate: Et,
    created: Et,
    beforeMount: Et,
    mounted: Et,
    beforeUpdate: Et,
    updated: Et,
    beforeDestroy: Et,
    beforeUnmount: Et,
    destroyed: Et,
    unmounted: Et,
    activated: Et,
    deactivated: Et,
    errorCaptured: Et,
    serverPrefetch: Et,
    components: $i,
    directives: $i,
    watch: Bx,
    provide: Np,
    inject: Wx
  };
  function Np(e, n) {
    return n ? e ? function() {
      return Me(ne(e) ? e.call(this, this) : e, ne(n) ? n.call(this, this) : n);
    } : n : e;
  }
  function Wx(e, n) {
    return $i(Ju(e), Ju(n));
  }
  function Ju(e) {
    if (J(e)) {
      const n = {};
      for (let s = 0; s < e.length; s++) n[e[s]] = e[s];
      return n;
    }
    return e;
  }
  function Et(e, n) {
    return e ? [ ...new Set([].concat(e, n)) ] : n;
  }
  function $i(e, n) {
    return e ? Me(Object.create(null), e, n) : n;
  }
  function Op(e, n) {
    return e ? J(e) && J(n) ? [ ...new Set([ ...e, ...n ]) ] : Me(Object.create(null), wp(e), wp(n ?? {})) : n;
  }
  function Bx(e, n) {
    if (!e) return n;
    if (!n) return e;
    const s = Me(Object.create(null), e);
    for (const i in n) s[i] = Et(e[i], n[i]);
    return s;
  }
  function mh() {
    return {
      app: null,
      config: {
        isNativeTag: Cd,
        performance: !1,
        globalProperties: {},
        optionMergeStrategies: {},
        errorHandler: void 0,
        warnHandler: void 0,
        compilerOptions: {}
      },
      mixins: [],
      components: {},
      directives: {},
      provides: Object.create(null),
      optionsCache: new WeakMap,
      propsCache: new WeakMap,
      emitsCache: new WeakMap
    };
  }
  var Hx = 0;
  function kx(e, n) {
    return function(i, l = null) {
      ne(i) || (i = Me({}, i)), l != null && !ye(l) && (process.env.NODE_ENV !== "production" && B("root props passed to app.mount() must be an object."), 
      l = null);
      const u = mh(), a = new WeakSet, f = [];
      let p = !1;
      const v = u.app = {
        _uid: Hx++,
        _component: i,
        _props: l,
        _container: null,
        _context: u,
        _instance: null,
        version: Fp,
        get config() {
          return u.config;
        },
        set config(m) {
          process.env.NODE_ENV !== "production" && B("app.config cannot be replaced. Modify individual options instead.");
        },
        use(m, ...b) {
          return a.has(m) ? process.env.NODE_ENV !== "production" && B("Plugin has already been applied to target app.") : m && ne(m.install) ? (a.add(m), 
          m.install(v, ...b)) : ne(m) ? (a.add(m), m(v, ...b)) : process.env.NODE_ENV !== "production" && B('A plugin must either be a function or an object with an "install" function.'), 
          v;
        },
        mixin(m) {
          return u.mixins.includes(m) ? process.env.NODE_ENV !== "production" && B("Mixin has already been applied to target app" + (m.name ? `: ${m.name}` : "")) : u.mixins.push(m), 
          v;
        },
        component(m, b) {
          return process.env.NODE_ENV !== "production" && tc(m, u.config), b ? (process.env.NODE_ENV !== "production" && u.components[m] && B(`Component "${m}" has already been registered in target app.`), 
          u.components[m] = b, v) : u.components[m];
        },
        directive(m, b) {
          return process.env.NODE_ENV !== "production" && uh(m), b ? (process.env.NODE_ENV !== "production" && u.directives[m] && B(`Directive "${m}" has already been registered in target app.`), 
          u.directives[m] = b, v) : u.directives[m];
        },
        mount(m, b, O) {
          if (p) process.env.NODE_ENV !== "production" && B("App has already been mounted.\nIf you want to remount the same app, move your app creation logic into a factory function and create fresh app instances for each mount - e.g. `const createMyApp = () => createApp(App)`"); else {
            process.env.NODE_ENV !== "production" && m.__vue_app__ && B("There is already an app instance mounted on the host container.\n If you want to mount another app on the same host container, you need to unmount the previous app by calling `app.unmount()` first.");
            const A = v._ceVNode || Tn(i, l);
            return A.appContext = u, O === !0 ? O = "svg" : O === !1 && (O = void 0), process.env.NODE_ENV !== "production" && (u.reload = () => {
              const K = hr(A);
              K.el = null, e(K, m, O);
            }), b && n ? n(A, m) : e(A, m, O), p = !0, v._container = m, m.__vue_app__ = v, 
            process.env.NODE_ENV !== "production" && (v._instance = A.component, tx(v, Fp)), 
            il(A.component);
          }
        },
        onUnmount(m) {
          process.env.NODE_ENV !== "production" && typeof m != "function" && B(`Expected function as first argument to app.onUnmount(), but got ${typeof m}`), 
          f.push(m);
        },
        unmount() {
          p ? (mn(f, v._instance, 16), e(null, v._container), process.env.NODE_ENV !== "production" && (v._instance = null, 
          nx(v)), delete v._container.__vue_app__) : process.env.NODE_ENV !== "production" && B("Cannot unmount an app that is not mounted.");
        },
        provide(m, b) {
          return process.env.NODE_ENV !== "production" && m in u.provides && (_e(u.provides, m) ? B(`App already provides property with key "${String(m)}". It will be overwritten with the new value.`) : B(`App already provides property with key "${String(m)}" inherited from its parent element. It will be overwritten with the new value.`)), 
          u.provides[m] = b, v;
        },
        runWithContext(m) {
          const b = ai;
          ai = v;
          try {
            return m();
          } finally {
            ai = b;
          }
        }
      };
      return v;
    };
  }
  var ai = null, Kx = (e, n) => n === "modelValue" || n === "model-value" ? e.modelModifiers : e[`${n}Modifiers`] || e[`${ct(n)}Modifiers`] || e[`${Wt(n)}Modifiers`];
  function Gx(e, n, ...s) {
    if (e.isUnmounted) return;
    const i = e.vnode.props || Oe;
    if (process.env.NODE_ENV !== "production") {
      const {emitsOptions: m, propsOptions: [b]} = e;
      if (m) if (!(n in m)) (!b || !(Ar(ct(n)) in b)) && B(`Component emitted event "${n}" but it is neither declared in the emits option nor as an "${Ar(ct(n))}" prop.`); else {
        const O = m[n];
        ne(O) && (O(...s) || B(`Invalid event arguments: event validation failed for event "${n}".`));
      }
    }
    let l = s;
    const u = n.startsWith("update:"), a = u && Kx(i, n.slice(7));
    if (a && (a.trim && (l = s.map(m => Te(m) ? m.trim() : m)), a.number && (l = l.map(pc))), 
    process.env.NODE_ENV !== "production" && ux(e, n, l), process.env.NODE_ENV !== "production") {
      const m = n.toLowerCase();
      m !== n && i[Ar(m)] && B(`Event "${m}" is emitted in component ${ps(e, e.type)} but the handler is registered for "${n}". Note that HTML attributes are case-insensitive and you cannot use v-on to listen to camelCase events when using in-DOM templates. You should probably use "${Wt(n)}" instead of "${n}".`);
    }
    let f, p = i[f = Ar(n)] || i[f = Ar(ct(n))];
    !p && u && (p = i[f = Ar(Wt(n))]), p && mn(p, e, 6, l);
    const v = i[f + "Once"];
    if (v) {
      if (!e.emitted) e.emitted = {}; else if (e.emitted[f]) return;
      e.emitted[f] = !0, mn(v, e, 6, l);
    }
  }
  var jx = new WeakMap;
  function yh(e, n, s = !1) {
    const i = s ? jx : n.emitsCache, l = i.get(e);
    if (l !== void 0) return l;
    const u = e.emits;
    let a = {}, f = !1;
    if (!ne(e)) {
      const p = v => {
        const m = yh(v, n, !0);
        m && (f = !0, Me(a, m));
      };
      !s && n.mixins.length && n.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
    }
    return !u && !f ? (ye(e) && i.set(e, null), null) : (J(u) ? u.forEach(p => a[p] = null) : Me(a, u), 
    ye(e) && i.set(e, a), a);
  }
  function nl(e, n) {
    return !e || !is(n) ? !1 : (n = n.slice(2), n = n === "Once" ? n : n.replace(/Once$/, ""), 
    _e(e, n[0].toLowerCase() + n.slice(1)) || _e(e, Wt(n)) || _e(e, n));
  }
  var Zu = !1;
  function Vo() {
    Zu = !0;
  }
  function Tu(e) {
    const {type: n, vnode: s, proxy: i, withProxy: l, propsOptions: [u], slots: a, attrs: f, emit: p, render: v, renderCache: m, props: b, data: O, setupState: A, ctx: K, inheritAttrs: L} = e, Z = Io(e);
    let pe, X;
    process.env.NODE_ENV !== "production" && (Zu = !1);
    try {
      if (s.shapeFlag & 4) {
        const z = l || i, Ie = process.env.NODE_ENV !== "production" && A.__isScriptSetup ? new Proxy(z, {
          get($e, Fe, Pe) {
            return B(`Property '${String(Fe)}' was accessed via 'this'. Avoid using 'this' in templates.`), 
            Reflect.get($e, Fe, Pe);
          }
        }) : z;
        pe = dn(v.call(Ie, z, m, process.env.NODE_ENV !== "production" ? Mn(b) : b, A, O, K)), 
        X = f;
      } else {
        const z = n;
        process.env.NODE_ENV !== "production" && f === b && Vo(), pe = dn(z.length > 1 ? z(process.env.NODE_ENV !== "production" ? Mn(b) : b, process.env.NODE_ENV !== "production" ? {
          get attrs() {
            return Vo(), Mn(f);
          },
          slots: a,
          emit: p
        } : {
          attrs: f,
          slots: a,
          emit: p
        }) : z(process.env.NODE_ENV !== "production" ? Mn(b) : b, null)), X = n.props ? f : zx(f);
      }
    } catch (z) {
      Vr.length = 0, us(z, e, 1), pe = Tn(Dt);
    }
    let ie = pe, tt;
    if (process.env.NODE_ENV !== "production" && pe.patchFlag > 0 && pe.patchFlag & 2048 && ([ie, tt] = bh(pe)), 
    X && L !== !1) {
      const z = Object.keys(X), {shapeFlag: Ie} = ie;
      if (z.length) {
        if (Ie & 7) u && z.some(Yi) && (X = Yx(X, u)), ie = hr(ie, X, !1, !0); else if (process.env.NODE_ENV !== "production" && !Zu && ie.type !== Dt) {
          const $e = Object.keys(f), Fe = [], Pe = [];
          for (let gt = 0, Kt = $e.length; gt < Kt; gt++) {
            const It = $e[gt];
            is(It) ? Yi(It) || Fe.push(It[2].toLowerCase() + It.slice(3)) : Pe.push(It);
          }
          Pe.length && B(`Extraneous non-props attributes (${Pe.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text or teleport root nodes.`), 
          Fe.length && B(`Extraneous non-emits event listeners (${Fe.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text root nodes. If the listener is intended to be a component custom event listener only, declare it using the "emits" option.`);
        }
      }
    }
    if (s.dirs && (process.env.NODE_ENV !== "production" && !Sp(ie) && B("Runtime directive used on component with non-element root node. The directives will not function as intended."), 
    ie = hr(ie, null, !1, !0), ie.dirs = ie.dirs ? ie.dirs.concat(s.dirs) : s.dirs), 
    s.transition) {
      const z = Qo(ie.type) && fh(ie) || ie;
      process.env.NODE_ENV !== "production" && !Sp(z) && B("Component inside <Transition> renders non-element root node that cannot be animated."), 
      Ro(z, s.transition);
    }
    return process.env.NODE_ENV !== "production" && tt ? tt(ie) : pe = ie, Io(Z), pe;
  }
  var bh = e => {
    const n = e.children, s = e.dynamicChildren, i = hi(n, !1);
    if (i) {
      if (process.env.NODE_ENV !== "production" && i.patchFlag > 0 && i.patchFlag & 2048) return bh(i);
    } else return [ e, void 0 ];
    const l = n.indexOf(i), u = s ? s.indexOf(i) : -1, a = f => {
      n[l] = f, s && (u > -1 ? s[u] = f : f.patchFlag > 0 && (e.dynamicChildren = [ ...s, f ]));
    };
    return [ dn(i), a ];
  };
  function hi(e, n = !0) {
    let s;
    for (let i = 0; i < e.length; i++) {
      const l = e[i];
      if (rl(l)) {
        if (l.type !== Dt || l.children === "v-if") {
          if (s) return;
          if (s = l, process.env.NODE_ENV !== "production" && n && s.patchFlag > 0 && s.patchFlag & 2048) return hi(s.children);
        }
      } else return;
    }
    return s;
  }
  var zx = e => {
    let n;
    for (const s in e) (s === "class" || s === "style" || is(s)) && ((n || (n = {}))[s] = e[s]);
    return n;
  }, Yx = (e, n) => {
    const s = {};
    for (const i in e) (!Yi(i) || !(i.slice(9) in n)) && (s[i] = e[i]);
    return s;
  }, Sp = e => e.shapeFlag & 7 || e.type === Dt;
  function qx(e, n, s) {
    const {props: i, children: l, component: u} = e, {props: a, children: f, patchFlag: p} = n, v = u.emitsOptions;
    if (process.env.NODE_ENV !== "production" && (l || f) && Bt || n.dirs || n.transition) return !0;
    if (s && p >= 0) {
      if (p & 1024) return !0;
      if (p & 16) return i ? Cp(i, a, v) : !!a;
      if (p & 8) {
        const m = n.dynamicProps;
        for (let b = 0; b < m.length; b++) {
          const O = m[b];
          if (Eh(a, i, O) && !nl(v, O)) return !0;
        }
      }
    } else return (l || f) && (!f || !f.$stable) ? !0 : i === a ? !1 : i ? a ? Cp(i, a, v) : !0 : !!a;
    return !1;
  }
  function Cp(e, n, s) {
    const i = Object.keys(n);
    if (i.length !== Object.keys(e).length) return !0;
    for (let l = 0; l < i.length; l++) {
      const u = i[l];
      if (!_e(e, u) || Eh(n, e, u) && !nl(s, u)) return !0;
    }
    return !1;
  }
  function Eh(e, n, s) {
    const i = e[s], l = n[s];
    return s === "style" && ye(i) && ye(l) ? !Yo(i, l) : i !== l;
  }
  function Jx({vnode: e, parent: n, suspense: s}, i) {
    for (;n; ) {
      const l = n.subTree;
      if (l.suspense && l.suspense.activeBranch === e && (l.suspense.vnode.el = l.el = i, 
      e = l), l === e) (e = n.vnode).el = i, n = n.parent; else break;
    }
    s && s.activeBranch === e && (s.vnode.el = i);
  }
  var wh = {}, xh = () => Object.create(wh), Nh = e => Object.getPrototypeOf(e) === wh;
  function Zx(e, n, s, i = !1) {
    const l = {}, u = xh();
    e.propsDefaults = Object.create(null), Oh(e, n, l, u);
    for (const a in e.propsOptions[0]) a in l || (l[a] = void 0);
    process.env.NODE_ENV !== "production" && Ch(n || {}, l, e), s ? e.props = i ? l : Rw(l) : e.type.props ? e.props = l : e.props = u, 
    e.attrs = u;
  }
  function Xx(e) {
    for (;e; ) {
      if (e.type.__hmrId) return !0;
      e = e.parent;
    }
  }
  function Qx(e, n, s, i) {
    const {props: l, attrs: u, vnode: {patchFlag: a}} = e, f = ce(l), [p] = e.propsOptions;
    let v = !1;
    if (!(process.env.NODE_ENV !== "production" && Xx(e)) && (i || a > 0) && !(a & 16)) {
      if (a & 8) {
        const m = e.vnode.dynamicProps;
        for (let b = 0; b < m.length; b++) {
          let O = m[b];
          if (nl(e.emitsOptions, O)) continue;
          const A = n[O];
          if (p) if (_e(u, O)) A !== u[O] && (u[O] = A, v = !0); else {
            const K = ct(O);
            l[K] = Xu(p, f, K, A, e, !1);
          } else A !== u[O] && (u[O] = A, v = !0);
        }
      }
    } else {
      Oh(e, n, l, u) && (v = !0);
      let m;
      for (const b in f) (!n || !_e(n, b) && ((m = Wt(b)) === b || !_e(n, m))) && (p ? s && (s[b] !== void 0 || s[m] !== void 0) && (l[b] = Xu(p, f, b, void 0, e, !0)) : delete l[b]);
      if (u !== f) for (const b in u) (!n || !_e(n, b)) && (delete u[b], v = !0);
    }
    v && An(e.attrs, "set", ""), process.env.NODE_ENV !== "production" && Ch(n || {}, l, e);
  }
  function Oh(e, n, s, i) {
    const [l, u] = e.propsOptions;
    let a = !1, f;
    if (n) for (let p in n) {
      if (Ui(p)) continue;
      const v = n[p];
      let m;
      l && _e(l, m = ct(p)) ? !u || !u.includes(m) ? s[m] = v : (f || (f = {}))[m] = v : nl(e.emitsOptions, p) || (!(p in i) || v !== i[p]) && (i[p] = v, 
      a = !0);
    }
    if (u) {
      const p = ce(s), v = f || Oe;
      for (let m = 0; m < u.length; m++) {
        const b = u[m];
        s[b] = Xu(l, p, b, v[b], e, !_e(v, b));
      }
    }
    return a;
  }
  function Xu(e, n, s, i, l, u) {
    const a = e[s];
    if (a != null) {
      const f = _e(a, "default");
      if (f && i === void 0) {
        const p = a.default;
        if (a.type !== Function && !a.skipFactory && ne(p)) {
          const {propsDefaults: v} = l;
          if (s in v) i = v[s]; else {
            const m = fs(l);
            i = v[s] = p.call(null, n), m();
          }
        } else i = p;
        l.ce && l.ce._setProp(s, i);
      }
      a[0] && (u && !f ? i = !1 : a[1] && (i === "" || i === Wt(s)) && (i = !0));
    }
    return i;
  }
  var eN = new WeakMap;
  function Sh(e, n, s = !1) {
    const i = s ? eN : n.propsCache, l = i.get(e);
    if (l) return l;
    const u = e.props, a = {}, f = [];
    let p = !1;
    if (!ne(e)) {
      const m = b => {
        p = !0;
        const [O, A] = Sh(b, n, !0);
        Me(a, O), A && f.push(...A);
      };
      !s && n.mixins.length && n.mixins.forEach(m), e.extends && m(e.extends), e.mixins && e.mixins.forEach(m);
    }
    if (!u && !p) return ye(e) && i.set(e, Dr), Dr;
    if (J(u)) for (let m = 0; m < u.length; m++) {
      process.env.NODE_ENV !== "production" && !Te(u[m]) && B("props must be strings when using array syntax.", u[m]);
      const b = ct(u[m]);
      Ap(b) && (a[b] = Oe);
    } else if (u) {
      process.env.NODE_ENV !== "production" && !ye(u) && B("invalid props options", u);
      for (const m in u) {
        const b = ct(m);
        if (Ap(b)) {
          const O = u[m], A = a[b] = J(O) || ne(O) ? {
            type: O
          } : Me({}, O), K = A.type;
          let L = !1, Z = !0;
          if (J(K)) for (let pe = 0; pe < K.length; ++pe) {
            const X = K[pe], ie = ne(X) && X.name;
            if (ie === "Boolean") {
              L = !0;
              break;
            } else ie === "String" && (Z = !1);
          } else L = ne(K) && K.name === "Boolean";
          A[0] = L, A[1] = Z, (L || _e(A, "default")) && f.push(b);
        }
      }
    }
    const v = [ a, f ];
    return ye(e) && i.set(e, v), v;
  }
  function Ap(e) {
    return e[0] !== "$" && !Ui(e) ? !0 : (process.env.NODE_ENV !== "production" && B(`Invalid prop name: "${e}" is a reserved property.`), 
    !1);
  }
  function tN(e) {
    return e === null ? "null" : typeof e == "function" ? e.name || "" : typeof e == "object" && e.constructor && e.constructor.name || "";
  }
  function Ch(e, n, s) {
    const i = ce(n), l = s.propsOptions[0], u = Object.keys(e).map(a => ct(a));
    for (const a in l) {
      let f = l[a];
      f != null && nN(a, i[a], f, process.env.NODE_ENV !== "production" ? Mn(i) : i, !u.includes(a));
    }
  }
  function nN(e, n, s, i, l) {
    const {type: u, required: a, validator: f, skipCheck: p} = s;
    if (a && l) {
      B('Missing required prop: "' + e + '"');
      return;
    }
    if (!(n == null && !a)) {
      if (u != null && u !== !0 && !p) {
        let v = !1;
        const m = J(u) ? u : [ u ], b = [];
        for (let O = 0; O < m.length && !v; O++) {
          const {valid: A, expectedType: K} = iN(n, m[O]);
          b.push(K || ""), v = A;
        }
        if (!v) {
          B(sN(e, n, b));
          return;
        }
      }
      f && !f(n, i) && B('Invalid prop: custom validator check failed for prop "' + e + '".');
    }
  }
  var rN = Zn("String,Number,Boolean,Function,Symbol,BigInt");
  function iN(e, n) {
    let s;
    const i = tN(n);
    if (i === "null") s = e === null; else if (rN(i)) {
      const l = typeof e;
      s = l === i.toLowerCase(), !s && l === "object" && (s = e instanceof n);
    } else i === "Object" ? s = ye(e) : i === "Array" ? s = J(e) : s = e instanceof n;
    return {
      valid: s,
      expectedType: i
    };
  }
  function sN(e, n, s) {
    if (s.length === 0) return `Prop type [] for prop "${e}" won't match anything. Did you mean to use type Array instead?`;
    let i = `Invalid prop: type check failed for prop "${e}". Expected ${s.map(zo).join(" | ")}`;
    const l = s[0], u = ac(n), a = Mp(n, l), f = Mp(n, u);
    return s.length === 1 && Tp(l) && oN(l, u) && (i += ` with value ${a}`), i += `, got ${u} `, 
    Tp(u) && (i += `with value ${f}.`), i;
  }
  function Mp(e, n) {
    return _n(e) ? e.toString() : n === "String" ? `"${e}"` : n === "Number" ? `${Number(e)}` : `${e}`;
  }
  function Tp(e) {
    return [ "string", "number", "boolean" ].some(n => e.toLowerCase() === n);
  }
  function oN(...e) {
    return e.every(n => {
      const s = n.toLowerCase();
      return s !== "boolean" && s !== "symbol";
    });
  }
  var Oc = e => e === "_" || e === "_ctx" || e === "$stable", Sc = e => J(e) ? e.map(dn) : [ dn(e) ], lN = (e, n, s) => {
    if (n._n) return n;
    const i = cx((...l) => (process.env.NODE_ENV !== "production" && Ze && !(s === null && ht) && !(s && s.root !== Ze.root) && B(`Slot "${e}" invoked outside of the render function: this will not track dependencies used in the slot. Invoke the slot function inside the render function instead.`), 
    Sc(n(...l))), s);
    return i._c = !1, i;
  }, Ah = (e, n, s) => {
    const i = e._ctx;
    for (const l in e) {
      if (Oc(l)) continue;
      const u = e[l];
      if (ne(u)) n[l] = lN(l, u, i); else if (u != null) {
        process.env.NODE_ENV !== "production" && B(`Non-function value encountered for slot "${l}". Prefer function slots for better performance.`);
        const a = Sc(u);
        n[l] = () => a;
      }
    }
  }, Mh = (e, n) => {
    process.env.NODE_ENV !== "production" && !el(e.vnode) && B("Non-function value encountered for default slot. Prefer function slots for better performance.");
    const s = Sc(n);
    e.slots.default = () => s;
  }, Qu = (e, n, s) => {
    for (const i in n) (s || !Oc(i)) && (e[i] = n[i]);
  }, uN = (e, n, s) => {
    const i = e.slots = xh();
    if (e.vnode.shapeFlag & 32) {
      const l = n._;
      l ? (Qu(i, n, s), s && Co(i, "_", l, !0)) : Ah(n, i);
    } else n && Mh(e, n);
  }, cN = (e, n, s) => {
    const {vnode: i, slots: l} = e;
    let u = !0, a = Oe;
    if (i.shapeFlag & 32) {
      const f = n._;
      f ? process.env.NODE_ENV !== "production" && Bt ? (Qu(l, n, s), An(e, "set", "$slots")) : s && f === 1 ? u = !1 : Qu(l, n, s) : (u = !n.$stable, 
      Ah(n, l)), a = n;
    } else n && (Mh(e, n), a = {
      default: 1
    });
    if (u) for (const f in l) !Oc(f) && a[f] == null && delete l[f];
  }, Ri, jn;
  function kn(e, n) {
    e.appContext.config.performance && $o() && jn.mark(`vue-${n}-${e.uid}`), process.env.NODE_ENV !== "production" && ox(e, n, $o() ? jn.now() : Date.now());
  }
  function Kn(e, n) {
    if (e.appContext.config.performance && $o()) {
      const s = `vue-${n}-${e.uid}`, i = s + ":end", l = `<${ps(e, e.type)}> ${n}`;
      jn.mark(i), jn.measure(l, s, i), jn.clearMeasures(l), jn.clearMarks(s), jn.clearMarks(i);
    }
    process.env.NODE_ENV !== "production" && lx(e, n, $o() ? jn.now() : Date.now());
  }
  function $o() {
    return Ri !== void 0 || (typeof window < "u" && window.performance ? (Ri = !0, jn = window.performance) : Ri = !1), 
    Ri;
  }
  function aN() {
    const e = [];
    if (process.env.NODE_ENV !== "production" && e.length) {
      const n = e.length > 1;
      console.warn(`Feature flag${n ? "s" : ""} ${e.join(", ")} ${n ? "are" : "is"} not explicitly defined. You are running the esm-bundler build of Vue, which expects these compile-time feature flags to be globally injected via the bundler config in order to get better tree-shaking in the production bundle.\n\nFor more details, see https://link.vuejs.org/feature-flags.`);
    }
  }
  var Mt = gN;
  function fN(e) {
    return pN(e);
  }
  function pN(e, n) {
    aN();
    const s = os();
    s.__VUE__ = !0, process.env.NODE_ENV !== "production" && Ec(s.__VUE_DEVTOOLS_GLOBAL_HOOK__, s);
    const {insert: i, remove: l, patchProp: u, createElement: a, createText: f, createComment: p, setText: v, setElementText: m, parentNode: b, nextSibling: O, setScopeId: A = Qe, insertStaticContent: K} = e, L = (_, E, C, V = null, D = null, P = null, F = void 0, U = null, W = (process.env.NODE_ENV !== "production" && Bt ? !1 : !!E.dynamicChildren)) => {
      if (_ === E) return;
      _ && !Pi(_, E) && (V = Dn(_), Ge(_, D, P, !0), _ = null), E.patchFlag === -2 && (W = !1, 
      E.dynamicChildren = null), E.dynamicChildren && _ && _.dynamicChildren && _.dynamicChildren.hasOnce && (E.dynamicChildren === Dr && (E.dynamicChildren = []), 
      E.dynamicChildren.hasOnce = !0);
      const {type: I, ref: k, shapeFlag: H} = E;
      switch (I) {
       case as:
        Z(_, E, C, V);
        break;

       case Dt:
        pe(_, E, C, V);
        break;

       case Eo:
        _ == null ? X(E, C, V, F) : process.env.NODE_ENV !== "production" && ie(_, E, C, F);
        break;

       case Ut:
        Ur(_, E, C, V, D, P, F, U, W);
        break;

       default:
        H & 1 ? Ie(_, E, C, V, D, P, F, U, W) : H & 6 ? gs(_, E, C, V, D, P, F, U, W) : H & 64 || H & 128 ? I.process(_, E, C, V, D, P, F, U, W, zt) : process.env.NODE_ENV !== "production" && B("Invalid VNode type:", I, `(${typeof I})`);
      }
      k != null && D ? Hi(k, _ && _.ref, P, E || _, !E) : k == null && _ && _.ref != null && Hi(_.ref, null, P, _, !0);
    }, Z = (_, E, C, V) => {
      if (_ == null) i(E.el = f(E.children), C, V); else {
        const D = E.el = _.el;
        E.children !== _.children && v(D, E.children);
      }
    }, pe = (_, E, C, V) => {
      _ == null ? i(E.el = p(E.children || ""), C, V) : E.el = _.el;
    }, X = (_, E, C, V) => {
      [_.el, _.anchor] = K(_.children, E, C, V, _.el, _.anchor);
    }, ie = (_, E, C, V) => {
      if (E.children !== _.children) {
        const D = O(_.anchor);
        z(_), [E.el, E.anchor] = K(E.children, C, D, V);
      } else E.el = _.el, E.anchor = _.anchor;
    }, tt = ({el: _, anchor: E}, C, V) => {
      let D;
      for (;_ && _ !== E; ) D = O(_), i(_, C, V), _ = D;
      i(E, C, V);
    }, z = ({el: _, anchor: E}) => {
      let C;
      for (;_ && _ !== E; ) C = O(_), l(_), _ = C;
      l(E);
    }, Ie = (_, E, C, V, D, P, F, U, W) => {
      if (E.type === "svg" ? F = "svg" : E.type === "math" && (F = "mathml"), _ == null) $e(E, C, V, D, P, F, U, W); else {
        const I = _.el && _.el._isVueCE ? _.el : null;
        try {
          I && I._beginPatch(), gt(_, E, D, P, F, U, W);
        } finally {
          I && I._endPatch();
        }
      }
    }, $e = (_, E, C, V, D, P, F, U) => {
      let W, I;
      const {props: k, shapeFlag: H, transition: q, dirs: re} = _;
      if (W = _.el = a(_.type, P, k && k.is, k), H & 8 ? m(W, _.children) : H & 16 && Pe(_.children, W, null, V, D, Du(_, P), F, U), 
      re && Or(_, null, V, "created"), Fe(W, _, _.scopeId, F, V), k) {
        for (const be in k) be !== "value" && !Ui(be) && u(W, be, null, k[be], P, V);
        "value" in k && u(W, "value", null, k.value, P), (I = k.onVnodeBeforeMount) && Nn(I, V, _);
      }
      process.env.NODE_ENV !== "production" && (Co(W, "__vnode", _, !0), Co(W, "__vueParentComponent", V, !0)), 
      re && Or(_, null, V, "beforeMount");
      const fe = dN(D, q);
      if (fe && q.beforeEnter(W), i(W, E, C), (I = k && k.onVnodeMounted) || fe || re) {
        const be = process.env.NODE_ENV !== "production" && Bt;
        Mt(() => {
          let ve;
          process.env.NODE_ENV !== "production" && (ve = vp(be));
          try {
            I && Nn(I, V, _), fe && q.enter(W), re && Or(_, null, V, "mounted");
          } finally {
            process.env.NODE_ENV !== "production" && vp(ve);
          }
        }, D);
      }
    }, Fe = (_, E, C, V, D) => {
      if (C && A(_, C), V) for (let P = 0; P < V.length; P++) A(_, V[P]);
      if (D) {
        let P = D.subTree;
        if (process.env.NODE_ENV !== "production" && P.patchFlag > 0 && P.patchFlag & 2048 && (P = hi(P.children) || P), 
        E === P || Dh(P.type) && (P.ssContent === E || P.ssFallback === E)) {
          const F = D.vnode;
          Fe(_, F, F.scopeId, F.slotScopeIds, D.parent);
        }
      }
    }, Pe = (_, E, C, V, D, P, F, U, W = 0) => {
      for (let I = W; I < _.length; I++) {
        const k = _[I] = U ? zn(_[I]) : dn(_[I]);
        L(null, k, E, C, V, D, P, F, U);
      }
    }, gt = (_, E, C, V, D, P, F) => {
      const U = E.el = _.el;
      process.env.NODE_ENV !== "production" && (U.__vnode = E);
      let {patchFlag: W, dynamicChildren: I, dirs: k} = E;
      W |= _.patchFlag & 16;
      const H = _.props || Oe, q = E.props || Oe;
      let re;
      if (C && Sr(C, !1), (re = q.onVnodeBeforeUpdate) && Nn(re, C, E, _), k && Or(E, _, C, "beforeUpdate"), 
      C && Sr(C, !0), (process.env.NODE_ENV !== "production" && Bt || I && (!_.dynamicChildren || _.dynamicChildren.length !== I.length)) && (W = 0, 
      F = !1, I = null), (H.innerHTML && q.innerHTML == null || H.textContent && q.textContent == null) && m(U, ""), 
      I ? (Kt(_.dynamicChildren, I, U, C, V, Du(E, D), P), process.env.NODE_ENV !== "production" && bo(_, E)) : F || _t(_, E, U, null, C, V, Du(E, D), P, !1), 
      W > 0) {
        if (W & 16) It(U, H, q, C, D); else if (W & 2 && H.class !== q.class && u(U, "class", null, q.class, D), 
        W & 4 && u(U, "style", H.style, q.style, D), W & 8) {
          const fe = E.dynamicProps;
          for (let be = 0; be < fe.length; be++) {
            const ve = fe[be], Se = H[ve], Ue = q[ve];
            (Ue !== Se || ve === "value") && u(U, ve, Se, Ue, D, C);
          }
        }
        W & 1 && _.children !== E.children && m(U, E.children);
      } else !F && I == null && It(U, H, q, C, D);
      ((re = q.onVnodeUpdated) || k) && Mt(() => {
        re && Nn(re, C, E, _), k && Or(E, _, C, "updated");
      }, V);
    }, Kt = (_, E, C, V, D, P, F) => {
      for (let U = 0; U < E.length; U++) {
        const W = _[U], I = E[U], k = W.el || ec(W), H = k && (W.type === Ut || !Pi(W, I) || W.shapeFlag & 198) ? b(k) : C;
        L(W, I, H, null, V, D, P, F, !0);
      }
    }, It = (_, E, C, V, D) => {
      if (E !== C) {
        if (E !== Oe) for (const P in E) !Ui(P) && !(P in C) && u(_, P, E[P], null, D, V);
        for (const P in C) {
          if (Ui(P)) continue;
          const F = C[P], U = E[P];
          F !== U && P !== "value" && u(_, P, U, F, D, V);
        }
        "value" in C && u(_, "value", E.value, C.value, D);
      }
    }, Ur = (_, E, C, V, D, P, F, U, W) => {
      const I = E.el = _ ? _.el : f(""), k = E.anchor = _ ? _.anchor : f("");
      let {patchFlag: H, dynamicChildren: q, slotScopeIds: re} = E;
      process.env.NODE_ENV !== "production" && (Bt || H & 2048) && (H = 0, W = !1, q = null), 
      re && (U = U ? U.concat(re) : re), _ == null ? (i(I, C, V), i(k, C, V), Pe(E.children || [], C, k, D, P, F, U, W)) : H > 0 && H & 64 && q && _.dynamicChildren && _.dynamicChildren.length === q.length ? (Kt(_.dynamicChildren, q, C, D, P, F, U), 
      process.env.NODE_ENV !== "production" ? bo(_, E) : (E.key != null || D && E === D.subTree) && bo(_, E, !0)) : _t(_, E, C, k, D, P, F, U, W);
    }, gs = (_, E, C, V, D, P, F, U, W) => {
      E.slotScopeIds = U, _ == null ? E.shapeFlag & 512 ? D.ctx.activate(E, C, V, F, W) : yn(E, C, V, D, P, F, W) : st(_, E, W);
    }, yn = (_, E, C, V, D, P, F) => {
      const U = _.component = xN(_, V, D);
      if (process.env.NODE_ENV !== "production" && U.type.__hmrId && Zw(U), process.env.NODE_ENV !== "production" && (go(_), 
      kn(U, "mount")), el(_) && (U.ctx.renderer = zt), process.env.NODE_ENV !== "production" && kn(U, "init"), 
      ON(U, !1, F), process.env.NODE_ENV !== "production" && Kn(U, "init"), process.env.NODE_ENV !== "production" && Bt && (_.el = null), 
      U.asyncDep) {
        if (D && D.registerDep(U, he, F, P), !_.el) {
          const W = U.subTree = Tn(Dt);
          pe(null, W, E, C), _.placeholder = W.el;
        }
      } else he(U, _, E, C, D, P, F);
      process.env.NODE_ENV !== "production" && (_o(), Kn(U, "mount"));
    }, st = (_, E, C) => {
      const V = E.component = _.component;
      if (qx(_, E, C)) if (V.asyncDep && !V.asyncResolved) {
        process.env.NODE_ENV !== "production" && go(E), E.el = _.el, E.placeholder = _.placeholder, 
        de(V, E, C), process.env.NODE_ENV !== "production" && _o();
        return;
      } else V.next = E, V.update(); else E.el = _.el, E.placeholder = _.placeholder, 
      V.vnode = E;
    }, he = (_, E, C, V, D, P, F) => {
      const U = () => {
        if (_.isMounted) {
          let {next: H, bu: q, u: re, parent: fe, vnode: be} = _;
          {
            const ot = Th(_);
            if (ot) {
              H && (H.el = be.el, de(_, H, F)), ot.asyncDep.then(() => {
                Mt(() => {
                  _.isUnmounted || I();
                }, D);
              });
              return;
            }
          }
          let ve = H, Se;
          process.env.NODE_ENV !== "production" && go(H || _.vnode), Sr(_, !1), H ? (H.el = be.el, 
          de(_, H, F)) : H = be, q && ri(q), (Se = H.props && H.props.onVnodeBeforeUpdate) && Nn(Se, fe, H, be), 
          Sr(_, !0), process.env.NODE_ENV !== "production" && kn(_, "render");
          const Ue = Tu(_);
          process.env.NODE_ENV !== "production" && Kn(_, "render");
          const vt = _.subTree;
          _.subTree = Ue, process.env.NODE_ENV !== "production" && kn(_, "patch"), L(vt, Ue, b(vt.el), Dn(vt), _, D, P), 
          process.env.NODE_ENV !== "production" && Kn(_, "patch"), H.el = Ue.el, ve === null && Jx(_, Ue.el), 
          re && Mt(re, D), (Se = H.props && H.props.onVnodeUpdated) && Mt(() => Nn(Se, fe, H, be), D), 
          process.env.NODE_ENV !== "production" && sh(_), process.env.NODE_ENV !== "production" && _o();
        } else {
          let H;
          const {el: q, props: re} = E, {bm: fe, m: be, parent: ve, root: Se, type: Ue} = _, vt = ki(E);
          if (Sr(_, !1), fe && ri(fe), !vt && (H = re && re.onVnodeBeforeMount) && Nn(H, ve, E), 
          Sr(_, !0), q && _i) {
            const ot = () => {
              process.env.NODE_ENV !== "production" && kn(_, "render"), _.subTree = Tu(_), process.env.NODE_ENV !== "production" && Kn(_, "render"), 
              process.env.NODE_ENV !== "production" && kn(_, "hydrate"), _i(q, _.subTree, _, D, null), 
              process.env.NODE_ENV !== "production" && Kn(_, "hydrate");
            };
            vt && Ue.__asyncHydrate ? Ue.__asyncHydrate(q, _, ot) : ot();
          } else {
            Se.ce && Se.ce._hasShadowRoot() && Se.ce._injectChildStyle(Ue, _.parent ? _.parent.type : void 0), 
            process.env.NODE_ENV !== "production" && kn(_, "render");
            const ot = _.subTree = Tu(_);
            process.env.NODE_ENV !== "production" && Kn(_, "render"), process.env.NODE_ENV !== "production" && kn(_, "patch"), 
            L(null, ot, C, V, _, D, P), process.env.NODE_ENV !== "production" && Kn(_, "patch"), 
            E.el = ot.el;
          }
          if (be && Mt(be, D), !vt && (H = re && re.onVnodeMounted)) {
            const ot = E;
            Mt(() => Nn(H, ve, ot), D);
          }
          (E.shapeFlag & 256 || ve && ki(ve.vnode) && ve.vnode.shapeFlag & 256) && _.a && Mt(_.a, D), 
          _.isMounted = !0, process.env.NODE_ENV !== "production" && rx(_), E = C = V = null;
        }
      };
      _.scope.on();
      const W = _.effect = new Id(U);
      _.scope.off();
      const I = _.update = W.run.bind(W), k = _.job = W.runIfDirty.bind(W);
      k.i = _, k.id = _.uid, W.scheduler = () => Xo(k), Sr(_, !0), process.env.NODE_ENV !== "production" && (W.onTrack = _.rtc ? H => ri(_.rtc, H) : void 0, 
      W.onTrigger = _.rtg ? H => ri(_.rtg, H) : void 0), I();
    }, de = (_, E, C) => {
      E.component = _;
      const V = _.vnode.props;
      _.vnode = E, _.next = null, Qx(_, E.props, V, C), cN(_, E.children, C), tn(), th(_), 
      nn();
    }, _t = (_, E, C, V, D, P, F, U, W = !1) => {
      const I = _ && _.children, k = _ ? _.shapeFlag : 0, H = E.children, {patchFlag: q, shapeFlag: re} = E;
      if (q > 0) {
        if (q & 128) {
          gr(I, H, C, V, D, P, F, U, W);
          return;
        } else if (q & 256) {
          Gt(I, H, C, V, D, P, F, U, W);
          return;
        }
      }
      re & 8 ? (k & 16 && jt(I, D, P), H !== I && m(C, H)) : k & 16 ? re & 16 ? gr(I, H, C, V, D, P, F, U, W) : jt(I, D, P, !0) : (k & 8 && m(C, ""), 
      re & 16 && Pe(H, C, V, D, P, F, U, W));
    }, Gt = (_, E, C, V, D, P, F, U, W) => {
      _ = _ || Dr, E = E || Dr;
      const I = _.length, k = E.length, H = Math.min(I, k);
      let q = 0;
      for (;q < H; q++) {
        const re = E[q] = W ? zn(E[q]) : dn(E[q]);
        L(_[q], re, C, null, D, P, F, U, W);
      }
      I > k ? jt(_, D, P, !0, !1, H) : Pe(E, C, V, D, P, F, U, W, H);
    }, gr = (_, E, C, V, D, P, F, U, W) => {
      let I = 0;
      const k = E.length;
      let H = _.length - 1, q = k - 1;
      for (;I <= H && I <= q; ) {
        const re = _[I], fe = E[I] = W ? zn(E[I]) : dn(E[I]);
        if (Pi(re, fe)) L(re, fe, C, null, D, P, F, U, W); else break;
        I++;
      }
      for (;I <= H && I <= q; ) {
        const re = _[H], fe = E[q] = W ? zn(E[q]) : dn(E[q]);
        if (Pi(re, fe)) L(re, fe, C, null, D, P, F, U, W); else break;
        H--, q--;
      }
      if (I > H) {
        if (I <= q) {
          const re = q + 1, fe = re < k ? E[re].el : V;
          for (;I <= q; ) L(null, E[I] = W ? zn(E[I]) : dn(E[I]), C, fe, D, P, F, U, W), I++;
        }
      } else if (I > q) for (;I <= H; ) Ge(_[I], D, P, !0), I++; else {
        const re = I, fe = I, be = new Map;
        for (I = fe; I <= q; I++) {
          const Ye = E[I] = W ? zn(E[I]) : dn(E[I]);
          Ye.key != null && (process.env.NODE_ENV !== "production" && be.has(Ye.key) && B("Duplicate keys found during update:", JSON.stringify(Ye.key), "Make sure keys are unique."), 
          be.set(Ye.key, I));
        }
        let ve, Se = 0;
        const Ue = q - fe + 1;
        let vt = !1, ot = 0;
        const Rn = new Array(Ue);
        for (I = 0; I < Ue; I++) Rn[I] = 0;
        for (I = re; I <= H; I++) {
          const Ye = _[I];
          if (Se >= Ue) {
            Ge(Ye, D, P, !0);
            continue;
          }
          let Nt;
          if (Ye.key != null) Nt = be.get(Ye.key); else for (ve = fe; ve <= q; ve++) if (Rn[ve - fe] === 0 && Pi(Ye, E[ve])) {
            Nt = ve;
            break;
          }
          Nt === void 0 ? Ge(Ye, D, P, !0) : (Rn[Nt - fe] = I + 1, Nt >= ot ? ot = Nt : vt = !0, 
          L(Ye, E[Nt], C, null, D, P, F, U, W), Se++);
        }
        const Wr = vt ? hN(Rn) : Dr;
        for (ve = Wr.length - 1, I = Ue - 1; I >= 0; I--) {
          const Ye = fe + I, Nt = E[Ye], Br = E[Ye + 1], Hr = Ye + 1 < k ? Br.el || ec(Br) : V;
          Rn[I] === 0 ? L(null, Nt, C, Hr, D, P, F, U, W) : vt && (ve < 0 || I !== Wr[ve] ? on(Nt, C, Hr, 2) : ve--);
        }
      }
    }, on = (_, E, C, V, D = null) => {
      const {el: P, type: F, transition: U, children: W, shapeFlag: I} = _;
      if (I & 6) {
        on(_.component.subTree, E, C, V);
        return;
      }
      if (I & 128) {
        _.suspense.move(E, C, V);
        return;
      }
      if (I & 64) {
        F.move(_, E, C, zt);
        return;
      }
      if (F === Ut) {
        i(P, E, C);
        for (let k = 0; k < W.length; k++) on(W[k], E, C, V);
        i(_.anchor, E, C);
        return;
      }
      if (F === Eo) {
        tt(_, E, C);
        return;
      }
      if (V !== 2 && I & 1 && U) if (V === 0) U.persisted && !P[Au] ? i(P, E, C) : (U.beforeEnter(P), 
      i(P, E, C), Mt(() => U.enter(P), D)); else {
        const {leave: k, delayLeave: H, afterLeave: q} = U, re = () => {
          _.ctx.isUnmounted ? l(P) : i(P, E, C);
        }, fe = () => {
          const be = P._isLeaving || !!P[Au];
          P._isLeaving && P[Au](!0), U.persisted && !be ? re() : k(P, () => {
            re(), q && q();
          });
        };
        H ? H(P, re, fe) : fe();
      } else i(P, E, C);
    }, Ge = (_, E, C, V = !1, D = !1) => {
      const {type: P, props: F, ref: U, children: W, dynamicChildren: I, shapeFlag: k, patchFlag: H, dirs: q, cacheIndex: re, memo: fe} = _;
      if ((H === -2 || I && I.hasOnce) && (D = !1), U != null && (tn(), Hi(U, null, C, _, !0), 
      nn()), re != null && (!_.ctx || _.ctx === E) && (E.renderCache[re] = void 0), k & 256) {
        E.ctx.deactivate(_);
        return;
      }
      const be = k & 1 && q, ve = !ki(_);
      let Se;
      if (ve && (Se = F && F.onVnodeBeforeUnmount) && Nn(Se, E, _), k & 6) ll(_.component, C, V); else {
        if (k & 128) {
          _.suspense.unmount(C, V);
          return;
        }
        be && Or(_, null, E, "beforeUnmount"), k & 64 ? _.type.remove(_, E, C, zt, V) : I && !I.hasOnce && (P !== Ut || H > 0 && H & 64) ? jt(I, E, C, !1, !0) : (P === Ut && H & 384 || !D && k & 16) && jt(W, E, C), 
        V && _s(_);
      }
      const Ue = fe != null && re == null;
      (ve && (Se = F && F.onVnodeUnmounted) || be || Ue) && Mt(() => {
        Se && Nn(Se, E, _), be && Or(_, null, E, "unmounted"), Ue && (_.el = null);
      }, C);
    }, _s = _ => {
      const {type: E, el: C, anchor: V, transition: D} = _, P = E === Ut;
      if (P && !D) {
        vs(C, V);
        return;
      }
      if (E === Eo) {
        z(_), D && !D.persisted && D.afterLeave && D.afterLeave();
        return;
      }
      const F = P ? zu(_) : _, U = () => {
        P ? b(C) && vs(C, V) : l(C), D && !D.persisted && D.afterLeave && D.afterLeave();
      };
      if (F && F.shapeFlag & 1 && D && !D.persisted) {
        const {leave: W, delayLeave: I} = D, k = F.el, H = () => W(k, U);
        I ? I(k, U, H) : H();
      } else U();
    }, vs = (_, E) => {
      let C;
      for (;_ !== E; ) C = O(_), l(_), _ = C;
      l(E);
    }, ll = (_, E, C) => {
      process.env.NODE_ENV !== "production" && _.type.__hmrId && Xw(_);
      const {bum: V, scope: D, job: P, subTree: F, um: U, m: W, a: I} = _;
      Dp(W), Dp(I), V && ri(V), D.stop(), P ? (P.flags |= 8, Ge(F, _, E, C)) : _.vnode.el && F && (F.transition = _.vnode.transition, 
      Ge(F, _, E, C)), U && Mt(U, E), Mt(() => {
        _.isUnmounted = !0;
      }, E), process.env.NODE_ENV !== "production" && sx(_);
    }, jt = (_, E, C, V = !1, D = !1, P = 0) => {
      for (let F = P; F < _.length; F++) Ge(_[F], E, C, V, D);
    }, Dn = _ => {
      if (_.shapeFlag & 6) return Dn(_.component.subTree);
      if (_.shapeFlag & 128) return _.suspense.next();
      const E = O(_.anchor || _.el), C = E && E[gx];
      return C ? O(C) : E;
    }, ms = (_, E, C) => {
      Jw(() => {
        _ == null ? E._vnode && Ge(E._vnode, null, null, !0) : L(E._vnode || null, _, E, null, null, null, C), 
        E._vnode = _;
      }, _ && E._vnode ? void 0 : _ && _.component ? _.component.uid : wN());
    }, zt = {
      p: L,
      um: Ge,
      m: on,
      r: _s,
      mt: yn,
      mc: Pe,
      pc: _t,
      pbc: Kt,
      n: Dn,
      o: e
    };
    let In, _i;
    return n && ([In, _i] = n(zt)), {
      render: ms,
      hydrate: In,
      createApp: kx(ms, In)
    };
  }
  function Du({type: e, props: n}, s) {
    return s === "svg" && e === "foreignObject" || s === "mathml" && e === "annotation-xml" && n && n.encoding && n.encoding.includes("html") ? void 0 : s;
  }
  function Sr({effect: e, job: n}, s) {
    s ? (e.flags |= 32, n.flags |= 4) : (e.flags &= -33, n.flags &= -5);
  }
  function dN(e, n) {
    return (!e || e && !e.pendingBranch) && n && !n.persisted;
  }
  function bo(e, n, s = !1) {
    const i = e.children, l = n.children;
    if (J(i) && J(l)) for (let u = 0; u < i.length; u++) {
      const a = i[u];
      let f = l[u];
      f.shapeFlag & 1 && !f.dynamicChildren && ((f.patchFlag <= 0 || f.patchFlag === 32) && (f = l[u] = zn(l[u]), 
      f.el = a.el), !s && f.patchFlag !== -2 && bo(a, f)), f.type === as && (f.patchFlag === -1 && (f = l[u] = zn(f)), 
      f.el = a.el), f.type === Dt && !f.el && (f.el = a.el), process.env.NODE_ENV !== "production" && f.el && (f.el.__vnode = f);
    }
  }
  function hN(e) {
    const n = e.slice(), s = [ 0 ];
    let i, l, u, a, f;
    const p = e.length;
    for (i = 0; i < p; i++) {
      const v = e[i];
      if (v !== 0) {
        if (l = s[s.length - 1], e[l] < v) {
          n[i] = l, s.push(i);
          continue;
        }
        for (u = 0, a = s.length - 1; u < a; ) f = u + a >> 1, e[s[f]] < v ? u = f + 1 : a = f;
        v < e[s[u]] && (u > 0 && (n[i] = s[u - 1]), s[u] = i);
      }
    }
    for (u = s.length, a = s[u - 1]; u-- > 0; ) s[u] = a, a = n[a];
    return s;
  }
  function Th(e) {
    const n = e.subTree.component;
    if (n) return n.asyncDep && !n.asyncResolved ? n : Th(n);
  }
  function Dp(e) {
    if (e) for (let n = 0; n < e.length; n++) e[n].flags |= 8;
  }
  function ec(e) {
    if (e.placeholder) return e.placeholder;
    const n = e.component;
    return n ? ec(n.subTree) : null;
  }
  var Dh = e => e.__isSuspense;
  function gN(e, n) {
    n && n.pendingBranch ? J(e) ? n.effects.push(...e) : n.effects.push(e) : eh(e);
  }
  var Ut = Symbol.for("v-fgt"), as = Symbol.for("v-txt"), Dt = Symbol.for("v-cmt"), Eo = Symbol.for("v-stc"), Vr = [], Ht = null;
  function ar(e = !1) {
    Vr.push(Ht = e ? null : []);
  }
  function Ih() {
    Vr.pop(), Ht = Vr[Vr.length - 1] || null;
  }
  var Xi = 1;
  function Ip(e, n = !1) {
    Xi += e, e < 0 && Ht && n && (Ht.hasOnce = !0);
  }
  function Rh(e) {
    return e.dynamicChildren = Xi > 0 ? Ht || Dr : null, Ih(), Xi > 0 && Ht && Ht.push(e), 
    e;
  }
  function Cr(e, n, s, i, l, u) {
    return Rh(Tt(e, n, s, i, l, u, !0));
  }
  function _N(e, n, s, i, l) {
    return Rh(Tn(e, n, s, i, l, !0));
  }
  function rl(e) {
    return e ? e.__v_isVNode === !0 : !1;
  }
  function Pi(e, n) {
    if (process.env.NODE_ENV !== "production" && n.shapeFlag & 6 && e.component) {
      const s = vo.get(n.type);
      if (s && s.has(e.component)) return e.shapeFlag &= -257, n.shapeFlag &= -513, !1;
    }
    return e.type === n.type && e.key === n.key;
  }
  var Rp, vN = (...e) => Lh(...Rp ? Rp(e, ht) : e), Ph = ({key: e}) => e ?? null, wo = ({ref: e, ref_key: n, ref_for: s}) => (typeof e == "number" && (e = "" + e), 
  e != null ? Te(e) || ze(e) || ne(e) ? {
    i: ht,
    r: e,
    k: n,
    f: !!s
  } : e : null);
  function Tt(e, n = null, s = null, i = 0, l = null, u = (e === Ut ? 0 : 1), a = !1, f = !1) {
    const p = {
      __v_isVNode: !0,
      __v_skip: !0,
      type: e,
      props: n,
      key: n && Ph(n),
      ref: n && wo(n),
      scopeId: lh,
      slotScopeIds: null,
      children: s,
      component: null,
      suspense: null,
      ssContent: null,
      ssFallback: null,
      dirs: null,
      transition: null,
      el: null,
      anchor: null,
      target: null,
      targetStart: null,
      targetAnchor: null,
      staticCount: 0,
      shapeFlag: u,
      patchFlag: i,
      dynamicProps: l,
      dynamicChildren: null,
      appContext: null,
      ctx: ht
    };
    if (f ? (Fo(p, s), u & 128 && e.normalize(p)) : s && (p.shapeFlag |= Te(s) ? 8 : 16), 
    process.env.NODE_ENV !== "production" && p.key !== p.key && B("VNode created with invalid key (NaN). VNode type:", p.type), 
    process.env.NODE_ENV !== "production" && n && p.shapeFlag & 1) {
      const v = n.innerHTML != null ? "innerHTML" : n.textContent != null ? "textContent" : null;
      v && mN(p.children) && B(`The \`${v}\` prop on <${p.type}> will override its children. Remove either the \`${v}\` prop or the children.`);
    }
    return Xi > 0 && !a && Ht && (p.patchFlag > 0 || u & 6) && p.patchFlag !== 32 && Ht.push(p), 
    p;
  }
  function mN(e) {
    return Te(e) ? e !== "" : J(e) ? e.length > 0 : !1;
  }
  var Tn = process.env.NODE_ENV !== "production" ? vN : Lh;
  function Lh(e, n = null, s = null, i = 0, l = null, u = !1) {
    if ((!e || e === Mx) && (process.env.NODE_ENV !== "production" && !e && B(`Invalid vnode type when creating vnode: ${e}.`), 
    e = Dt), rl(e)) {
      const f = hr(e, n, !0);
      return s && Fo(f, s), Xi > 0 && !u && Ht && (f.shapeFlag & 6 ? Ht[Ht.indexOf(e)] = f : Ht.push(f)), 
      f.patchFlag = -2, f;
    }
    if (Kh(e) && (e = e.__vccOpts), n) {
      n = yN(n);
      let {class: f, style: p} = n;
      f && !Te(f) && (n.class = hc(f)), ye(p) && (Ao(p) && !J(p) && (p = Me({}, p)), n.style = dc(p));
    }
    const a = Te(e) ? 1 : Dh(e) ? 128 : Qo(e) ? 64 : ye(e) ? 4 : ne(e) ? 2 : 0;
    return process.env.NODE_ENV !== "production" && a & 4 && Ao(e) && (e = ce(e), B("Vue received a Component that was made a reactive object. This can lead to unnecessary performance overhead and should be avoided by marking the component with `markRaw` or using `shallowRef` instead of `ref`.", `\nComponent that was made reactive: `, e)), 
    Tt(e, n, s, i, l, a, u, !0);
  }
  function yN(e) {
    return e ? Ao(e) || Nh(e) ? Me({}, e) : e : null;
  }
  function hr(e, n, s = !1, i = !1) {
    const {props: l, ref: u, patchFlag: a, children: f, transition: p} = e, v = n ? bN(l || {}, n) : l, m = {
      __v_isVNode: !0,
      __v_skip: !0,
      type: e.type,
      props: v,
      key: v && Ph(v),
      ref: n && n.ref ? s && u ? J(u) ? u.concat(wo(n)) : [ u, wo(n) ] : wo(n) : u,
      scopeId: e.scopeId,
      slotScopeIds: e.slotScopeIds,
      children: process.env.NODE_ENV !== "production" && a === -1 && J(f) ? f.map(Vh) : f,
      target: e.target,
      targetStart: e.targetStart,
      targetAnchor: e.targetAnchor,
      staticCount: e.staticCount,
      shapeFlag: e.shapeFlag,
      patchFlag: n && e.type !== Ut ? a === -1 ? 16 : a | 16 : a,
      dynamicProps: e.dynamicProps,
      dynamicChildren: e.dynamicChildren,
      appContext: e.appContext,
      dirs: e.dirs,
      transition: p,
      component: e.component,
      suspense: e.suspense,
      ssContent: e.ssContent && hr(e.ssContent),
      ssFallback: e.ssFallback && hr(e.ssFallback),
      placeholder: e.placeholder,
      el: e.el,
      anchor: e.anchor,
      ctx: e.ctx,
      ce: e.ce,
      cacheIndex: e.cacheIndex
    };
    return p && i && Ro(m, p.clone(m)), m;
  }
  function Vh(e) {
    const n = hr(e);
    return J(e.children) && (n.children = e.children.map(Vh)), n;
  }
  function $h(e = " ", n = 0) {
    return Tn(as, null, e, n);
  }
  function co(e = "", n = !1) {
    return n ? (ar(), _N(Dt, null, e)) : Tn(Dt, null, e);
  }
  function dn(e) {
    return e == null || typeof e == "boolean" ? Tn(Dt) : J(e) ? Tn(Ut, null, e.slice()) : rl(e) ? zn(e) : Tn(as, null, String(e));
  }
  function zn(e) {
    return e.el === null && e.patchFlag !== -1 || e.memo ? e : hr(e);
  }
  function Fo(e, n) {
    let s = 0;
    const {shapeFlag: i} = e;
    if (n == null) n = null; else if (J(n)) s = 16; else if (typeof n == "object") if (i & 65) {
      const l = n.default;
      l && (l._c && (l._d = !1), Fo(e, l()), l._c && (l._d = !0));
      return;
    } else {
      s = 32;
      const l = n._;
      !l && !Nh(n) ? n._ctx = ht : l === 3 && ht && (ht.slots._ === 1 ? n._ = 1 : (n._ = 2, 
      e.patchFlag |= 1024));
    } else if (ne(n)) {
      if (i & 65) {
        Fo(e, {
          default: n
        });
        return;
      }
      n = {
        default: n,
        _ctx: ht
      }, s = 32;
    } else n = String(n), i & 64 ? (s = 16, n = [ $h(n) ]) : s = 8;
    e.children = n, e.shapeFlag |= s;
  }
  function bN(...e) {
    const n = {};
    for (let s = 0; s < e.length; s++) {
      const i = e[s];
      for (const l in i) if (l === "class") n.class !== i.class && (n.class = hc([ n.class, i.class ])); else if (l === "style") n.style = dc([ n.style, i.style ]); else if (is(l)) {
        const u = n[l], a = i[l];
        a && u !== a && !(J(u) && u.includes(a)) ? n[l] = u ? [].concat(u, a) : a : a == null && u == null && !Yi(l) && (n[l] = a);
      } else l !== "" && (n[l] = i[l]);
    }
    return n;
  }
  function Nn(e, n, s, i = null) {
    mn(e, n, 7, [ s, i ]);
  }
  var EN = mh(), Fh = 0;
  function wN() {
    return Fh;
  }
  function xN(e, n, s) {
    const i = e.type, l = (n ? n.appContext : e.appContext) || EN, u = {
      uid: Fh++,
      vnode: e,
      type: i,
      parent: n,
      appContext: l,
      root: null,
      next: null,
      subTree: null,
      effect: null,
      update: null,
      job: null,
      scope: new gw(!0),
      render: null,
      proxy: null,
      exposed: null,
      exposeProxy: null,
      withProxy: null,
      provides: n ? n.provides : Object.create(l.provides),
      ids: n ? n.ids : [ "", 0, 0 ],
      accessCache: null,
      renderCache: [],
      components: null,
      directives: null,
      propsOptions: Sh(i, l),
      emitsOptions: yh(i, l),
      emit: null,
      emitted: null,
      propsDefaults: Oe,
      inheritAttrs: i.inheritAttrs,
      ctx: Oe,
      data: Oe,
      props: Oe,
      attrs: Oe,
      slots: Oe,
      refs: Oe,
      setupState: Oe,
      setupContext: null,
      suspense: s,
      suspenseId: s ? s.pendingId : 0,
      asyncDep: null,
      asyncResolved: !1,
      isMounted: !1,
      isUnmounted: !1,
      isDeactivated: !1,
      bc: null,
      c: null,
      bm: null,
      m: null,
      bu: null,
      u: null,
      um: null,
      bum: null,
      da: null,
      a: null,
      rtg: null,
      rtc: null,
      ec: null,
      sp: null
    };
    return process.env.NODE_ENV !== "production" ? u.ctx = Rx(u) : u.ctx = {
      _: u
    }, u.root = n ? n.root : u, u.emit = Gx.bind(null, u), e.ce && e.ce(u), u;
  }
  var Ze = null, Uh = () => Ze || ht, Uo, Qi;
  {
    const e = os(), n = (s, i) => {
      let l;
      return (l = e[s]) || (l = e[s] = []), l.push(i), u => {
        l.length > 1 ? l.forEach(a => a(u)) : l[0](u);
      };
    };
    Uo = n("__VUE_INSTANCE_SETTERS__", s => Ze = s), Qi = n("__VUE_SSR_SETTERS__", s => es = s);
  }
  var fs = e => {
    const n = Ze;
    return Uo(e), e.scope.on(), () => {
      e.scope.off(), Uo(n);
    };
  }, Pp = () => {
    Ze && Ze.scope.off(), Uo(null);
  }, NN = Zn("slot,component");
  function tc(e, {isNativeTag: n}) {
    (NN(e) || n(e)) && B("Do not use built-in or reserved HTML elements as component id: " + e);
  }
  function Wh(e) {
    return e.vnode.shapeFlag & 4;
  }
  var es = !1;
  function ON(e, n = !1, s = !1) {
    n && Qi(n);
    const {props: i, children: l} = e.vnode, u = Wh(e);
    Zx(e, i, u, n), uN(e, l, s || n);
    const a = u ? SN(e, n) : void 0;
    return n && Qi(!1), a;
  }
  function SN(e, n) {
    const s = e.type;
    if (process.env.NODE_ENV !== "production") {
      if (s.name && tc(s.name, e.appContext.config), s.components) {
        const l = Object.keys(s.components);
        for (let u = 0; u < l.length; u++) tc(l[u], e.appContext.config);
      }
      if (s.directives) {
        const l = Object.keys(s.directives);
        for (let u = 0; u < l.length; u++) uh(l[u]);
      }
      s.compilerOptions && Bh() && B('"compilerOptions" is only supported when using a build of Vue that includes the runtime compiler. Since you are using a runtime-only build, the options should be passed via your build tool config instead.');
    }
    e.accessCache = Object.create(null), e.proxy = new Proxy(e.ctx, _h), process.env.NODE_ENV !== "production" && Px(e);
    const {setup: i} = s;
    if (i) {
      tn();
      const l = e.setupContext = i.length > 1 ? AN(e) : null, u = fs(e), a = di(i, e, 0, [ process.env.NODE_ENV !== "production" ? Mn(e.props) : e.props, l ]), f = cc(a);
      if (nn(), u(), (f || e.sp) && !ki(e) && dh(e), f) {
        if (a.then(Pp, Pp), n) return a.then(p => {
          Qi(!0);
          try {
            Lp(e, p, n);
          } finally {
            Qi(!1);
          }
        }).catch(p => {
          us(p, e, 0);
        });
        e.asyncDep = a, process.env.NODE_ENV !== "production" && !e.suspense && B(`Component <${ps(e, s)}>: setup function returned a promise, but no <Suspense> boundary was found in the parent component tree. A component with async setup() must be nested in a <Suspense> in order to be rendered.`);
      } else Lp(e, a, n);
    } else Hh(e, n);
  }
  function Lp(e, n, s) {
    ne(n) ? e.type.__ssrInlineRender ? e.ssrRender = n : e.render = n : ye(n) ? (process.env.NODE_ENV !== "production" && rl(n) && B("setup() should not return VNodes directly - return a render function instead."), 
    process.env.NODE_ENV !== "production" && (e.devtoolsRawSetupState = n), e.setupState = qd(n), 
    process.env.NODE_ENV !== "production" && Lx(e)) : process.env.NODE_ENV !== "production" && n !== void 0 && B(`setup() should return an object. Received: ${n === null ? "null" : typeof n}`), 
    Hh(e, s);
  }
  var xo, Vp, Bh = () => !xo;
  function Hh(e, n, s) {
    const i = e.type;
    if (!e.render) {
      if (!n && xo && !i.render) {
        const l = i.template || Nc(e).template;
        if (l) {
          process.env.NODE_ENV !== "production" && kn(e, "compile");
          const {isCustomElement: u, compilerOptions: a} = e.appContext.config, {delimiters: f, compilerOptions: p} = i, v = Me(Me({
            isCustomElement: u,
            delimiters: f
          }, a), p);
          i.render = xo(l, v), process.env.NODE_ENV !== "production" && Kn(e, "compile");
        }
      }
      e.render = i.render || Qe, Vp && Vp(e);
    }
    {
      const l = fs(e);
      tn();
      try {
        $x(e);
      } finally {
        nn(), l();
      }
    }
    process.env.NODE_ENV !== "production" && !i.render && e.render === Qe && !n && (!xo && i.template ? B('Component provided template option but runtime compilation is not supported in this build of Vue. Configure your bundler to alias "vue" to "vue/dist/vue.esm-bundler.js".') : B("Component is missing template or render function: ", i));
  }
  var $p = process.env.NODE_ENV !== "production" ? {
    get(e, n) {
      return Vo(), Xe(e, "get", ""), e[n];
    },
    set() {
      return B("setupContext.attrs is readonly."), !1;
    },
    deleteProperty() {
      return B("setupContext.attrs is readonly."), !1;
    }
  } : {
    get(e, n) {
      return Xe(e, "get", ""), e[n];
    }
  };
  function CN(e) {
    return new Proxy(e.slots, {
      get(n, s) {
        return Xe(e, "get", "$slots"), n[s];
      }
    });
  }
  function AN(e) {
    const n = s => {
      if (process.env.NODE_ENV !== "production" && (e.exposed && B("expose() should be called only once per setup()."), 
      s != null)) {
        let i = typeof s;
        i === "object" && (J(s) ? i = "array" : ze(s) && (i = "ref")), i !== "object" && B(`expose() should be passed a plain object, received ${i}.`);
      }
      e.exposed = s || {};
    };
    if (process.env.NODE_ENV !== "production") {
      let s, i;
      return Object.freeze({
        get attrs() {
          return s || (s = new Proxy(e.attrs, $p));
        },
        get slots() {
          return i || (i = CN(e));
        },
        get emit() {
          return (l, ...u) => e.emit(l, ...u);
        },
        expose: n
      });
    } else return {
      attrs: new Proxy(e.attrs, $p),
      slots: e.slots,
      emit: e.emit,
      expose: n
    };
  }
  function il(e) {
    return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(qd(Pw(e.exposed)), {
      get(n, s) {
        if (s in n) return n[s];
        if (s in Lr) return Lr[s](e);
      },
      has(n, s) {
        return s in n || s in Lr;
      }
    })) : e.proxy;
  }
  var MN = /(?:^|[-_])\w/g, TN = e => e.replace(MN, n => n.toUpperCase()).replace(/[-_]/g, "");
  function kh(e, n = !0) {
    return ne(e) ? e.displayName || e.name : e.name || n && e.__name;
  }
  function ps(e, n, s = !1) {
    let i = kh(n);
    if (!i && n.__file) {
      const l = n.__file.match(/([^/\\]+)\.\w+$/);
      l && (i = l[1]);
    }
    if (!i && e) {
      const l = u => {
        for (const a in u) if (u[a] === n) return a;
      };
      i = l(e.components) || e.parent && l(e.parent.type.components) || l(e.appContext.components);
    }
    return i ? TN(i) : s ? "App" : "Anonymous";
  }
  function Kh(e) {
    return ne(e) && "__vccOpts" in e;
  }
  var Gh = (e, n) => {
    const s = Ww(e, n, es);
    if (process.env.NODE_ENV !== "production") {
      const i = Uh();
      i && i.appContext.config.warnRecursiveComputed && (s._warnRecursive = !0);
    }
    return s;
  };
  function DN() {
    if (process.env.NODE_ENV === "production" || typeof window > "u") return;
    const e = {
      style: "color:#3ba776"
    }, n = {
      style: "color:#1677ff"
    }, s = {
      style: "color:#f5222d"
    }, i = {
      style: "color:#eb2f96"
    }, l = {
      __vue_custom_formatter: !0,
      header(b) {
        if (!ye(b)) return null;
        if (b.__isVue) return [ "div", e, "VueInstance" ];
        if (ze(b)) {
          tn();
          const O = b.value;
          return nn(), [ "div", {}, [ "span", e, m(b) ], "<", f(O), ">" ];
        } else {
          if (Jn(b)) return [ "div", {}, [ "span", e, xt(b) ? "ShallowReactive" : "Reactive" ], "<", f(b), `>${rn(b) ? " (readonly)" : ""}` ];
          if (rn(b)) return [ "div", {}, [ "span", e, xt(b) ? "ShallowReadonly" : "Readonly" ], "<", f(b), ">" ];
        }
        return null;
      },
      hasBody(b) {
        return b && b.__isVue;
      },
      body(b) {
        if (b && b.__isVue) return [ "div", {}, ...u(b.$) ];
      }
    };
    function u(b) {
      const O = [];
      b.type.props && b.props && O.push(a("props", ce(b.props))), b.setupState !== Oe && O.push(a("setup", b.setupState)), 
      b.data !== Oe && O.push(a("data", ce(b.data)));
      const A = p(b, "computed");
      A && O.push(a("computed", A));
      const K = p(b, "inject");
      return K && O.push(a("injected", K)), O.push([ "div", {}, [ "span", {
        style: i.style + ";opacity:0.66"
      }, "$ (internal): " ], [ "object", {
        object: b
      } ] ]), O;
    }
    function a(b, O) {
      return O = Me({}, O), Object.keys(O).length ? [ "div", {
        style: "line-height:1.25em;margin-bottom:0.6em"
      }, [ "div", {
        style: "color:#476582"
      }, b ], [ "div", {
        style: "padding-left:1.25em"
      }, ...Object.keys(O).map(A => [ "div", {}, [ "span", i, A + ": " ], f(O[A], !1) ]) ] ] : [ "span", {} ];
    }
    function f(b, O = !0) {
      return typeof b == "number" ? [ "span", n, b ] : typeof b == "string" ? [ "span", s, JSON.stringify(b) ] : typeof b == "boolean" ? [ "span", i, b ] : ye(b) ? [ "object", {
        object: O ? ce(b) : b
      } ] : [ "span", s, String(b) ];
    }
    function p(b, O) {
      const A = b.type;
      if (ne(A)) return;
      const K = {};
      for (const L in b.ctx) v(A, L, O) && (K[L] = b.ctx[L]);
      return K;
    }
    function v(b, O, A) {
      const K = b[A];
      if (J(K) && K.includes(O) || ye(K) && O in K || b.extends && v(b.extends, O, A) || b.mixins && b.mixins.some(L => v(L, O, A))) return !0;
    }
    function m(b) {
      return xt(b) ? "ShallowRef" : b.effect ? "ComputedRef" : "Ref";
    }
    window.devtoolsFormatters ? window.devtoolsFormatters.push(l) : window.devtoolsFormatters = [ l ];
  }
  var Fp = "3.5.44", kt = process.env.NODE_ENV !== "production" ? B : Qe, S1 = (process.env.NODE_ENV, 
  hn), C1 = (process.env.NODE_ENV, Ec), nc = void 0, Up = typeof window < "u" && window.trustedTypes;
  if (Up) try {
    nc = Up.createPolicy("vue", {
      createHTML: e => e
    });
  } catch (e) {
    process.env.NODE_ENV !== "production" && kt(`Error creating trusted types policy: ${e}`);
  }
  var jh = nc ? e => nc.createHTML(e) : e => e, IN = "http://www.w3.org/2000/svg", RN = "http://www.w3.org/1998/Math/MathML", Gn = typeof document < "u" ? document : null, Wp = Gn && Gn.createElement("template"), PN = {
    insert: (e, n, s) => {
      n.insertBefore(e, s || null);
    },
    remove: e => {
      const n = e.parentNode;
      n && n.removeChild(e);
    },
    createElement: (e, n, s, i) => {
      const l = n === "svg" ? Gn.createElementNS(IN, e) : n === "mathml" ? Gn.createElementNS(RN, e) : s ? Gn.createElement(e, {
        is: s
      }) : Gn.createElement(e);
      return e === "select" && i && i.multiple != null && l.setAttribute("multiple", i.multiple), 
      l;
    },
    createText: e => Gn.createTextNode(e),
    createComment: e => Gn.createComment(e),
    setText: (e, n) => {
      e.nodeValue = n;
    },
    setElementText: (e, n) => {
      e.textContent = n;
    },
    parentNode: e => e.parentNode,
    nextSibling: e => e.nextSibling,
    querySelector: e => Gn.querySelector(e),
    setScopeId(e, n) {
      e.setAttribute(n, "");
    },
    insertStaticContent(e, n, s, i, l, u) {
      const a = s ? s.previousSibling : n.lastChild;
      if (l && (l === u || l.nextSibling)) for (;n.insertBefore(l.cloneNode(!0), s), !(l === u || !(l = l.nextSibling)); ) ; else {
        Wp.innerHTML = jh(i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e);
        const f = Wp.content;
        if (i === "svg" || i === "mathml") {
          const p = f.firstChild;
          for (;p.firstChild; ) f.appendChild(p.firstChild);
          f.removeChild(p);
        }
        n.insertBefore(f, s);
      }
      return [ a ? a.nextSibling : n.firstChild, s ? s.previousSibling : n.lastChild ];
    }
  }, LN = Symbol("_vtc");
  function VN(e, n, s) {
    const i = e[LN];
    i && (n = (n ? [ n, ...i ] : [ ...i ]).join(" ")), n == null ? e.removeAttribute("class") : s ? e.setAttribute("class", n) : e.className = n;
  }
  var Bp = Symbol("_vod"), $N = Symbol("_vsh"), FN = Symbol(process.env.NODE_ENV !== "production" ? "CSS_VAR_TEXT" : ""), UN = /(?:^|;)\s*display\s*:/;
  function WN(e, n, s) {
    const i = e.style, l = Te(s);
    let u = !1;
    if (s && !l) {
      if (n) if (Te(n)) for (const a of n.split(";")) {
        const f = a.slice(0, a.indexOf(":")).trim();
        s[f] == null && Fi(i, f, "");
      } else for (const a in n) s[a] == null && Fi(i, a, "");
      for (const a in s) {
        a === "display" && (u = !0);
        const f = s[a];
        f != null ? kN(e, a, !Te(n) && n ? n[a] : void 0, f) || Fi(i, a, f) : Fi(i, a, "");
      }
    } else if (l) {
      if (n !== s) {
        const a = i[FN];
        a && (s += ";" + a), i.cssText = s, u = UN.test(s);
      }
    } else n && e.removeAttribute("style");
    Bp in e && ((!l || n !== s) && (e[Bp] = u ? i.display : ""), e[$N] && (i.display = "none"));
  }
  var BN = /[^\\];\s*$/, ao = /\s*!important$/;
  function Fi(e, n, s) {
    if (J(s)) s.forEach(i => Fi(e, n, i)); else if (s == null && (s = ""), process.env.NODE_ENV !== "production" && BN.test(s) && kt(`Unexpected semicolon at the end of '${n}' style value: '${s}'`), 
    n.startsWith("--")) ao.test(s) ? e.setProperty(n, s.replace(ao, ""), "important") : e.setProperty(n, s); else {
      const i = HN(e, n);
      ao.test(s) ? e.setProperty(Wt(i), s.replace(ao, ""), "important") : e[i] = s;
    }
  }
  var Hp = [ "Webkit", "Moz", "ms" ], Iu = {};
  function HN(e, n) {
    const s = Iu[n];
    if (s) return s;
    let i = ct(n);
    if (i !== "filter" && i in e) return Iu[n] = i;
    i = zo(i);
    for (let l = 0; l < Hp.length; l++) {
      const u = Hp[l] + i;
      if (u in e) return Iu[n] = u;
    }
    return n;
  }
  function kN(e, n, s, i) {
    return e.tagName === "TEXTAREA" && (n === "width" || n === "height") && Te(i) && s === i;
  }
  var kp = "http://www.w3.org/1999/xlink";
  function Kp(e, n, s, i, l, u = pw(n)) {
    i && n.startsWith("xlink:") ? s == null ? e.removeAttributeNS(kp, n.slice(6, n.length)) : e.setAttributeNS(kp, n, s) : s == null || u && !Md(s) ? e.removeAttribute(n) : e.setAttribute(n, u ? "" : _n(s) ? String(s) : s);
  }
  function Gp(e, n, s, i, l) {
    if (n === "innerHTML" || n === "textContent") {
      s != null && (e[n] = n === "innerHTML" ? jh(s) : s);
      return;
    }
    const u = e.tagName;
    if (n === "value" && u !== "PROGRESS" && !u.includes("-")) {
      const f = u === "OPTION" ? e.getAttribute("value") || "" : e.value, p = s == null ? e.type === "checkbox" ? "on" : "" : String(s);
      (f !== p || !("_value" in e)) && (e.value = p), s == null && e.removeAttribute(n), 
      e._value = s;
      return;
    }
    let a = !1;
    if (s === "" || s == null) {
      const f = typeof e[n];
      f === "boolean" ? s = Md(s) : s == null && f === "string" ? (s = "", a = !0) : f === "number" && (s = 0, 
      a = !0);
    }
    try {
      e[n] = s;
    } catch (f) {
      process.env.NODE_ENV !== "production" && !a && kt(`Failed setting prop "${n}" on <${u.toLowerCase()}>: value ${s} is invalid.`, f);
    }
    a && e.removeAttribute(l || n);
  }
  function si(e, n, s, i) {
    e.addEventListener(n, s, i);
  }
  function KN(e, n, s, i) {
    e.removeEventListener(n, s, i);
  }
  var jp = Symbol("_vei");
  function GN(e, n, s, i, l = null) {
    const u = e[jp] || (e[jp] = {}), a = u[n];
    if (i && a) a.value = process.env.NODE_ENV !== "production" ? zp(i, n) : i; else {
      const [f, p] = YN(n);
      i ? si(e, f, u[n] = ZN(process.env.NODE_ENV !== "production" ? zp(i, n) : i, l), p) : a && (KN(e, f, a, p), 
      u[n] = void 0);
    }
  }
  var jN = /(Once|Passive|Capture)$/, zN = /^on:?(?:Once|Passive|Capture)$/;
  function YN(e) {
    let n, s;
    for (;(s = e.match(jN)) && !zN.test(e); ) n || (n = {}), e = e.slice(0, e.length - s[1].length), 
    n[s[1].toLowerCase()] = !0;
    return [ e[2] === ":" ? e.slice(3) : Wt(e.slice(2)), n ];
  }
  var Ru = 0, qN = Promise.resolve(), JN = () => Ru || (qN.then(() => Ru = 0), Ru = Date.now());
  function ZN(e, n) {
    const s = i => {
      if (!i._vts) i._vts = Date.now(); else if (i._vts <= s.attached) return;
      const l = s.value;
      if (J(l)) {
        const u = i.stopImmediatePropagation;
        i.stopImmediatePropagation = () => {
          u.call(i), i._stopped = !0;
        };
        const a = l.slice(), f = [ i ];
        for (let p = 0; p < a.length && !i._stopped; p++) {
          const v = a[p];
          v && mn(v, n, 5, f);
        }
      } else mn(l, n, 5, [ i ]);
    };
    return s.value = e, s.attached = JN(), s;
  }
  function zp(e, n) {
    return ne(e) || J(e) ? e : (kt(`Wrong type passed as event handler to ${n} - did you forget @ or : in front of your prop?\nExpected function or array of functions, received type ${typeof e}.`), 
    Qe);
  }
  var Yp = e => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, XN = (e, n, s, i, l, u) => {
    const a = l === "svg";
    n === "class" ? VN(e, i, a) : n === "style" ? WN(e, s, i) : is(n) ? Yi(n) || GN(e, n, s, i, u) : (n[0] === "." ? (n = n.slice(1), 
    !0) : n[0] === "^" ? (n = n.slice(1), !1) : QN(e, n, i, a)) ? (Gp(e, n, i), !e.tagName.includes("-") && (n === "value" || n === "checked" || n === "selected") && Kp(e, n, i, a, u, n !== "value")) : e._isVueCE && (eO(e, n) || e._def.__asyncLoader && (/[A-Z]/.test(n) || !Te(i))) ? Gp(e, ct(n), i, u, n) : (n === "true-value" ? e._trueValue = i : n === "false-value" && (e._falseValue = i), 
    Kp(e, n, i, a));
  };
  function QN(e, n, s, i) {
    if (i) return !!(n === "innerHTML" || n === "textContent" || n in e && Yp(n) && ne(s));
    if (n === "spellcheck" || n === "draggable" || n === "translate" || n === "autocorrect" || n === "sandbox" && e.tagName === "IFRAME" || n === "form" || n === "list" && e.tagName === "INPUT" || n === "type" && e.tagName === "TEXTAREA") return !1;
    if (n === "width" || n === "height") {
      const l = e.tagName;
      if (l === "IMG" || l === "VIDEO" || l === "CANVAS" || l === "SOURCE") return !1;
    }
    return Yp(n) && Te(s) ? !1 : n in e;
  }
  function eO(e, n) {
    const s = e._def.props;
    if (!s) return !1;
    const i = ct(n);
    return Array.isArray(s) ? s.some(l => ct(l) === i) : Object.keys(s).some(l => ct(l) === i);
  }
  var qp = {};
  function tO(e, n, s) {
    let i = ph(e, n);
    Go(i) && (i = Me({}, i, n));
    class l extends rO {
      constructor(a) {
        super(i, a, s);
      }
    }
    return l.def = i, l;
  }
  var nO = typeof HTMLElement < "u" ? HTMLElement : class {}, rO = class zh extends nO {
    constructor(n, s = {}, i = Qp) {
      super(), this._def = n, this._props = s, this._createApp = i, this._isVueCE = !0, 
      this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, 
      this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, 
      this._styleChildren = new WeakSet, this._styleAnchors = new WeakMap, this._ob = null, 
      this.shadowRoot && i !== Qp ? this._root = this.shadowRoot : (process.env.NODE_ENV !== "production" && this.shadowRoot && kt("Custom element has pre-rendered declarative shadow root but is not defined as hydratable. Use `defineSSRCustomElement`."), 
      n.shadowRoot !== !1 ? (this.attachShadow(Me({}, n.shadowRootOptions, {
        mode: "open"
      })), this._root = this.shadowRoot) : this._root = this);
    }
    connectedCallback() {
      if (!this.isConnected) return;
      !this.shadowRoot && !this._resolved && this._parseSlots(), this._connected = !0;
      let n = this;
      for (;n = n && (n.assignedSlot || n.parentNode || n.host); ) if (n instanceof zh) {
        this._parent = n;
        break;
      }
      this._instance || (this._resolved ? this._mount(this._def) : n && n._pendingResolve ? this._pendingResolve = n._pendingResolve.then(() => {
        if (this._pendingResolve = void 0, this.isConnected) return this._resolveDef();
      }) : this._resolveDef());
    }
    _setParent(n = this._parent) {
      n && (this._instance.parent = n._instance, this._inheritParentContext(n));
    }
    _inheritParentContext(n = this._parent) {
      n && this._app && Object.setPrototypeOf(this._app._context.provides, n._instance.provides);
    }
    disconnectedCallback() {
      this._connected = !1, Xd(() => {
        this._connected || (this._ob && (this._ob.disconnect(), this._ob = null), this._app && this._app.unmount(), 
        this._instance && (this._instance.ce = void 0), this._app = this._instance = null, 
        this._teleportTargets && (this._teleportTargets.clear(), this._teleportTargets = void 0));
      });
    }
    _processMutations(n) {
      for (const s of n) this._setAttr(s.attributeName);
    }
    _resolveDef() {
      if (this._pendingResolve) return this._pendingResolve;
      for (let i = 0; i < this.attributes.length; i++) this._setAttr(this.attributes[i].name);
      this._ob = new MutationObserver(this._processMutations.bind(this)), this._ob.observe(this, {
        attributes: !0
      });
      const n = (i, l = !1) => {
        this._resolved = !0, this._pendingResolve = void 0;
        const {props: u, styles: a} = i;
        let f;
        if (u && !J(u)) for (const p in u) {
          const v = u[p];
          (v === Number || v && v.type === Number) && (p in this._props && (this._props[p] = cp(this._props[p])), 
          (f || (f = Object.create(null)))[ct(p)] = !0);
        }
        this._numberProps = f, this._resolveProps(i), this.shadowRoot ? this._applyStyles(a) : process.env.NODE_ENV !== "production" && a && kt("Custom element style injection is not supported when using shadowRoot: false"), 
        this._connected && this._mount(i);
      }, s = this._def.__asyncLoader;
      if (s) return this._pendingResolve = s().then(i => {
        i.configureApp = this._def.configureApp, n(this._def = i, !0);
      }), this._pendingResolve;
      n(this._def);
    }
    _mount(n) {
      process.env.NODE_ENV !== "production" && !n.name && (n.name = "VueElement"), this._app = this._createApp(n), 
      this._inheritParentContext(), n.configureApp && n.configureApp(this._app), this._app._ceVNode = this._createVNode(), 
      this._app.mount(this._root);
      const s = this._instance && this._instance.exposed;
      if (s) for (const i in s) _e(this, i) ? process.env.NODE_ENV !== "production" && kt(`Exposed property "${i}" already exists on custom element.`) : Object.defineProperty(this, i, {
        get: () => pt(s[i])
      });
    }
    _resolveProps(n) {
      const {props: s} = n, i = J(s) ? s : Object.keys(s || {});
      for (const l of Object.keys(this)) l[0] !== "_" && i.includes(l) && this._setProp(l, this[l]);
      for (const l of i.map(ct)) process.env.NODE_ENV !== "production" && l in Object.getPrototypeOf(this) && kt(`Custom element prop "${l}" conflicts with an existing property on the element and will overwrite it.`), 
      Object.defineProperty(this, l, {
        get() {
          return this._getProp(l);
        },
        set(u) {
          this._setProp(l, u, !0, !this._patching);
        }
      });
    }
    _setAttr(n) {
      if (n.startsWith("data-v-")) return;
      const s = this.hasAttribute(n);
      let i = s ? this.getAttribute(n) : qp;
      const l = ct(n);
      s && this._numberProps && this._numberProps[l] && (i = cp(i)), this._setProp(l, i, !1, !0);
    }
    _getProp(n) {
      return this._props[n];
    }
    _setProp(n, s, i = !0, l = !1) {
      if (s !== this._props[n] && (this._dirty = !0, s === qp ? delete this._props[n] : (this._props[n] = s, 
      n === "key" && this._app && (this._app._ceVNode.key = s)), l && this._instance && this._update(), 
      i)) {
        const u = this._ob;
        u && (this._processMutations(u.takeRecords()), u.disconnect()), s === !0 ? this.setAttribute(Wt(n), "") : typeof s == "string" || typeof s == "number" ? this.setAttribute(Wt(n), s + "") : s || this.removeAttribute(Wt(n)), 
        u && u.observe(this, {
          attributes: !0
        });
      }
    }
    _update() {
      const n = this._createVNode();
      this._app && (n.appContext = this._app._context), lO(n, this._root);
    }
    _createVNode() {
      const n = {};
      this.shadowRoot || (n.onVnodeMounted = n.onVnodeUpdated = this._renderSlots.bind(this));
      const s = Tn(this._def, Me(n, this._props));
      return this._instance || (s.ce = i => {
        this._instance = i, i.ce = this, i.isCE = !0, process.env.NODE_ENV !== "production" && (i.ceReload = u => {
          this._styles && (this._styles.forEach(a => this._root.removeChild(a)), this._styles.length = 0), 
          this._styleAnchors.delete(this._def), this._applyStyles(u), this._instance = null, 
          this._update();
        });
        const l = (u, a) => {
          this.dispatchEvent(new CustomEvent(u, Go(a[0]) ? Me({
            detail: a
          }, a[0]) : {
            detail: a
          }));
        };
        i.emit = (u, ...a) => {
          l(u, a), Wt(u) !== u && l(Wt(u), a);
        }, this._setParent();
      }), s;
    }
    _applyStyles(n, s, i) {
      if (!n) return;
      if (s) {
        if (s === this._def || this._styleChildren.has(s)) return;
        this._styleChildren.add(s);
      }
      const l = this._nonce, u = this.shadowRoot, a = i ? this._getStyleAnchor(i) || this._getStyleAnchor(this._def) : this._getRootStyleInsertionAnchor(u);
      let f = null;
      for (let p = n.length - 1; p >= 0; p--) {
        const v = document.createElement("style");
        if (l && v.setAttribute("nonce", l), v.textContent = n[p], u.insertBefore(v, f || a), 
        f = v, p === 0 && (i || this._styleAnchors.set(this._def, v), s && this._styleAnchors.set(s, v)), 
        process.env.NODE_ENV !== "production") if (s) {
          if (s.__hmrId) {
            this._childStyles || (this._childStyles = new Map);
            let m = this._childStyles.get(s.__hmrId);
            m || this._childStyles.set(s.__hmrId, m = []), m.push(v);
          }
        } else (this._styles || (this._styles = [])).push(v);
      }
    }
    _getStyleAnchor(n) {
      if (!n) return null;
      const s = this._styleAnchors.get(n);
      return s && s.parentNode === this.shadowRoot ? s : (s && this._styleAnchors.delete(n), 
      null);
    }
    _getRootStyleInsertionAnchor(n) {
      for (let s = 0; s < n.childNodes.length; s++) {
        const i = n.childNodes[s];
        if (!(i instanceof HTMLStyleElement)) return i;
      }
      return null;
    }
    _parseSlots() {
      const n = this._slots = {};
      let s;
      for (;s = this.firstChild; ) {
        const i = s.nodeType === 1 && s.getAttribute("slot") || "default";
        (n[i] || (n[i] = [])).push(s), this.removeChild(s);
      }
    }
    _renderSlots() {
      const n = this._getSlots(), s = this._instance.type.__scopeId;
      for (let i = 0; i < n.length; i++) {
        const l = n[i], u = l.getAttribute("name") || "default", a = this._slots[u], f = l.parentNode;
        if (a) for (const p of a) {
          if (s && p.nodeType === 1) {
            const v = s + "-s", m = document.createTreeWalker(p, 1);
            p.setAttribute(v, "");
            let b;
            for (;b = m.nextNode(); ) b.setAttribute(v, "");
          }
          f.insertBefore(p, l);
        } else for (;l.firstChild; ) f.insertBefore(l.firstChild, l);
        f.removeChild(l);
      }
    }
    _getSlots() {
      const n = [ this ];
      this._teleportTargets && n.push(...this._teleportTargets);
      const s = new Set;
      for (const i of n) {
        const l = i.querySelectorAll("slot");
        for (let u = 0; u < l.length; u++) s.add(l[u]);
      }
      return Array.from(s);
    }
    _injectChildStyle(n, s) {
      this._applyStyles(n.styles, n, s);
    }
    _beginPatch() {
      this._patching = !0, this._dirty = !1;
    }
    _endPatch() {
      this._patching = !1, this._dirty && this._instance && this._update();
    }
    _hasShadowRoot() {
      return this._def.shadowRoot !== !1;
    }
    _removeChildStyle(n) {
      if (process.env.NODE_ENV !== "production" && (this._styleChildren.delete(n), this._styleAnchors.delete(n), 
      this._childStyles && n.__hmrId)) {
        const s = this._childStyles.get(n.__hmrId);
        s && (s.forEach(i => this._root.removeChild(i)), s.length = 0);
      }
    }
  }, Jp = e => {
    const n = e.props["onUpdate:modelValue"] || !1;
    return J(n) ? s => ri(n, s) : n;
  };
  function iO(e) {
    e.target.composing = !0;
  }
  function Zp(e) {
    const n = e.target;
    n.composing && (n.composing = !1, n.dispatchEvent(new Event("input")));
  }
  var fo = Symbol("_assign"), po = Symbol("_initialValue");
  function Pu(e, n, s) {
    return n && (e = e.trim()), s && (e = pc(e)), e;
  }
  var sO = {
    created(e, {modifiers: {lazy: n, trim: s, number: i}}, l) {
      e.parentNode && (e.type === "text" ? e[po] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[po] = e.defaultValue.replace(/\r\n?/g, `\n`))), 
      e[fo] = Jp(l);
      const u = i || l.props && l.props.type === "number";
      si(e, n ? "change" : "input", a => {
        a.target.composing || e[fo](Pu(e.value, s, u));
      }), (s || u) && si(e, "change", () => {
        e.value = Pu(e.value, s, u);
      }), n || (si(e, "compositionstart", iO), si(e, "compositionend", Zp), si(e, "change", Zp));
    },
    mounted(e, {value: n, modifiers: {trim: s, number: i}}) {
      const l = n ?? "", u = e[po];
      delete e[po], u !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== u ? e[fo](Pu(e.value, s, i)) : e.value = l;
    },
    beforeUpdate(e, {value: n, oldValue: s, modifiers: {lazy: i, trim: l, number: u}}, a) {
      if (e[fo] = Jp(a), e.composing) return;
      const f = (u || e.type === "number") && !/^0\d/.test(e.value) ? pc(e.value) : e.value, p = n ?? "";
      if (f === p) return;
      const v = e.getRootNode();
      (v instanceof Document || v instanceof ShadowRoot) && v.activeElement === e && e.type !== "range" && (i && n === s || l && e.value.trim() === p) || (e.value = p);
    }
  }, oO = Me({
    patchProp: XN
  }, PN), Xp;
  function Yh() {
    return Xp || (Xp = fN(oO));
  }
  var lO = (...e) => {
    Yh().render(...e);
  }, Qp = (...e) => {
    const n = Yh().createApp(...e);
    process.env.NODE_ENV !== "production" && (cO(n), aO(n));
    const {mount: s} = n;
    return n.mount = i => {
      const l = fO(i);
      if (!l) return;
      const u = n._component;
      !ne(u) && !u.render && !u.template && (u.template = l.innerHTML), l.nodeType === 1 && (l.textContent = "");
      const a = s(l, !1, uO(l));
      return l instanceof Element && (l.removeAttribute("v-cloak"), l.setAttribute("data-v-app", "")), 
      a;
    }, n;
  };
  function uO(e) {
    if (e instanceof SVGElement) return "svg";
    if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
  }
  function cO(e) {
    Object.defineProperty(e.config, "isNativeTag", {
      value: n => uw(n) || cw(n) || aw(n),
      writable: !1
    });
  }
  function aO(e) {
    if (Bh()) {
      const n = e.config.isCustomElement;
      Object.defineProperty(e.config, "isCustomElement", {
        get() {
          return n;
        },
        set() {
          kt("The `isCustomElement` config option is deprecated. Use `compilerOptions.isCustomElement` instead.");
        }
      });
      const s = e.config.compilerOptions, i = 'The `compilerOptions` config option is only respected when using a build of Vue.js that includes the runtime compiler (aka "full build"). Since you are using the runtime-only build, `compilerOptions` must be passed to `@vue/compiler-dom` in the build setup instead.\n- For vue-loader: pass it via vue-loader\'s `compilerOptions` loader option.\n- For vue-cli: see https://cli.vuejs.org/guide/webpack.html#modifying-options-of-a-loader\n- For vite: pass it via @vitejs/plugin-vue options. See https://github.com/vitejs/vite-plugin-vue/tree/main/packages/plugin-vue#example-for-passing-options-to-vuecompiler-sfc';
      Object.defineProperty(e.config, "compilerOptions", {
        get() {
          return kt(i), s;
        },
        set() {
          kt(i);
        }
      });
    }
  }
  function fO(e) {
    if (Te(e)) {
      const n = document.querySelector(e);
      return process.env.NODE_ENV !== "production" && !n && kt(`Failed to mount app: mount target selector "${e}" returned null.`), 
      n;
    }
    return process.env.NODE_ENV !== "production" && window.ShadowRoot && e instanceof window.ShadowRoot && e.mode === "closed" && kt('mounting on a ShadowRoot with `{mode: "closed"}` may lead to unpredictable bugs'), 
    e;
  }
  function pO() {
    DN();
  }
  process.env.NODE_ENV !== "production" && pO();
  var dO = J0((e, n, s) => {
    (function() {
      var i, l = "4.18.1", u = 200, a = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", f = "Expected a function", p = "Invalid `variable` option passed into `_.template`", v = "Invalid `imports` option passed into `_.template`", m = "__lodash_hash_undefined__", b = 500, O = "__lodash_placeholder__", A = 1, K = 2, L = 4, Z = 1, pe = 2, X = 1, ie = 2, tt = 4, z = 8, Ie = 16, $e = 32, Fe = 64, Pe = 128, gt = 256, Kt = 512, It = 30, Ur = "...", gs = 800, yn = 16, st = 1, he = 2, de = 3, _t = 1 / 0, Gt = 9007199254740991, gr = 17976931348623157e292, on = NaN, Ge = 4294967295, _s = Ge - 1, vs = Ge >>> 1, ll = [ [ "ary", Pe ], [ "bind", X ], [ "bindKey", ie ], [ "curry", z ], [ "curryRight", Ie ], [ "flip", Kt ], [ "partial", $e ], [ "partialRight", Fe ], [ "rearg", gt ] ], jt = "[object Arguments]", Dn = "[object Array]", ms = "[object AsyncFunction]", zt = "[object Boolean]", In = "[object Date]", _i = "[object DOMException]", _ = "[object Error]", E = "[object Function]", C = "[object GeneratorFunction]", V = "[object Map]", D = "[object Number]", P = "[object Null]", F = "[object Object]", U = "[object Promise]", W = "[object Proxy]", I = "[object RegExp]", k = "[object Set]", H = "[object String]", q = "[object Symbol]", re = "[object Undefined]", fe = "[object WeakMap]", be = "[object WeakSet]", ve = "[object ArrayBuffer]", Se = "[object DataView]", Ue = "[object Float32Array]", vt = "[object Float64Array]", ot = "[object Int8Array]", Rn = "[object Int16Array]", Wr = "[object Int32Array]", Ye = "[object Uint8Array]", Nt = "[object Uint8ClampedArray]", Br = "[object Uint16Array]", Hr = "[object Uint32Array]", xg = /\b__p \+= '';/g, Ng = /\b(__p \+=) '' \+/g, Og = /(__e\(.*?\)|\b__t\)) \+\n'';/g, Tc = /&(?:amp|lt|gt|quot|#39);/g, Dc = /[&<>"']/g, Sg = RegExp(Tc.source), Cg = RegExp(Dc.source), Ag = /<%-([\s\S]+?)%>/g, Mg = /<%([\s\S]+?)%>/g, Ic = /<%=([\s\S]+?)%>/g, Tg = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, Dg = /^\w*$/, Ig = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, ul = /[\\^$.*+?()[\]{}|]/g, Rg = RegExp(ul.source), cl = /^\s+/, Pg = /\s/, Lg = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, Vg = /\{\n\/\* \[wrapped with (.+)\] \*/, $g = /,? & /, Fg = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, Rc = /[()=,{}\[\]\/\s]/, Ug = /\\(\\)?/g, Wg = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, Pc = /\w*$/, Bg = /^[-+]0x[0-9a-f]+$/i, Hg = /^0b[01]+$/i, kg = /^\[object .+?Constructor\]$/, Kg = /^0o[0-7]+$/i, Gg = /^(?:0|[1-9]\d*)$/, jg = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, ys = /($^)/, zg = /['\n\r\u2028\u2029\\]/g, bs = "\\ud800-\\udfff", Lc = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", Vc = "\\u2700-\\u27bf", $c = "a-z\\xdf-\\xf6\\xf8-\\xff", Yg = "\\xac\\xb1\\xd7\\xf7", qg = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", Jg = "\\u2000-\\u206f", Zg = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", Fc = "A-Z\\xc0-\\xd6\\xd8-\\xde", Uc = "\\ufe0e\\ufe0f", Wc = Yg + qg + Jg + Zg, al = "['’]", Xg = "[" + bs + "]", Bc = "[" + Wc + "]", Es = "[" + Lc + "]", Hc = "\\d+", Qg = "[" + Vc + "]", kc = "[" + $c + "]", Kc = "[^" + bs + Wc + Hc + Vc + $c + Fc + "]", fl = "\\ud83c[\\udffb-\\udfff]", e_ = "(?:" + Es + "|" + fl + ")", Gc = "[^" + bs + "]", pl = "(?:\\ud83c[\\udde6-\\uddff]){2}", dl = "[\\ud800-\\udbff][\\udc00-\\udfff]", kr = "[" + Fc + "]", jc = "\\u200d", zc = "(?:" + kc + "|" + Kc + ")", t_ = "(?:" + kr + "|" + Kc + ")", Yc = "(?:" + al + "(?:d|ll|m|re|s|t|ve))?", qc = "(?:" + al + "(?:D|LL|M|RE|S|T|VE))?", Jc = e_ + "?", Zc = "[" + Uc + "]?", n_ = "(?:" + jc + "(?:" + [ Gc, pl, dl ].join("|") + ")" + Zc + Jc + ")*", r_ = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", i_ = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", Xc = Zc + Jc + n_, s_ = "(?:" + [ Qg, pl, dl ].join("|") + ")" + Xc, o_ = "(?:" + [ Gc + Es + "?", Es, pl, dl, Xg ].join("|") + ")", l_ = RegExp(al, "g"), u_ = RegExp(Es, "g"), hl = RegExp(fl + "(?=" + fl + ")|" + o_ + Xc, "g"), c_ = RegExp([ kr + "?" + kc + "+" + Yc + "(?=" + [ Bc, kr, "$" ].join("|") + ")", t_ + "+" + qc + "(?=" + [ Bc, kr + zc, "$" ].join("|") + ")", kr + "?" + zc + "+" + Yc, kr + "+" + qc, i_, r_, Hc, s_ ].join("|"), "g"), a_ = RegExp("[" + jc + bs + Lc + Uc + "]"), f_ = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, p_ = [ "Array", "Buffer", "DataView", "Date", "Error", "Float32Array", "Float64Array", "Function", "Int8Array", "Int16Array", "Int32Array", "Map", "Math", "Object", "Promise", "RegExp", "Set", "String", "Symbol", "TypeError", "Uint8Array", "Uint8ClampedArray", "Uint16Array", "Uint32Array", "WeakMap", "_", "clearTimeout", "isFinite", "parseInt", "setTimeout" ], d_ = -1, Re = {};
      Re[Ue] = Re[vt] = Re[ot] = Re[Rn] = Re[Wr] = Re[Ye] = Re[Nt] = Re[Br] = Re[Hr] = !0, 
      Re[jt] = Re[Dn] = Re[ve] = Re[zt] = Re[Se] = Re[In] = Re[_] = Re[E] = Re[V] = Re[D] = Re[F] = Re[I] = Re[k] = Re[H] = Re[fe] = !1;
      var De = {};
      De[jt] = De[Dn] = De[ve] = De[Se] = De[zt] = De[In] = De[Ue] = De[vt] = De[ot] = De[Rn] = De[Wr] = De[V] = De[D] = De[F] = De[I] = De[k] = De[H] = De[q] = De[Ye] = De[Nt] = De[Br] = De[Hr] = !0, 
      De[_] = De[E] = De[fe] = !1;
      var h_ = {
        "À": "A",
        "Á": "A",
        "Â": "A",
        "Ã": "A",
        "Ä": "A",
        "Å": "A",
        "à": "a",
        "á": "a",
        "â": "a",
        "ã": "a",
        "ä": "a",
        "å": "a",
        "Ç": "C",
        "ç": "c",
        "Ð": "D",
        "ð": "d",
        "È": "E",
        "É": "E",
        "Ê": "E",
        "Ë": "E",
        "è": "e",
        "é": "e",
        "ê": "e",
        "ë": "e",
        "Ì": "I",
        "Í": "I",
        "Î": "I",
        "Ï": "I",
        "ì": "i",
        "í": "i",
        "î": "i",
        "ï": "i",
        "Ñ": "N",
        "ñ": "n",
        "Ò": "O",
        "Ó": "O",
        "Ô": "O",
        "Õ": "O",
        "Ö": "O",
        "Ø": "O",
        "ò": "o",
        "ó": "o",
        "ô": "o",
        "õ": "o",
        "ö": "o",
        "ø": "o",
        "Ù": "U",
        "Ú": "U",
        "Û": "U",
        "Ü": "U",
        "ù": "u",
        "ú": "u",
        "û": "u",
        "ü": "u",
        "Ý": "Y",
        "ý": "y",
        "ÿ": "y",
        "Æ": "Ae",
        "æ": "ae",
        "Þ": "Th",
        "þ": "th",
        "ß": "ss",
        "Ā": "A",
        "Ă": "A",
        "Ą": "A",
        "ā": "a",
        "ă": "a",
        "ą": "a",
        "Ć": "C",
        "Ĉ": "C",
        "Ċ": "C",
        "Č": "C",
        "ć": "c",
        "ĉ": "c",
        "ċ": "c",
        "č": "c",
        "Ď": "D",
        "Đ": "D",
        "ď": "d",
        "đ": "d",
        "Ē": "E",
        "Ĕ": "E",
        "Ė": "E",
        "Ę": "E",
        "Ě": "E",
        "ē": "e",
        "ĕ": "e",
        "ė": "e",
        "ę": "e",
        "ě": "e",
        "Ĝ": "G",
        "Ğ": "G",
        "Ġ": "G",
        "Ģ": "G",
        "ĝ": "g",
        "ğ": "g",
        "ġ": "g",
        "ģ": "g",
        "Ĥ": "H",
        "Ħ": "H",
        "ĥ": "h",
        "ħ": "h",
        "Ĩ": "I",
        "Ī": "I",
        "Ĭ": "I",
        "Į": "I",
        "İ": "I",
        "ĩ": "i",
        "ī": "i",
        "ĭ": "i",
        "į": "i",
        "ı": "i",
        "Ĵ": "J",
        "ĵ": "j",
        "Ķ": "K",
        "ķ": "k",
        "ĸ": "k",
        "Ĺ": "L",
        "Ļ": "L",
        "Ľ": "L",
        "Ŀ": "L",
        "Ł": "L",
        "ĺ": "l",
        "ļ": "l",
        "ľ": "l",
        "ŀ": "l",
        "ł": "l",
        "Ń": "N",
        "Ņ": "N",
        "Ň": "N",
        "Ŋ": "N",
        "ń": "n",
        "ņ": "n",
        "ň": "n",
        "ŋ": "n",
        "Ō": "O",
        "Ŏ": "O",
        "Ő": "O",
        "ō": "o",
        "ŏ": "o",
        "ő": "o",
        "Ŕ": "R",
        "Ŗ": "R",
        "Ř": "R",
        "ŕ": "r",
        "ŗ": "r",
        "ř": "r",
        "Ś": "S",
        "Ŝ": "S",
        "Ş": "S",
        "Š": "S",
        "ś": "s",
        "ŝ": "s",
        "ş": "s",
        "š": "s",
        "Ţ": "T",
        "Ť": "T",
        "Ŧ": "T",
        "ţ": "t",
        "ť": "t",
        "ŧ": "t",
        "Ũ": "U",
        "Ū": "U",
        "Ŭ": "U",
        "Ů": "U",
        "Ű": "U",
        "Ų": "U",
        "ũ": "u",
        "ū": "u",
        "ŭ": "u",
        "ů": "u",
        "ű": "u",
        "ų": "u",
        "Ŵ": "W",
        "ŵ": "w",
        "Ŷ": "Y",
        "ŷ": "y",
        "Ÿ": "Y",
        "Ź": "Z",
        "Ż": "Z",
        "Ž": "Z",
        "ź": "z",
        "ż": "z",
        "ž": "z",
        "Ĳ": "IJ",
        "ĳ": "ij",
        "Œ": "Oe",
        "œ": "oe",
        "ŉ": "'n",
        "ſ": "s"
      }, g_ = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }, __ = {
        "&amp;": "&",
        "&lt;": "<",
        "&gt;": ">",
        "&quot;": '"',
        "&#39;": "'"
      }, v_ = {
        "\\": "\\",
        "'": "'",
        "\n": "n",
        "\r": "r",
        "\u2028": "u2028",
        "\u2029": "u2029"
      }, m_ = parseFloat, y_ = parseInt, Qc = typeof global == "object" && global && global.Object === Object && global, b_ = typeof self == "object" && self && self.Object === Object && self, nt = Qc || b_ || Function("return this")(), gl = typeof e == "object" && e && !e.nodeType && e, _r = gl && typeof n == "object" && n && !n.nodeType && n, ea = _r && _r.exports === gl, _l = ea && Qc.process, Yt = function() {
        try {
          var x = _r && _r.require && _r.require("util").types;
          return x || _l && _l.binding && _l.binding("util");
        } catch {}
      }(), ta = Yt && Yt.isArrayBuffer, na = Yt && Yt.isDate, ra = Yt && Yt.isMap, ia = Yt && Yt.isRegExp, sa = Yt && Yt.isSet, oa = Yt && Yt.isTypedArray;
      function Rt(x, M, S) {
        switch (S.length) {
         case 0:
          return x.call(M);

         case 1:
          return x.call(M, S[0]);

         case 2:
          return x.call(M, S[0], S[1]);

         case 3:
          return x.call(M, S[0], S[1], S[2]);
        }
        return x.apply(M, S);
      }
      function E_(x, M, S, j) {
        for (var se = -1, Ee = x == null ? 0 : x.length; ++se < Ee; ) {
          var qe = x[se];
          M(j, qe, S(qe), x);
        }
        return j;
      }
      function Pt(x, M) {
        for (var S = -1, j = x == null ? 0 : x.length; ++S < j && M(x[S], S, x) !== !1; ) ;
        return x;
      }
      function w_(x, M) {
        for (var S = x == null ? 0 : x.length; S-- && M(x[S], S, x) !== !1; ) ;
        return x;
      }
      function la(x, M) {
        for (var S = -1, j = x == null ? 0 : x.length; ++S < j; ) if (!M(x[S], S, x)) return !1;
        return !0;
      }
      function Qn(x, M) {
        for (var S = -1, j = x == null ? 0 : x.length, se = 0, Ee = []; ++S < j; ) {
          var qe = x[S];
          M(qe, S, x) && (Ee[se++] = qe);
        }
        return Ee;
      }
      function ws(x, M) {
        return !!(x != null && x.length) && Kr(x, M, 0) > -1;
      }
      function vl(x, M, S) {
        for (var j = -1, se = x == null ? 0 : x.length; ++j < se; ) if (S(M, x[j])) return !0;
        return !1;
      }
      function Le(x, M) {
        for (var S = -1, j = x == null ? 0 : x.length, se = Array(j); ++S < j; ) se[S] = M(x[S], S, x);
        return se;
      }
      function er(x, M) {
        for (var S = -1, j = M.length, se = x.length; ++S < j; ) x[se + S] = M[S];
        return x;
      }
      function ml(x, M, S, j) {
        var se = -1, Ee = x == null ? 0 : x.length;
        for (j && Ee && (S = x[++se]); ++se < Ee; ) S = M(S, x[se], se, x);
        return S;
      }
      function x_(x, M, S, j) {
        var se = x == null ? 0 : x.length;
        for (j && se && (S = x[--se]); se--; ) S = M(S, x[se], se, x);
        return S;
      }
      function yl(x, M) {
        for (var S = -1, j = x == null ? 0 : x.length; ++S < j; ) if (M(x[S], S, x)) return !0;
        return !1;
      }
      var N_ = bl("length");
      function O_(x) {
        return x.split("");
      }
      function S_(x) {
        return x.match(Fg) || [];
      }
      function ua(x, M, S) {
        var j;
        return S(x, function(se, Ee, qe) {
          if (M(se, Ee, qe)) return j = Ee, !1;
        }), j;
      }
      function xs(x, M, S, j) {
        for (var se = x.length, Ee = S + (j ? 1 : -1); j ? Ee-- : ++Ee < se; ) if (M(x[Ee], Ee, x)) return Ee;
        return -1;
      }
      function Kr(x, M, S) {
        return M === M ? F_(x, M, S) : xs(x, ca, S);
      }
      function C_(x, M, S, j) {
        for (var se = S - 1, Ee = x.length; ++se < Ee; ) if (j(x[se], M)) return se;
        return -1;
      }
      function ca(x) {
        return x !== x;
      }
      function aa(x, M) {
        var S = x == null ? 0 : x.length;
        return S ? wl(x, M) / S : on;
      }
      function bl(x) {
        return function(M) {
          return M == null ? i : M[x];
        };
      }
      function El(x) {
        return function(M) {
          return x == null ? i : x[M];
        };
      }
      function fa(x, M, S, j, se) {
        return se(x, function(Ee, qe, Ce) {
          S = j ? (j = !1, Ee) : M(S, Ee, qe, Ce);
        }), S;
      }
      function A_(x, M) {
        var S = x.length;
        for (x.sort(M); S--; ) x[S] = x[S].value;
        return x;
      }
      function wl(x, M) {
        for (var S, j = -1, se = x.length; ++j < se; ) {
          var Ee = M(x[j]);
          Ee !== i && (S = S === i ? Ee : S + Ee);
        }
        return S;
      }
      function xl(x, M) {
        for (var S = -1, j = Array(x); ++S < x; ) j[S] = M(S);
        return j;
      }
      function M_(x, M) {
        return Le(M, function(S) {
          return [ S, x[S] ];
        });
      }
      function pa(x) {
        return x && x.slice(0, _a(x) + 1).replace(cl, "");
      }
      function Lt(x) {
        return function(M) {
          return x(M);
        };
      }
      function Nl(x, M) {
        return Le(M, function(S) {
          return x[S];
        });
      }
      function vi(x, M) {
        return x.has(M);
      }
      function da(x, M) {
        for (var S = -1, j = x.length; ++S < j && Kr(M, x[S], 0) > -1; ) ;
        return S;
      }
      function ha(x, M) {
        for (var S = x.length; S-- && Kr(M, x[S], 0) > -1; ) ;
        return S;
      }
      function T_(x, M) {
        for (var S = x.length, j = 0; S--; ) x[S] === M && ++j;
        return j;
      }
      var D_ = El(h_), I_ = El(g_);
      function R_(x) {
        return "\\" + v_[x];
      }
      function P_(x, M) {
        return x == null ? i : x[M];
      }
      function Gr(x) {
        return a_.test(x);
      }
      function L_(x) {
        return f_.test(x);
      }
      function V_(x) {
        for (var M, S = []; !(M = x.next()).done; ) S.push(M.value);
        return S;
      }
      function Ol(x) {
        var M = -1, S = Array(x.size);
        return x.forEach(function(j, se) {
          S[++M] = [ se, j ];
        }), S;
      }
      function ga(x, M) {
        return function(S) {
          return x(M(S));
        };
      }
      function tr(x, M) {
        for (var S = -1, j = x.length, se = 0, Ee = []; ++S < j; ) {
          var qe = x[S];
          (qe === M || qe === O) && (x[S] = O, Ee[se++] = S);
        }
        return Ee;
      }
      function Ns(x) {
        var M = -1, S = Array(x.size);
        return x.forEach(function(j) {
          S[++M] = j;
        }), S;
      }
      function $_(x) {
        var M = -1, S = Array(x.size);
        return x.forEach(function(j) {
          S[++M] = [ j, j ];
        }), S;
      }
      function F_(x, M, S) {
        for (var j = S - 1, se = x.length; ++j < se; ) if (x[j] === M) return j;
        return -1;
      }
      function U_(x, M, S) {
        for (var j = S + 1; j--; ) if (x[j] === M) return j;
        return j;
      }
      function jr(x) {
        return Gr(x) ? B_(x) : N_(x);
      }
      function ln(x) {
        return Gr(x) ? H_(x) : O_(x);
      }
      function _a(x) {
        for (var M = x.length; M-- && Pg.test(x.charAt(M)); ) ;
        return M;
      }
      var W_ = El(__);
      function B_(x) {
        for (var M = hl.lastIndex = 0; hl.test(x); ) ++M;
        return M;
      }
      function H_(x) {
        return x.match(hl) || [];
      }
      function k_(x) {
        return x.match(c_) || [];
      }
      var nr = function x(M) {
        M = M == null ? nt : nr.defaults(nt.Object(), M, nr.pick(nt, p_));
        var S = M.Array, j = M.Date, se = M.Error, Ee = M.Function, qe = M.Math, Ce = M.Object, Sl = M.RegExp, K_ = M.String, qt = M.TypeError, Os = S.prototype, G_ = Ee.prototype, zr = Ce.prototype, Ss = M["__core-js_shared__"], Cs = G_.toString, we = zr.hasOwnProperty, j_ = 0, va = function() {
          var t = /[^.]+$/.exec(Ss && Ss.keys && Ss.keys.IE_PROTO || "");
          return t ? "Symbol(src)_1." + t : "";
        }(), As = zr.toString, z_ = Cs.call(Ce), Y_ = nt._, q_ = Sl("^" + Cs.call(we).replace(ul, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), Ms = ea ? M.Buffer : i, rr = M.Symbol, Ts = M.Uint8Array, ma = Ms ? Ms.allocUnsafe : i, Ds = ga(Ce.getPrototypeOf, Ce), ya = Ce.create, ba = zr.propertyIsEnumerable, Is = Os.splice, Ea = rr ? rr.isConcatSpreadable : i, mi = rr ? rr.iterator : i, vr = rr ? rr.toStringTag : i, Rs = function() {
          try {
            var t = wr(Ce, "defineProperty");
            return t({}, "", {}), t;
          } catch {}
        }(), J_ = M.clearTimeout !== nt.clearTimeout && M.clearTimeout, Z_ = j && j.now !== nt.Date.now && j.now, X_ = M.setTimeout !== nt.setTimeout && M.setTimeout, Ps = qe.ceil, Ls = qe.floor, Cl = Ce.getOwnPropertySymbols, Q_ = Ms ? Ms.isBuffer : i, wa = M.isFinite, ev = Os.join, tv = ga(Ce.keys, Ce), Je = qe.max, at = qe.min, nv = j.now, rv = M.parseInt, xa = qe.random, iv = Os.reverse, Al = wr(M, "DataView"), yi = wr(M, "Map"), Ml = wr(M, "Promise"), Yr = wr(M, "Set"), bi = wr(M, "WeakMap"), Ei = wr(Ce, "create"), Vs = bi && new bi, qr = {}, sv = xr(Al), ov = xr(yi), lv = xr(Ml), uv = xr(Yr), cv = xr(bi), $s = rr ? rr.prototype : i, wi = $s ? $s.valueOf : i, Na = $s ? $s.toString : i;
        function h(t) {
          if (Be(t) && !le(t) && !(t instanceof ge)) {
            if (t instanceof Jt) return t;
            if (we.call(t, "__wrapped__")) return Sf(t);
          }
          return new Jt(t);
        }
        var Jr = function() {
          function t() {}
          return function(r) {
            if (!We(r)) return {};
            if (ya) return ya(r);
            t.prototype = r;
            var o = new t;
            return t.prototype = i, o;
          };
        }();
        function Fs() {}
        function Jt(t, r) {
          this.__wrapped__ = t, this.__actions__ = [], this.__chain__ = !!r, this.__index__ = 0, 
          this.__values__ = i;
        }
        h.templateSettings = {
          escape: Ag,
          evaluate: Mg,
          interpolate: Ic,
          variable: "",
          imports: {
            _: h
          }
        }, h.prototype = Fs.prototype, h.prototype.constructor = h, Jt.prototype = Jr(Fs.prototype), 
        Jt.prototype.constructor = Jt;
        function ge(t) {
          this.__wrapped__ = t, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, 
          this.__iteratees__ = [], this.__takeCount__ = Ge, this.__views__ = [];
        }
        function av() {
          var t = new ge(this.__wrapped__);
          return t.__actions__ = Ot(this.__actions__), t.__dir__ = this.__dir__, t.__filtered__ = this.__filtered__, 
          t.__iteratees__ = Ot(this.__iteratees__), t.__takeCount__ = this.__takeCount__, 
          t.__views__ = Ot(this.__views__), t;
        }
        function fv() {
          if (this.__filtered__) {
            var t = new ge(this);
            t.__dir__ = -1, t.__filtered__ = !0;
          } else t = this.clone(), t.__dir__ *= -1;
          return t;
        }
        function pv() {
          var t = this.__wrapped__.value(), r = this.__dir__, o = le(t), c = r < 0, d = o ? t.length : 0, g = Nm(0, d, this.__views__), y = g.start, w = g.end, N = w - y, R = c ? w : y - 1, T = this.__iteratees__, $ = T.length, G = 0, Y = at(N, this.__takeCount__);
          if (!o || !c && d == N && Y == N) return Ya(t, this.__actions__);
          var Q = [];
          e: for (;N-- && G < Y; ) {
            R += r;
            for (var oe = -1, ee = t[R]; ++oe < $; ) {
              var Ae = T[oe], me = Ae.iteratee, bt = Ae.type, xn = me(ee);
              if (bt == he) ee = xn; else if (!xn) {
                if (bt == st) continue e;
                break e;
              }
            }
            Q[G++] = ee;
          }
          return Q;
        }
        ge.prototype = Jr(Fs.prototype), ge.prototype.constructor = ge;
        function mr(t) {
          var r = -1, o = t == null ? 0 : t.length;
          for (this.clear(); ++r < o; ) {
            var c = t[r];
            this.set(c[0], c[1]);
          }
        }
        function dv() {
          this.__data__ = Ei ? Ei(null) : {}, this.size = 0;
        }
        function hv(t) {
          var r = this.has(t) && delete this.__data__[t];
          return this.size -= r ? 1 : 0, r;
        }
        function gv(t) {
          var r = this.__data__;
          if (Ei) {
            var o = r[t];
            return o === m ? i : o;
          }
          return we.call(r, t) ? r[t] : i;
        }
        function _v(t) {
          var r = this.__data__;
          return Ei ? r[t] !== i : we.call(r, t);
        }
        function vv(t, r) {
          var o = this.__data__;
          return this.size += this.has(t) ? 0 : 1, o[t] = Ei && r === i ? m : r, this;
        }
        mr.prototype.clear = dv, mr.prototype.delete = hv, mr.prototype.get = gv, mr.prototype.has = _v, 
        mr.prototype.set = vv;
        function Pn(t) {
          var r = -1, o = t == null ? 0 : t.length;
          for (this.clear(); ++r < o; ) {
            var c = t[r];
            this.set(c[0], c[1]);
          }
        }
        function mv() {
          this.__data__ = [], this.size = 0;
        }
        function yv(t) {
          var r = this.__data__, o = Us(r, t);
          return o < 0 ? !1 : (o == r.length - 1 ? r.pop() : Is.call(r, o, 1), --this.size, 
          !0);
        }
        function bv(t) {
          var r = this.__data__, o = Us(r, t);
          return o < 0 ? i : r[o][1];
        }
        function Ev(t) {
          return Us(this.__data__, t) > -1;
        }
        function wv(t, r) {
          var o = this.__data__, c = Us(o, t);
          return c < 0 ? (++this.size, o.push([ t, r ])) : o[c][1] = r, this;
        }
        Pn.prototype.clear = mv, Pn.prototype.delete = yv, Pn.prototype.get = bv, Pn.prototype.has = Ev, 
        Pn.prototype.set = wv;
        function Ln(t) {
          var r = -1, o = t == null ? 0 : t.length;
          for (this.clear(); ++r < o; ) {
            var c = t[r];
            this.set(c[0], c[1]);
          }
        }
        function xv() {
          this.size = 0, this.__data__ = {
            hash: new mr,
            map: new (yi || Pn),
            string: new mr
          };
        }
        function Nv(t) {
          var r = Zs(this, t).delete(t);
          return this.size -= r ? 1 : 0, r;
        }
        function Ov(t) {
          return Zs(this, t).get(t);
        }
        function Sv(t) {
          return Zs(this, t).has(t);
        }
        function Cv(t, r) {
          var o = Zs(this, t), c = o.size;
          return o.set(t, r), this.size += o.size == c ? 0 : 1, this;
        }
        Ln.prototype.clear = xv, Ln.prototype.delete = Nv, Ln.prototype.get = Ov, Ln.prototype.has = Sv, 
        Ln.prototype.set = Cv;
        function yr(t) {
          var r = -1, o = t == null ? 0 : t.length;
          for (this.__data__ = new Ln; ++r < o; ) this.add(t[r]);
        }
        function Av(t) {
          return this.__data__.set(t, m), this;
        }
        function Mv(t) {
          return this.__data__.has(t);
        }
        yr.prototype.add = yr.prototype.push = Av, yr.prototype.has = Mv;
        function un(t) {
          var r = this.__data__ = new Pn(t);
          this.size = r.size;
        }
        function Tv() {
          this.__data__ = new Pn, this.size = 0;
        }
        function Dv(t) {
          var r = this.__data__, o = r.delete(t);
          return this.size = r.size, o;
        }
        function Iv(t) {
          return this.__data__.get(t);
        }
        function Rv(t) {
          return this.__data__.has(t);
        }
        function Pv(t, r) {
          var o = this.__data__;
          if (o instanceof Pn) {
            var c = o.__data__;
            if (!yi || c.length < 199) return c.push([ t, r ]), this.size = ++o.size, this;
            o = this.__data__ = new Ln(c);
          }
          return o.set(t, r), this.size = o.size, this;
        }
        un.prototype.clear = Tv, un.prototype.delete = Dv, un.prototype.get = Iv, un.prototype.has = Rv, 
        un.prototype.set = Pv;
        function Oa(t, r) {
          var o = le(t), c = !o && Nr(t), d = !o && !c && ur(t), g = !o && !c && !d && ei(t), y = o || c || d || g, w = y ? xl(t.length, K_) : [], N = w.length;
          for (var R in t) (r || we.call(t, R)) && !(y && (R == "length" || d && (R == "offset" || R == "parent") || g && (R == "buffer" || R == "byteLength" || R == "byteOffset") || Fn(R, N))) && w.push(R);
          return w;
        }
        function Sa(t) {
          var r = t.length;
          return r ? t[Wl(0, r - 1)] : i;
        }
        function Lv(t, r) {
          return Xs(Ot(t), br(r, 0, t.length));
        }
        function Vv(t) {
          return Xs(Ot(t));
        }
        function Tl(t, r, o) {
          (o !== i && !an(t[r], o) || o === i && !(r in t)) && bn(t, r, o);
        }
        function xi(t, r, o) {
          var c = t[r];
          (!(we.call(t, r) && an(c, o)) || o === i && !(r in t)) && bn(t, r, o);
        }
        function Us(t, r) {
          for (var o = t.length; o--; ) if (an(t[o][0], r)) return o;
          return -1;
        }
        function $v(t, r, o, c) {
          return ir(t, function(d, g, y) {
            r(c, d, o(d), y);
          }), c;
        }
        function Ca(t, r) {
          return t && wn(r, rt(r), t);
        }
        function Fv(t, r) {
          return t && wn(r, Ct(r), t);
        }
        function bn(t, r, o) {
          r == "__proto__" && Rs ? Rs(t, r, {
            configurable: !0,
            enumerable: !0,
            value: o,
            writable: !0
          }) : t[r] = o;
        }
        function Dl(t, r) {
          for (var o = -1, c = r.length, d = S(c), g = t == null; ++o < c; ) d[o] = g ? i : pu(t, r[o]);
          return d;
        }
        function br(t, r, o) {
          return t === t && (o !== i && (t = t <= o ? t : o), r !== i && (t = t >= r ? t : r)), 
          t;
        }
        function Zt(t, r, o, c, d, g) {
          var y, w = r & A, N = r & K, R = r & L;
          if (o && (y = d ? o(t, c, d, g) : o(t)), y !== i) return y;
          if (!We(t)) return t;
          var T = le(t);
          if (T) {
            if (y = Sm(t), !w) return Ot(t, y);
          } else {
            var $ = ft(t), G = $ == E || $ == C;
            if (ur(t)) return Za(t, w);
            if ($ == F || $ == jt || G && !d) {
              if (y = N || G ? {} : vf(t), !w) return N ? gm(t, Fv(y, t)) : hm(t, Ca(y, t));
            } else {
              if (!De[$]) return d ? t : {};
              y = Cm(t, $, w);
            }
          }
          g || (g = new un);
          var Y = g.get(t);
          if (Y) return Y;
          g.set(t, y), jf(t) ? t.forEach(function(oe) {
            y.add(Zt(oe, r, o, oe, t, g));
          }) : Kf(t) && t.forEach(function(oe, ee) {
            y.set(ee, Zt(oe, r, o, ee, t, g));
          });
          var Q = T ? i : (R ? N ? Zl : Jl : N ? Ct : rt)(t);
          return Pt(Q || t, function(oe, ee) {
            Q && (ee = oe, oe = t[ee]), xi(y, ee, Zt(oe, r, o, ee, t, g));
          }), y;
        }
        function Uv(t) {
          var r = rt(t);
          return function(o) {
            return Aa(o, t, r);
          };
        }
        function Aa(t, r, o) {
          var c = o.length;
          if (t == null) return !c;
          for (t = Ce(t); c--; ) {
            var d = o[c], g = r[d], y = t[d];
            if (y === i && !(d in t) || !g(y)) return !1;
          }
          return !0;
        }
        function Ma(t, r, o) {
          if (typeof t != "function") throw new qt(f);
          return Ti(function() {
            t.apply(i, o);
          }, r);
        }
        function Ni(t, r, o, c) {
          var d = -1, g = ws, y = !0, w = t.length, N = [], R = r.length;
          if (!w) return N;
          o && (r = Le(r, Lt(o))), c ? (g = vl, y = !1) : r.length >= u && (g = vi, y = !1, 
          r = new yr(r));
          e: for (;++d < w; ) {
            var T = t[d], $ = o == null ? T : o(T);
            if (T = c || T !== 0 ? T : 0, y && $ === $) {
              for (var G = R; G--; ) if (r[G] === $) continue e;
              N.push(T);
            } else g(r, $, c) || N.push(T);
          }
          return N;
        }
        var ir = nf(En), Ta = nf(Rl, !0);
        function Wv(t, r) {
          var o = !0;
          return ir(t, function(c, d, g) {
            return o = !!r(c, d, g), o;
          }), o;
        }
        function Ws(t, r, o) {
          for (var c = -1, d = t.length; ++c < d; ) {
            var g = t[c], y = r(g);
            if (y != null && (w === i ? y === y && !$t(y) : o(y, w))) var w = y, N = g;
          }
          return N;
        }
        function Bv(t, r, o, c) {
          var d = t.length;
          for (o = ue(o), o < 0 && (o = -o > d ? 0 : d + o), c = c === i || c > d ? d : ue(c), 
          c < 0 && (c += d), c = o > c ? 0 : Yf(c); o < c; ) t[o++] = r;
          return t;
        }
        function Da(t, r) {
          var o = [];
          return ir(t, function(c, d, g) {
            r(c, d, g) && o.push(c);
          }), o;
        }
        function lt(t, r, o, c, d) {
          var g = -1, y = t.length;
          for (o || (o = Mm), d || (d = []); ++g < y; ) {
            var w = t[g];
            r > 0 && o(w) ? r > 1 ? lt(w, r - 1, o, c, d) : er(d, w) : c || (d[d.length] = w);
          }
          return d;
        }
        var Il = rf(), Ia = rf(!0);
        function En(t, r) {
          return t && Il(t, r, rt);
        }
        function Rl(t, r) {
          return t && Ia(t, r, rt);
        }
        function Bs(t, r) {
          return Qn(r, function(o) {
            return Un(t[o]);
          });
        }
        function Er(t, r) {
          r = or(r, t);
          for (var o = 0, c = r.length; t != null && o < c; ) t = t[cn(r[o++])];
          return o && o == c ? t : i;
        }
        function Ra(t, r, o) {
          var c = r(t);
          return le(t) ? c : er(c, o(t));
        }
        function mt(t) {
          return t == null ? t === i ? re : P : vr && vr in Ce(t) ? xm(t) : Vm(t);
        }
        function Pl(t, r) {
          return t > r;
        }
        function Hv(t, r) {
          return t != null && we.call(t, r);
        }
        function kv(t, r) {
          return t != null && r in Ce(t);
        }
        function Kv(t, r, o) {
          return t >= at(r, o) && t < Je(r, o);
        }
        function Ll(t, r, o) {
          for (var c = o ? vl : ws, d = t[0].length, g = t.length, y = g, w = S(g), N = 1 / 0, R = []; y--; ) {
            var T = t[y];
            y && r && (T = Le(T, Lt(r))), N = at(T.length, N), w[y] = !o && (r || d >= 120 && T.length >= 120) ? new yr(y && T) : i;
          }
          T = t[0];
          var $ = -1, G = w[0];
          e: for (;++$ < d && R.length < N; ) {
            var Y = T[$], Q = r ? r(Y) : Y;
            if (Y = o || Y !== 0 ? Y : 0, !(G ? vi(G, Q) : c(R, Q, o))) {
              for (y = g; --y; ) {
                var oe = w[y];
                if (!(oe ? vi(oe, Q) : c(t[y], Q, o))) continue e;
              }
              G && G.push(Q), R.push(Y);
            }
          }
          return R;
        }
        function Gv(t, r, o, c) {
          return En(t, function(d, g, y) {
            r(c, o(d), g, y);
          }), c;
        }
        function Oi(t, r, o) {
          r = or(r, t), t = Ef(t, r);
          var c = t == null ? t : t[cn(Qt(r))];
          return c == null ? i : Rt(c, t, o);
        }
        function Pa(t) {
          return Be(t) && mt(t) == jt;
        }
        function jv(t) {
          return Be(t) && mt(t) == ve;
        }
        function zv(t) {
          return Be(t) && mt(t) == In;
        }
        function Si(t, r, o, c, d) {
          return t === r ? !0 : t == null || r == null || !Be(t) && !Be(r) ? t !== t && r !== r : Yv(t, r, o, c, Si, d);
        }
        function Yv(t, r, o, c, d, g) {
          var y = le(t), w = le(r), N = y ? Dn : ft(t), R = w ? Dn : ft(r);
          N = N == jt ? F : N, R = R == jt ? F : R;
          var T = N == F, $ = R == F, G = N == R;
          if (G && ur(t)) {
            if (!ur(r)) return !1;
            y = !0, T = !1;
          }
          if (G && !T) return g || (g = new un), y || ei(t) ? hf(t, r, o, c, d, g) : Em(t, r, N, o, c, d, g);
          if (!(o & Z)) {
            var Y = T && we.call(t, "__wrapped__"), Q = $ && we.call(r, "__wrapped__");
            if (Y || Q) {
              var oe = Y ? t.value() : t, ee = Q ? r.value() : r;
              return g || (g = new un), d(oe, ee, o, c, g);
            }
          }
          return G ? (g || (g = new un), wm(t, r, o, c, d, g)) : !1;
        }
        function qv(t) {
          return Be(t) && ft(t) == V;
        }
        function Vl(t, r, o, c) {
          var d = o.length, g = d, y = !c;
          if (t == null) return !g;
          for (t = Ce(t); d--; ) {
            var w = o[d];
            if (y && w[2] ? w[1] !== t[w[0]] : !(w[0] in t)) return !1;
          }
          for (;++d < g; ) {
            w = o[d];
            var N = w[0], R = t[N], T = w[1];
            if (y && w[2]) {
              if (R === i && !(N in t)) return !1;
            } else {
              var $ = new un;
              if (c) var G = c(R, T, N, t, r, $);
              if (!(G === i ? Si(T, R, 3, c, $) : G)) return !1;
            }
          }
          return !0;
        }
        function La(t) {
          return !We(t) || Dm(t) ? !1 : (Un(t) ? q_ : kg).test(xr(t));
        }
        function Jv(t) {
          return Be(t) && mt(t) == I;
        }
        function Zv(t) {
          return Be(t) && ft(t) == k;
        }
        function Xv(t) {
          return Be(t) && io(t.length) && !!Re[mt(t)];
        }
        function Va(t) {
          return typeof t == "function" ? t : t == null ? At : typeof t == "object" ? le(t) ? Ua(t[0], t[1]) : Fa(t) : op(t);
        }
        function $l(t) {
          if (!Mi(t)) return tv(t);
          var r = [];
          for (var o in Ce(t)) we.call(t, o) && o != "constructor" && r.push(o);
          return r;
        }
        function Qv(t) {
          if (!We(t)) return Lm(t);
          var r = Mi(t), o = [];
          for (var c in t) c == "constructor" && (r || !we.call(t, c)) || o.push(c);
          return o;
        }
        function Fl(t, r) {
          return t < r;
        }
        function $a(t, r) {
          var o = -1, c = St(t) ? S(t.length) : [];
          return ir(t, function(d, g, y) {
            c[++o] = r(d, g, y);
          }), c;
        }
        function Fa(t) {
          var r = Ql(t);
          return r.length == 1 && r[0][2] ? yf(r[0][0], r[0][1]) : function(o) {
            return o === t || Vl(o, t, r);
          };
        }
        function Ua(t, r) {
          return tu(t) && mf(r) ? yf(cn(t), r) : function(o) {
            var c = pu(o, t);
            return c === i && c === r ? du(o, t) : Si(r, c, 3);
          };
        }
        function Hs(t, r, o, c, d) {
          t !== r && Il(r, function(g, y) {
            if (d || (d = new un), We(g)) em(t, r, y, o, Hs, c, d); else {
              var w = c ? c(ru(t, y), g, y + "", t, r, d) : i;
              w === i && (w = g), Tl(t, y, w);
            }
          }, Ct);
        }
        function em(t, r, o, c, d, g, y) {
          var w = ru(t, o), N = ru(r, o), R = y.get(N);
          if (R) {
            Tl(t, o, R);
            return;
          }
          var T = g ? g(w, N, o + "", t, r, y) : i, $ = T === i;
          if ($) {
            var G = le(N), Y = !G && ur(N), Q = !G && !Y && ei(N);
            T = N, G || Y || Q ? le(w) ? T = w : He(w) ? T = Ot(w) : Y ? ($ = !1, T = Za(N, !0)) : Q ? ($ = !1, 
            T = Xa(N, !0)) : T = [] : Di(N) || Nr(N) ? (T = w, Nr(w) ? T = qf(w) : (!We(w) || Un(w)) && (T = vf(N))) : $ = !1;
          }
          $ && (y.set(N, T), d(T, N, c, g, y), y.delete(N)), Tl(t, o, T);
        }
        function Wa(t, r) {
          var o = t.length;
          if (o) return r += r < 0 ? o : 0, Fn(r, o) ? t[r] : i;
        }
        function Ba(t, r, o) {
          r.length ? r = Le(r, function(d) {
            return le(d) ? function(g) {
              return Er(g, d.length === 1 ? d[0] : d);
            } : d;
          }) : r = [ At ];
          var c = -1;
          return r = Le(r, Lt(te())), A_($a(t, function(d, g, y) {
            return {
              criteria: Le(r, function(w) {
                return w(d);
              }),
              index: ++c,
              value: d
            };
          }), function(d, g) {
            return dm(d, g, o);
          });
        }
        function tm(t, r) {
          return Ha(t, r, function(o, c) {
            return du(t, c);
          });
        }
        function Ha(t, r, o) {
          for (var c = -1, d = r.length, g = {}; ++c < d; ) {
            var y = r[c], w = Er(t, y);
            o(w, y) && Ci(g, or(y, t), w);
          }
          return g;
        }
        function nm(t) {
          return function(r) {
            return Er(r, t);
          };
        }
        function Ul(t, r, o, c) {
          var d = c ? C_ : Kr, g = -1, y = r.length, w = t;
          for (t === r && (r = Ot(r)), o && (w = Le(t, Lt(o))); ++g < y; ) for (var N = 0, R = r[g], T = o ? o(R) : R; (N = d(w, T, N, c)) > -1; ) w !== t && Is.call(w, N, 1), 
          Is.call(t, N, 1);
          return t;
        }
        function ka(t, r) {
          for (var o = t ? r.length : 0, c = o - 1; o--; ) {
            var d = r[o];
            if (o == c || d !== g) {
              var g = d;
              Fn(d) ? Is.call(t, d, 1) : kl(t, d);
            }
          }
          return t;
        }
        function Wl(t, r) {
          return t + Ls(xa() * (r - t + 1));
        }
        function rm(t, r, o, c) {
          for (var d = -1, g = Je(Ps((r - t) / (o || 1)), 0), y = S(g); g--; ) y[c ? g : ++d] = t, 
          t += o;
          return y;
        }
        function Bl(t, r) {
          var o = "";
          if (!t || r < 1 || r > Gt) return o;
          do {
            r % 2 && (o += t), r = Ls(r / 2), r && (t += t);
          } while (r);
          return o;
        }
        function ae(t, r) {
          return iu(bf(t, r, At), t + "");
        }
        function im(t) {
          return Sa(ti(t));
        }
        function sm(t, r) {
          var o = ti(t);
          return Xs(o, br(r, 0, o.length));
        }
        function Ci(t, r, o, c) {
          if (!We(t)) return t;
          r = or(r, t);
          for (var d = -1, g = r.length, y = g - 1, w = t; w != null && ++d < g; ) {
            var N = cn(r[d]), R = o;
            if (N === "__proto__" || N === "constructor" || N === "prototype") return t;
            if (d != y) {
              var T = w[N];
              R = c ? c(T, N, w) : i, R === i && (R = We(T) ? T : Fn(r[d + 1]) ? [] : {});
            }
            xi(w, N, R), w = w[N];
          }
          return t;
        }
        var Ka = Vs ? function(t, r) {
          return Vs.set(t, r), t;
        } : At, om = Rs ? function(t, r) {
          return Rs(t, "toString", {
            configurable: !0,
            enumerable: !1,
            value: gu(r),
            writable: !0
          });
        } : At;
        function lm(t) {
          return Xs(ti(t));
        }
        function Xt(t, r, o) {
          var c = -1, d = t.length;
          r < 0 && (r = -r > d ? 0 : d + r), o = o > d ? d : o, o < 0 && (o += d), d = r > o ? 0 : o - r >>> 0, 
          r >>>= 0;
          for (var g = S(d); ++c < d; ) g[c] = t[c + r];
          return g;
        }
        function um(t, r) {
          var o;
          return ir(t, function(c, d, g) {
            return o = r(c, d, g), !o;
          }), !!o;
        }
        function ks(t, r, o) {
          var c = 0, d = t == null ? c : t.length;
          if (typeof r == "number" && r === r && d <= vs) {
            for (;c < d; ) {
              var g = c + d >>> 1, y = t[g];
              y !== null && !$t(y) && (o ? y <= r : y < r) ? c = g + 1 : d = g;
            }
            return d;
          }
          return Hl(t, r, At, o);
        }
        function Hl(t, r, o, c) {
          var d = 0, g = t == null ? 0 : t.length;
          if (g === 0) return 0;
          r = o(r);
          for (var y = r !== r, w = r === null, N = $t(r), R = r === i; d < g; ) {
            var T = Ls((d + g) / 2), $ = o(t[T]), G = $ !== i, Y = $ === null, Q = $ === $, oe = $t($);
            if (y) var ee = c || Q; else R ? ee = Q && (c || G) : w ? ee = Q && G && (c || !Y) : N ? ee = Q && G && !Y && (c || !oe) : Y || oe ? ee = !1 : ee = c ? $ <= r : $ < r;
            ee ? d = T + 1 : g = T;
          }
          return at(g, _s);
        }
        function Ga(t, r) {
          for (var o = -1, c = t.length, d = 0, g = []; ++o < c; ) {
            var y = t[o], w = r ? r(y) : y;
            if (!o || !an(w, N)) {
              var N = w;
              g[d++] = y === 0 ? 0 : y;
            }
          }
          return g;
        }
        function ja(t) {
          return typeof t == "number" ? t : $t(t) ? on : +t;
        }
        function Vt(t) {
          if (typeof t == "string") return t;
          if (le(t)) return Le(t, Vt) + "";
          if ($t(t)) return Na ? Na.call(t) : "";
          var r = t + "";
          return r == "0" && 1 / t == -1 / 0 ? "-0" : r;
        }
        function sr(t, r, o) {
          var c = -1, d = ws, g = t.length, y = !0, w = [], N = w;
          if (o) y = !1, d = vl; else if (g >= u) {
            var R = r ? null : ym(t);
            if (R) return Ns(R);
            y = !1, d = vi, N = new yr;
          } else N = r ? [] : w;
          e: for (;++c < g; ) {
            var T = t[c], $ = r ? r(T) : T;
            if (T = o || T !== 0 ? T : 0, y && $ === $) {
              for (var G = N.length; G--; ) if (N[G] === $) continue e;
              r && N.push($), w.push(T);
            } else d(N, $, o) || (N !== w && N.push($), w.push(T));
          }
          return w;
        }
        function kl(t, r) {
          r = or(r, t);
          var o = -1, c = r.length;
          if (!c) return !0;
          for (;++o < c; ) {
            var d = cn(r[o]);
            if (d === "__proto__" && !we.call(t, "__proto__") || (d === "constructor" || d === "prototype") && o < c - 1) return !1;
          }
          var g = Ef(t, r);
          return g == null || delete g[cn(Qt(r))];
        }
        function za(t, r, o, c) {
          return Ci(t, r, o(Er(t, r)), c);
        }
        function Ks(t, r, o, c) {
          for (var d = t.length, g = c ? d : -1; (c ? g-- : ++g < d) && r(t[g], g, t); ) ;
          return o ? Xt(t, c ? 0 : g, c ? g + 1 : d) : Xt(t, c ? g + 1 : 0, c ? d : g);
        }
        function Ya(t, r) {
          var o = t;
          return o instanceof ge && (o = o.value()), ml(r, function(c, d) {
            return d.func.apply(d.thisArg, er([ c ], d.args));
          }, o);
        }
        function Kl(t, r, o) {
          var c = t.length;
          if (c < 2) return c ? sr(t[0]) : [];
          for (var d = -1, g = S(c); ++d < c; ) for (var y = t[d], w = -1; ++w < c; ) w != d && (g[d] = Ni(g[d] || y, t[w], r, o));
          return sr(lt(g, 1), r, o);
        }
        function qa(t, r, o) {
          for (var c = -1, d = t.length, g = r.length, y = {}; ++c < d; ) {
            var w = c < g ? r[c] : i;
            o(y, t[c], w);
          }
          return y;
        }
        function Gl(t) {
          return He(t) ? t : [];
        }
        function jl(t) {
          return typeof t == "function" ? t : At;
        }
        function or(t, r) {
          return le(t) ? t : tu(t, r) ? [ t ] : Of(xe(t));
        }
        var cm = ae;
        function lr(t, r, o) {
          var c = t.length;
          return o = o === i ? c : o, !r && o >= c ? t : Xt(t, r, o);
        }
        var Ja = J_ || function(t) {
          return nt.clearTimeout(t);
        };
        function Za(t, r) {
          if (r) return t.slice();
          var o = t.length, c = ma ? ma(o) : new t.constructor(o);
          return t.copy(c), c;
        }
        function zl(t) {
          var r = new t.constructor(t.byteLength);
          return new Ts(r).set(new Ts(t)), r;
        }
        function am(t, r) {
          var o = r ? zl(t.buffer) : t.buffer;
          return new t.constructor(o, t.byteOffset, t.byteLength);
        }
        function fm(t) {
          var r = new t.constructor(t.source, Pc.exec(t));
          return r.lastIndex = t.lastIndex, r;
        }
        function pm(t) {
          return wi ? Ce(wi.call(t)) : {};
        }
        function Xa(t, r) {
          var o = r ? zl(t.buffer) : t.buffer;
          return new t.constructor(o, t.byteOffset, t.length);
        }
        function Qa(t, r) {
          if (t !== r) {
            var o = t !== i, c = t === null, d = t === t, g = $t(t), y = r !== i, w = r === null, N = r === r, R = $t(r);
            if (!w && !R && !g && t > r || g && y && N && !w && !R || c && y && N || !o && N || !d) return 1;
            if (!c && !g && !R && t < r || R && o && d && !c && !g || w && o && d || !y && d || !N) return -1;
          }
          return 0;
        }
        function dm(t, r, o) {
          for (var c = -1, d = t.criteria, g = r.criteria, y = d.length, w = o.length; ++c < y; ) {
            var N = Qa(d[c], g[c]);
            if (N) return c >= w ? N : N * (o[c] == "desc" ? -1 : 1);
          }
          return t.index - r.index;
        }
        function ef(t, r, o, c) {
          for (var d = -1, g = t.length, y = o.length, w = -1, N = r.length, R = Je(g - y, 0), T = S(N + R), $ = !c; ++w < N; ) T[w] = r[w];
          for (;++d < y; ) ($ || d < g) && (T[o[d]] = t[d]);
          for (;R--; ) T[w++] = t[d++];
          return T;
        }
        function tf(t, r, o, c) {
          for (var d = -1, g = t.length, y = -1, w = o.length, N = -1, R = r.length, T = Je(g - w, 0), $ = S(T + R), G = !c; ++d < T; ) $[d] = t[d];
          for (var Y = d; ++N < R; ) $[Y + N] = r[N];
          for (;++y < w; ) (G || d < g) && ($[Y + o[y]] = t[d++]);
          return $;
        }
        function Ot(t, r) {
          var o = -1, c = t.length;
          for (r || (r = S(c)); ++o < c; ) r[o] = t[o];
          return r;
        }
        function wn(t, r, o, c) {
          var d = !o;
          o || (o = {});
          for (var g = -1, y = r.length; ++g < y; ) {
            var w = r[g], N = c ? c(o[w], t[w], w, o, t) : i;
            N === i && (N = t[w]), d ? bn(o, w, N) : xi(o, w, N);
          }
          return o;
        }
        function hm(t, r) {
          return wn(t, eu(t), r);
        }
        function gm(t, r) {
          return wn(t, gf(t), r);
        }
        function Gs(t, r) {
          return function(o, c) {
            var d = le(o) ? E_ : $v, g = r ? r() : {};
            return d(o, t, te(c, 2), g);
          };
        }
        function Zr(t) {
          return ae(function(r, o) {
            var c = -1, d = o.length, g = d > 1 ? o[d - 1] : i, y = d > 2 ? o[2] : i;
            for (g = t.length > 3 && typeof g == "function" ? (d--, g) : i, y && yt(o[0], o[1], y) && (g = d < 3 ? i : g, 
            d = 1), r = Ce(r); ++c < d; ) {
              var w = o[c];
              w && t(r, w, c, g);
            }
            return r;
          });
        }
        function nf(t, r) {
          return function(o, c) {
            if (o == null) return o;
            if (!St(o)) return t(o, c);
            for (var d = o.length, g = r ? d : -1, y = Ce(o); (r ? g-- : ++g < d) && c(y[g], g, y) !== !1; ) ;
            return o;
          };
        }
        function rf(t) {
          return function(r, o, c) {
            for (var d = -1, g = Ce(r), y = c(r), w = y.length; w--; ) {
              var N = y[t ? w : ++d];
              if (o(g[N], N, g) === !1) break;
            }
            return r;
          };
        }
        function _m(t, r, o) {
          var c = r & X, d = Ai(t);
          function g() {
            return (this && this !== nt && this instanceof g ? d : t).apply(c ? o : this, arguments);
          }
          return g;
        }
        function sf(t) {
          return function(r) {
            r = xe(r);
            var o = Gr(r) ? ln(r) : i, c = o ? o[0] : r.charAt(0), d = o ? lr(o, 1).join("") : r.slice(1);
            return c[t]() + d;
          };
        }
        function Xr(t) {
          return function(r) {
            return ml(ip(rp(r).replace(l_, "")), t, "");
          };
        }
        function Ai(t) {
          return function() {
            var r = arguments;
            switch (r.length) {
             case 0:
              return new t;

             case 1:
              return new t(r[0]);

             case 2:
              return new t(r[0], r[1]);

             case 3:
              return new t(r[0], r[1], r[2]);

             case 4:
              return new t(r[0], r[1], r[2], r[3]);

             case 5:
              return new t(r[0], r[1], r[2], r[3], r[4]);

             case 6:
              return new t(r[0], r[1], r[2], r[3], r[4], r[5]);

             case 7:
              return new t(r[0], r[1], r[2], r[3], r[4], r[5], r[6]);
            }
            var o = Jr(t.prototype), c = t.apply(o, r);
            return We(c) ? c : o;
          };
        }
        function vm(t, r, o) {
          var c = Ai(t);
          function d() {
            for (var g = arguments.length, y = S(g), w = g, N = Qr(d); w--; ) y[w] = arguments[w];
            var R = g < 3 && y[0] !== N && y[g - 1] !== N ? [] : tr(y, N);
            return g -= R.length, g < o ? af(t, r, js, d.placeholder, i, y, R, i, i, o - g) : Rt(this && this !== nt && this instanceof d ? c : t, this, y);
          }
          return d;
        }
        function of(t) {
          return function(r, o, c) {
            var d = Ce(r);
            if (!St(r)) {
              var g = te(o, 3);
              r = rt(r), o = function(w) {
                return g(d[w], w, d);
              };
            }
            var y = t(r, o, c);
            return y > -1 ? d[g ? r[y] : y] : i;
          };
        }
        function lf(t) {
          return $n(function(r) {
            var o = r.length, c = o, d = Jt.prototype.thru;
            for (t && r.reverse(); c--; ) {
              var g = r[c];
              if (typeof g != "function") throw new qt(f);
              if (d && !y && Js(g) == "wrapper") var y = new Jt([], !0);
            }
            for (c = y ? c : o; ++c < o; ) {
              g = r[c];
              var w = Js(g), N = w == "wrapper" ? Xl(g) : i;
              N && nu(N[0]) && N[1] == (Pe | z | $e | gt) && !N[4].length && N[9] == 1 ? y = y[Js(N[0])].apply(y, N[3]) : y = g.length == 1 && nu(g) ? y[w]() : y.thru(g);
            }
            return function() {
              var R = arguments, T = R[0];
              if (y && R.length == 1 && le(T)) return y.plant(T).value();
              for (var $ = 0, G = o ? r[$].apply(this, R) : T; ++$ < o; ) G = r[$].call(this, G);
              return G;
            };
          });
        }
        function js(t, r, o, c, d, g, y, w, N, R) {
          var T = r & Pe, $ = r & X, G = r & ie, Y = r & (z | Ie), Q = r & Kt, oe = G ? i : Ai(t);
          function ee() {
            for (var Ae = arguments.length, me = S(Ae), bt = Ae; bt--; ) me[bt] = arguments[bt];
            if (Y) var xn = Qr(ee), cr = T_(me, xn);
            if (c && (me = ef(me, c, d, Y)), g && (me = tf(me, g, y, Y)), Ae -= cr, Y && Ae < R) {
              var ke = tr(me, xn);
              return af(t, r, js, ee.placeholder, o, me, ke, w, N, R - Ae);
            }
            var fn = $ ? o : this, Bn = G ? fn[t] : t;
            return Ae = me.length, w ? me = $m(me, w) : Q && Ae > 1 && me.reverse(), T && N < Ae && (me.length = N), 
            this && this !== nt && this instanceof ee && (Bn = oe || Ai(Bn)), Bn.apply(fn, me);
          }
          return ee;
        }
        function uf(t, r) {
          return function(o, c) {
            return Gv(o, t, r(c), {});
          };
        }
        function zs(t, r) {
          return function(o, c) {
            var d;
            if (o === i && c === i) return r;
            if (o !== i && (d = o), c !== i) {
              if (d === i) return c;
              typeof o == "string" || typeof c == "string" ? (o = Vt(o), c = Vt(c)) : (o = ja(o), 
              c = ja(c)), d = t(o, c);
            }
            return d;
          };
        }
        function Yl(t) {
          return $n(function(r) {
            return r = Le(r, Lt(te())), ae(function(o) {
              var c = this;
              return t(r, function(d) {
                return Rt(d, c, o);
              });
            });
          });
        }
        function Ys(t, r) {
          r = r === i ? " " : Vt(r);
          var o = r.length;
          if (o < 2) return o ? Bl(r, t) : r;
          var c = Bl(r, Ps(t / jr(r)));
          return Gr(r) ? lr(ln(c), 0, t).join("") : c.slice(0, t);
        }
        function mm(t, r, o, c) {
          var d = r & X, g = Ai(t);
          function y() {
            for (var w = -1, N = arguments.length, R = -1, T = c.length, $ = S(T + N), G = this && this !== nt && this instanceof y ? g : t; ++R < T; ) $[R] = c[R];
            for (;N--; ) $[R++] = arguments[++w];
            return Rt(G, d ? o : this, $);
          }
          return y;
        }
        function cf(t) {
          return function(r, o, c) {
            return c && typeof c != "number" && yt(r, o, c) && (o = c = i), r = Wn(r), o === i ? (o = r, 
            r = 0) : o = Wn(o), c = c === i ? r < o ? 1 : -1 : Wn(c), rm(r, o, c, t);
          };
        }
        function qs(t) {
          return function(r, o) {
            return typeof r == "string" && typeof o == "string" || (r = en(r), o = en(o)), t(r, o);
          };
        }
        function af(t, r, o, c, d, g, y, w, N, R) {
          var T = r & z, $ = T ? y : i, G = T ? i : y, Y = T ? g : i, Q = T ? i : g;
          r |= T ? $e : Fe, r &= ~(T ? Fe : $e), r & tt || (r &= ~(X | ie));
          var oe = [ t, r, d, Y, $, Q, G, w, N, R ], ee = o.apply(i, oe);
          return nu(t) && wf(ee, oe), ee.placeholder = c, xf(ee, t, r);
        }
        function ql(t) {
          var r = qe[t];
          return function(o, c) {
            if (o = en(o), c = c == null ? 0 : at(ue(c), 292), c && wa(o)) {
              var d = (xe(o) + "e").split("e");
              return d = (xe(r(d[0] + "e" + (+d[1] + c))) + "e").split("e"), +(d[0] + "e" + (+d[1] - c));
            }
            return r(o);
          };
        }
        var ym = Yr && 1 / Ns(new Yr([ , -0 ]))[1] == _t ? function(t) {
          return new Yr(t);
        } : mu;
        function ff(t) {
          return function(r) {
            var o = ft(r);
            return o == V ? Ol(r) : o == k ? $_(r) : M_(r, t(r));
          };
        }
        function Vn(t, r, o, c, d, g, y, w) {
          var N = r & ie;
          if (!N && typeof t != "function") throw new qt(f);
          var R = c ? c.length : 0;
          if (R || (r &= ~($e | Fe), c = d = i), y = y === i ? y : Je(ue(y), 0), w = w === i ? w : ue(w), 
          R -= d ? d.length : 0, r & Fe) {
            var T = c, $ = d;
            c = d = i;
          }
          var G = N ? i : Xl(t), Y = [ t, r, o, c, d, T, $, g, y, w ];
          if (G && Pm(Y, G), t = Y[0], r = Y[1], o = Y[2], c = Y[3], d = Y[4], w = Y[9] = Y[9] === i ? N ? 0 : t.length : Je(Y[9] - R, 0), 
          !w && r & (z | Ie) && (r &= ~(z | Ie)), !r || r == X) var Q = _m(t, r, o); else r == z || r == Ie ? Q = vm(t, r, w) : (r == $e || r == (X | $e)) && !d.length ? Q = mm(t, r, o, c) : Q = js.apply(i, Y);
          return xf((G ? Ka : wf)(Q, Y), t, r);
        }
        function pf(t, r, o, c) {
          return t === i || an(t, zr[o]) && !we.call(c, o) ? r : t;
        }
        function df(t, r, o, c, d, g) {
          return We(t) && We(r) && (g.set(r, t), Hs(t, r, i, df, g), g.delete(r)), t;
        }
        function bm(t) {
          return Di(t) ? i : t;
        }
        function hf(t, r, o, c, d, g) {
          var y = o & Z, w = t.length, N = r.length;
          if (w != N && !(y && N > w)) return !1;
          var R = g.get(t), T = g.get(r);
          if (R && T) return R == r && T == t;
          var $ = -1, G = !0, Y = o & pe ? new yr : i;
          for (g.set(t, r), g.set(r, t); ++$ < w; ) {
            var Q = t[$], oe = r[$];
            if (c) var ee = y ? c(oe, Q, $, r, t, g) : c(Q, oe, $, t, r, g);
            if (ee !== i) {
              if (ee) continue;
              G = !1;
              break;
            }
            if (Y) {
              if (!yl(r, function(Ae, me) {
                if (!vi(Y, me) && (Q === Ae || d(Q, Ae, o, c, g))) return Y.push(me);
              })) {
                G = !1;
                break;
              }
            } else if (!(Q === oe || d(Q, oe, o, c, g))) {
              G = !1;
              break;
            }
          }
          return g.delete(t), g.delete(r), G;
        }
        function Em(t, r, o, c, d, g, y) {
          switch (o) {
           case Se:
            if (t.byteLength != r.byteLength || t.byteOffset != r.byteOffset) return !1;
            t = t.buffer, r = r.buffer;

           case ve:
            return !(t.byteLength != r.byteLength || !g(new Ts(t), new Ts(r)));

           case zt:
           case In:
           case D:
            return an(+t, +r);

           case _:
            return t.name == r.name && t.message == r.message;

           case I:
           case H:
            return t == r + "";

           case V:
            var w = Ol;

           case k:
            var N = c & Z;
            if (w || (w = Ns), t.size != r.size && !N) return !1;
            var R = y.get(t);
            if (R) return R == r;
            c |= pe, y.set(t, r);
            var T = hf(w(t), w(r), c, d, g, y);
            return y.delete(t), T;

           case q:
            if (wi) return wi.call(t) == wi.call(r);
          }
          return !1;
        }
        function wm(t, r, o, c, d, g) {
          var y = o & Z, w = Jl(t), N = w.length;
          if (N != Jl(r).length && !y) return !1;
          for (var R = N; R--; ) {
            var T = w[R];
            if (!(y ? T in r : we.call(r, T))) return !1;
          }
          var $ = g.get(t), G = g.get(r);
          if ($ && G) return $ == r && G == t;
          var Y = !0;
          g.set(t, r), g.set(r, t);
          for (var Q = y; ++R < N; ) {
            T = w[R];
            var oe = t[T], ee = r[T];
            if (c) var Ae = y ? c(ee, oe, T, r, t, g) : c(oe, ee, T, t, r, g);
            if (!(Ae === i ? oe === ee || d(oe, ee, o, c, g) : Ae)) {
              Y = !1;
              break;
            }
            Q || (Q = T == "constructor");
          }
          if (Y && !Q) {
            var me = t.constructor, bt = r.constructor;
            me != bt && "constructor" in t && "constructor" in r && !(typeof me == "function" && me instanceof me && typeof bt == "function" && bt instanceof bt) && (Y = !1);
          }
          return g.delete(t), g.delete(r), Y;
        }
        function $n(t) {
          return iu(bf(t, i, Mf), t + "");
        }
        function Jl(t) {
          return Ra(t, rt, eu);
        }
        function Zl(t) {
          return Ra(t, Ct, gf);
        }
        var Xl = Vs ? function(t) {
          return Vs.get(t);
        } : mu;
        function Js(t) {
          for (var r = t.name + "", o = qr[r], c = we.call(qr, r) ? o.length : 0; c--; ) {
            var d = o[c], g = d.func;
            if (g == null || g == t) return d.name;
          }
          return r;
        }
        function Qr(t) {
          return (we.call(h, "placeholder") ? h : t).placeholder;
        }
        function te() {
          var t = h.iteratee || _u;
          return t = t === _u ? Va : t, arguments.length ? t(arguments[0], arguments[1]) : t;
        }
        function Zs(t, r) {
          var o = t.__data__;
          return Tm(r) ? o[typeof r == "string" ? "string" : "hash"] : o.map;
        }
        function Ql(t) {
          for (var r = rt(t), o = r.length; o--; ) {
            var c = r[o], d = t[c];
            r[o] = [ c, d, mf(d) ];
          }
          return r;
        }
        function wr(t, r) {
          var o = P_(t, r);
          return La(o) ? o : i;
        }
        function xm(t) {
          var r = we.call(t, vr), o = t[vr];
          try {
            t[vr] = i;
            var c = !0;
          } catch {}
          var d = As.call(t);
          return c && (r ? t[vr] = o : delete t[vr]), d;
        }
        var eu = Cl ? function(t) {
          return t == null ? [] : (t = Ce(t), Qn(Cl(t), function(r) {
            return ba.call(t, r);
          }));
        } : yu, gf = Cl ? function(t) {
          for (var r = []; t; ) er(r, eu(t)), t = Ds(t);
          return r;
        } : yu, ft = mt;
        (Al && ft(new Al(new ArrayBuffer(1))) != Se || yi && ft(new yi) != V || Ml && ft(Ml.resolve()) != U || Yr && ft(new Yr) != k || bi && ft(new bi) != fe) && (ft = function(t) {
          var r = mt(t), o = r == F ? t.constructor : i, c = o ? xr(o) : "";
          if (c) switch (c) {
           case sv:
            return Se;

           case ov:
            return V;

           case lv:
            return U;

           case uv:
            return k;

           case cv:
            return fe;
          }
          return r;
        });
        function Nm(t, r, o) {
          for (var c = -1, d = o.length; ++c < d; ) {
            var g = o[c], y = g.size;
            switch (g.type) {
             case "drop":
              t += y;
              break;

             case "dropRight":
              r -= y;
              break;

             case "take":
              r = at(r, t + y);
              break;

             case "takeRight":
              t = Je(t, r - y);
            }
          }
          return {
            start: t,
            end: r
          };
        }
        function Om(t) {
          var r = t.match(Vg);
          return r ? r[1].split($g) : [];
        }
        function _f(t, r, o) {
          r = or(r, t);
          for (var c = -1, d = r.length, g = !1; ++c < d; ) {
            var y = cn(r[c]);
            if (!(g = t != null && o(t, y))) break;
            t = t[y];
          }
          return g || ++c != d ? g : (d = t == null ? 0 : t.length, !!d && io(d) && Fn(y, d) && (le(t) || Nr(t)));
        }
        function Sm(t) {
          var r = t.length, o = new t.constructor(r);
          return r && typeof t[0] == "string" && we.call(t, "index") && (o.index = t.index, 
          o.input = t.input), o;
        }
        function vf(t) {
          return typeof t.constructor == "function" && !Mi(t) ? Jr(Ds(t)) : {};
        }
        function Cm(t, r, o) {
          var c = t.constructor;
          switch (r) {
           case ve:
            return zl(t);

           case zt:
           case In:
            return new c(+t);

           case Se:
            return am(t, o);

           case Ue:
           case vt:
           case ot:
           case Rn:
           case Wr:
           case Ye:
           case Nt:
           case Br:
           case Hr:
            return Xa(t, o);

           case V:
            return new c;

           case D:
           case H:
            return new c(t);

           case I:
            return fm(t);

           case k:
            return new c;

           case q:
            return pm(t);
          }
        }
        function Am(t, r) {
          var o = r.length;
          if (!o) return t;
          var c = o - 1;
          return r[c] = (o > 1 ? "& " : "") + r[c], r = r.join(o > 2 ? ", " : " "), t.replace(Lg, `{\n/* [wrapped with ` + r + `] */\n`);
        }
        function Mm(t) {
          return le(t) || Nr(t) || !!(Ea && t && t[Ea]);
        }
        function Fn(t, r) {
          var o = typeof t;
          return r = r ?? Gt, !!r && (o == "number" || o != "symbol" && Gg.test(t)) && t > -1 && t % 1 == 0 && t < r;
        }
        function yt(t, r, o) {
          if (!We(o)) return !1;
          var c = typeof r;
          return (c == "number" ? St(o) && Fn(r, o.length) : c == "string" && r in o) ? an(o[r], t) : !1;
        }
        function tu(t, r) {
          if (le(t)) return !1;
          var o = typeof t;
          return o == "number" || o == "symbol" || o == "boolean" || t == null || $t(t) ? !0 : Dg.test(t) || !Tg.test(t) || r != null && t in Ce(r);
        }
        function Tm(t) {
          var r = typeof t;
          return r == "string" || r == "number" || r == "symbol" || r == "boolean" ? t !== "__proto__" : t === null;
        }
        function nu(t) {
          var r = Js(t), o = h[r];
          if (typeof o != "function" || !(r in ge.prototype)) return !1;
          if (t === o) return !0;
          var c = Xl(o);
          return !!c && t === c[0];
        }
        function Dm(t) {
          return !!va && va in t;
        }
        var Im = Ss ? Un : bu;
        function Mi(t) {
          var r = t && t.constructor;
          return t === (typeof r == "function" && r.prototype || zr);
        }
        function mf(t) {
          return t === t && !We(t);
        }
        function yf(t, r) {
          return function(o) {
            return o == null ? !1 : o[t] === r && (r !== i || t in Ce(o));
          };
        }
        function Rm(t) {
          var r = no(t, function(c) {
            return o.size === b && o.clear(), c;
          }), o = r.cache;
          return r;
        }
        function Pm(t, r) {
          var o = t[1], c = r[1], d = o | c, g = d < (X | ie | Pe), y = c == Pe && o == z || c == Pe && o == gt && t[7].length <= r[8] || c == (Pe | gt) && r[7].length <= r[8] && o == z;
          if (!(g || y)) return t;
          c & X && (t[2] = r[2], d |= o & X ? 0 : tt);
          var w = r[3];
          if (w) {
            var N = t[3];
            t[3] = N ? ef(N, w, r[4]) : w, t[4] = N ? tr(t[3], O) : r[4];
          }
          return w = r[5], w && (N = t[5], t[5] = N ? tf(N, w, r[6]) : w, t[6] = N ? tr(t[5], O) : r[6]), 
          w = r[7], w && (t[7] = w), c & Pe && (t[8] = t[8] == null ? r[8] : at(t[8], r[8])), 
          t[9] == null && (t[9] = r[9]), t[0] = r[0], t[1] = d, t;
        }
        function Lm(t) {
          var r = [];
          if (t != null) for (var o in Ce(t)) r.push(o);
          return r;
        }
        function Vm(t) {
          return As.call(t);
        }
        function bf(t, r, o) {
          return r = Je(r === i ? t.length - 1 : r, 0), function() {
            for (var c = arguments, d = -1, g = Je(c.length - r, 0), y = S(g); ++d < g; ) y[d] = c[r + d];
            d = -1;
            for (var w = S(r + 1); ++d < r; ) w[d] = c[d];
            return w[r] = o(y), Rt(t, this, w);
          };
        }
        function Ef(t, r) {
          return r.length < 2 ? t : Er(t, Xt(r, 0, -1));
        }
        function $m(t, r) {
          for (var o = t.length, c = at(r.length, o), d = Ot(t); c--; ) {
            var g = r[c];
            t[c] = Fn(g, o) ? d[g] : i;
          }
          return t;
        }
        function ru(t, r) {
          if (!(r === "constructor" && typeof t[r] == "function") && r != "__proto__") return t[r];
        }
        var wf = Nf(Ka), Ti = X_ || function(t, r) {
          return nt.setTimeout(t, r);
        }, iu = Nf(om);
        function xf(t, r, o) {
          var c = r + "";
          return iu(t, Am(c, Fm(Om(c), o)));
        }
        function Nf(t) {
          var r = 0, o = 0;
          return function() {
            var c = nv(), d = yn - (c - o);
            if (o = c, d > 0) {
              if (++r >= gs) return arguments[0];
            } else r = 0;
            return t.apply(i, arguments);
          };
        }
        function Xs(t, r) {
          var o = -1, c = t.length, d = c - 1;
          for (r = r === i ? c : r; ++o < r; ) {
            var g = Wl(o, d), y = t[g];
            t[g] = t[o], t[o] = y;
          }
          return t.length = r, t;
        }
        var Of = Rm(function(t) {
          var r = [];
          return t.charCodeAt(0) === 46 && r.push(""), t.replace(Ig, function(o, c, d, g) {
            r.push(d ? g.replace(Ug, "$1") : c || o);
          }), r;
        });
        function cn(t) {
          if (typeof t == "string" || $t(t)) return t;
          var r = t + "";
          return r == "0" && 1 / t == -1 / 0 ? "-0" : r;
        }
        function xr(t) {
          if (t != null) {
            try {
              return Cs.call(t);
            } catch {}
            try {
              return t + "";
            } catch {}
          }
          return "";
        }
        function Fm(t, r) {
          return Pt(ll, function(o) {
            var c = "_." + o[0];
            r & o[1] && !ws(t, c) && t.push(c);
          }), t.sort();
        }
        function Sf(t) {
          if (t instanceof ge) return t.clone();
          var r = new Jt(t.__wrapped__, t.__chain__);
          return r.__actions__ = Ot(t.__actions__), r.__index__ = t.__index__, r.__values__ = t.__values__, 
          r;
        }
        function Um(t, r, o) {
          (o ? yt(t, r, o) : r === i) ? r = 1 : r = Je(ue(r), 0);
          var c = t == null ? 0 : t.length;
          if (!c || r < 1) return [];
          for (var d = 0, g = 0, y = S(Ps(c / r)); d < c; ) y[g++] = Xt(t, d, d += r);
          return y;
        }
        function Wm(t) {
          for (var r = -1, o = t == null ? 0 : t.length, c = 0, d = []; ++r < o; ) {
            var g = t[r];
            g && (d[c++] = g);
          }
          return d;
        }
        function Bm() {
          var t = arguments.length;
          if (!t) return [];
          for (var r = S(t - 1), o = arguments[0], c = t; c--; ) r[c - 1] = arguments[c];
          return er(le(o) ? Ot(o) : [ o ], lt(r, 1));
        }
        var Hm = ae(function(t, r) {
          return He(t) ? Ni(t, lt(r, 1, He, !0)) : [];
        }), km = ae(function(t, r) {
          var o = Qt(r);
          return He(o) && (o = i), He(t) ? Ni(t, lt(r, 1, He, !0), te(o, 2)) : [];
        }), Km = ae(function(t, r) {
          var o = Qt(r);
          return He(o) && (o = i), He(t) ? Ni(t, lt(r, 1, He, !0), i, o) : [];
        });
        function Gm(t, r, o) {
          var c = t == null ? 0 : t.length;
          return c ? (r = o || r === i ? 1 : ue(r), Xt(t, r < 0 ? 0 : r, c)) : [];
        }
        function jm(t, r, o) {
          var c = t == null ? 0 : t.length;
          return c ? (r = o || r === i ? 1 : ue(r), r = c - r, Xt(t, 0, r < 0 ? 0 : r)) : [];
        }
        function zm(t, r) {
          return t && t.length ? Ks(t, te(r, 3), !0, !0) : [];
        }
        function Ym(t, r) {
          return t && t.length ? Ks(t, te(r, 3), !0) : [];
        }
        function qm(t, r, o, c) {
          var d = t == null ? 0 : t.length;
          return d ? (o && typeof o != "number" && yt(t, r, o) && (o = 0, c = d), Bv(t, r, o, c)) : [];
        }
        function Cf(t, r, o) {
          var c = t == null ? 0 : t.length;
          if (!c) return -1;
          var d = o == null ? 0 : ue(o);
          return d < 0 && (d = Je(c + d, 0)), xs(t, te(r, 3), d);
        }
        function Af(t, r, o) {
          var c = t == null ? 0 : t.length;
          if (!c) return -1;
          var d = c - 1;
          return o !== i && (d = ue(o), d = o < 0 ? Je(c + d, 0) : at(d, c - 1)), xs(t, te(r, 3), d, !0);
        }
        function Mf(t) {
          return t != null && t.length ? lt(t, 1) : [];
        }
        function Jm(t) {
          return t != null && t.length ? lt(t, _t) : [];
        }
        function Zm(t, r) {
          return t != null && t.length ? (r = r === i ? 1 : ue(r), lt(t, r)) : [];
        }
        function Xm(t) {
          for (var r = -1, o = t == null ? 0 : t.length, c = {}; ++r < o; ) {
            var d = t[r];
            bn(c, d[0], d[1]);
          }
          return c;
        }
        function Tf(t) {
          return t && t.length ? t[0] : i;
        }
        function Qm(t, r, o) {
          var c = t == null ? 0 : t.length;
          if (!c) return -1;
          var d = o == null ? 0 : ue(o);
          return d < 0 && (d = Je(c + d, 0)), Kr(t, r, d);
        }
        function ey(t) {
          return t != null && t.length ? Xt(t, 0, -1) : [];
        }
        var ty = ae(function(t) {
          var r = Le(t, Gl);
          return r.length && r[0] === t[0] ? Ll(r) : [];
        }), ny = ae(function(t) {
          var r = Qt(t), o = Le(t, Gl);
          return r === Qt(o) ? r = i : o.pop(), o.length && o[0] === t[0] ? Ll(o, te(r, 2)) : [];
        }), ry = ae(function(t) {
          var r = Qt(t), o = Le(t, Gl);
          return r = typeof r == "function" ? r : i, r && o.pop(), o.length && o[0] === t[0] ? Ll(o, i, r) : [];
        });
        function iy(t, r) {
          return t == null ? "" : ev.call(t, r);
        }
        function Qt(t) {
          var r = t == null ? 0 : t.length;
          return r ? t[r - 1] : i;
        }
        function sy(t, r, o) {
          var c = t == null ? 0 : t.length;
          if (!c) return -1;
          var d = c;
          return o !== i && (d = ue(o), d = d < 0 ? Je(c + d, 0) : at(d, c - 1)), r === r ? U_(t, r, d) : xs(t, ca, d, !0);
        }
        function oy(t, r) {
          return t && t.length ? Wa(t, ue(r)) : i;
        }
        var ly = ae(Df);
        function Df(t, r) {
          return t && t.length && r && r.length ? Ul(t, r) : t;
        }
        function uy(t, r, o) {
          return t && t.length && r && r.length ? Ul(t, r, te(o, 2)) : t;
        }
        function cy(t, r, o) {
          return t && t.length && r && r.length ? Ul(t, r, i, o) : t;
        }
        var ay = $n(function(t, r) {
          var o = t == null ? 0 : t.length, c = Dl(t, r);
          return ka(t, Le(r, function(d) {
            return Fn(d, o) ? +d : d;
          }).sort(Qa)), c;
        });
        function fy(t, r) {
          var o = [];
          if (!(t && t.length)) return o;
          var c = -1, d = [], g = t.length;
          for (r = te(r, 3); ++c < g; ) {
            var y = t[c];
            r(y, c, t) && (o.push(y), d.push(c));
          }
          return ka(t, d), o;
        }
        function su(t) {
          return t == null ? t : iv.call(t);
        }
        function py(t, r, o) {
          var c = t == null ? 0 : t.length;
          return c ? (o && typeof o != "number" && yt(t, r, o) ? (r = 0, o = c) : (r = r == null ? 0 : ue(r), 
          o = o === i ? c : ue(o)), Xt(t, r, o)) : [];
        }
        function dy(t, r) {
          return ks(t, r);
        }
        function hy(t, r, o) {
          return Hl(t, r, te(o, 2));
        }
        function gy(t, r) {
          var o = t == null ? 0 : t.length;
          if (o) {
            var c = ks(t, r);
            if (c < o && an(t[c], r)) return c;
          }
          return -1;
        }
        function _y(t, r) {
          return ks(t, r, !0);
        }
        function vy(t, r, o) {
          return Hl(t, r, te(o, 2), !0);
        }
        function my(t, r) {
          if (t != null && t.length) {
            var o = ks(t, r, !0) - 1;
            if (an(t[o], r)) return o;
          }
          return -1;
        }
        function yy(t) {
          return t && t.length ? Ga(t) : [];
        }
        function by(t, r) {
          return t && t.length ? Ga(t, te(r, 2)) : [];
        }
        function Ey(t) {
          var r = t == null ? 0 : t.length;
          return r ? Xt(t, 1, r) : [];
        }
        function wy(t, r, o) {
          return t && t.length ? (r = o || r === i ? 1 : ue(r), Xt(t, 0, r < 0 ? 0 : r)) : [];
        }
        function xy(t, r, o) {
          var c = t == null ? 0 : t.length;
          return c ? (r = o || r === i ? 1 : ue(r), r = c - r, Xt(t, r < 0 ? 0 : r, c)) : [];
        }
        function Ny(t, r) {
          return t && t.length ? Ks(t, te(r, 3), !1, !0) : [];
        }
        function Oy(t, r) {
          return t && t.length ? Ks(t, te(r, 3)) : [];
        }
        var Sy = ae(function(t) {
          return sr(lt(t, 1, He, !0));
        }), Cy = ae(function(t) {
          var r = Qt(t);
          return He(r) && (r = i), sr(lt(t, 1, He, !0), te(r, 2));
        }), Ay = ae(function(t) {
          var r = Qt(t);
          return r = typeof r == "function" ? r : i, sr(lt(t, 1, He, !0), i, r);
        });
        function My(t) {
          return t && t.length ? sr(t) : [];
        }
        function Ty(t, r) {
          return t && t.length ? sr(t, te(r, 2)) : [];
        }
        function Dy(t, r) {
          return r = typeof r == "function" ? r : i, t && t.length ? sr(t, i, r) : [];
        }
        function ou(t) {
          if (!(t && t.length)) return [];
          var r = 0;
          return t = Qn(t, function(o) {
            if (He(o)) return r = Je(o.length, r), !0;
          }), xl(r, function(o) {
            return Le(t, bl(o));
          });
        }
        function If(t, r) {
          if (!(t && t.length)) return [];
          var o = ou(t);
          return r == null ? o : Le(o, function(c) {
            return Rt(r, i, c);
          });
        }
        var Iy = ae(function(t, r) {
          return He(t) ? Ni(t, r) : [];
        }), Ry = ae(function(t) {
          return Kl(Qn(t, He));
        }), Py = ae(function(t) {
          var r = Qt(t);
          return He(r) && (r = i), Kl(Qn(t, He), te(r, 2));
        }), Ly = ae(function(t) {
          var r = Qt(t);
          return r = typeof r == "function" ? r : i, Kl(Qn(t, He), i, r);
        }), Vy = ae(ou);
        function $y(t, r) {
          return qa(t || [], r || [], xi);
        }
        function Fy(t, r) {
          return qa(t || [], r || [], Ci);
        }
        var Uy = ae(function(t) {
          var r = t.length, o = r > 1 ? t[r - 1] : i;
          return o = typeof o == "function" ? (t.pop(), o) : i, If(t, o);
        });
        function Rf(t) {
          var r = h(t);
          return r.__chain__ = !0, r;
        }
        function Wy(t, r) {
          return r(t), t;
        }
        function Qs(t, r) {
          return r(t);
        }
        var By = $n(function(t) {
          var r = t.length, o = r ? t[0] : 0, c = this.__wrapped__, d = function(g) {
            return Dl(g, t);
          };
          return r > 1 || this.__actions__.length || !(c instanceof ge) || !Fn(o) ? this.thru(d) : (c = c.slice(o, +o + (r ? 1 : 0)), 
          c.__actions__.push({
            func: Qs,
            args: [ d ],
            thisArg: i
          }), new Jt(c, this.__chain__).thru(function(g) {
            return r && !g.length && g.push(i), g;
          }));
        });
        function Hy() {
          return Rf(this);
        }
        function ky() {
          return new Jt(this.value(), this.__chain__);
        }
        function Ky() {
          this.__values__ === i && (this.__values__ = zf(this.value()));
          var t = this.__index__ >= this.__values__.length;
          return {
            done: t,
            value: t ? i : this.__values__[this.__index__++]
          };
        }
        function Gy() {
          return this;
        }
        function jy(t) {
          for (var r, o = this; o instanceof Fs; ) {
            var c = Sf(o);
            c.__index__ = 0, c.__values__ = i, r ? d.__wrapped__ = c : r = c;
            var d = c;
            o = o.__wrapped__;
          }
          return d.__wrapped__ = t, r;
        }
        function zy() {
          var t = this.__wrapped__;
          if (t instanceof ge) {
            var r = t;
            return this.__actions__.length && (r = new ge(this)), r = r.reverse(), r.__actions__.push({
              func: Qs,
              args: [ su ],
              thisArg: i
            }), new Jt(r, this.__chain__);
          }
          return this.thru(su);
        }
        function Yy() {
          return Ya(this.__wrapped__, this.__actions__);
        }
        var qy = Gs(function(t, r, o) {
          we.call(t, o) ? ++t[o] : bn(t, o, 1);
        });
        function Jy(t, r, o) {
          var c = le(t) ? la : Wv;
          return o && yt(t, r, o) && (r = i), c(t, te(r, 3));
        }
        function Zy(t, r) {
          return (le(t) ? Qn : Da)(t, te(r, 3));
        }
        var Xy = of(Cf), Qy = of(Af);
        function eb(t, r) {
          return lt(eo(t, r), 1);
        }
        function tb(t, r) {
          return lt(eo(t, r), _t);
        }
        function nb(t, r, o) {
          return o = o === i ? 1 : ue(o), lt(eo(t, r), o);
        }
        function Pf(t, r) {
          return (le(t) ? Pt : ir)(t, te(r, 3));
        }
        function Lf(t, r) {
          return (le(t) ? w_ : Ta)(t, te(r, 3));
        }
        var rb = Gs(function(t, r, o) {
          we.call(t, o) ? t[o].push(r) : bn(t, o, [ r ]);
        });
        function ib(t, r, o, c) {
          t = St(t) ? t : ti(t), o = o && !c ? ue(o) : 0;
          var d = t.length;
          return o < 0 && (o = Je(d + o, 0)), so(t) ? o <= d && t.indexOf(r, o) > -1 : !!d && Kr(t, r, o) > -1;
        }
        var sb = ae(function(t, r, o) {
          var c = -1, d = typeof r == "function", g = St(t) ? S(t.length) : [];
          return ir(t, function(y) {
            g[++c] = d ? Rt(r, y, o) : Oi(y, r, o);
          }), g;
        }), ob = Gs(function(t, r, o) {
          bn(t, o, r);
        });
        function eo(t, r) {
          return (le(t) ? Le : $a)(t, te(r, 3));
        }
        function lb(t, r, o, c) {
          return t == null ? [] : (le(r) || (r = r == null ? [] : [ r ]), o = c ? i : o, le(o) || (o = o == null ? [] : [ o ]), 
          Ba(t, r, o));
        }
        var ub = Gs(function(t, r, o) {
          t[o ? 0 : 1].push(r);
        }, function() {
          return [ [], [] ];
        });
        function cb(t, r, o) {
          var c = le(t) ? ml : fa, d = arguments.length < 3;
          return c(t, te(r, 4), o, d, ir);
        }
        function ab(t, r, o) {
          var c = le(t) ? x_ : fa, d = arguments.length < 3;
          return c(t, te(r, 4), o, d, Ta);
        }
        function fb(t, r) {
          return (le(t) ? Qn : Da)(t, ro(te(r, 3)));
        }
        function pb(t) {
          return (le(t) ? Sa : im)(t);
        }
        function db(t, r, o) {
          return (o ? yt(t, r, o) : r === i) ? r = 1 : r = ue(r), (le(t) ? Lv : sm)(t, r);
        }
        function hb(t) {
          return (le(t) ? Vv : lm)(t);
        }
        function gb(t) {
          if (t == null) return 0;
          if (St(t)) return so(t) ? jr(t) : t.length;
          var r = ft(t);
          return r == V || r == k ? t.size : $l(t).length;
        }
        function _b(t, r, o) {
          var c = le(t) ? yl : um;
          return o && yt(t, r, o) && (r = i), c(t, te(r, 3));
        }
        var vb = ae(function(t, r) {
          if (t == null) return [];
          var o = r.length;
          return o > 1 && yt(t, r[0], r[1]) ? r = [] : o > 2 && yt(r[0], r[1], r[2]) && (r = [ r[0] ]), 
          Ba(t, lt(r, 1), []);
        }), to = Z_ || function() {
          return nt.Date.now();
        };
        function mb(t, r) {
          if (typeof r != "function") throw new qt(f);
          return t = ue(t), function() {
            if (--t < 1) return r.apply(this, arguments);
          };
        }
        function Vf(t, r, o) {
          return r = o ? i : r, r = t && r == null ? t.length : r, Vn(t, Pe, i, i, i, i, r);
        }
        function $f(t, r) {
          var o;
          if (typeof r != "function") throw new qt(f);
          return t = ue(t), function() {
            return --t > 0 && (o = r.apply(this, arguments)), t <= 1 && (r = i), o;
          };
        }
        var lu = ae(function(t, r, o) {
          var c = X;
          if (o.length) {
            var d = tr(o, Qr(lu));
            c |= $e;
          }
          return Vn(t, c, r, o, d);
        }), Ff = ae(function(t, r, o) {
          var c = X | ie;
          if (o.length) {
            var d = tr(o, Qr(Ff));
            c |= $e;
          }
          return Vn(r, c, t, o, d);
        });
        function Uf(t, r, o) {
          r = o ? i : r;
          var c = Vn(t, z, i, i, i, i, i, r);
          return c.placeholder = Uf.placeholder, c;
        }
        function Wf(t, r, o) {
          r = o ? i : r;
          var c = Vn(t, Ie, i, i, i, i, i, r);
          return c.placeholder = Wf.placeholder, c;
        }
        function Bf(t, r, o) {
          var c, d, g, y, w, N, R = 0, T = !1, $ = !1, G = !0;
          if (typeof t != "function") throw new qt(f);
          r = en(r) || 0, We(o) && (T = !!o.leading, $ = "maxWait" in o, g = $ ? Je(en(o.maxWait) || 0, r) : g, 
          G = "trailing" in o ? !!o.trailing : G);
          function Y(ke) {
            var fn = c, Bn = d;
            return c = d = i, R = ke, y = t.apply(Bn, fn), y;
          }
          function Q(ke) {
            return R = ke, w = Ti(Ae, r), T ? Y(ke) : y;
          }
          function oe(ke) {
            var fn = ke - N, Bn = ke - R, lp = r - fn;
            return $ ? at(lp, g - Bn) : lp;
          }
          function ee(ke) {
            var fn = ke - N, Bn = ke - R;
            return N === i || fn >= r || fn < 0 || $ && Bn >= g;
          }
          function Ae() {
            var ke = to();
            if (ee(ke)) return me(ke);
            w = Ti(Ae, oe(ke));
          }
          function me(ke) {
            return w = i, G && c ? Y(ke) : (c = d = i, y);
          }
          function bt() {
            w !== i && Ja(w), R = 0, c = N = d = w = i;
          }
          function xn() {
            return w === i ? y : me(to());
          }
          function cr() {
            var ke = to(), fn = ee(ke);
            if (c = arguments, d = this, N = ke, fn) {
              if (w === i) return Q(N);
              if ($) return Ja(w), w = Ti(Ae, r), Y(N);
            }
            return w === i && (w = Ti(Ae, r)), y;
          }
          return cr.cancel = bt, cr.flush = xn, cr;
        }
        var yb = ae(function(t, r) {
          return Ma(t, 1, r);
        }), bb = ae(function(t, r, o) {
          return Ma(t, en(r) || 0, o);
        });
        function Eb(t) {
          return Vn(t, Kt);
        }
        function no(t, r) {
          if (typeof t != "function" || r != null && typeof r != "function") throw new qt(f);
          var o = function() {
            var c = arguments, d = r ? r.apply(this, c) : c[0], g = o.cache;
            if (g.has(d)) return g.get(d);
            var y = t.apply(this, c);
            return o.cache = g.set(d, y) || g, y;
          };
          return o.cache = new (no.Cache || Ln), o;
        }
        no.Cache = Ln;
        function ro(t) {
          if (typeof t != "function") throw new qt(f);
          return function() {
            var r = arguments;
            switch (r.length) {
             case 0:
              return !t.call(this);

             case 1:
              return !t.call(this, r[0]);

             case 2:
              return !t.call(this, r[0], r[1]);

             case 3:
              return !t.call(this, r[0], r[1], r[2]);
            }
            return !t.apply(this, r);
          };
        }
        function wb(t) {
          return $f(2, t);
        }
        var xb = cm(function(t, r) {
          r = r.length == 1 && le(r[0]) ? Le(r[0], Lt(te())) : Le(lt(r, 1), Lt(te()));
          var o = r.length;
          return ae(function(c) {
            for (var d = -1, g = at(c.length, o); ++d < g; ) c[d] = r[d].call(this, c[d]);
            return Rt(t, this, c);
          });
        }), uu = ae(function(t, r) {
          return Vn(t, $e, i, r, tr(r, Qr(uu)));
        }), Hf = ae(function(t, r) {
          return Vn(t, Fe, i, r, tr(r, Qr(Hf)));
        }), Nb = $n(function(t, r) {
          return Vn(t, gt, i, i, i, r);
        });
        function Ob(t, r) {
          if (typeof t != "function") throw new qt(f);
          return r = r === i ? r : ue(r), ae(t, r);
        }
        function Sb(t, r) {
          if (typeof t != "function") throw new qt(f);
          return r = r == null ? 0 : Je(ue(r), 0), ae(function(o) {
            var c = o[r], d = lr(o, 0, r);
            return c && er(d, c), Rt(t, this, d);
          });
        }
        function Cb(t, r, o) {
          var c = !0, d = !0;
          if (typeof t != "function") throw new qt(f);
          return We(o) && (c = "leading" in o ? !!o.leading : c, d = "trailing" in o ? !!o.trailing : d), 
          Bf(t, r, {
            leading: c,
            maxWait: r,
            trailing: d
          });
        }
        function Ab(t) {
          return Vf(t, 1);
        }
        function Mb(t, r) {
          return uu(jl(r), t);
        }
        function Tb() {
          if (!arguments.length) return [];
          var t = arguments[0];
          return le(t) ? t : [ t ];
        }
        function Db(t) {
          return Zt(t, L);
        }
        function Ib(t, r) {
          return r = typeof r == "function" ? r : i, Zt(t, L, r);
        }
        function Rb(t) {
          return Zt(t, 5);
        }
        function Pb(t, r) {
          return r = typeof r == "function" ? r : i, Zt(t, 5, r);
        }
        function Lb(t, r) {
          return r == null || Aa(t, r, rt(r));
        }
        function an(t, r) {
          return t === r || t !== t && r !== r;
        }
        var Vb = qs(Pl), $b = qs(function(t, r) {
          return t >= r;
        }), Nr = Pa(function() {
          return arguments;
        }()) ? Pa : function(t) {
          return Be(t) && we.call(t, "callee") && !ba.call(t, "callee");
        }, le = S.isArray, Fb = ta ? Lt(ta) : jv;
        function St(t) {
          return t != null && io(t.length) && !Un(t);
        }
        function He(t) {
          return Be(t) && St(t);
        }
        function Ub(t) {
          return t === !0 || t === !1 || Be(t) && mt(t) == zt;
        }
        var ur = Q_ || bu, Wb = na ? Lt(na) : zv;
        function Bb(t) {
          return Be(t) && t.nodeType === 1 && !Di(t);
        }
        function Hb(t) {
          if (t == null) return !0;
          if (St(t) && (le(t) || typeof t == "string" || typeof t.splice == "function" || ur(t) || ei(t) || Nr(t))) return !t.length;
          var r = ft(t);
          if (r == V || r == k) return !t.size;
          if (Mi(t)) return !$l(t).length;
          for (var o in t) if (we.call(t, o)) return !1;
          return !0;
        }
        function kb(t, r) {
          return Si(t, r);
        }
        function Kb(t, r, o) {
          o = typeof o == "function" ? o : i;
          var c = o ? o(t, r) : i;
          return c === i ? Si(t, r, i, o) : !!c;
        }
        function cu(t) {
          if (!Be(t)) return !1;
          var r = mt(t);
          return r == _ || r == _i || typeof t.message == "string" && typeof t.name == "string" && !Di(t);
        }
        function Gb(t) {
          return typeof t == "number" && wa(t);
        }
        function Un(t) {
          if (!We(t)) return !1;
          var r = mt(t);
          return r == E || r == C || r == ms || r == W;
        }
        function kf(t) {
          return typeof t == "number" && t == ue(t);
        }
        function io(t) {
          return typeof t == "number" && t > -1 && t % 1 == 0 && t <= Gt;
        }
        function We(t) {
          var r = typeof t;
          return t != null && (r == "object" || r == "function");
        }
        function Be(t) {
          return t != null && typeof t == "object";
        }
        var Kf = ra ? Lt(ra) : qv;
        function jb(t, r) {
          return t === r || Vl(t, r, Ql(r));
        }
        function zb(t, r, o) {
          return o = typeof o == "function" ? o : i, Vl(t, r, Ql(r), o);
        }
        function Yb(t) {
          return Gf(t) && t != +t;
        }
        function qb(t) {
          if (Im(t)) throw new se(a);
          return La(t);
        }
        function Jb(t) {
          return t === null;
        }
        function Zb(t) {
          return t == null;
        }
        function Gf(t) {
          return typeof t == "number" || Be(t) && mt(t) == D;
        }
        function Di(t) {
          if (!Be(t) || mt(t) != F) return !1;
          var r = Ds(t);
          if (r === null) return !0;
          var o = we.call(r, "constructor") && r.constructor;
          return typeof o == "function" && o instanceof o && Cs.call(o) == z_;
        }
        var au = ia ? Lt(ia) : Jv;
        function Xb(t) {
          return kf(t) && t >= -Gt && t <= Gt;
        }
        var jf = sa ? Lt(sa) : Zv;
        function so(t) {
          return typeof t == "string" || !le(t) && Be(t) && mt(t) == H;
        }
        function $t(t) {
          return typeof t == "symbol" || Be(t) && mt(t) == q;
        }
        var ei = oa ? Lt(oa) : Xv;
        function Qb(t) {
          return t === i;
        }
        function eE(t) {
          return Be(t) && ft(t) == fe;
        }
        function tE(t) {
          return Be(t) && mt(t) == be;
        }
        var nE = qs(Fl), rE = qs(function(t, r) {
          return t <= r;
        });
        function zf(t) {
          if (!t) return [];
          if (St(t)) return so(t) ? ln(t) : Ot(t);
          if (mi && t[mi]) return V_(t[mi]());
          var r = ft(t);
          return (r == V ? Ol : r == k ? Ns : ti)(t);
        }
        function Wn(t) {
          return t ? (t = en(t), t === _t || t === -1 / 0 ? (t < 0 ? -1 : 1) * gr : t === t ? t : 0) : t === 0 ? t : 0;
        }
        function ue(t) {
          var r = Wn(t), o = r % 1;
          return r === r ? o ? r - o : r : 0;
        }
        function Yf(t) {
          return t ? br(ue(t), 0, Ge) : 0;
        }
        function en(t) {
          if (typeof t == "number") return t;
          if ($t(t)) return on;
          if (We(t)) {
            var r = typeof t.valueOf == "function" ? t.valueOf() : t;
            t = We(r) ? r + "" : r;
          }
          if (typeof t != "string") return t === 0 ? t : +t;
          t = pa(t);
          var o = Hg.test(t);
          return o || Kg.test(t) ? y_(t.slice(2), o ? 2 : 8) : Bg.test(t) ? on : +t;
        }
        function qf(t) {
          return wn(t, Ct(t));
        }
        function iE(t) {
          return t ? br(ue(t), -Gt, Gt) : t === 0 ? t : 0;
        }
        function xe(t) {
          return t == null ? "" : Vt(t);
        }
        var sE = Zr(function(t, r) {
          if (Mi(r) || St(r)) {
            wn(r, rt(r), t);
            return;
          }
          for (var o in r) we.call(r, o) && xi(t, o, r[o]);
        }), Jf = Zr(function(t, r) {
          wn(r, Ct(r), t);
        }), Zf = Zr(function(t, r, o, c) {
          wn(r, Ct(r), t, c);
        }), fu = Zr(function(t, r, o, c) {
          wn(r, rt(r), t, c);
        }), oE = $n(Dl);
        function lE(t, r) {
          var o = Jr(t);
          return r == null ? o : Ca(o, r);
        }
        var uE = ae(function(t, r) {
          t = Ce(t);
          var o = -1, c = r.length, d = c > 2 ? r[2] : i;
          for (d && yt(r[0], r[1], d) && (c = 1); ++o < c; ) for (var g = r[o], y = Ct(g), w = -1, N = y.length; ++w < N; ) {
            var R = y[w], T = t[R];
            (T === i || an(T, zr[R]) && !we.call(t, R)) && (t[R] = g[R]);
          }
          return t;
        }), cE = ae(function(t) {
          return t.push(i, df), Rt(Xf, i, t);
        });
        function aE(t, r) {
          return ua(t, te(r, 3), En);
        }
        function fE(t, r) {
          return ua(t, te(r, 3), Rl);
        }
        function pE(t, r) {
          return t == null ? t : Il(t, te(r, 3), Ct);
        }
        function dE(t, r) {
          return t == null ? t : Ia(t, te(r, 3), Ct);
        }
        function hE(t, r) {
          return t && En(t, te(r, 3));
        }
        function gE(t, r) {
          return t && Rl(t, te(r, 3));
        }
        function _E(t) {
          return t == null ? [] : Bs(t, rt(t));
        }
        function vE(t) {
          return t == null ? [] : Bs(t, Ct(t));
        }
        function pu(t, r, o) {
          var c = t == null ? i : Er(t, r);
          return c === i ? o : c;
        }
        function mE(t, r) {
          return t != null && _f(t, r, Hv);
        }
        function du(t, r) {
          return t != null && _f(t, r, kv);
        }
        var yE = uf(function(t, r, o) {
          r != null && typeof r.toString != "function" && (r = As.call(r)), t[r] = o;
        }, gu(At)), bE = uf(function(t, r, o) {
          r != null && typeof r.toString != "function" && (r = As.call(r)), we.call(t, r) ? t[r].push(o) : t[r] = [ o ];
        }, te), EE = ae(Oi);
        function rt(t) {
          return St(t) ? Oa(t) : $l(t);
        }
        function Ct(t) {
          return St(t) ? Oa(t, !0) : Qv(t);
        }
        function wE(t, r) {
          var o = {};
          return r = te(r, 3), En(t, function(c, d, g) {
            bn(o, r(c, d, g), c);
          }), o;
        }
        function xE(t, r) {
          var o = {};
          return r = te(r, 3), En(t, function(c, d, g) {
            bn(o, d, r(c, d, g));
          }), o;
        }
        var NE = Zr(function(t, r, o) {
          Hs(t, r, o);
        }), Xf = Zr(function(t, r, o, c) {
          Hs(t, r, o, c);
        }), OE = $n(function(t, r) {
          var o = {};
          if (t == null) return o;
          var c = !1;
          r = Le(r, function(g) {
            return g = or(g, t), c || (c = g.length > 1), g;
          }), wn(t, Zl(t), o), c && (o = Zt(o, 7, bm));
          for (var d = r.length; d--; ) kl(o, r[d]);
          return o;
        });
        function SE(t, r) {
          return Qf(t, ro(te(r)));
        }
        var CE = $n(function(t, r) {
          return t == null ? {} : tm(t, r);
        });
        function Qf(t, r) {
          if (t == null) return {};
          var o = Le(Zl(t), function(c) {
            return [ c ];
          });
          return r = te(r), Ha(t, o, function(c, d) {
            return r(c, d[0]);
          });
        }
        function AE(t, r, o) {
          r = or(r, t);
          var c = -1, d = r.length;
          for (d || (d = 1, t = i); ++c < d; ) {
            var g = t == null ? i : t[cn(r[c])];
            g === i && (c = d, g = o), t = Un(g) ? g.call(t) : g;
          }
          return t;
        }
        function ME(t, r, o) {
          return t == null ? t : Ci(t, r, o);
        }
        function TE(t, r, o, c) {
          return c = typeof c == "function" ? c : i, t == null ? t : Ci(t, r, o, c);
        }
        var ep = ff(rt), tp = ff(Ct);
        function DE(t, r, o) {
          var c = le(t), d = c || ur(t) || ei(t);
          if (r = te(r, 4), o == null) {
            var g = t && t.constructor;
            d ? o = c ? new g : [] : We(t) ? o = Un(g) ? Jr(Ds(t)) : {} : o = {};
          }
          return (d ? Pt : En)(t, function(y, w, N) {
            return r(o, y, w, N);
          }), o;
        }
        function IE(t, r) {
          return t == null ? !0 : kl(t, r);
        }
        function RE(t, r, o) {
          return t == null ? t : za(t, r, jl(o));
        }
        function PE(t, r, o, c) {
          return c = typeof c == "function" ? c : i, t == null ? t : za(t, r, jl(o), c);
        }
        function ti(t) {
          return t == null ? [] : Nl(t, rt(t));
        }
        function LE(t) {
          return t == null ? [] : Nl(t, Ct(t));
        }
        function VE(t, r, o) {
          return o === i && (o = r, r = i), o !== i && (o = en(o), o = o === o ? o : 0), r !== i && (r = en(r), 
          r = r === r ? r : 0), br(en(t), r, o);
        }
        function $E(t, r, o) {
          return r = Wn(r), o === i ? (o = r, r = 0) : o = Wn(o), t = en(t), Kv(t, r, o);
        }
        function FE(t, r, o) {
          if (o && typeof o != "boolean" && yt(t, r, o) && (r = o = i), o === i && (typeof r == "boolean" ? (o = r, 
          r = i) : typeof t == "boolean" && (o = t, t = i)), t === i && r === i ? (t = 0, 
          r = 1) : (t = Wn(t), r === i ? (r = t, t = 0) : r = Wn(r)), t > r) {
            var c = t;
            t = r, r = c;
          }
          if (o || t % 1 || r % 1) {
            var d = xa();
            return at(t + d * (r - t + m_("1e-" + ((d + "").length - 1))), r);
          }
          return Wl(t, r);
        }
        var UE = Xr(function(t, r, o) {
          return r = r.toLowerCase(), t + (o ? np(r) : r);
        });
        function np(t) {
          return hu(xe(t).toLowerCase());
        }
        function rp(t) {
          return t = xe(t), t && t.replace(jg, D_).replace(u_, "");
        }
        function WE(t, r, o) {
          t = xe(t), r = Vt(r);
          var c = t.length;
          o = o === i ? c : br(ue(o), 0, c);
          var d = o;
          return o -= r.length, o >= 0 && t.slice(o, d) == r;
        }
        function BE(t) {
          return t = xe(t), t && Cg.test(t) ? t.replace(Dc, I_) : t;
        }
        function HE(t) {
          return t = xe(t), t && Rg.test(t) ? t.replace(ul, "\\$&") : t;
        }
        var kE = Xr(function(t, r, o) {
          return t + (o ? "-" : "") + r.toLowerCase();
        }), KE = Xr(function(t, r, o) {
          return t + (o ? " " : "") + r.toLowerCase();
        }), GE = sf("toLowerCase");
        function jE(t, r, o) {
          t = xe(t), r = ue(r);
          var c = r ? jr(t) : 0;
          if (!r || c >= r) return t;
          var d = (r - c) / 2;
          return Ys(Ls(d), o) + t + Ys(Ps(d), o);
        }
        function zE(t, r, o) {
          t = xe(t), r = ue(r);
          var c = r ? jr(t) : 0;
          return r && c < r ? t + Ys(r - c, o) : t;
        }
        function YE(t, r, o) {
          t = xe(t), r = ue(r);
          var c = r ? jr(t) : 0;
          return r && c < r ? Ys(r - c, o) + t : t;
        }
        function qE(t, r, o) {
          return o || r == null ? r = 0 : r && (r = +r), rv(xe(t).replace(cl, ""), r || 0);
        }
        function JE(t, r, o) {
          return (o ? yt(t, r, o) : r === i) ? r = 1 : r = ue(r), Bl(xe(t), r);
        }
        function ZE() {
          var t = arguments, r = xe(t[0]);
          return t.length < 3 ? r : r.replace(t[1], t[2]);
        }
        var XE = Xr(function(t, r, o) {
          return t + (o ? "_" : "") + r.toLowerCase();
        });
        function QE(t, r, o) {
          return o && typeof o != "number" && yt(t, r, o) && (r = o = i), o = o === i ? Ge : o >>> 0, 
          o ? (t = xe(t), t && (typeof r == "string" || r != null && !au(r)) && (r = Vt(r), 
          !r && Gr(t)) ? lr(ln(t), 0, o) : t.split(r, o)) : [];
        }
        var e0 = Xr(function(t, r, o) {
          return t + (o ? " " : "") + hu(r);
        });
        function t0(t, r, o) {
          return t = xe(t), o = o == null ? 0 : br(ue(o), 0, t.length), r = Vt(r), t.slice(o, o + r.length) == r;
        }
        function n0(t, r, o) {
          var c = h.templateSettings;
          o && yt(t, r, o) && (r = i), t = xe(t), r = fu({}, r, c, pf);
          var d = fu({}, r.imports, c.imports, pf), g = rt(d), y = Nl(d, g);
          Pt(g, function(ee) {
            if (Rc.test(ee)) throw new se(v);
          });
          var w, N, R = 0, T = r.interpolate || ys, $ = "__p += '", G = Sl((r.escape || ys).source + "|" + T.source + "|" + (T === Ic ? Wg : ys).source + "|" + (r.evaluate || ys).source + "|$", "g"), Y = "//# sourceURL=" + (we.call(r, "sourceURL") ? (r.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++d_ + "]") + `\n`;
          t.replace(G, function(ee, Ae, me, bt, xn, cr) {
            return me || (me = bt), $ += t.slice(R, cr).replace(zg, R_), Ae && (w = !0, $ += `' +\n__e(` + Ae + `) +\n'`), 
            xn && (N = !0, $ += `';\n` + xn + `;\n__p += '`), me && ($ += `' +\n((__t = (` + me + `)) == null ? '' : __t) +\n'`), 
            R = cr + ee.length, ee;
          }), $ += `';\n`;
          var Q = we.call(r, "variable") && r.variable;
          if (!Q) $ = `with (obj) {\n` + $ + `\n}\n`; else if (Rc.test(Q)) throw new se(p);
          $ = (N ? $.replace(xg, "") : $).replace(Ng, "$1").replace(Og, "$1;"), $ = "function(" + (Q || "obj") + `) {\n` + (Q ? "" : `obj || (obj = {});\n`) + "var __t, __p = ''" + (w ? ", __e = _.escape" : "") + (N ? `, __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n` : `;\n`) + $ + `return __p\n}`;
          var oe = sp(function() {
            return Ee(g, Y + "return " + $).apply(i, y);
          });
          if (oe.source = $, cu(oe)) throw oe;
          return oe;
        }
        function r0(t) {
          return xe(t).toLowerCase();
        }
        function i0(t) {
          return xe(t).toUpperCase();
        }
        function s0(t, r, o) {
          if (t = xe(t), t && (o || r === i)) return pa(t);
          if (!t || !(r = Vt(r))) return t;
          var c = ln(t), d = ln(r);
          return lr(c, da(c, d), ha(c, d) + 1).join("");
        }
        function o0(t, r, o) {
          if (t = xe(t), t && (o || r === i)) return t.slice(0, _a(t) + 1);
          if (!t || !(r = Vt(r))) return t;
          var c = ln(t);
          return lr(c, 0, ha(c, ln(r)) + 1).join("");
        }
        function l0(t, r, o) {
          if (t = xe(t), t && (o || r === i)) return t.replace(cl, "");
          if (!t || !(r = Vt(r))) return t;
          var c = ln(t);
          return lr(c, da(c, ln(r))).join("");
        }
        function u0(t, r) {
          var o = It, c = Ur;
          if (We(r)) {
            var d = "separator" in r ? r.separator : d;
            o = "length" in r ? ue(r.length) : o, c = "omission" in r ? Vt(r.omission) : c;
          }
          t = xe(t);
          var g = t.length;
          if (Gr(t)) {
            var y = ln(t);
            g = y.length;
          }
          if (o >= g) return t;
          var w = o - jr(c);
          if (w < 1) return c;
          var N = y ? lr(y, 0, w).join("") : t.slice(0, w);
          if (d === i) return N + c;
          if (y && (w += N.length - w), au(d)) {
            if (t.slice(w).search(d)) {
              var R, T = N;
              for (d.global || (d = Sl(d.source, xe(Pc.exec(d)) + "g")), d.lastIndex = 0; R = d.exec(T); ) var $ = R.index;
              N = N.slice(0, $ === i ? w : $);
            }
          } else if (t.indexOf(Vt(d), w) != w) {
            var G = N.lastIndexOf(d);
            G > -1 && (N = N.slice(0, G));
          }
          return N + c;
        }
        function c0(t) {
          return t = xe(t), t && Sg.test(t) ? t.replace(Tc, W_) : t;
        }
        var a0 = Xr(function(t, r, o) {
          return t + (o ? " " : "") + r.toUpperCase();
        }), hu = sf("toUpperCase");
        function ip(t, r, o) {
          return t = xe(t), r = o ? i : r, r === i ? L_(t) ? k_(t) : S_(t) : t.match(r) || [];
        }
        var sp = ae(function(t, r) {
          try {
            return Rt(t, i, r);
          } catch (o) {
            return cu(o) ? o : new se(o);
          }
        }), f0 = $n(function(t, r) {
          return Pt(r, function(o) {
            o = cn(o), bn(t, o, lu(t[o], t));
          }), t;
        });
        function p0(t) {
          var r = t == null ? 0 : t.length, o = te();
          return t = r ? Le(t, function(c) {
            if (typeof c[1] != "function") throw new qt(f);
            return [ o(c[0]), c[1] ];
          }) : [], ae(function(c) {
            for (var d = -1; ++d < r; ) {
              var g = t[d];
              if (Rt(g[0], this, c)) return Rt(g[1], this, c);
            }
          });
        }
        function d0(t) {
          return Uv(Zt(t, A));
        }
        function gu(t) {
          return function() {
            return t;
          };
        }
        function h0(t, r) {
          return t == null || t !== t ? r : t;
        }
        var g0 = lf(), _0 = lf(!0);
        function At(t) {
          return t;
        }
        function _u(t) {
          return Va(typeof t == "function" ? t : Zt(t, A));
        }
        function v0(t) {
          return Fa(Zt(t, A));
        }
        function m0(t, r) {
          return Ua(t, Zt(r, A));
        }
        var y0 = ae(function(t, r) {
          return function(o) {
            return Oi(o, t, r);
          };
        }), b0 = ae(function(t, r) {
          return function(o) {
            return Oi(t, o, r);
          };
        });
        function vu(t, r, o) {
          var c = rt(r), d = Bs(r, c);
          o == null && !(We(r) && (d.length || !c.length)) && (o = r, r = t, t = this, d = Bs(r, rt(r)));
          var g = !(We(o) && "chain" in o) || !!o.chain, y = Un(t);
          return Pt(d, function(w) {
            var N = r[w];
            t[w] = N, y && (t.prototype[w] = function() {
              var R = this.__chain__;
              if (g || R) {
                var T = t(this.__wrapped__);
                return (T.__actions__ = Ot(this.__actions__)).push({
                  func: N,
                  args: arguments,
                  thisArg: t
                }), T.__chain__ = R, T;
              }
              return N.apply(t, er([ this.value() ], arguments));
            });
          }), t;
        }
        function E0() {
          return nt._ === this && (nt._ = Y_), this;
        }
        function mu() {}
        function w0(t) {
          return t = ue(t), ae(function(r) {
            return Wa(r, t);
          });
        }
        var x0 = Yl(Le), N0 = Yl(la), O0 = Yl(yl);
        function op(t) {
          return tu(t) ? bl(cn(t)) : nm(t);
        }
        function S0(t) {
          return function(r) {
            return t == null ? i : Er(t, r);
          };
        }
        var C0 = cf(), A0 = cf(!0);
        function yu() {
          return [];
        }
        function bu() {
          return !1;
        }
        function M0() {
          return {};
        }
        function T0() {
          return "";
        }
        function D0() {
          return !0;
        }
        function I0(t, r) {
          if (t = ue(t), t < 1 || t > Gt) return [];
          var o = Ge, c = at(t, Ge);
          r = te(r), t -= Ge;
          for (var d = xl(c, r); ++o < t; ) r(o);
          return d;
        }
        function R0(t) {
          return le(t) ? Le(t, cn) : $t(t) ? [ t ] : Ot(Of(xe(t)));
        }
        function P0(t) {
          var r = ++j_;
          return xe(t) + r;
        }
        var L0 = zs(function(t, r) {
          return t + r;
        }, 0), V0 = ql("ceil"), $0 = zs(function(t, r) {
          return t / r;
        }, 1), F0 = ql("floor");
        function U0(t) {
          return t && t.length ? Ws(t, At, Pl) : i;
        }
        function W0(t, r) {
          return t && t.length ? Ws(t, te(r, 2), Pl) : i;
        }
        function B0(t) {
          return aa(t, At);
        }
        function H0(t, r) {
          return aa(t, te(r, 2));
        }
        function k0(t) {
          return t && t.length ? Ws(t, At, Fl) : i;
        }
        function K0(t, r) {
          return t && t.length ? Ws(t, te(r, 2), Fl) : i;
        }
        var G0 = zs(function(t, r) {
          return t * r;
        }, 1), j0 = ql("round"), z0 = zs(function(t, r) {
          return t - r;
        }, 0);
        function Y0(t) {
          return t && t.length ? wl(t, At) : 0;
        }
        function q0(t, r) {
          return t && t.length ? wl(t, te(r, 2)) : 0;
        }
        return h.after = mb, h.ary = Vf, h.assign = sE, h.assignIn = Jf, h.assignInWith = Zf, 
        h.assignWith = fu, h.at = oE, h.before = $f, h.bind = lu, h.bindAll = f0, h.bindKey = Ff, 
        h.castArray = Tb, h.chain = Rf, h.chunk = Um, h.compact = Wm, h.concat = Bm, h.cond = p0, 
        h.conforms = d0, h.constant = gu, h.countBy = qy, h.create = lE, h.curry = Uf, h.curryRight = Wf, 
        h.debounce = Bf, h.defaults = uE, h.defaultsDeep = cE, h.defer = yb, h.delay = bb, 
        h.difference = Hm, h.differenceBy = km, h.differenceWith = Km, h.drop = Gm, h.dropRight = jm, 
        h.dropRightWhile = zm, h.dropWhile = Ym, h.fill = qm, h.filter = Zy, h.flatMap = eb, 
        h.flatMapDeep = tb, h.flatMapDepth = nb, h.flatten = Mf, h.flattenDeep = Jm, h.flattenDepth = Zm, 
        h.flip = Eb, h.flow = g0, h.flowRight = _0, h.fromPairs = Xm, h.functions = _E, 
        h.functionsIn = vE, h.groupBy = rb, h.initial = ey, h.intersection = ty, h.intersectionBy = ny, 
        h.intersectionWith = ry, h.invert = yE, h.invertBy = bE, h.invokeMap = sb, h.iteratee = _u, 
        h.keyBy = ob, h.keys = rt, h.keysIn = Ct, h.map = eo, h.mapKeys = wE, h.mapValues = xE, 
        h.matches = v0, h.matchesProperty = m0, h.memoize = no, h.merge = NE, h.mergeWith = Xf, 
        h.method = y0, h.methodOf = b0, h.mixin = vu, h.negate = ro, h.nthArg = w0, h.omit = OE, 
        h.omitBy = SE, h.once = wb, h.orderBy = lb, h.over = x0, h.overArgs = xb, h.overEvery = N0, 
        h.overSome = O0, h.partial = uu, h.partialRight = Hf, h.partition = ub, h.pick = CE, 
        h.pickBy = Qf, h.property = op, h.propertyOf = S0, h.pull = ly, h.pullAll = Df, 
        h.pullAllBy = uy, h.pullAllWith = cy, h.pullAt = ay, h.range = C0, h.rangeRight = A0, 
        h.rearg = Nb, h.reject = fb, h.remove = fy, h.rest = Ob, h.reverse = su, h.sampleSize = db, 
        h.set = ME, h.setWith = TE, h.shuffle = hb, h.slice = py, h.sortBy = vb, h.sortedUniq = yy, 
        h.sortedUniqBy = by, h.split = QE, h.spread = Sb, h.tail = Ey, h.take = wy, h.takeRight = xy, 
        h.takeRightWhile = Ny, h.takeWhile = Oy, h.tap = Wy, h.throttle = Cb, h.thru = Qs, 
        h.toArray = zf, h.toPairs = ep, h.toPairsIn = tp, h.toPath = R0, h.toPlainObject = qf, 
        h.transform = DE, h.unary = Ab, h.union = Sy, h.unionBy = Cy, h.unionWith = Ay, 
        h.uniq = My, h.uniqBy = Ty, h.uniqWith = Dy, h.unset = IE, h.unzip = ou, h.unzipWith = If, 
        h.update = RE, h.updateWith = PE, h.values = ti, h.valuesIn = LE, h.without = Iy, 
        h.words = ip, h.wrap = Mb, h.xor = Ry, h.xorBy = Py, h.xorWith = Ly, h.zip = Vy, 
        h.zipObject = $y, h.zipObjectDeep = Fy, h.zipWith = Uy, h.entries = ep, h.entriesIn = tp, 
        h.extend = Jf, h.extendWith = Zf, vu(h, h), h.add = L0, h.attempt = sp, h.camelCase = UE, 
        h.capitalize = np, h.ceil = V0, h.clamp = VE, h.clone = Db, h.cloneDeep = Rb, h.cloneDeepWith = Pb, 
        h.cloneWith = Ib, h.conformsTo = Lb, h.deburr = rp, h.defaultTo = h0, h.divide = $0, 
        h.endsWith = WE, h.eq = an, h.escape = BE, h.escapeRegExp = HE, h.every = Jy, h.find = Xy, 
        h.findIndex = Cf, h.findKey = aE, h.findLast = Qy, h.findLastIndex = Af, h.findLastKey = fE, 
        h.floor = F0, h.forEach = Pf, h.forEachRight = Lf, h.forIn = pE, h.forInRight = dE, 
        h.forOwn = hE, h.forOwnRight = gE, h.get = pu, h.gt = Vb, h.gte = $b, h.has = mE, 
        h.hasIn = du, h.head = Tf, h.identity = At, h.includes = ib, h.indexOf = Qm, h.inRange = $E, 
        h.invoke = EE, h.isArguments = Nr, h.isArray = le, h.isArrayBuffer = Fb, h.isArrayLike = St, 
        h.isArrayLikeObject = He, h.isBoolean = Ub, h.isBuffer = ur, h.isDate = Wb, h.isElement = Bb, 
        h.isEmpty = Hb, h.isEqual = kb, h.isEqualWith = Kb, h.isError = cu, h.isFinite = Gb, 
        h.isFunction = Un, h.isInteger = kf, h.isLength = io, h.isMap = Kf, h.isMatch = jb, 
        h.isMatchWith = zb, h.isNaN = Yb, h.isNative = qb, h.isNil = Zb, h.isNull = Jb, 
        h.isNumber = Gf, h.isObject = We, h.isObjectLike = Be, h.isPlainObject = Di, h.isRegExp = au, 
        h.isSafeInteger = Xb, h.isSet = jf, h.isString = so, h.isSymbol = $t, h.isTypedArray = ei, 
        h.isUndefined = Qb, h.isWeakMap = eE, h.isWeakSet = tE, h.join = iy, h.kebabCase = kE, 
        h.last = Qt, h.lastIndexOf = sy, h.lowerCase = KE, h.lowerFirst = GE, h.lt = nE, 
        h.lte = rE, h.max = U0, h.maxBy = W0, h.mean = B0, h.meanBy = H0, h.min = k0, h.minBy = K0, 
        h.stubArray = yu, h.stubFalse = bu, h.stubObject = M0, h.stubString = T0, h.stubTrue = D0, 
        h.multiply = G0, h.nth = oy, h.noConflict = E0, h.noop = mu, h.now = to, h.pad = jE, 
        h.padEnd = zE, h.padStart = YE, h.parseInt = qE, h.random = FE, h.reduce = cb, h.reduceRight = ab, 
        h.repeat = JE, h.replace = ZE, h.result = AE, h.round = j0, h.runInContext = x, 
        h.sample = pb, h.size = gb, h.snakeCase = XE, h.some = _b, h.sortedIndex = dy, h.sortedIndexBy = hy, 
        h.sortedIndexOf = gy, h.sortedLastIndex = _y, h.sortedLastIndexBy = vy, h.sortedLastIndexOf = my, 
        h.startCase = e0, h.startsWith = t0, h.subtract = z0, h.sum = Y0, h.sumBy = q0, 
        h.template = n0, h.times = I0, h.toFinite = Wn, h.toInteger = ue, h.toLength = Yf, 
        h.toLower = r0, h.toNumber = en, h.toSafeInteger = iE, h.toString = xe, h.toUpper = i0, 
        h.trim = s0, h.trimEnd = o0, h.trimStart = l0, h.truncate = u0, h.unescape = c0, 
        h.uniqueId = P0, h.upperCase = a0, h.upperFirst = hu, h.each = Pf, h.eachRight = Lf, 
        h.first = Tf, vu(h, function() {
          var t = {};
          return En(h, function(r, o) {
            we.call(h.prototype, o) || (t[o] = r);
          }), t;
        }(), {
          chain: !1
        }), h.VERSION = l, Pt([ "bind", "bindKey", "curry", "curryRight", "partial", "partialRight" ], function(t) {
          h[t].placeholder = h;
        }), Pt([ "drop", "take" ], function(t, r) {
          ge.prototype[t] = function(o) {
            o = o === i ? 1 : Je(ue(o), 0);
            var c = this.__filtered__ && !r ? new ge(this) : this.clone();
            return c.__filtered__ ? c.__takeCount__ = at(o, c.__takeCount__) : c.__views__.push({
              size: at(o, Ge),
              type: t + (c.__dir__ < 0 ? "Right" : "")
            }), c;
          }, ge.prototype[t + "Right"] = function(o) {
            return this.reverse()[t](o).reverse();
          };
        }), Pt([ "filter", "map", "takeWhile" ], function(t, r) {
          var o = r + 1, c = o == st || o == de;
          ge.prototype[t] = function(d) {
            var g = this.clone();
            return g.__iteratees__.push({
              iteratee: te(d, 3),
              type: o
            }), g.__filtered__ = g.__filtered__ || c, g;
          };
        }), Pt([ "head", "last" ], function(t, r) {
          var o = "take" + (r ? "Right" : "");
          ge.prototype[t] = function() {
            return this[o](1).value()[0];
          };
        }), Pt([ "initial", "tail" ], function(t, r) {
          var o = "drop" + (r ? "" : "Right");
          ge.prototype[t] = function() {
            return this.__filtered__ ? new ge(this) : this[o](1);
          };
        }), ge.prototype.compact = function() {
          return this.filter(At);
        }, ge.prototype.find = function(t) {
          return this.filter(t).head();
        }, ge.prototype.findLast = function(t) {
          return this.reverse().find(t);
        }, ge.prototype.invokeMap = ae(function(t, r) {
          return typeof t == "function" ? new ge(this) : this.map(function(o) {
            return Oi(o, t, r);
          });
        }), ge.prototype.reject = function(t) {
          return this.filter(ro(te(t)));
        }, ge.prototype.slice = function(t, r) {
          t = ue(t);
          var o = this;
          return o.__filtered__ && (t > 0 || r < 0) ? new ge(o) : (t < 0 ? o = o.takeRight(-t) : t && (o = o.drop(t)), 
          r !== i && (r = ue(r), o = r < 0 ? o.dropRight(-r) : o.take(r - t)), o);
        }, ge.prototype.takeRightWhile = function(t) {
          return this.reverse().takeWhile(t).reverse();
        }, ge.prototype.toArray = function() {
          return this.take(Ge);
        }, En(ge.prototype, function(t, r) {
          var o = /^(?:filter|find|map|reject)|While$/.test(r), c = /^(?:head|last)$/.test(r), d = h[c ? "take" + (r == "last" ? "Right" : "") : r], g = c || /^find/.test(r);
          d && (h.prototype[r] = function() {
            var y = this.__wrapped__, w = c ? [ 1 ] : arguments, N = y instanceof ge, R = w[0], T = N || le(y), $ = function(Ae) {
              var me = d.apply(h, er([ Ae ], w));
              return c && G ? me[0] : me;
            };
            T && o && typeof R == "function" && R.length != 1 && (N = T = !1);
            var G = this.__chain__, Y = !!this.__actions__.length, Q = g && !G, oe = N && !Y;
            if (!g && T) {
              y = oe ? y : new ge(this);
              var ee = t.apply(y, w);
              return ee.__actions__.push({
                func: Qs,
                args: [ $ ],
                thisArg: i
              }), new Jt(ee, G);
            }
            return Q && oe ? t.apply(this, w) : (ee = this.thru($), Q ? c ? ee.value()[0] : ee.value() : ee);
          });
        }), Pt([ "pop", "push", "shift", "sort", "splice", "unshift" ], function(t) {
          var r = Os[t], o = /^(?:push|sort|unshift)$/.test(t) ? "tap" : "thru", c = /^(?:pop|shift)$/.test(t);
          h.prototype[t] = function() {
            var d = arguments;
            if (c && !this.__chain__) {
              var g = this.value();
              return r.apply(le(g) ? g : [], d);
            }
            return this[o](function(y) {
              return r.apply(le(y) ? y : [], d);
            });
          };
        }), En(ge.prototype, function(t, r) {
          var o = h[r];
          if (o) {
            var c = o.name + "";
            we.call(qr, c) || (qr[c] = []), qr[c].push({
              name: r,
              func: o
            });
          }
        }), qr[js(i, ie).name] = [ {
          name: "wrapper",
          func: i
        } ], ge.prototype.clone = av, ge.prototype.reverse = fv, ge.prototype.value = pv, 
        h.prototype.at = By, h.prototype.chain = Hy, h.prototype.commit = ky, h.prototype.next = Ky, 
        h.prototype.plant = jy, h.prototype.reverse = zy, h.prototype.toJSON = h.prototype.valueOf = h.prototype.value = Yy, 
        h.prototype.first = h.prototype.head, mi && (h.prototype[mi] = Gy), h;
      }();
      typeof define == "function" && typeof define.amd == "object" && define.amd ? (nt._ = nr, 
      define(function() {
        return nr;
      })) : _r ? ((_r.exports = nr)._ = nr, gl._ = nr) : nt._ = nr;
    }).call(s);
  }), ed = dO();
  function hO() {
    const e = qh().pluginRouter;
    if (!e) throw new Error("Plugin router bridge (pod-router) is unavailable on CiderApp.pluginRouter");
    return e;
  }
  function qh() {
    return window.CiderApp;
  }
  function gO() {
    return typeof window.__VUE_HMR_RUNTIME__ == "object";
  }
  function _O(e) {
    const n = () => e;
    function s(a) {
      return `${n()?.ce_prefix ?? e.identifier}-${a}`;
    }
    function i(a) {
      const f = {
        ...a
      }, p = qh().config.getRef(), {identifier: v} = n();
      p.plugins || (p.plugins = {}), p.plugins[v] || (p.plugins[v] = {});
      const m = p.plugins[v];
      p.plugins[v] = (0, ed.merge)(f, m);
      const b = Lw((0, ed.clone)(p.plugins[v]));
      return yo(() => b, O => {
        p.plugins[v] = O;
      }, {
        deep: !0
      }), b;
    }
    async function l(a) {
      const f = s(a.name);
      return await hO().push(`/ugc/plugins/ce/${f}`);
    }
    function u(a) {
      const f = a.replace(/^\//, "");
      return gO() ? `http://localhost:3058/${f}` : `${window.location.origin}/plugins/${e.identifier}/${f}`;
    }
    return {
      customElementName: s,
      goToPage: l,
      useCPlugin: n,
      setupConfig: i,
      getBundledAssetURL: u,
      plugin: {
        ...e,
        pluginKitVersion: 4
      }
    };
  }
  var A1 = __PLUGINSYS__.ExternalMessages;
  function Ft() {
    const e = globalThis?.__PLUGINSYS__?.Stores?.appleMusicStore;
    if (!e) throw new Error("Plugin AppleMusic is unavailable: __PLUGINSYS__.Stores.appleMusicStore was not initialized by Cider host.");
    return e;
  }
  function vO(e) {
    return e === "none" || e === "one" || e === "all" ? e : e === 1 ? "one" : e === 2 ? "all" : "none";
  }
  function mO(e) {
    return e === "one" ? 1 : e === "all" ? 2 : 0;
  }
  function yO(e, n) {
    const s = `${e}`.trim().toLowerCase();
    return `https://music.apple.com/us/${s.endsWith("s") ? s : `${s}s`}/_/` + encodeURIComponent(n);
  }
  var Jh = class {
    static get shuffleMode() {
      return Ft().shuffleMode;
    }
    static get repeatMode() {
      return mO(Ft().repeatMode);
    }
    static get nowPlayingItem() {
      return Ft().nowPlayingItem;
    }
    static playPause() {
      return Ft().playpause();
    }
    static play() {
      return Ft().play();
    }
    static pause() {
      return Ft().pause();
    }
    static stop() {
      return Ft().stop();
    }
    static next() {
      return Ft().skipToNext();
    }
    static previous() {
      return Ft().skipToPrevious();
    }
    static setShuffleState(e) {
      const n = Ft(), s = typeof e == "boolean" ? e : typeof e == "number" ? e > 0 : n.shuffleMode === 0;
      return n.setShuffleMode(s);
    }
    static setRepeatState(e) {
      const n = Ft(), s = e === void 0 ? n.repeatMode === "none" ? "one" : n.repeatMode === "one" ? "all" : "none" : vO(e);
      return n.setRepeatMode(s);
    }
    static async playItemById(e) {
      const n = Ft();
      await n.ensurePlayer();
      const s = yO(e.type, e.id);
      return n.playItemByHref(s);
    }
    static playItemByHref(e) {
      return Ft().playItemByHref(e.href);
    }
  }, M1 = window.__PLUGINSYS__.Dialog, T1 = window.__PLUGINSYS__.ContextMenu, D1 = window.__PLUGINSYS__.Composables.useContextMenu, ds = [ {
    id: "lrc-red",
    label: "lrc.red",
    detail: "Apple timings by recording, syllable by syllable",
    wordSynced: !0
  }, {
    id: "bini",
    label: "BiniLyrics",
    detail: "The same Apple timings, matched on the recording itself",
    wordSynced: !0
  }, {
    id: "better-lyrics",
    label: "BetterLyrics",
    detail: "Apple Music timings, word by word",
    wordSynced: !0
  }, {
    id: "better-lyrics-portato",
    label: "BetterLyrics Portato",
    detail: "QQ Music karaoke timings through BetterLyrics",
    wordSynced: !0
  }, {
    id: "paxsenix",
    label: "PaxSenix",
    detail: "Apple Music timings through the original keyless provider",
    wordSynced: !0
  }, {
    id: "paxsenix-spotify",
    label: "PaxSenix: Spotify",
    detail: "Spotify lyrics with PaxSenix fallback; API key required",
    wordSynced: !1
  }, {
    id: "paxsenix-musixmatch",
    label: "PaxSenix: Musixmatch",
    detail: "Musixmatch timings with PaxSenix fallback; API key required",
    wordSynced: !0
  }, {
    id: "lyrics-plus",
    label: "LyricsPlus",
    detail: "Syllable by syllable, on community mirrors",
    wordSynced: !0
  }, {
    id: "unison",
    label: "Unison",
    detail: "Contributed by listeners, so it has what nobody licensed",
    wordSynced: !0
  }, {
    id: "kugou",
    label: "KuGou",
    detail: "Whole lines, strong outside the English catalogue",
    wordSynced: !1
  }, {
    id: "lrclib",
    label: "LRCLIB",
    detail: "Whole lines only, and always up",
    wordSynced: !1
  }, {
    id: "musixmatch",
    label: "Musixmatch",
    detail: "Whole lines, from the biggest lyrics database there is",
    wordSynced: !1
  }, {
    id: "genius",
    label: "Genius",
    detail: "Plain text fallback, massive web catalogue",
    wordSynced: !1
  } ], rc = e => ds.find(n => n.id === e);
  function bO(e) {
    const n = ds.map(i => i.id), s = [ ...new Set(e) ].filter(i => n.includes(i));
    return n.forEach((i, l) => {
      if (s.includes(i)) return;
      const u = n.slice(0, l).reverse().find(a => s.includes(a));
      s.splice(u ? s.indexOf(u) + 1 : 0, 0, i);
    }), s;
  }
  var EO = [ /\s*[([]\s*(feat|ft|featuring|with)\b[^)\]]*[)\]]/gi, /\s+(feat|ft|featuring)\.?\s+.*$/gi, /\s*[([]\s*(official\s*)?(music\s*)?(video|audio|visuali[sz]er|lyrics?\s*video|lyrics?|m\/?v|hd|hq|4k|full\s*song)\s*[)\]]/gi, /\s*[([]\s*official\s*[)\]]/gi ];
  function wO(e) {
    let n = e;
    for (const s of EO) n = n.replace(s, " ");
    return n.replace(/\s+/g, " ").trim().replace(/[,\-–—]+$/, "").trim() || e.trim();
  }
  function xO(e) {
    return e.replace(/ - Topic$/, "").trim() || e.trim();
  }
  var Zh = "cider-lyric-sources:settings", fi = {
    order: ds.map(e => e.id),
    disabled: [ "paxsenix-spotify", "paxsenix-musixmatch" ],
    paxsenixKey: "",
    pinned: ""
  };
  function NO() {
    try {
      const e = JSON.parse(localStorage.getItem(Zh) ?? "{}");
      return {
        ...fi,
        ...e,
        order: bO(e.order ?? fi.order)
      };
    } catch {
      return {
        ...fi
      };
    }
  }
  var Ve = ls(NO());
  function hs() {
    const {order: e, disabled: n, paxsenixKey: s, pinned: i} = Ve;
    localStorage.setItem(Zh, JSON.stringify({
      order: e,
      disabled: n,
      paxsenixKey: s,
      pinned: i
    }));
  }
  function OO(e, n) {
    Ve.disabled = n ? Ve.disabled.filter(s => s !== e) : [ ...new Set([ ...Ve.disabled, e ]) ], 
    hs();
  }
  function SO(e, n) {
    const s = [ ...Ve.order ], i = s.indexOf(e), l = i + n;
    i < 0 || l < 0 || l >= s.length || ([s[i], s[l]] = [ s[l], s[i] ], Ve.order = s, 
    hs());
  }
  function CO() {
    Object.assign(Ve, {
      ...fi,
      order: [ ...fi.order ],
      disabled: [ ...fi.disabled ]
    }), hs();
  }
  function Xh() {
    return Ve.pinned ? [ Ve.pinned ] : Ve.order.filter(e => !Ve.disabled.includes(e));
  }
  var dt = ls({
    track: null,
    sources: {},
    winner: null,
    blocked: [],
    log: []
  });
  function Lu(e) {
    dt.log = [ `${(new Date).toLocaleTimeString()}  ${e}`, ...dt.log ].slice(0, 8);
  }
  var AO = /^[A-Z]{2}[A-Z0-9]{3}\d{7}$/;
  function Qh(e) {
    if (!e) return null;
    const n = e.attributes ?? {}, s = n.playParams ?? e.playParams ?? {}, i = n.name ?? e.title ?? e.name, l = n.artistName ?? e.artistName;
    if (!i || !l) return null;
    const u = String(s.catalogId ?? e.id ?? n.id ?? ""), a = String(n.isrc ?? e.isrc ?? "").replace(/-/g, "").toUpperCase(), f = Number(n.durationInMillis ?? e.durationInMillis ?? 0);
    return {
      videoId: u || `${i}|${l}`,
      appleId: /^\d+$/.test(u) ? u : null,
      isrc: AO.test(a) ? a : null,
      title: i,
      artist: l,
      album: n.albumName ?? e.albumName ?? null,
      durationMs: Number.isFinite(f) ? f : 0
    };
  }
  function MO() {
    try {
      const e = Jh.nowPlayingItem, n = Qh(e);
      return [ ...new Set([ e?.id, n?.appleId, n?.videoId ].filter(s => !!s)) ];
    } catch {
      return [];
    }
  }
  function TO(e) {
    try {
      const n = Qh(Jh.nowPlayingItem);
      return n && (n.appleId === e || n.videoId === e || String(Jh.nowPlayingItem?.id ?? "") === e) ? n : null;
    } catch {
      return null;
    }
  }
  function Ke(e, n, s = {}) {
    return {
      timeMs: e,
      text: n,
      words: [],
      sungUntilMs: null,
      background: null,
      alignment: "start",
      ...s
    };
  }
  var eg = e => e.text.length === 0, DO = e => e.words.length > 0 || e.sungUntilMs !== null;
  function tg(e) {
    const n = e.words.at(-1)?.endMs ?? e.sungUntilMs ?? e.timeMs;
    return Math.max(n, e.background ? tg(e.background) : n);
  }
  function ng(e, n) {
    const s = e.filter(i => i.endChar > i.startChar && i.startChar < n).sort((i, l) => i.startChar - l.startChar);
    return s.length < 2 ? [] : s.map((i, l) => ({
      startMs: i.startMs,
      endMs: Math.max(i.startMs, i.endMs),
      startChar: l === 0 ? 0 : i.startChar,
      endChar: s[l + 1]?.startChar ?? n
    }));
  }
  var td = /[㐀-鿿぀-ヿ　-〿＀-￯฀-๿]/, nd = e => e !== void 0 && /\s/.test(e);
  function Fr(e, n = !1) {
    const s = n || e.some(v => /\s/.test(v.raw)), i = [];
    let l = "", u = [], a = 0, f = 0;
    const p = () => {
      l && i.push({
        startMs: a,
        endMs: Math.max(a, f),
        text: l,
        syllables: ng(u, l.length)
      }), l = "", u = [];
    };
    for (const v of e) {
      const m = v.raw.trim();
      if (!m) {
        p();
        continue;
      }
      s && l.length > 0 && !nd(v.raw[0]) && !td.test(l.at(-1)) && !td.test(m[0]) || p(), 
      l || (a = v.startMs, f = v.startMs);
      const b = l.length;
      l += m;
      const O = Math.max(v.startMs, v.endMs);
      u.push({
        startMs: v.startMs,
        endMs: O,
        startChar: b,
        endChar: l.length
      }), f = Math.max(f, O), (!s || nd(v.raw.at(-1))) && p();
    }
    return p(), i;
  }
  function gi(e) {
    if (!e.length) return e;
    const n = [];
    return e[0].timeMs >= 4e3 && n.push(Ke(0, "")), e.forEach((s, i) => {
      n.push(s);
      const l = e[i + 1];
      if (!l || !DO(s)) return;
      const u = tg(s);
      l.timeMs - u >= 4e3 && u > s.timeMs && n.push(Ke(u, ""));
    }), n;
  }
  function IO(e) {
    if (!e.endsWith(")")) return null;
    let n = 0;
    for (let s = e.length - 1; s >= 0; s--) if (e[s] === ")") n++; else if (e[s] === "(" && (n--, 
    n === 0)) return s > 0 ? s : null;
    return null;
  }
  function RO(e, n) {
    let s = 0;
    for (let i = 0; i < e.length; i++) {
      if (s === n) return i;
      if (s > n) return null;
      s += e[i].text.length + 1;
    }
    return null;
  }
  function PO(e) {
    return e.map(n => {
      if (n.background || eg(n)) return n;
      const s = IO(n.text);
      if (s === null) return n;
      const i = n.text.slice(0, s).trimEnd(), l = n.text.slice(s).trim();
      if (!i || !/[\p{L}\p{N}]/u.test(l)) return n;
      if (!n.words.length) return {
        ...n,
        text: i,
        background: Ke(n.timeMs, l, {
          sungUntilMs: n.sungUntilMs
        })
      };
      const u = RO(n.words, s);
      if (!u || u <= 0) return n;
      const a = n.words.slice(u);
      return {
        ...n,
        text: i,
        words: n.words.slice(0, u),
        background: Ke(a[0].startMs, l, {
          words: a
        })
      };
    });
  }
  var LO = .85;
  function rg(e, n) {
    let s = !0, i = null, l = 0, u = 0;
    const a = e.map(f => {
      if (!f) return "start";
      const p = n[f] ?? (f === "v1000" ? "group" : f === "v2000" ? "other" : "person");
      return u += 1, p === "group" ? "start" : (i === null ? s = p !== "other" : f !== i && (s = !s), 
      i = f, s || (l += 1), s ? "start" : "end");
    });
    return u === 0 || l / u < LO ? a : a.map(f => f === "start" ? "end" : "start");
  }
  var VO = 6e3, $O = 15e3, ig = new Set;
  async function je(e, {headers: n, patient: s, signal: signal} = {}) {
    try {
      const i = await fetch(e, {
        headers: {
          Accept: "application/json, text/plain, */*",
          ...n
        },
        signal: signal ? AbortSignal.any([ signal, AbortSignal.timeout(s ? $O : VO) ]) : AbortSignal.timeout(s ? $O : VO),
        referrerPolicy: "no-referrer"
      });
      return i.ok ? await i.text() : null;
    } catch (i) {
      return i instanceof TypeError && ig.add(new URL(e).host), null;
    }
  }
  function et(e, n) {
    const s = new URL(e);
    for (const [i, l] of Object.entries(n)) l != null && l !== "" && s.searchParams.set(i, String(l));
    return s.toString();
  }
  var rd = (e, n) => n <= 1114111 ? String.fromCodePoint(n) : e;
  function ts(e) {
    return e.includes("&") ? e.replace(/&#x([0-9a-fA-F]+);/g, (n, s) => rd(n, Number.parseInt(s, 16))).replace(/&#(\d+);/g, (n, s) => rd(n, Number(s))).replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : e;
  }
  var FO = new Set([ "x-translation", "x-roman" ]), UO = "x-bg";
  function Ki(e) {
    const n = e?.trim();
    if (!n) return null;
    if (n.endsWith("ms")) {
      const l = Number(n.slice(0, -2));
      return Number.isFinite(l) ? Math.trunc(l) : null;
    }
    const s = n.replace(/s$/, "").split(":").map(Number);
    if (s.some(l => !Number.isFinite(l)) || s.length > 3) return null;
    const i = s.reduce((l, u) => l * 60 + u, 0);
    return Math.trunc(i * 1e3);
  }
  function ic(e, n) {
    const s = e.getAttribute(n);
    if (s) return s;
    const i = n.split(":")[1] ?? n;
    for (const l of Array.from(e.attributes)) if (l.name === n || l.name === i || l.localName === i) return l.value;
    return "";
  }
  function sg(e) {
    return Array.from(e.children).some(n => n.getAttribute("begin") || sg(n));
  }
  function og(e, n, s) {
    for (const i of Array.from(e.childNodes)) if (i.nodeType === 1) {
      const l = i, u = ic(l, "ttm:role");
      if (FO.has(u)) continue;
      const a = u === UO ? s : n, f = Ki(l.getAttribute("begin")), p = Ki(l.getAttribute("end"));
      f !== null && p !== null && !sg(l) ? a.push({
        kind: "timed",
        text: l.textContent ?? "",
        start: f,
        end: p
      }) : og(l, a, s);
    } else if (i.nodeType === 3) {
      const l = i.textContent ?? "";
      l && n.push({
        kind: "text",
        text: l
      });
    }
  }
  function id(e) {
    const n = [];
    let s = "", i = [], l = 0, u = 0, a = !1;
    const f = () => {
      const p = s.trim();
      s = "", p && a && n.push({
        startMs: l,
        endMs: u,
        text: p,
        syllables: ng(i, p.length)
      }), i = [], a = !1;
    };
    for (const p of e) {
      if (p.kind === "text") {
        p.text.trim() ? a && (s += p.text) : f();
        continue;
      }
      if (!p.text.trim()) continue;
      /^\s/.test(p.text) && f(), s || (l = p.start);
      const v = s.length;
      s += p.text.trim(), i.push({
        startMs: p.start,
        endMs: p.end,
        startChar: v,
        endChar: s.length
      }), u = p.end, a = !0, /\s$/.test(p.text) && f();
    }
    return f(), n;
  }
  function WO(e) {
    const n = [], s = [];
    og(e, n, s);
    const i = id(n), l = id(s), u = l.length ? Ke(l[0].startMs, l.map(f => f.text).join(" "), {
      words: l
    }) : null;
    if (!i.length) {
      const f = e.textContent?.trim() ?? "", p = Ki(e.getAttribute("begin"));
      if (p === null || !f) return null;
      const v = Ki(e.getAttribute("end"));
      return Ke(p, f, {
        sungUntilMs: v !== null && v > p ? v : null
      });
    }
    const a = Ki(e.getAttribute("begin")) ?? i[0].startMs;
    return Ke(Math.min(a, i[0].startMs), i.map(f => f.text).join(" "), {
      words: i,
      background: u
    });
  }
  function lg(e) {
    try {
      const n = (new DOMParser).parseFromString(e, "text/xml");
      if (n.getElementsByTagName("parsererror").length) return [];
      const s = {}, i = n.getElementsByTagName("ttm:agent").length ? n.getElementsByTagName("ttm:agent") : n.getElementsByTagName("agent");
      for (const a of Array.from(i)) {
        const f = ic(a, "xml:id"), p = a.getAttribute("type");
        f && p && (s[f] = p);
      }
      const l = [];
      for (const a of Array.from(n.getElementsByTagName("p"))) {
        const f = WO(a);
        f && l.push({
          line: f,
          agent: ic(a, "ttm:agent") || null
        });
      }
      l.sort((a, f) => a.line.timeMs - f.line.timeMs);
      const u = rg(l.map(a => a.agent), s);
      return gi(l.map((a, f) => ({
        ...a.line,
        alignment: u[f]
      })));
    } catch {
      return [];
    }
  }
  var BO = /^\[(\d{1,3}):(\d{2})[.:](\d{2,3})\](.*)$/, HO = /<(\d{1,3}):(\d{2})[.:](\d{2,3})>([^<]*)/g, kO = 800;
  function Ir(e, n, s) {
    const i = s.length === 3 ? Number(s) : Number(s) * 10;
    return Number(e) * 6e4 + Number(n) * 1e3 + i;
  }
  function ug(e) {
    const n = e.split(/\r?\n/).map(i => BO.exec(i.trim())).filter(i => !!i).map(i => ({
      timeMs: Ir(i[1], i[2], i[3]),
      words: [ ...i[4].matchAll(HO) ],
      plain: i[4].trim()
    })).sort((i, l) => i.timeMs - l.timeMs);
    if (!n.some(i => i.words.length)) return [];
    const s = [];
    return n.forEach((i, l) => {
      if (!i.words.length) {
        const v = ts(i.plain);
        v && s.push(Ke(i.timeMs, v));
        return;
      }
      const u = i.words.at(-1), a = n[l + 1]?.timeMs ?? Ir(u[1], u[2], u[3]) + kO, f = i.words.map((v, m) => {
        const b = i.words[m + 1];
        return {
          startMs: Ir(v[1], v[2], v[3]),
          endMs: b ? Ir(b[1], b[2], b[3]) : a,
          raw: ts(v[4])
        };
      }), p = Fr(f);
      p.length && s.push(Ke(Math.min(i.timeMs, p[0].startMs), p.map(v => v.text).join(" "), {
        words: p
      }));
    }), gi(s);
  }
  var Vu = /\[(\d{1,2}):(\d{2})[.:](\d{2,3})\]/, sd = /<(\d{1,3}):(\d{2})[.:](\d{2,3})>/g, KO = "<R>";
  function sl(e) {
    const n = [];
    for (const l of e.split(/\r?\n/)) {
      const u = Vu.exec(l);
      if (!u) continue;
      const a = [ u ];
      let f = u.index + u[0].length;
      for (let O = Vu.exec(l.slice(f)); O?.index === 0; O = Vu.exec(l.slice(f))) a.push(O), 
      f += O[0].length;
      let p = l.slice(f), v = "start";
      p.startsWith(KO) && (p = p.slice(3), v = "end");
      const m = [ ...p.matchAll(sd) ], b = m.map((O, A) => {
        const K = m[A + 1]?.index ?? p.length, L = Ir(O[1], O[2], O[3]), Z = m[A + 1];
        return {
          startMs: L,
          endMs: Z ? Ir(Z[1], Z[2], Z[3]) : L,
          raw: p.slice((O.index ?? 0) + O[0].length, K)
        };
      });
      for (const O of a) n.push(Ke(Ir(O[1], O[2], O[3]), p.replace(sd, "").trim(), {
        words: m.length ? Fr(b) : [],
        alignment: v
      }));
    }
    n.sort((l, u) => l.timeMs - u.timeMs);
    const s = n.filter((l, u) => {
      if (l.text) return !0;
      const a = n[u + 1];
      return !a || a.timeMs - l.timeMs >= 4e3;
    }), i = s[0];
    return i && i.text && i.timeMs >= 4e3 ? [ Ke(0, ""), ...s ] : s;
  }
  var cg = /^\[(\d{1,8}),(\d{1,8})\](.*)$/, ag = /\((\d{1,8}),(\d{1,8})(?:,\d{1,8})?\)([^()]*)/g, fg = /([^()]*)\((\d{1,8}),(\d{1,8})(?:,\d{1,8})?\)/g, GO = /\(\d{1,8},\d{1,8}(?:,\d{1,8})?\)/g, jO = /LyricContent\s*=\s*"([^"]*)"/i;
  function pg(e) {
    const n = jO.exec(e)?.[1];
    return n ? n.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : e;
  }
  function zO(e) {
    return pg(e).split(/\r?\n/).some(n => {
      const s = cg.exec(n.trim())?.[3];
      return !!s && (new RegExp(ag.source).test(s) || new RegExp(fg.source).test(s));
    });
  }
  function YO(e) {
    const n = [];
    for (const s of pg(e).split(/\r?\n/)) {
      const i = cg.exec(s.trim());
      if (!i) continue;
      const l = Number(i[1]), u = Number(i[2]), a = i[3], f = (A, K, L) => ({
        startMs: Number(K),
        endMs: Number(K) + Number(L),
        raw: ts(A)
      }), p = Fr([ ...a.matchAll(ag) ].map(A => f(A[3], A[1], A[2]))), v = Fr([ ...a.matchAll(fg) ].map(A => f(A[1], A[2], A[3]))), m = A => A.reduce((K, L) => K + L.text.length, 0), b = m(p) >= m(v) ? p : v;
      if (!b.length) continue;
      const O = ts(a.replace(GO, "")).trim();
      O && n.push(Ke(Math.min(l, b[0].startMs), O, {
        words: b,
        sungUntilMs: u > 0 ? l + u : null
      }));
    }
    return gi(n.sort((s, i) => s.timeMs - i.timeMs));
  }
  var qO = [ "ttml", "ttmlContent", "lyrics", "lrc", "content", "text", "plainLyrics", "syncedLyrics", "line", "lines", "lyric", "data", "result", "response" ];
  function oi(e) {
    if (e == null) return null;
    if (typeof e == "string") {
      const n = e.trim();
      try {
        const s = JSON.parse(n);
        if (s && typeof s == "object") return oi(s);
      } catch {}
      return n;
    }
    if (Array.isArray(e)) return e.map(oi).filter(Boolean).join(`\n`) || null;
    if (typeof e == "object") {
      const n = e;
      if (n.isError === !0 || n.ok === !1 || n.error && n.error !== !1 && n.error !== "") return null;
      for (const s of qO) {
        const i = s in n ? oi(n[s]) : null;
        if (i) return i;
      }
      return oi(n.metadata) ?? oi(n.words);
    }
    return null;
  }
  function JO(e) {
    let n = e.replace(/﻿/g, "").trim();
    if (n.startsWith("```")) {
      const s = n.split(`\n`).slice(1);
      s.at(-1)?.trim() === "```" && s.pop(), n = s.join(`\n`).trim();
    }
    if (!n) return null;
    try {
      return oi(JSON.parse(n))?.trim() || null;
    } catch {
      return n;
    }
  }
  function ZO(e) {
    return /&lt;tt/i.test(e) ? e.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&") : e;
  }
  function dg(e) {
    return /\b(?:lyrics? (?:not found|unavailable)|error)\b/i.test(e) ? [] : e.split(/\r?\n/).map(n => n.trim()).filter(n => n && !/^\[[A-Za-z]+:.*\]$/.test(n)).map(n => Ke(0, n));
  }
  function hg(e) {
    const n = JO(e);
    if (!n) return null;
    const s = ZO(n);
    let i, l = null;
    return /<tt(?:\s|>)/i.test(s) || /http:\/\/www\.w3\.org\/ns\/ttml/i.test(s) ? (i = lg(s), 
    l = s) : zO(s) ? i = YO(s) : s.trimStart().startsWith("<") ? i = [] : (i = ug(s), 
    i.length || (i = sl(s)), i.length || (i = dg(s))), i.some(u => u.text.trim()) ? {
      lines: i,
      ttml: l
    } : null;
  }
  var Wo = e => {
    if (!e) return null;
    const n = lg(e);
    return n.length ? {
      lines: n,
      ttml: e
    } : null;
  }, pi = e => e?.some(n => n.text.trim()) ? {
    lines: e,
    ttml: null
  } : null, ol = e => e > 0 ? Math.floor(e / 1e3) : null;
  function it(e) {
    if (!e) return null;
    try {
      return JSON.parse(e);
    } catch {
      return null;
    }
  }
  var gg = "https://lrc.red/", XO = /^[A-Z]{2}[A-Z0-9]{3}\d{7}$/;
  function sc(e) {
    const n = e?.trim().toUpperCase();
    return n && XO.test(n) ? `${gg}s/${n}.ttml` : null;
  }
  var QO = new Set([ "live", "remix", "remixed", "mix", "acoustic", "unplugged", "instrumental", "karaoke", "cappella", "acapella", "demo", "edit", "version", "cover", "sped", "slowed", "reverb", "nightcore", "lofi", "orchestral", "extended" ]), _g = /[([][^)\]]*[)\]]/g, eS = /\s*(?:,|&|;|\/|\s+and\s+|\s+x\s+|\s+with\s+|\s+feat\.?\s+|\s+ft\.?\s+)\s*/i, Bo = e => e.normalize("NFD").replace(new RegExp("\\p{Mn}+", "gu"), "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, " ").replace(/\s+/g, " ").trim(), od = e => Bo(e.replace(_g, " ").split(" - ")[0]) || Bo(e), ld = e => new Set(Bo(`${(e.match(_g) ?? []).join(" ")} ${e.includes(" - ") ? e.slice(e.indexOf(" - ") + 3) : ""}`).split(" ").filter(n => QO.has(n))), ud = e => new Set(e.split(eS).map(Bo).filter(Boolean)), tS = (e, n) => e.size === n.size && [ ...e ].every(s => n.has(s));
  function nS(e, n, s, i) {
    const l = od(n), u = ld(n), a = ud(s), f = i / 1e3, p = v => i > 0 && v.duration != null ? Math.abs(v.duration - f) : 0;
    return e.filter(v => !!v.title && !!sc(v.isrc) && od(v.title) === l && tS(ld(v.title), u) && (!a.size || [ ...ud(v.artist ?? "") ].some(m => a.has(m))) && p(v) <= 3).sort((v, m) => p(v) - p(m))[0] ?? null;
  }
  async function rS(e, n) {
    const s = sc(e.isrc);
    if (s) {
      const l = Wo(await n(s));
      if (l) return l;
    }
    const i = sc(nS(it(await je(et(`${gg}search.json`, {
      q: `${e.title} ${e.artist}`.trim()
    })))?.hits ?? [], e.title, e.artist, e.durationMs)?.isrc);
    return i && i !== s ? Wo(await n(i)) : null;
  }
  async function vg(e) {
    const n = e.isrc ? et("https://lyrics-api.binimum.org/", {
      isrc: e.isrc
    }) : et("https://lyrics-api.binimum.org/", {
      track: e.title,
      artist: e.artist,
      album: e.album,
      duration: ol(e.durationMs)
    });
    return it(await je(n))?.results?.[0] ?? null;
  }
  async function iS(e, n, s) {
    const i = s ?? await vg(e);
    if (!i?.lyricsUrl) return null;
    const l = Wo(await n(i.lyricsUrl));
    return l ? {
      ...l,
      isrc: i.isrc || null
    } : null;
  }
  async function mg(e, n) {
    const s = await je(et(e, {
      s: n.title,
      a: n.artist,
      d: ol(n.durationMs),
      al: n.album
    }));
    return s ? hg(s) : null;
  }
  var sS = e => mg("https://lyrics-api.boidu.dev/getLyrics", e), oS = e => mg("https://lyrics-api.boidu.dev/qq/getLyrics", e);
  async function lS(e) {
    const n = it(await je(et("https://unison.boidu.dev/lyrics", {
      song: e.title,
      artist: e.artist,
      album: e.album,
      duration: ol(e.durationMs)
    }))), s = n?.success ? n.data : null, i = s?.lyrics?.trim();
    if (!i) return null;
    if (s.format?.toLowerCase() === "ttml") return Wo(i);
    if (s.syncType?.toLowerCase() === "plain") return pi(dg(i));
    const l = ug(i);
    return pi(l.length ? l : sl(i));
  }
  var cd = [ "id", "trackId", "track_id", "realId" ], uS = [ "name", "title", "trackName", "track_name" ], cS = [ "artistName", "artist_name" ], aS = [ "durationInMillis", "durationMs", "duration_ms", "duration" ], ci = (e, n) => n.map(s => e[s]).find(s => typeof s == "string" && s.trim() !== "" || typeof s == "number")?.toString().trim(), fS = (e, n) => n.map(s => e[s]).find(s => typeof s == "number"), pS = e => !e || e <= 0 ? 0 : e < 1e4 ? e * 1e3 : e;
  function dS(e) {
    const n = e.artists ?? e.artist;
    return typeof n == "string" ? n : Array.isArray(n) ? n.map(s => typeof s == "string" ? s : s && typeof s == "object" ? ci(s, [ "name", "artistName", "title" ]) : null).filter(Boolean).join(", ") || null : n && typeof n == "object" ? ci(n, [ "name", "artistName", "title" ]) ?? null : null;
  }
  function Ho(e, n = []) {
    if (Array.isArray(e)) e.forEach(s => Ho(s, n)); else if (e && typeof e == "object") {
      const s = e, i = s.attributes && typeof s.attributes == "object" ? s.attributes : s, l = ci(s, cd) ?? ci(i, cd), u = ci(i, uS);
      l && u && n.push({
        id: l,
        title: u,
        artist: ci(i, cS) ?? dS(i) ?? "",
        durationMs: pS(fS(i, aS))
      }), Object.values(s).forEach(a => Ho(a, n));
    }
    return n;
  }
  function ko(e, n, s, i) {
    const l = e.toLowerCase(), u = n.toLowerCase();
    return !l.trim() || !u.trim() ? 0 : l === u ? s : l.includes(u) || u.includes(l) ? i : 0;
  }
  function hS(e, n) {
    let s = null;
    for (const i of Ho(e)) {
      let l = ko(i.title, n.title, 20, 10) + ko(i.artist, n.artist, 15, 5);
      if (n.durationMs > 0 && i.durationMs > 0) {
        const u = Math.abs(i.durationMs - n.durationMs);
        l += u < 3e3 ? 10 : u < 1e4 ? 5 : 0;
      }
      (!s || l > s.score) && (s = {
        c: i,
        score: l
      });
    }
    return s && s.score >= 10 ? s.c : null;
  }
  function gS(e) {
    const n = it(e), s = a => {
      if (Array.isArray(a)) {
        for (const f of a) {
          const p = s(f);
          if (p) return p;
        }
        return null;
      }
      if (a && typeof a == "object") {
        const f = a.content;
        if (Array.isArray(f) && f.some(p => p && typeof p == "object" && "timestamp" in p)) return f;
        for (const p of Object.values(a)) {
          const v = s(p);
          if (v) return v;
        }
      }
      return null;
    }, i = s(n);
    if (!i) return null;
    const l = [];
    i.forEach((a, f) => {
      const p = typeof a.timestamp == "number" ? a.timestamp : null, v = Array.isArray(a.text) ? a.text : null;
      if (p === null || !v) return;
      const m = v.map(L => typeof L.text == "string" ? L.text : null).filter(L => L !== null);
      if (!m.length) return;
      const b = typeof i[f + 1]?.timestamp == "number" ? i[f + 1].timestamp : null, O = [];
      v.forEach((L, Z) => {
        const pe = typeof L.text == "string" ? L.text.trim() : "";
        if (!pe || typeof L.timestamp != "number") return;
        const X = v[Z + 1], ie = typeof L.endtime == "number" ? L.endtime : typeof X?.timestamp == "number" ? X.timestamp : b ?? L.timestamp + 800;
        O.push({
          startMs: L.timestamp,
          endMs: ie,
          raw: L.part === !0 ? pe : `${pe} `
        });
      });
      const A = Fr(O, !0), K = O.length !== m.filter(L => L.trim()).length;
      l.push(Ke(Math.min(p, A[0]?.startMs ?? p), K ? m.map(L => L.trim()).join(" ") : A.map(L => L.text).join(" "), {
        words: K ? [] : A,
        sungUntilMs: b
      }));
    });
    const u = gi(l);
    return u.some(a => a.text.trim()) ? u : null;
  }
  var ns = e => e ? pi(gS(e)) ?? hg(e) : null;
  async function _S(e) {
    return e.appleId ? ns(await je(et("https://lyrics.paxsenix.org/apple-music/lyrics", {
      id: e.appleId,
      ttml: "true"
    }))) : null;
  }
  function Ko(e, n, s) {
    return je(et(`https://api.paxsenix.org/${e}`, n), {
      route: "extension",
      patient: !0,
      headers: {
        Authorization: `Bearer ${s.replace(/^Bearer\s+/i, "").trim()}`
      }
    });
  }
  async function yg(e, n) {
    const s = await Ko("lyrics/lrcget", {
      q: `${e.title} ${e.artist}`
    }, n), i = it(s), l = Array.isArray(i?.lyrics) ? i.lyrics : null;
    return l?.length ? l.map(u => {
      const a = ns(JSON.stringify(u));
      if (!a) return null;
      const f = Ho([ u ])[0], p = f ? ko(f.title, e.title, 20, 10) + ko(f.artist, e.artist, 15, 5) : 0, v = Math.max(0, ...a.lines.map(m => Math.max(m.timeMs, m.sungUntilMs ?? 0, m.words.at(-1)?.endMs ?? 0)));
      return {
        parsed: a,
        score: p,
        distance: e.durationMs > 0 ? Math.abs(v - e.durationMs) : 0
      };
    }).filter(u => !!u).sort((u, a) => a.score - u.score || u.distance - a.distance)[0]?.parsed ?? null : ns(s);
  }
  async function vS(e, n) {
    if (!n) return null;
    const s = hS(it(await Ko("spotify/search", {
      q: `${e.title} ${e.artist}`
    }, n)), e)?.id;
    return (s ? ns(await Ko("lyrics/spotify", {
      id: s
    }, n)) : null) ?? yg(e, n);
  }
  async function mS(e, n) {
    return n ? ns(await Ko("lyrics/musixmatch", {
      t: e.title,
      a: e.artist,
      d: String(Math.floor(e.durationMs / 1e3))
    }, n)) ?? yg(e, n) : null;
  }
  var ad = [ "https://lyricsplus.prjktla.my.id", "https://lyricsplus.binimum.org" ], ho = null;
  function yS(e) {
    const n = [];
    for (const u of e.lyrics ?? []) {
      if (typeof u.time != "number") continue;
      const a = Fr((u.syllabus ?? []).filter(p => typeof p.text == "string" && typeof p.time == "number").map(p => ({
        startMs: p.time,
        endMs: p.time + (p.duration ?? 0),
        raw: p.text
      })), !0);
      let f = null;
      a.length ? f = Ke(Math.min(u.time, a[0].startMs), a.map(p => p.text).join(" "), {
        words: a
      }) : u.text?.trim() && (f = Ke(u.time, u.text.trim(), {
        sungUntilMs: u.duration && u.duration > 0 ? u.time + u.duration : null
      })), f && n.push({
        line: f,
        element: u.element
      });
    }
    n.sort((u, a) => u.line.timeMs - a.line.timeMs);
    const s = {};
    for (const [u, a] of Object.entries(e.metadata?.agents ?? {})) a.type && (s[a.alias ?? u] = a.type);
    const i = u => u && typeof u == "object" && !Array.isArray(u) && typeof u.singer == "string" ? u.singer : null, l = rg(n.map(u => i(u.element)), s);
    return gi(n.map((u, a) => {
      const f = Array.isArray(u.element) && u.element.some(p => p === "opposite" || p === "right");
      return {
        ...u.line,
        alignment: l[a] === "end" || f ? "end" : "start"
      };
    }));
  }
  async function bS(e) {
    const n = ho ? [ ho, ...ad.filter(s => s !== ho) ] : ad;
    return new Promise(s => {
      let i = n.length, l = !1;
      for (const u of n) (async () => {
        const a = it(await je(et(`${u}/v2/lyrics/get`, {
          title: e.title,
          artist: e.artist,
          duration: ol(e.durationMs),
          album: e.album,
          isrc: e.isrc
        }))), f = a ? yS(a) : [];
        !l && f.length && (l = !0, ho = u, s({
          lines: f,
          ttml: null
        })), --i === 0 && !l && s(null);
      })();
    });
  }
  var fd = e => e.replace(/[(（].*?[)）]/g, "").trim() || e, ES = /^\[\d{2}:\d{2}\.\d{2,3}\].*/, pd = /.+\][^[]+[:：].+/;
  function wS(e) {
    const n = e.split(/\r?\n/).filter(u => ES.test(u));
    if (!n.length) return "";
    let s = 0;
    for (let u = Math.min(30, n.length - 1); u >= 0; u--) if (pd.test(n[u])) {
      s = u + 1;
      break;
    }
    const i = n.slice(s);
    let l = 0;
    for (let u = 0; u <= Math.min(30, i.length - 1); u++) if (pd.test(i[i.length - 1 - u])) {
      l = u + 1;
      break;
    }
    return i.slice(0, i.length - l).join(`\n`);
  }
  var xS = /\[\d{2}:\d{2}\.\d{2,3}\]/g, NS = /纯音乐.*欣赏/;
  function OS(e) {
    const n = e.split(/\r?\n/).map(s => s.replace(xS, "").trim()).filter(Boolean);
    return n.length > 0 && n.every(s => NS.test(s));
  }
  async function SS(e) {
    const n = `${fd(e.title)} - ${fd(e.artist)}${e.album ? ` ${e.album}` : ""}`, s = Math.floor(e.durationMs / 1e3), i = {
      route: "extension"
    }, l = (it(await je(et("https://mobileservice.kugou.com/api/v3/search/song", {
      version: 9108,
      plat: 0,
      pagesize: 8,
      showtype: 0,
      keyword: n
    }), i))?.data?.info ?? []).filter(f => s <= 0 || Math.abs((f.duration ?? -1) - s) <= 8).sort((f, p) => Math.abs((f.duration ?? 0) - s) - Math.abs((p.duration ?? 0) - s)).map(f => f.hash);
    let u;
    for (const f of l) if (u = it(await je(et("https://lyrics.kugou.com/search", {
      ver: 1,
      man: "yes",
      client: "pc",
      hash: f
    }), i))?.candidates?.[0], u) break;
    if (u ?? (u = it(await je(et("https://lyrics.kugou.com/search", {
      ver: 1,
      man: "yes",
      client: "pc",
      keyword: n,
      duration: s > 0 ? s * 1e3 : null
    }), i))?.candidates?.[0]), !u) return null;
    const a = it(await je(et("https://lyrics.kugou.com/download", {
      fmt: "lrc",
      charset: "utf8",
      client: "pc",
      ver: 1,
      id: u.id,
      accesskey: u.accesskey
    }), i));
    if (!a?.content) return null;
    try {
      const f = wS((new TextDecoder).decode(Uint8Array.from(atob(a.content), p => p.charCodeAt(0))));
      return OS(f) ? null : pi(sl(f));
    } catch {
      return null;
    }
  }
  var CS = /\((?:from|feat\.?|official|lyrical|video|audio|remix)[^)]*\)|\[[^\]]*\]|\b(?:official (?:video|audio|music video)|lyrical|full song|4k video)\b/gi, dd = e => e.replace(CS, " ").split(" | ")[0].replace(/\s+/g, " ").trim() || e;
  async function AS(e) {
    const n = dd(e.title), s = dd(e.artist), i = Math.floor(e.durationMs / 1e3);
    let l = it(await je(et("https://lrclib.net/api/get", {
      track_name: n,
      artist_name: s,
      duration: i
    })))?.syncedLyrics;
    return l || (l = (it(await je(et("https://lrclib.net/api/search", {
      track_name: n,
      artist_name: s
    }))) ?? []).filter(u => u.syncedLyrics?.trim()).sort((u, a) => Math.abs((u.duration ?? 0) - i) - Math.abs((a.duration ?? 0) - i))[0]?.syncedLyrics), 
    l ? pi(sl(l)) : null;
  }
  var No = "https://apic.musixmatch.com/ws/1.1", Oo = "mobile-app-v1.0", hd = "f09016176ba43a1cfd1031fbd6b3d26c", MS = crypto.randomUUID(), li = null, Li = null;
  async function TS() {
    if (li) return li;
    const e = {
      route: "extension"
    };
    try {
      const n = (await je("https://www.musixmatch.com/search", e))?.match(/src=["']([^"']*\/_next\/static\/chunks\/pages\/_app-[^"']+\.js)["']/i)?.[1], s = (n ? await je(new URL(n, "https://www.musixmatch.com/search").toString(), e) : null)?.match(/from\(\s*["']([^"']+)["']\s*\.split/)?.[1];
      li = (s ? atob([ ...s ].reverse().join("")) : "").trim() || hd;
    } catch {
      li = hd;
    }
    return li;
  }
  async function gd(e, n) {
    const s = e.replace(/%20/g, "+").replace(/ /g, "+"), i = new Date, l = `${i.getUTCFullYear()}${String(i.getUTCMonth() + 1).padStart(2, "0")}${String(i.getUTCDate()).padStart(2, "0")}`, u = await crypto.subtle.importKey("raw", (new TextEncoder).encode(n), {
      name: "HMAC",
      hash: "SHA-256"
    }, !1, [ "sign" ]), a = new Uint8Array(await crypto.subtle.sign("HMAC", u, (new TextEncoder).encode(`${s}${l}`))), f = btoa(String.fromCharCode(...a));
    return `${s}&signature=${encodeURIComponent(f)}&signature_protocol=sha256`;
  }
  async function $u(e) {
    for (let n = 0; n < 2; n++) {
      const s = await TS();
      if (!Li && (Li = it(await je(await gd(et(`${No}/token.get`, {
        app_id: Oo,
        guid: MS,
        format: "json"
      }), s), {
        route: "extension"
      }))?.message?.body?.user_token ?? null, !Li)) return null;
      const i = it(await je(await gd(e(Li), s), {
        route: "extension"
      })), l = i?.message?.header?.status_code;
      if (i && l !== 401 && l !== 402) return i.message?.body ?? null;
      Li = null, li = null;
    }
    return null;
  }
  function DS(e) {
    const n = (it(e) ?? []).map(s => {
      const i = Math.trunc(s.ts * 1e3), l = Math.max(i, Math.trunc(s.te * 1e3));
      let u = i;
      const a = s.l ?? [], f = [];
      a.forEach((m, b) => {
        if (!m.c) return;
        const O = Math.max(i, u, Math.trunc((s.ts + m.o) * 1e3)), A = a[b + 1], K = A ? Math.trunc((s.ts + A.o) * 1e3) : l;
        u = O, f.push({
          startMs: O,
          endMs: Math.max(O, Math.min(l, K)),
          raw: m.c
        });
      });
      const p = Fr(f, !0), v = (s.x ?? "").trim() || p.map(m => m.text).join(" ");
      return v ? Ke(Math.min(i, p[0]?.startMs ?? i), v, {
        words: p,
        sungUntilMs: l > i ? l : null
      }) : null;
    }).filter(s => !!s).sort((s, i) => s.timeMs - i.timeMs);
    return gi(n);
  }
  async function IS(e) {
    const n = Math.floor(e.durationMs / 1e3), s = ((await $u(f => et(`${No}/track.search`, {
      app_id: Oo,
      format: "json",
      q_track: e.title,
      q_artist: e.artist,
      f_has_lyrics: 1,
      s_track_rating: "desc",
      quorum_factor: 1,
      page_size: 10,
      page: 1,
      usertoken: f
    })))?.track_list ?? []).map(f => f.track), i = f => {
      const p = f.track_name.trim().toLowerCase(), v = e.title.trim().toLowerCase();
      let m = p === v ? 80 : p.includes(v) || v.includes(p) ? 40 : 0;
      if ((f.artist_name ?? "").toLowerCase().includes(e.artist.toLowerCase()) && (m += 40), 
      f.track_length != null) {
        const b = Math.abs(f.track_length - n);
        m += b <= 2 ? 30 : b <= 5 ? 15 : b <= 10 ? 5 : -20;
      }
      return m;
    }, l = s.sort((f, p) => i(p) - i(f))[0];
    if (!l) return null;
    if (l.has_richsync) {
      const f = (await $u(v => et(`${No}/track.richsync.get`, {
        app_id: Oo,
        format: "json",
        track_id: l.track_id,
        usertoken: v
      })))?.richsync?.richsync_body, p = f ? DS(f) : [];
      if (p.some(v => v.words.length)) return {
        lines: p,
        ttml: null
      };
    }
    if (!l.has_subtitles) return null;
    const u = (await $u(f => et(`${No}/track.subtitle.get`, {
      app_id: Oo,
      format: "json",
      track_id: l.track_id,
      subtitle_format: "mxm",
      usertoken: f
    })))?.subtitle?.subtitle_body, a = it(u ?? null) ?? [];
    return pi(a.filter(f => f.text.trim()).map(f => Ke(Math.trunc(f.time.total * 1e3), f.text.trim())));
  }
  var RS = /\s*[([]\s*(?:from|feat\.?|ft\.?|featuring|with|prod\.?|produced by|official|lyrical|video|audio|remix|music video|visualizer|mv|hd|4k|hq|full song)[^)\]]*[)\]]|\s*\b(?:official\s+(?:music\s+)?(?:video|audio)|lyrical(?:\s+video)?|full\s+song|4k\s+video|hd\s+video|music\s+video)\b/gi, _d = e => e.replace(/[♪♫★☆【】《》「」~_]/g, " ").replace(RS, " ").replace(/\b(?:prod(?:uced)?\.?(?:\s+by)?)\s+.*$/i, " ").split(" | ")[0].replace(/\s+/g, " ").trim() || e.trim();
  function PS(e) {
    const n = (new DOMParser).parseFromString(e, "text/html");
    let s = [ ...n.querySelectorAll('div[data-lyrics-container="true"]') ];
    s.length || (s = [ ...n.querySelectorAll("div.lyrics") ]);
    let i = "";
    for (const a of s) a.querySelectorAll('[data-exclude-from-selection="true"], [class*="LyricsHeader__Container"], [class*="SongBioPreview"], [class*="InreadAd"], button, script, style').forEach(f => f.remove()), 
    a.querySelectorAll("br").forEach(f => f.replaceWith(`\n`)), i += `${a.textContent ?? ""}\n`;
    const l = i.replace(/[  ﻿]/g, " ").replace(/\d*You might also like/gi, "").trim().replace(/\d*Embed\s*$/i, "").trim(), u = [];
    for (const a of l.split(`\n`)) {
      const f = a.trim().replace(/\d*Embed\s*$/i, "").trim();
      f ? u.push(Ke(0, ts(f))) : u.length && u.at(-1).text && u.push(Ke(0, ""));
    }
    for (;u.length && !u[0].text; ) u.shift();
    for (;u.length && !u.at(-1).text; ) u.pop();
    return u;
  }
  async function LS(e) {
    const n = _d(e.title), s = _d(e.artist), i = n.replace(/\s*[([].*?[)\]]/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim(), l = [ ...new Set([ `${s} ${n}`.trim(), `${s} ${i}`.trim(), i || n ]) ];
    for (const u of l) {
      const a = it(await je(et("https://genius.com/api/search/multi", {
        q: u
      }), {
        route: "extension"
      }))?.response?.sections?.find(A => A.type === "song")?.hits?.map(A => A.result).filter(A => !!A) ?? [], f = (i || n).toLowerCase(), p = s.toLowerCase(), v = p.split(/\s*(?:,|&|;|\/|\s+and\s+|\s+x\s+|\s+with\s+|\s+feat\.?\s+|\s+ft\.?\s+)\s*/).filter(A => A.length > 1), m = a.map(A => {
        const K = String(A.title ?? "").toLowerCase(), L = String(A.artist_names ?? "").toLowerCase(), Z = !!f && (K === f || K.includes(f) || f.includes(K)), pe = !!p && (L === p || L.includes(p) || p.includes(L) || v.some(tt => L.includes(tt)));
        if (!Z || p && !pe) return null;
        let X = (K === f ? 50 : Z ? 25 : 0) + (pe ? L === p ? 40 : 20 : 0);
        const ie = String(A.path ?? "");
        return /translation/i.test(ie) && !f.includes("translation") && (X -= 30), /tracklist|album-art/i.test(ie) && (X -= 50), 
        X > 0 ? {
          hit: A,
          score: X
        } : null;
      }).filter(A => !!A).sort((A, K) => K.score - A.score)[0]?.hit.url;
      if (typeof m != "string") continue;
      const b = await je(m, {
        route: "extension"
      }), O = b ? PS(b) : [];
      if (O.length) return {
        lines: O,
        ttml: null
      };
    }
    return null;
  }
  var Gi = e => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), pr = e => (Math.max(0, e) / 1e3).toFixed(3);
  function vd(e) {
    return e.map(n => n.syllables.length ? n.syllables.map(s => `<span begin="${pr(s.startMs)}" end="${pr(s.endMs)}">${Gi(n.text.slice(s.startChar, s.endChar))}</span>`).join("") : `<span begin="${pr(n.startMs)}" end="${pr(n.endMs)}">${Gi(n.text)}</span>`).join(" ");
  }
  function Cc(e, n = "en") {
    const s = e.filter(p => !eg(p)), i = s.some(p => p.timeMs > 0 || p.words.length), l = s.some(p => p.words.length), u = s.some(p => p.alignment === "end"), a = s.map((p, v) => {
      const m = u ? ` ttm:agent="${p.alignment === "end" ? "v2" : "v1"}"` : "";
      if (!i) return `<p${m}>${Gi(p.text)}</p>`;
      const b = s[v + 1]?.timeMs;
      if (p.words.length) {
        const K = Math.max(p.words.at(-1).endMs, p.background?.words.at(-1)?.endMs ?? 0), L = p.background?.words.length ? ` <span ttm:role="x-bg">${vd(p.background.words)}</span>` : "";
        return `<p begin="${pr(p.timeMs)}" end="${pr(K)}"${m}>${vd(p.words)}${L}</p>`;
      }
      const O = p.background ? `${p.text} ${p.background.text}` : p.text, A = p.sungUntilMs ?? b ?? p.timeMs + 5e3;
      return `<p begin="${pr(p.timeMs)}" end="${pr(Math.max(A, p.timeMs))}"${m}>${Gi(O)}</p>`;
    }), f = u ? '<ttm:agent type="person" xml:id="v1"/><ttm:agent type="other" xml:id="v2"/>' : "";
    return `<tt xmlns="http://www.w3.org/ns/ttml" xmlns:ttm="http://www.w3.org/ns/ttml#metadata" xmlns:itunes="http://music.apple.com/lyric-ttml-internal" xml:lang="${Gi(n)}" itunes:timing="${l ? "Word" : i ? "Line" : "None"}"><head><metadata>${f}</metadata></head><body><div>${a.join("")}</div></body></tt>`;
  }
  var VS = 2500, $S = 432e5, ui = new Map;
  function md(e, n) {
    !n || !e || (ui.delete(e), ui.set(e, n), ui.size > 100 && ui.delete(ui.keys().next().value));
  }
  var FS = 5e3, Ac = new Map;
  function Mc() {
    Ac.clear();
    clsWarm.clear();
    clsQuality.clear();
    clsProposals.clear();
    clsAppleCache.clear();
    cls52Epoch++;
  }
  function US(e, n) {
    const s = PO(n.lines);
    return {
      source: e,
      label: rc(e)?.label ?? e,
      lines: s,
      ttml: n.ttml ?? Cc(s),
      wordSynced: s.some(i => i.words.length),
      synced: s.some(i => i.timeMs > 0 || i.words.length)
    };
  }
  function WS(e, n) {
    return Promise.race([ e, new Promise(s => setTimeout(() => s(null), n)) ]);
  }
  var Fu = new Map;
  function yd(e, n = {}) {
    const {only: s} = n, i = s ? [ s ] : Xh().filter(f => f !== "genius");
    if (!i.length) return Promise.resolve(null);
    const l = `${e.videoId}|${e.durationMs}|${e.title}|${e.artist}|${s ?? ""}|${i.join(",")}`, u = Ac.get(l);
    if (u?.result && Date.now() - u.at < $S) return Promise.resolve(u.result);
    let a = Fu.get(l);
    return a || (a = BS(e, n, i, l).finally(() => Fu.delete(l)), Fu.set(l, a)), a;
  }
  async function BS(e, {onSource: n, signal: signal}, s, i) {
    const {paxsenixKey: l} = Ve, u = {
      videoId: e.videoId,
      appleId: e.appleId,
      title: wO(e.title),
      artist: xO(e.artist),
      durationMs: e.durationMs,
      album: e.album,
      isrc: e.isrc ?? ui.get(e.videoId) ?? null
    };
    let a = null;
    !u.isrc && s.includes("bini") && (a = await WS(vg(u).catch(() => null), VS), a?.isrc && (md(e.videoId, a.isrc), 
    u.isrc = a.isrc));
    const f = new Map, p = L => {
      let Z = f.get(L);
      return Z || (Z = je(L, {
        signal: signal
      }), f.set(L, Z)), Z;
    }, v = L => {
      switch (L) {
       case "lrc-red":
        return rS(u, p);

       case "bini":
        return iS(u, p, a).then(Z => (md(e.videoId, Z?.isrc), Z));

       case "better-lyrics":
        return sS(u);

       case "better-lyrics-portato":
        return oS(u);

       case "paxsenix":
        return _S(u);

       case "paxsenix-spotify":
        return vS(u, l);

       case "paxsenix-musixmatch":
        return mS(u, l);

       case "lyrics-plus":
        return bS(u);

       case "unison":
        return lS(u);

       case "kugou":
        return SS(u);

       case "lrclib":
        return AS(u);

       case "musixmatch":
        return IS(u);

       case "genius":
        return LS(u);
      }
    }, m = L => (n?.(L, "pending"), v(L).catch(() => null).then(Z => {
      const pe = Z?.lines?.some(X => X.text.trim()) ? US(L, Z) : null;
      if (pe && !validateTTML(pe.ttml, e.durationMs)) return null;
      return n?.(L, pe ? "found" : "missing"), pe;
    }));
    let b = null, O = null, A = null;
    for (let offset = 0; offset < s.length && !A; offset += 3) {
      signal?.throwIfAborted();
      const K = s.slice(offset, offset + 3).map(L => clsTimeout(Promise.resolve().then(() => m(L)), s.length === 1 ? 9500 : 3e3));
      for (const L of K) {
        const Z = await L;
        if (Z) {
          if (Z.wordSynced && validateTTML(Z.ttml, e.durationMs)?.syncType === "syllable") {
            A = Z;
            break;
          }
          Z.synced ? b ?? (b = Z) : O ?? (O = Z);
        }
      }
    }
    signal?.throwIfAborted();
    return A ?? (A = b ?? O), Ac.set(i, {
      at: Date.now(),
      result: A
    }), A;
  }
  var HS = {
    class: "q-px-lg plugin-base cls-settings"
  }, kS = {
    key: 0,
    class: "blocked"
  }, KS = {
    class: "sources"
  }, GS = [ "checked", "onChange" ], jS = {
    class: "text"
  }, zS = {
    key: 0,
    class: "state"
  }, YS = [ "disabled", "onClick" ], qS = [ "disabled", "onClick" ], JS = {
    class: "key"
  }, ZS = {
    key: 1,
    class: "log"
  }, XS = {
    key: 2,
    class: "blocked"
  }, QS = ph({
    __name: "MySettings",
    setup(e) {
      const n = Mc, s = Gh(() => Ve.order.map(f => rc(f) ?? ds[0])), i = f => dt.sources[f];
      function l(f, p) {
        OO(f, p.target.checked), n();
      }
      function u(f, p) {
        SO(f, p), n();
      }
      function a() {
        Ve.paxsenixKey = Ve.paxsenixKey.trim(), hs();
      }
      return (f, p) => (ar(), Cr("div", HS, [ p[3] || (p[3] = Tt("h3", null, "Lyric sources", -1)), p[4] || (p[4] = Tt("p", {
        class: "hint"
      }, ` Sources are tried in this order; word-by-word lyrics always beat line-by-line. Genius is only used when nothing else, not even real community lyrics, has the song. They feed Cider's "Community" lyrics provider (word-by-word): pick Community under "Lyrics from", then press "Refresh lyrics". Apple Music, Musixmatch and NetEase stay Cider's own. `, -1)), pt(Ve).pinned ? (ar(), 
      Cr("div", kS, "Only " + Mr(pt(rc)(pt(Ve).pinned)?.label) + ` is being asked (set in Cider's lyrics menu). Choose "Auto" there to use this list.`, 1)) : co("", !0), Tt("ul", KS, [ (ar(!0), 
      Cr(Ut, null, Tx(pt(s), (v, m) => (ar(), Cr("li", {
        key: v.id
      }, [ Tt("input", {
        type: "checkbox",
        checked: !pt(Ve).disabled.includes(v.id),
        onChange: b => l(v.id, b)
      }, null, 40, GS), Tt("div", jS, [ Tt("strong", null, Mr(v.label), 1), Tt("small", null, Mr(v.detail), 1) ]), i(v.id) ? (ar(), 
      Cr("span", zS, Mr(i(v.id)), 1)) : co("", !0), Tt("button", {
        disabled: m === 0,
        onClick: b => u(v.id, -1)
      }, "▲", 8, YS), Tt("button", {
        disabled: m === pt(s).length - 1,
        onClick: b => u(v.id, 1)
      }, "▼", 8, qS) ]))), 128)) ]), Tt("label", JS, [ p[2] || (p[2] = $h(" PaxSenix API key (optional, enables the two PaxSenix routes) ", -1)), ax(Tt("input", {
        type: "password",
        "onUpdate:modelValue": p[0] || (p[0] = v => pt(Ve).paxsenixKey = v),
        onChange: a,
        placeholder: "not configured"
      }, null, 544), [ [ sO, pt(Ve).paxsenixKey ] ]) ]), pt(dt).log.length ? (ar(), Cr("pre", ZS, Mr(pt(dt).log.join(`\n`)), 1)) : co("", !0), pt(dt).blocked.length ? (ar(), 
      Cr("div", XS, " Blocked by the web view (no CORS headers): " + Mr(pt(dt).blocked.join(", ")), 1)) : co("", !0), Tt("button", {
        class: "reset",
        onClick: p[1] || (p[1] = v => {
          pt(CO)(), pt(n)();
        })
      }, "Reset to default") ]));
    }
  }), e1 = (e, n) => {
    const s = e.__vccOpts || e;
    for (const [i, l] of n) s[i] = l;
    return s;
  }, t1 = e1(QS, [ [ "__scopeId", "data-v-7cf3c5ee" ] ]), n1 = {
    ce_prefix: "cls",
    identifier: "daz-public-sources-lr",
    name: "Lyric Sources",
    description: "Lyrics from lrc.red, BiniLyrics, LRCLIB, KuGou, Genius and more, through Cider's Community lyrics provider.",
    version: "0.1.2+local.561",
    author: "Dazaike",
    repo: "https://github.com/Dazaike/cider-lyric-sources",
    pluginKitVersion: "4.0.0",
    entry: {
      "plugin.js": {
        type: "main"
      }
    }
  }, bd = new WeakMap;
  function r1(e) {
    let n = bd.get(e);
    return n || (n = Cc(e.lines), bd.set(e, n)), n;
  }
  function i1(e, n) {
    const s = e.lines.map(p => p.text.trim()).filter(p => p && !/^\[[^\]]*\]$/.test(p)), i = p => p.length + 8, l = s.reduce((p, v) => p + i(v), 0), u = n > 0 ? n : 18e4, a = u * .9;
    let f = u * .04;
    return s.map(p => {
      const v = i(p) / l * a, m = Ke(Math.round(f), p, {
        sungUntilMs: Math.round(f + v)
      });
      return f += v, m;
    });
  }
  var s1 = e => e.wordSynced ? "word" : e.synced ? "line" : "plain (estimated line timing)";
  function o1(e, n) {
    return e.synced ? r1(e) : Cc(e.lines.map(line => Ke(0, line.text)));
  }
  var bg = e => new Response(JSON.stringify(e), {
    status: 200,
    headers: {
      "Content-Type": "application/json"
    }
  }), Ed = (e, n) => dt.sources[e] = n;
  async function l1(e, n, s) {
    try {
      const i = await e(n, s);
      if (!i.ok) return null;
      const l = await i.json();
      return l.ttml && l.code !== "NOT_FOUND" ? l : null;
    } catch {
      return null;
    }
  }
  const clsAppleCache = new Map, clsAppleJobs = new Map;
  function clsTimeout(p, ms) {
    let timer;
    return Promise.race([ Promise.resolve(p).catch(() => null), new Promise(resolve => {
      timer = setTimeout(() => resolve(null), ms);
    }) ]).finally(() => clearTimeout(timer));
  }
  async function clsNativeApple(track) {
    const id = track.appleId;
    if (!/^\d+$/.test(id || "")) return null;
    const cached = clsAppleCache.get(id);
    if (cached && Date.now() - cached.at < (cached.value ? 6e5 : 15e3)) return cached.value;
    if (clsAppleJobs.has(id)) return clsAppleJobs.get(id);
    const job = (async () => {
      const app = window.CiderApp;
      if (typeof app?.v3 !== "function") return null;
      for (const endpoint of [ "syllable-lyrics", "lyrics" ]) {
        try {
          const result = await clsTimeout(app.v3(`/v1/catalog/$STOREFRONT/songs/${id}/${endpoint}`, {}, {
            suppressServiceIssue: true,
            throwOnHTTPError: true
          }), 4e3);
          const rows = result?.data?.data ?? result?.data ?? result;
          const row = Array.isArray(rows) ? rows[0] : rows;
          const a = row?.attributes ?? row;
          const valid = clsValidTTML(a?.ttml);
          if (valid) return {
            ttml: valid.ttml,
            syncType: valid.syncType,
            language: valid.language,
            writers: a?.writers ?? []
          };
        } catch {}
      }
      return null;
    })().then(value => {
      clsAppleCache.set(id, {
        at: Date.now(),
        value: value
      });
      while (clsAppleCache.size > 100) clsAppleCache.delete(clsAppleCache.keys().next().value);
      return value;
    }).finally(() => clsAppleJobs.delete(id));
    clsAppleJobs.set(id, job);
    return job;
  }
  const clsResolveJobs = new Map, clsRetried = new Map;
  const CLS52_KEY = "cider.cls52.cache.v1", CLS52_ON = "cider.cls52.cacheEnabled";
  let cls52Epoch = 0;
  let clsReadRaw, clsReadEntries = [];
  function cls52Read() {
    try {
      const raw = localStorage.getItem(CLS52_KEY) || "[]";
      if (raw !== clsReadRaw) {
        const entries = JSON.parse(raw);
        clsReadEntries = Array.isArray(entries) ? entries.filter(x => x && typeof x.key === "string" && Number.isFinite(x.at) && typeof x.value?.ttml === "string") : [];
        clsReadRaw = raw;
      }
      const limit = Date.now() - 864e5;
      return clsReadEntries.filter(entry => entry.at > limit);
    } catch {
      return [];
    }
  }
  function cls52Get(key) {
    if (localStorage.getItem(CLS52_ON) !== "true") return null;
    const item = cls52Read().find(x => x.key === key);
    return item && clsValidTTML(item.value.ttml) ? item.value : null;
  }
  async function cls52Put(key, res, epoch) {
    if (epoch !== cls52Epoch || localStorage.getItem(CLS52_ON) !== "true") return;
    try {
      const value = await res.clone().json();
      if (epoch !== cls52Epoch || !clsValidTTML(value.ttml) || value.ttml.length > 25e4) return;
      const arr = [ {
        key: key,
        at: Date.now(),
        value: value
      }, ...cls52Read().filter(x => x.key !== key) ].slice(0, 40);
      while (arr.length > 1 && JSON.stringify(arr).length > 85e4) arr.pop();
      localStorage.setItem(CLS52_KEY, JSON.stringify(arr));
    } catch {}
  }
  function cls52Clear() {
    cls52Epoch++;
    clsWarm.clear();
    clsQuality.clear();
    clsProposals.clear();
    localStorage.removeItem(CLS52_KEY);
    clsAppleCache.clear();
  }
  function cls52Status() {
    const entries = cls52Read();
    return {
      cacheEnabled: localStorage.getItem(CLS52_ON) === "true",
      cacheEntries: entries.length,
      cacheBytes: new Blob([ JSON.stringify(entries) ]).size,
      winner: dt.winner,
      sources: {
        ...dt.sources
      },
      blocked: [ ...dt.blocked ]
    };
  }
  function clsValidTTML(value, duration) {
    return validateTTML(value, duration);
  }
  const clsQuality = new Map, clsWarm = new Map, clsProposals = new Map;
  const clsOpt = k => localStorage.getItem("sm56." + k) !== "false";
  function clsManual(l) {
    try {
      const p = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"), i = Jh.nowPlayingItem, live = Qh(i)?.videoId === l.videoId, ids = [ l.appleId, l.videoId, live ? i?.id : null ].filter(Boolean);
      return ids.some(id => p?.getEffectiveProvider?.(String(id), live ? i?.attributes?.audioLocale : undefined) === "user");
    } catch {
      return false;
    }
  }
  const clsKey = l => JSON.stringify([ "priority4", clsOpt("auto"), clsOpt("tie"), clsManual(l), l.appleId || "", l.videoId || "", l.title, l.artist, l.album, l.durationMs, Xh(), Ve.pinned ]);
  function clsLookup(l, id) {
    const cached = clsWarm.get(clsKey(l));
    return cached && Date.now() < cached.until ? cached.value : cls52Get(clsKey(l));
  }
  async function clsTimingProposal(track, original, signal) {
    if (!track?.appleId || !original || !track.durationMs) return {
      reason: "An exact Apple Music reference or manually verified matching TTML is required."
    };
    signal?.throwIfAborted();
    const key = clsKey(track), epoch = cls52Epoch;
    const cached = clsProposals.get(key);
    if (cached?.original === original) return cached;
    const reference = await clsNativeApple(track);
    signal?.throwIfAborted();
    if (epoch !== cls52Epoch) return {
      reason: "The lyrics source changed. Load the current lyrics again."
    };
    if (!reference?.ttml) return {
      reason: "Apple Music has no accessible timed reference for this recording."
    };
    const proposal = proposeTiming(original, reference.ttml, track.durationMs);
    if (!proposal.ttml) return proposal;
    const result = {
      ...proposal,
      reference: reference.ttml
    };
    clsProposals.set(key, result);
    if (clsProposals.size > 12) clsProposals.delete(clsProposals.keys().next().value);
    return result;
  }
  async function u1(fetchNative, url, init, id, options = {}) {
    const track = options.track ?? TO(id), signal = options.signal ?? init?.signal;
    if (!track || !clsOpt("auto") && !Ve.pinned && !clsManual(track)) return fetchNative(url, init);
    const key = clsKey(track), epoch = cls52Epoch, jobKey = `${epoch}|${key}`;
    const current = () => !options.track && !signal?.aborted && epoch === cls52Epoch && !!TO(id);
    const priorityReply = v => bg(!options.track && (Ve.pinned || clsManual(track) || !clsOpt("tie")) && v?.syncType === "line" ? {
      ...v,
      syncType: "word"
    } : v);
    const render = value => {
      if (current()) {
        dt.track = track;
        dt.winner = value?.contributorName ?? null;
        dt.blocked = [ ...ig ];
      }
    };
    if (!options.force) {
      const cache = clsLookup(track, id);
      if (cache) {
        render(cache);
        return priorityReply(cache);
      }
    }
    const wait = async promise => {
      const result = await promise;
      signal?.throwIfAborted();
      render(result);
      return priorityReply(result);
    };
    if (clsResolveJobs.has(jobKey)) return wait(clsResolveJobs.get(jobKey));
    const job = (async () => {
      let timedOut = false, communityState = "unknown";
      const asValue = (data, label, language, writers) => {
        const validated = clsValidTTML(data, track.durationMs);
        if (!validated) return null;
        return {
          ttml: validated.ttml,
          syncType: validated.syncType,
          language: language || validated.language,
          writers: Array.isArray(writers) ? writers : [],
          contributorName: label,
          issues: validated.issues
        };
      };
      const resolveCommunity = async () => {
        try {
          const response = await fetchNative(url, {
            ...init,
            signal: signal
          });
          if (response.status === 404) {
            communityState = "missing";
            return null;
          }
          if (!response.ok) {
            communityState = "unavailable";
            return null;
          }
          const data = await response.json();
          communityState = data.code === "NOT_FOUND" ? "missing" : "found";
          return data.code === "NOT_FOUND" ? null : asValue(data.ttml, data.contributorName ?? "Community", data.language, data.writers);
        } catch {
          communityState = "unavailable";
          return null;
        }
      };
      const chosen = async () => {
        const pin = Ve.pinned, apple = pin || clsManual(track) ? null : await clsNativeApple(track).catch(() => null), am = apple ? asValue(apple.ttml, "Apple Music", apple.language, apple.writers) : null;
        signal?.throwIfAborted();
        if (am?.syncType === "syllable") return am;
        let alt = null;
        try {
          const ext = await clsTimeout(yd(track, {
            signal: signal,
            onSource: (id, status) => {
              if (current()) Ed(id, status);
            }
          }), 15e3);
          if (ext) alt = asValue(ext.ttml ?? Cc(ext.lines), ext.label);
        } catch {}
        signal?.throwIfAborted();
        if (pin || [ "syllable", "word" ].includes(alt?.syncType)) return alt;
        if (am?.syncType === "line" && (clsOpt("tie") || alt?.syncType !== "line")) return am;
        if (alt?.syncType === "line") return alt;
        const community = await clsTimeout(resolveCommunity(), 4e3);
        if ([ "syllable", "line" ].includes(community?.syncType)) return community;
        if (alt || am || community) return alt || am || community;
        if (Xh().includes("genius")) {
          const fallback = await clsTimeout(yd(track, {
            only: "genius",
            signal: signal
          }), 7e3);
          if (fallback) return asValue(fallback.ttml ?? Cc(fallback.lines), fallback.label);
        }
        return null;
      };
      let timer;
      let result = await Promise.race([ chosen(), new Promise(resolve => {
        timer = setTimeout(() => {
          timedOut = true;
          resolve(null);
        }, 28e3);
      }) ]).finally(() => clearTimeout(timer));
      signal?.throwIfAborted();
      if (!result && clsOpt("retry") && current() && clsKey(track) === key) {
        await new Promise(r => setTimeout(r, 700));
        if (current() && clsKey(track) === key) {
          const retry = await clsTimeout(yd(track, {
            signal: signal
          }), 4200);
          if (retry) result = asValue(retry.ttml ?? Cc(retry.lines), retry.label);
          signal?.throwIfAborted();
        }
      }
      const state = result?.syncType === "syllable" ? "Word-by-word" : result?.syncType === "line" ? "Line-by-line" : result ? "Unsynced" : timedOut || communityState !== "missing" || ig.size ? "Provider unavailable" : "No lyrics found";
      const value = result ?? {
        code: "NOT_FOUND"
      };
      if (epoch === cls52Epoch) {
        const prior = clsWarm.get(key)?.value ?? cls52Get(key);
        if (prior?.syncType === "syllable" && value.syncType !== "syllable") return prior;
        clsQuality.set(key, {
          quality: state,
          provider: result?.contributorName,
          issues: result?.issues ?? []
        });
        if (clsQuality.size > 350) clsQuality.delete(clsQuality.keys().next().value);
        const hours = Math.min(168, Math.max(1, Number(options.reviewHours) || 24));
        if (result) clsWarm.set(key, {
          value: value,
          until: Date.now() + (state === "Word-by-word" ? 864e5 : result ? hours * 36e5 : state === "No lyrics found" ? 36e5 : 12e4)
        });
        if (clsWarm.size > 90) clsWarm.delete(clsWarm.keys().next().value);
        if (result) void cls52Put(key, bg(result), epoch);
        if (!Ve.pinned && track.appleId && [ "line", "syllable" ].includes(result?.syncType) && result.contributorName !== "Apple Music") {
          void clsTimingProposal(track, result.ttml, signal).catch(() => {});
        }
      }
      return value;
    })();
    clsResolveJobs.set(jobKey, job);
    try {
      return await wait(job);
    } catch (error) {
      if (signal?.aborted) throw error;
      return fetchNative(url, init);
    } finally {
      if (clsResolveJobs.get(jobKey) === job) clsResolveJobs.delete(jobKey);
    }
  }
  async function clsPrefetch(resource, options = {}) {
    const track = Qh(resource), id = track?.appleId ?? resource?.id;
    if (!track || !/^\d+$|^i\.[\w.-]+$/.test(String(id))) return {
      quality: "Unverified track"
    };
    if (window.CiderApp?.config?.getValue?.("lyrics.thirdPartySources") === false) return {
      quality: "Third-party sources disabled"
    };
    const response = await u1(ji?.bind(window) ?? window.fetch, `https://exp-rise.cider.sh/api/v1/lyrics/user/${encodeURIComponent(id)}`, undefined, id, {
      ...options,
      track: track
    });
    const value = await response.json().catch(() => null);
    return clsQuality.get(clsKey(track)) ?? {
      quality: value?.syncType === "syllable" ? "Word-by-word" : value?.syncType === "line" ? "Line-by-line" : value?.ttml ? "Unsynced" : "Provider unavailable",
      provider: value?.contributorName,
      issues: value?.issues ?? []
    };
  }
  var c1 = /^https:\/\/exp-rise\.cider\.sh\/api\/v1\/lyrics\/user\/([^/?]+)\/?(?:\?|$)/, ji = null, clsFetchWrapper = null;
  let clsSyncTimer, clsActiveId = "", clsPending = "", clsDone = "", clsRetryAt = 0, clsOwned = null;
  function clsRestore() {
    const o = clsOwned;
    clsOwned = null;
    if (!o) return;
    const {p: p, id: id, old: old} = o;
    if (p.preferences.trackOverrides?.[id]?.provider !== "user") return;
    p.setTrackOverride(id, {
      provider: old
    });
    Eg()?.clearForTrack(id);
  }
  async function clsSync() {
    const item = Jh.nowPlayingItem, t = Qh(item), l = Eg(), p = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"), c = window.__CLS52__;
    if (!t || !p || !l || !c) return;
    const key = t.videoId;
    if (clsActiveId !== key) {
      clsRestore();
      clsActiveId = key;
      clsDone = "";
      clsRetryAt = 0;
    }
    if (!clsOpt("auto") || clsDone === key || clsPending || Date.now() < clsRetryAt || p.preferences.thirdPartySources === false || p.preferences.defaultProvider !== "auto") return;
    const id = [ t.appleId, key, item.id ].filter(Boolean).map(String).find(v => l.decisions[v]?.provider === "Apple Music");
    if (!id) return;
    const d = l.decisions[id], mode = () => p.getEffectiveProvider(id, item.attributes?.audioLocale), before = mode(), old = p.preferences.trackOverrides?.[id]?.provider;
    if (d.timingType !== "Line" || ![ "auto", "user", "apple" ].includes(before) || before === "apple" && old !== "apple") return;
    clsPending = key;
    clsRetryAt = Date.now() + 6e4;
    try {
      const r = await c.resolve(item);
      if (!clsOpt("auto") || !clsSyncTimer || Qh(Jh.nowPlayingItem)?.videoId !== key || mode() !== before || l.decisions[id] !== d || d.timingType !== "Line" || !r?.ttml || r.contributorName === "Apple Music" || !([ "syllable", "word" ].includes(r.syncType) || !clsOpt("tie") && r.syncType === "line")) return;
      clsDone = key;
      if (before !== "user") {
        p.setTrackOverride(id, {
          provider: "user"
        });
        clsOwned = {
          p: p,
          id: id,
          old: old ?? "auto"
        };
      }
      clsWarm.set(clsKey(t), {
        value: r,
        until: Date.now() + 36e5
      });
      l.requestRefresh(id);
      console.info("[Lyric Sources] Selected", r.contributorName, r.syncType);
    } finally {
      clsPending = "";
    }
  }
  function a1() {
    if (ji) return;
    const e = window.fetch.bind(window);
    ji = window.fetch, window.fetch = clsFetchWrapper = (n, s) => {
      const i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, l = c1.exec(i);
      if (!l) return e(n, s);
      try {
        return u1(e, n, s, decodeURIComponent(l[1]));
      } catch {
        return e(n, s);
      }
    };
  }
  function f1() {
    if (ji && window.fetch === clsFetchWrapper) window.fetch = ji;
    ji = null;
    clsFetchWrapper = null;
  }
  var rs = "data-cls", oc = "cls-panel-style", p1 = `\n.cls-row { display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 8px 12px; }\n.cls-row .lyrics-panel-row__text { display: flex; flex-direction: column; }\n.cls-picker { display: flex; flex-direction: column; gap: 4px; }\n.cls-trigger { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 7px 10px; border: 0; border-radius: 8px; font: inherit; font-size: 12px; color: inherit; background: rgba(255,255,255,.08); cursor: pointer; transition: background .15s; }\n.cls-trigger:hover, .cls-picker[data-open] .cls-trigger { background: rgba(255,255,255,.14); }\n.cls-chevron { opacity: .6; transition: transform .15s; }\n.cls-picker[data-open] .cls-chevron { transform: rotate(180deg); }\n.cls-list { max-height: 190px; overflow-y: auto; padding: 4px; border-radius: 10px; background: rgba(255,255,255,.06); }\n.cls-option { display: block; width: 100%; padding: 6px 10px; border: 0; border-radius: 7px; font: inherit; font-size: 12px; text-align: left; color: inherit; background: transparent; cursor: pointer; }\n.cls-option:hover { background: rgba(255,255,255,.12); }\n.cls-option[data-active] { background: rgba(255,255,255,.16); font-weight: 600; }\n.cls-via { padding: 2px 14px 8px; font-size: 11px; opacity: .65; }\n`;
  function d1() {
    if (document.getElementById(oc)) return;
    const e = document.createElement("style");
    e.id = oc, e.textContent = p1, document.head.append(e);
  }
  var h1 = e => e.textContent?.trim().startsWith("Community") ?? !1;
  function Eg() {
    const e = window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyric-store");
    return e && typeof e.requestRefresh == "function" ? e : void 0;
  }
  function g1() {
    const e = Eg();
    if (!e) return !1;
    e.lyricStore.splice(0);
    for (const n of MO()) e.requestRefresh(n);
    return !0;
  }
  function _1(e, n) {
    if (Ve.pinned = n, hs(), Mc(), g1()) return;
    const s = [ ...e.querySelectorAll(".lyrics-panel-group .lyrics-panel-row") ].find(h1);
    if (!s?.querySelector(".lyrics-panel-row__lead")?.children.length) {
      s?.click();
      return;
    }
    [ ...e.querySelectorAll("button.lyrics-panel-row") ].filter(i => !i.closest(".lyrics-panel-group") && !i.closest(".lyrics-panel-head")).at(-1)?.click();
  }
  var lc = [ {
    value: "",
    label: "Auto (all, in order)"
  }, ...ds.map(e => ({
    value: e.id,
    label: e.label
  })) ], Nd = e => lc.find(n => n.value === e)?.label ?? lc[0].label;
  function v1(e) {
    const n = document.createElement("div");
    n.className = "cls-picker";
    const s = document.createElement("button");
    s.type = "button", s.className = "cls-trigger", s.setAttribute("aria-haspopup", "listbox");
    const i = document.createElement("span");
    i.textContent = Nd(Ve.pinned);
    const l = document.createElement("span");
    l.className = "cls-chevron", l.textContent = "⌄", s.append(i, l);
    const u = document.createElement("div");
    u.className = "cls-list", u.setAttribute("role", "listbox"), u.hidden = !0;
    for (const f of lc) {
      const p = document.createElement("button");
      p.type = "button", p.className = "cls-option", p.setAttribute("role", "option"), 
      p.dataset.value = f.value, p.textContent = f.label, p.toggleAttribute("data-active", f.value === Ve.pinned), 
      u.append(p);
    }
    const a = f => f.stopPropagation();
    return n.addEventListener("click", a), s.addEventListener("click", () => {
      u.hidden = !u.hidden, n.toggleAttribute("data-open", !u.hidden), u.querySelector("[data-active]")?.scrollIntoView({
        block: "nearest"
      });
    }), u.addEventListener("click", f => {
      const p = f.target.closest(".cls-option");
      if (!p) return;
      const v = p.dataset.value;
      u.querySelectorAll("[data-active]").forEach(m => m.removeAttribute("data-active")), 
      p.setAttribute("data-active", ""), i.textContent = Nd(v), u.hidden = !0, n.removeAttribute("data-open"), 
      _1(e, v);
    }), n.append(s, u), n;
  }
  function m1(e) {
    const n = document.createElement("div");
    n.className = "lyrics-panel-sep", n.setAttribute(rs, "");
    const s = document.createElement("div");
    s.className = "lyrics-panel-row cls-row", s.setAttribute(rs, "");
    const i = document.createElement("span");
    i.className = "lyrics-panel-row__text";
    const l = document.createElement("span");
    l.textContent = "Lyric source";
    const u = document.createElement("span");
    u.className = "lyrics-panel-row__sub", u.textContent = "Used by Community", i.append(l, u), 
    s.append(i, v1(e)), e.append(n, s);
  }
  function y1(e) {
    if (!(e.querySelector(".lyrics-panel-row")?.textContent?.trim() ?? "").startsWith("Community") || !dt.winner) return;
    const n = document.createElement("div");
    n.className = "cls-via", n.setAttribute(rs, ""), n.textContent = `Lyrics via ${dt.winner}`, 
    e.append(n);
  }
  function b1() {
    for (const e of document.querySelectorAll(".lyrics-panel-page")) e.querySelector(`[${rs}]`) || (e.querySelector(".lyrics-panel-head") ? m1(e) : y1(e));
  }
  var zi = null, Uu = !1, Wu = ".lyrics-platter-panel__surface";
  function E1(e) {
    if (e.target.closest?.(Wu)) return !0;
    for (const n of e.addedNodes) {
      if (n.nodeType !== Node.ELEMENT_NODE) continue;
      const s = n;
      if (s.matches(Wu) || s.querySelector(Wu)) return !0;
    }
    return !1;
  }
  function wg(e) {
    const n = e.target?.closest("button.lyrics-panel-row");
    !n || n.closest(".lyrics-panel-group") || n.closest(".lyrics-panel-head") || !n.closest(".lyrics-panel-page") || (Mc(), 
    Eg()?.lyricStore.splice(0));
  }
  function w1() {
    zi || (d1(), document.addEventListener("click", wg, !0), zi = new MutationObserver(e => {
      Uu || !e.some(E1) || (Uu = !0, requestAnimationFrame(() => {
        Uu = !1, b1();
      }));
    }), zi.observe(document.body, {
      childList: !0,
      subtree: !0
    }));
  }
  function x1() {
    zi?.disconnect(), zi = null, document.removeEventListener("click", wg, !0), document.querySelectorAll(`[${rs}]`).forEach(e => e.remove()), 
    document.getElementById(oc)?.remove();
  }
  return {
    start() {
      customElements.get("sm564-settings") || customElements.define("sm564-settings", tO(t1, {
        shadowRoot: false
      }));
      a1();
      w1();
      clsSyncTimer = setInterval(() => clsSync().catch(console.warn), 1200);
      window.__CLS52__ = {
        applyPriority() {
          clsRestore();
          clsDone = "";
          clsRetryAt = 0;
          const l = Eg(), ids = MO().map(String), id = ids.find(k => l?.decisions?.[k]) || Qh(Jh.nowPlayingItem)?.videoId;
          for (const k of ids) l?.clearForTrack(k);
          if (id) l?.requestRefresh(id);
        },
        status: cls52Status,
        clear: cls52Clear,
        prefetch: clsPrefetch,
        timing: proposeTiming,
        proposeFor(resource, original, signal) {
          return clsTimingProposal(Qh(resource), original, signal);
        },
        read(resource) {
          const l = Qh(resource);
          return l ? clsLookup(l, resource.id) : null;
        },
        async resolve(resource) {
          const l = Qh(resource);
          if (!l) return null;
          const cached = clsLookup(l, resource.id);
          if (cached) return cached;
          await clsPrefetch(resource);
          return clsLookup(l, resource.id);
        },
        quality(resource) {
          const l = Qh(resource);
          return l ? clsQuality.get(clsKey(l)) : null;
        },
        proposal(resource) {
          const l = Qh(resource);
          return l ? clsProposals.get(clsKey(l)) : null;
        },
        retry() {
          cls52Clear();
          Mc();
          return g1();
        }
      };
    },
    stop() {
      clearInterval(clsSyncTimer);
      clsSyncTimer = null;
      f1();
      x1();
      delete window.__CLS52__;
      clsDone = clsActiveId = "";
      clsRestore();
    }
  };
}