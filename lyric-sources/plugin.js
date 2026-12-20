import {validateTTML,proposeTiming} from './timing.js';
(function(){try{if(typeof document<"u"){var e=document.createElement("style");e.appendChild(document.createTextNode(`.cls-settings[data-v-7cf3c5ee]{flex-direction:column;gap:12px;max-width:720px;display:flex}.hint[data-v-7cf3c5ee]{opacity:.7;margin:0}.row[data-v-7cf3c5ee]{align-items:center;gap:8px;display:flex}.sources[data-v-7cf3c5ee]{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.sources li[data-v-7cf3c5ee]{background:#7f7f7f1f;border-radius:8px;align-items:center;gap:10px;padding:6px 10px;display:flex}.text[data-v-7cf3c5ee]{flex-direction:column;flex:1;min-width:0;display:flex}.text small[data-v-7cf3c5ee]{opacity:.6;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.state[data-v-7cf3c5ee]{opacity:.7;font-size:11px}button[data-v-7cf3c5ee]{cursor:pointer}.key[data-v-7cf3c5ee]{flex-direction:column;gap:4px;display:flex}.blocked[data-v-7cf3c5ee]{opacity:.7;font-size:12px}.log[data-v-7cf3c5ee]{opacity:.8;white-space:pre-wrap;margin:0;font-size:11px}
/*$vite$:1*/`)),document.head.appendChild(e)}}catch(a){console.error("vite-plugin-css-injected-by-js",a)}})();
var J0 = (e, n) => () => (n || (e((n = { exports: {} }).exports, n, n.exports), e = null), n.exports);
// @__NO_SIDE_EFFECTS__
function Zn(e) {
  const n = /* @__PURE__ */ Object.create(null);
  for (const s of e.split(",")) n[s] = 1;
  return (s) => s in n;
}
var Oe = process.env.NODE_ENV !== "production" ? Object.freeze({}) : {}, Dr = process.env.NODE_ENV !== "production" ? Object.freeze([]) : [], Qe = () => {
}, Cd = () => !1, is = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Yi = (e) => e.startsWith("onUpdate:"), Me = Object.assign, uc = (e, n) => {
  const s = e.indexOf(n);
  s > -1 && e.splice(s, 1);
}, Z0 = Object.prototype.hasOwnProperty, _e = (e, n) => Z0.call(e, n), J = Array.isArray, qn = (e) => ss(e) === "[object Map]", So = (e) => ss(e) === "[object Set]", up = (e) => ss(e) === "[object Date]", ne = (e) => typeof e == "function", Te = (e) => typeof e == "string", _n = (e) => typeof e == "symbol", ye = (e) => e !== null && typeof e == "object", cc = (e) => (ye(e) || ne(e)) && ne(e.then) && ne(e.catch), Ad = Object.prototype.toString, ss = (e) => Ad.call(e), ac = (e) => ss(e).slice(8, -1), Go = (e) => ss(e) === "[object Object]", fc = (e) => Te(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Ui = /* @__PURE__ */ Zn(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), X0 = /* @__PURE__ */ Zn("bind,cloak,else-if,else,for,html,if,model,on,once,pre,show,slot,text,memo"), jo = (e) => {
  const n = /* @__PURE__ */ Object.create(null);
  return ((s) => n[s] || (n[s] = e(s)));
}, Q0 = /-\w/g, ct = jo((e) => e.replace(Q0, (n) => n.slice(1).toUpperCase())), ew = /\B([A-Z])/g, Wt = jo((e) => e.replace(ew, "-$1").toLowerCase()), zo = jo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Ar = jo((e) => e ? `on${zo(e)}` : ""), Cn = (e, n) => !Object.is(e, n), ri = (e, ...n) => {
  for (let s = 0; s < e.length; s++) e[s](...n);
}, Co = (e, n, s, i = !1) => {
  Object.defineProperty(e, n, {
    configurable: !0,
    enumerable: !1,
    writable: i,
    value: s
  });
}, pc = (e) => {
  const n = parseFloat(e);
  return isNaN(n) ? e : n;
}, cp = (e) => {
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
  return e.replace(rw, (s) => s.startsWith("/*") ? "" : s).split(tw).forEach((s) => {
    if (s) {
      const i = s.split(nw);
      i.length > 1 && (n[i[0].trim()] = i[1].trim());
    }
  }), n;
}
function hc(e) {
  let n = "";
  if (Te(e)) n = e;
  else if (J(e)) for (let s = 0; s < e.length; s++) {
    const i = hc(e[s]);
    i && (n += i + " ");
  }
  else if (ye(e))
    for (const s in e) e[s] && (n += s + " ");
  return n.trim();
}
var sw = "html,body,base,head,link,meta,style,title,address,article,aside,footer,header,hgroup,h1,h2,h3,h4,h5,h6,nav,section,div,dd,dl,dt,figcaption,figure,picture,hr,img,li,main,ol,p,pre,ul,a,b,abbr,bdi,bdo,br,cite,code,data,dfn,em,i,kbd,mark,q,rp,rt,ruby,s,samp,small,span,strong,sub,sup,time,u,var,wbr,area,audio,map,track,video,embed,object,param,source,canvas,script,noscript,del,ins,caption,col,colgroup,table,thead,tbody,td,th,tr,button,datalist,fieldset,form,input,label,legend,meter,optgroup,option,output,progress,select,textarea,details,dialog,menu,summary,template,blockquote,iframe,tfoot", ow = "svg,animate,animateMotion,animateTransform,circle,clipPath,color-profile,defs,desc,discard,ellipse,feBlend,feColorMatrix,feComponentTransfer,feComposite,feConvolveMatrix,feDiffuseLighting,feDisplacementMap,feDistantLight,feDropShadow,feFlood,feFuncA,feFuncB,feFuncG,feFuncR,feGaussianBlur,feImage,feMerge,feMergeNode,feMorphology,feOffset,fePointLight,feSpecularLighting,feSpotLight,feTile,feTurbulence,filter,foreignObject,g,hatch,hatchpath,image,line,linearGradient,marker,mask,mesh,meshgradient,meshpatch,meshrow,metadata,mpath,path,pattern,polygon,polyline,radialGradient,rect,set,solidcolor,stop,switch,symbol,text,textPath,title,tspan,unknown,use,view", lw = "annotation,annotation-xml,maction,maligngroup,malignmark,math,menclose,merror,mfenced,mfrac,mfraction,mglyph,mi,mlabeledtr,mlongdiv,mmultiscripts,mn,mo,mover,mpadded,mphantom,mprescripts,mroot,mrow,ms,mscarries,mscarry,msgroup,msline,mspace,msqrt,msrow,mstack,mstyle,msub,msubsup,msup,mtable,mtd,mtext,mtr,munder,munderover,none,semantics", uw = /* @__PURE__ */ Zn(sw), cw = /* @__PURE__ */ Zn(ow), aw = /* @__PURE__ */ Zn(lw), fw = "itemscope,allowfullscreen,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", pw = /* @__PURE__ */ Zn(fw);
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
  s || (s = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [l, u] = s;
  if (l.has(e) || u.has(n)) return l.get(e) === n && u.get(n) === e;
  l.set(e, n), u.set(n, e);
  const a = i(e, n, s);
  return l.delete(e), u.delete(n), a;
}
function Yo(e, n, s) {
  if (e === n) return !0;
  let i = up(e), l = up(n);
  return i || l ? i && l ? e.getTime() === n.getTime() : !1 : (i = _n(e), l = _n(n), i || l ? e === n : (i = J(e), l = J(n), i || l ? i && l ? pp(e, n, s, dw) : !1 : (i = ye(e), l = ye(n), i || l ? !i || !l ? !1 : pp(e, n, s, hw) : String(e) === String(n))));
}
var Td = (e) => !!(e && e.__v_isRef === !0), Mr = (e) => Te(e) ? e : e == null ? "" : J(e) || ye(e) && (e.toString === Ad || !ne(e.toString)) ? Td(e) ? Mr(e.value) : JSON.stringify(e, Dd, 2) : String(e), Dd = (e, n) => Td(n) ? Dd(e, n.value) : qn(n) ? { [`Map(${n.size})`]: [...n.entries()].reduce((s, [i, l], u) => (s[Eu(i, u) + " =>"] = l, s), {}) } : So(n) ? { [`Set(${n.size})`]: [...n.values()].map((s) => Eu(s)) } : _n(n) ? Eu(n) : ye(n) && !J(n) && !Go(n) ? String(n) : n, Eu = (e, n = "") => {
  var s;
  return _n(e) ? `Symbol(${(s = e.description) != null ? s : n})` : e;
};
function vn(e, ...n) {
  console.warn(`[Vue warn] ${e}`, ...n);
}
var ut, gw = class {
  constructor(e = !1) {
    this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && ut && (ut.active ? (this.parent = ut, this.index = (ut.scopes || (ut.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
      if (ut === this) ut = this.prevScope;
      else {
        let e = ut;
        for (; e; ) {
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
var Ne, wu = /* @__PURE__ */ new WeakSet(), Id = class {
  constructor(e) {
    this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ut && (ut.active ? ut.effects.push(this) : this.flags &= -2);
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
      process.env.NODE_ENV !== "production" && Ne !== this && vn("Active effect was not restored correctly - this is likely a Vue internal bug."), Vd(this), Ne = e, gn = n, this.flags &= -3;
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
  for (; Wi; ) {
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
  for (let n = e.deps; n; n = n.nextDep)
    n.version = -1, n.prevActiveLink = n.dep.activeLink, n.dep.activeLink = n;
}
function Vd(e) {
  let n, s = e.depsTail, i = s;
  for (; i; ) {
    const l = i.prevDep;
    i.version === -1 ? (i === s && (s = l), vc(i), vw(i)) : n = i, i.dep.activeLink = i.prevActiveLink, i.prevActiveLink = void 0, i = l;
  }
  e.deps = n, e.depsTail = s;
}
function Bu(e) {
  for (let n = e.deps; n; n = n.nextDep) if (n.dep.version !== n.version || n.dep.computed && ($d(n.dep.computed) || n.dep.version !== n.version)) return !0;
  return !!e._dirty;
}
function $d(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qi) || (e.globalVersion = qi, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Bu(e)))) return;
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
  const { dep: s, prevSub: i, nextSub: l } = e;
  if (i && (i.nextSub = l, e.prevSub = void 0), l && (l.prevSub = i, e.nextSub = void 0), process.env.NODE_ENV !== "production" && s.subsHead === e && (s.subsHead = l), s.subs === e && (s.subs = i, !i && s.computed)) {
    s.computed.flags &= -5;
    for (let u = s.computed.deps; u; u = u.nextDep) vc(u, !0);
  }
  !n && !--s.sc && s.map && s.map.delete(s.key);
}
function vw(e) {
  const { prevDep: n, nextDep: s } = e;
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
  const { cleanup: n } = e;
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
    this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0, process.env.NODE_ENV !== "production" && (this.subsHead = void 0);
  }
  track(e) {
    if (!Ne || !gn || Ne === this.computed) return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== Ne)
      n = this.activeLink = new mw(Ne, this), Ne.deps ? (n.prevDep = Ne.depsTail, Ne.depsTail.nextDep = n, Ne.depsTail = n) : Ne.deps = Ne.depsTail = n, Ud(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const s = n.nextDep;
      s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = Ne.depsTail, n.nextDep = void 0, Ne.depsTail.nextDep = n, Ne.depsTail = n, Ne.deps === n && (Ne.deps = s);
    }
    return process.env.NODE_ENV !== "production" && Ne.onTrack && Ne.onTrack(Me({ effect: Ne }, e)), n;
  }
  trigger(e) {
    this.version++, qi++, this.notify(e);
  }
  notify(e) {
    gc();
    try {
      if (process.env.NODE_ENV !== "production")
        for (let n = this.subsHead; n; n = n.nextSub) n.sub.onTrigger && !(n.sub.flags & 8) && n.sub.onTrigger(Me({ effect: n.sub }, e));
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
    s !== e && (e.prevSub = s, s && (s.nextSub = e)), process.env.NODE_ENV !== "production" && e.dep.subsHead === void 0 && (e.dep.subsHead = e), e.dep.subs = e;
  }
}
var Hu = /* @__PURE__ */ new WeakMap(), Rr = /* @__PURE__ */ Symbol(process.env.NODE_ENV !== "production" ? "Object iterate" : ""), ku = /* @__PURE__ */ Symbol(process.env.NODE_ENV !== "production" ? "Map keys iterate" : ""), Ji = /* @__PURE__ */ Symbol(process.env.NODE_ENV !== "production" ? "Array iterate" : "");
function Xe(e, n, s) {
  if (gn && Ne) {
    let i = Hu.get(e);
    i || Hu.set(e, i = /* @__PURE__ */ new Map());
    let l = i.get(s);
    l || (i.set(s, l = new mc()), l.map = i, l.key = s), process.env.NODE_ENV !== "production" ? l.track({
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
  const f = (p) => {
    p && (process.env.NODE_ENV !== "production" ? p.trigger({
      target: e,
      type: n,
      key: s,
      newValue: i,
      oldValue: l,
      oldTarget: u
    }) : p.trigger());
  };
  if (gc(), n === "clear") a.forEach(f);
  else {
    const p = J(e), v = p && fc(s);
    if (p && s === "length") {
      const m = Number(i);
      a.forEach((b, O) => {
        (O === "length" || O === Ji || !_n(O) && O >= m) && f(b);
      });
    } else
      switch ((s !== void 0 || a.has(void 0)) && f(a.get(s)), v && f(a.get(Ji)), n) {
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
  const n = /* @__PURE__ */ ce(e);
  return n === e || (Xe(n, "iterate", Ji), /* @__PURE__ */ xt(e)) ? n : /* @__PURE__ */ rn(e) ? /* @__PURE__ */ Jn(e) ? n.map((s) => dr(sn(s))) : n.map(dr) : n.map(sn);
}
function qo(e) {
  return Xe(e = /* @__PURE__ */ ce(e), "iterate", Ji), e;
}
function On(e, n) {
  return /* @__PURE__ */ rn(e) ? dr(/* @__PURE__ */ Jn(e) ? sn(n) : n) : sn(n);
}
var yw = {
  __proto__: null,
  [Symbol.iterator]() {
    return xu(this, Symbol.iterator, (e) => On(this, e));
  },
  concat(...e) {
    return ni(this).concat(...e.map((n) => J(n) ? ni(n) : n));
  },
  entries() {
    return xu(this, "entries", (e) => (e[1] = On(this, e[1]), e));
  },
  every(e, n) {
    return Hn(this, "every", e, n, void 0, arguments);
  },
  filter(e, n) {
    return Hn(this, "filter", e, n, (s) => s.map((i) => On(this, i)), arguments);
  },
  find(e, n) {
    return Hn(this, "find", e, n, (s) => On(this, s), arguments);
  },
  findIndex(e, n) {
    return Hn(this, "findIndex", e, n, void 0, arguments);
  },
  findLast(e, n) {
    return Hn(this, "findLast", e, n, (s) => On(this, s), arguments);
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
    return xu(this, "values", (e) => On(this, e));
  }
};
function xu(e, n, s) {
  const i = qo(e), l = i[n], u = l.call(i);
  if (i !== e && !/* @__PURE__ */ xt(e)) {
    if (u[Symbol.toStringTag] === "Array Iterator") {
      const a = Object.create(Object.getPrototypeOf(u));
      return a.next = () => hp(u.next(), s), l !== Wd[n] && Object.defineProperties(a, {
        return: { get() {
          const f = u.return;
          return typeof f == "function" ? f.bind(u) : f;
        } },
        throw: { get() {
          const f = u.throw;
          return typeof f == "function" ? f.bind(u) : f;
        } }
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
  const a = qo(e), f = a !== e && !/* @__PURE__ */ xt(e), p = a[n];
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
  const l = qo(e), u = l !== e && !/* @__PURE__ */ xt(e);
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
  const i = /* @__PURE__ */ ce(e);
  Xe(i, "iterate", Ji);
  const l = i[n](...s);
  return (l === -1 || l === !1) && /* @__PURE__ */ Ao(s[0]) ? (s[0] = /* @__PURE__ */ ce(s[0]), i[n](...s)) : l;
}
function Ii(e, n, s = []) {
  tn(), gc();
  const i = (/* @__PURE__ */ ce(e))[n].apply(e, s);
  return _c(), nn(), i;
}
var bw = /* @__PURE__ */ Zn("__proto__,__v_isRef,__isVue"), Bd = new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_n));
function Ew(e) {
  _n(e) || (e = String(e));
  const n = /* @__PURE__ */ ce(this);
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
    if (n === "__v_raw")
      return s === (i ? l ? Yd : zd : l ? jd : Gd).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(s) ? e : void 0;
    const u = J(e);
    if (!i) {
      let f;
      if (u && (f = yw[n])) return f;
      if (n === "hasOwnProperty") return Ew;
    }
    const a = Reflect.get(e, n, /* @__PURE__ */ ze(e) ? e : s);
    if ((_n(n) ? Bd.has(n) : bw(n)) || (i || Xe(e, "get", n), l)) return a;
    if (/* @__PURE__ */ ze(a)) {
      const f = u && fc(n) ? a : a.value;
      return i && ye(f) ? /* @__PURE__ */ Gu(f) : f;
    }
    return ye(a) ? i ? /* @__PURE__ */ Gu(a) : /* @__PURE__ */ ls(a) : a;
  }
}, kd = class extends Hd {
  constructor(e = !1) {
    super(!1, e);
  }
  set(e, n, s, i) {
    let l = e[n];
    const u = J(e) && fc(n);
    if (!this._isShallow) {
      const p = /* @__PURE__ */ rn(l);
      if (!/* @__PURE__ */ xt(s) && !/* @__PURE__ */ rn(s) && (l = /* @__PURE__ */ ce(l), s = /* @__PURE__ */ ce(s)), !u && /* @__PURE__ */ ze(l) && !/* @__PURE__ */ ze(s))
        return p ? (process.env.NODE_ENV !== "production" && vn(`Set operation on key "${String(n)}" failed: target is readonly.`, e[n]), !0) : (l.value = s, !0);
    }
    const a = u ? Number(n) < e.length : _e(e, n), f = Reflect.set(e, n, s, /* @__PURE__ */ ze(e) ? e : i);
    return e === /* @__PURE__ */ ce(i) && f && (a ? Cn(s, l) && An(e, "set", n, s, l) : An(e, "add", n, s)), f;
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
    return process.env.NODE_ENV !== "production" && vn(`Set operation on key "${String(n)}" failed: target is readonly.`, e), !0;
  }
  deleteProperty(e, n) {
    return process.env.NODE_ENV !== "production" && vn(`Delete operation on key "${String(n)}" failed: target is readonly.`, e), !0;
  }
}, ww = /* @__PURE__ */ new kd(), xw = /* @__PURE__ */ new Kd(), Nw = /* @__PURE__ */ new kd(!0), Ow = /* @__PURE__ */ new Kd(!0), Ku = (e) => e, oo = (e) => Reflect.getPrototypeOf(e);
function Sw(e, n, s) {
  return function(...i) {
    const l = this.__v_raw, u = /* @__PURE__ */ ce(l), a = qn(u), f = e === "entries" || e === Symbol.iterator && a, p = e === "keys" && a, v = l[e](...i), m = s ? Ku : n ? dr : sn;
    return !n && Xe(u, "iterate", p ? ku : Rr), Me(Object.create(v), { next() {
      const { value: b, done: O } = v.next();
      return O ? {
        value: b,
        done: O
      } : {
        value: f ? [m(b[0]), m(b[1])] : m(b),
        done: O
      };
    } });
  };
}
function lo(e) {
  return function(...n) {
    if (process.env.NODE_ENV !== "production") {
      const s = n[0] ? `on key "${n[0]}" ` : "";
      vn(`${zo(e)} operation ${s}failed: target is readonly.`, /* @__PURE__ */ ce(this));
    }
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Cw(e, n) {
  const s = {
    get(i) {
      const l = this.__v_raw, u = /* @__PURE__ */ ce(l), a = /* @__PURE__ */ ce(i);
      e || (Cn(i, a) && Xe(u, "get", i), Xe(u, "get", a));
      const { has: f } = oo(u), p = n ? Ku : e ? dr : sn;
      if (f.call(u, i)) return p(l.get(i));
      if (f.call(u, a)) return p(l.get(a));
      l !== u && l.get(i);
    },
    get size() {
      const i = this.__v_raw;
      return !e && Xe(/* @__PURE__ */ ce(i), "iterate", Rr), i.size;
    },
    has(i) {
      const l = this.__v_raw, u = /* @__PURE__ */ ce(l), a = /* @__PURE__ */ ce(i);
      return e || (Cn(i, a) && Xe(u, "has", i), Xe(u, "has", a)), i === a ? l.has(i) : l.has(i) || l.has(a);
    },
    forEach(i, l) {
      const u = this, a = u.__v_raw, f = /* @__PURE__ */ ce(a), p = n ? Ku : e ? dr : sn;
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
      const l = /* @__PURE__ */ ce(this), u = oo(l), a = /* @__PURE__ */ ce(i), f = !n && !/* @__PURE__ */ xt(i) && !/* @__PURE__ */ rn(i) ? a : i;
      return u.has.call(l, f) || Cn(i, f) && u.has.call(l, i) || Cn(a, f) && u.has.call(l, a) || (l.add(f), An(l, "add", f, f)), this;
    },
    set(i, l) {
      !n && !/* @__PURE__ */ xt(l) && !/* @__PURE__ */ rn(l) && (l = /* @__PURE__ */ ce(l));
      const u = /* @__PURE__ */ ce(this), { has: a, get: f } = oo(u);
      let p = a.call(u, i);
      p ? process.env.NODE_ENV !== "production" && _p(u, a, i) : (i = /* @__PURE__ */ ce(i), p = a.call(u, i));
      const v = f.call(u, i);
      return u.set(i, l), p ? Cn(l, v) && An(u, "set", i, l, v) : An(u, "add", i, l), this;
    },
    delete(i) {
      const l = /* @__PURE__ */ ce(this), { has: u, get: a } = oo(l);
      let f = u.call(l, i);
      f ? process.env.NODE_ENV !== "production" && _p(l, u, i) : (i = /* @__PURE__ */ ce(i), f = u.call(l, i));
      const p = a ? a.call(l, i) : void 0, v = l.delete(i);
      return f && An(l, "delete", i, void 0, p), v;
    },
    clear() {
      const i = /* @__PURE__ */ ce(this), l = i.size !== 0, u = process.env.NODE_ENV !== "production" ? qn(i) ? new Map(i) : new Set(i) : void 0, a = i.clear();
      return l && An(i, "clear", void 0, void 0, u), a;
    }
  }), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((i) => {
    s[i] = Sw(i, e, n);
  }), s;
}
function Jo(e, n) {
  const s = Cw(e, n);
  return (i, l, u) => l === "__v_isReactive" ? !e : l === "__v_isReadonly" ? e : l === "__v_isShallow" ? n : l === "__v_raw" ? i : Reflect.get(_e(s, l) && l in i ? s : i, l, u);
}
var Aw = { get: /* @__PURE__ */ Jo(!1, !1) }, Mw = { get: /* @__PURE__ */ Jo(!1, !0) }, Tw = { get: /* @__PURE__ */ Jo(!0, !1) }, Dw = { get: /* @__PURE__ */ Jo(!0, !0) };
function _p(e, n, s) {
  const i = /* @__PURE__ */ ce(s);
  if (i !== s && n.call(e, i)) {
    const l = ac(e);
    vn(`Reactive ${l} contains both the raw and reactive versions of the same object${l === "Map" ? " as keys" : ""}, which can lead to inconsistencies. Avoid differentiating between the raw and reactive versions of an object and only use the reactive version if possible.`);
  }
}
var Gd = /* @__PURE__ */ new WeakMap(), jd = /* @__PURE__ */ new WeakMap(), zd = /* @__PURE__ */ new WeakMap(), Yd = /* @__PURE__ */ new WeakMap();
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
// @__NO_SIDE_EFFECTS__
function ls(e) {
  return /* @__PURE__ */ rn(e) ? e : Zo(e, !1, ww, Aw, Gd);
}
// @__NO_SIDE_EFFECTS__
function Rw(e) {
  return Zo(e, !1, Nw, Mw, jd);
}
// @__NO_SIDE_EFFECTS__
function Gu(e) {
  return Zo(e, !0, xw, Tw, zd);
}
// @__NO_SIDE_EFFECTS__
function Mn(e) {
  return Zo(e, !0, Ow, Dw, Yd);
}
function Zo(e, n, s, i, l) {
  if (!ye(e))
    return process.env.NODE_ENV !== "production" && vn(`value cannot be made ${n ? "readonly" : "reactive"}: ${String(e)}`), e;
  if (e.__v_raw && !(n && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
  const u = l.get(e);
  if (u) return u;
  const a = Iw(ac(e));
  if (a === 0) return e;
  const f = new Proxy(e, a === 2 ? i : s);
  return l.set(e, f), f;
}
// @__NO_SIDE_EFFECTS__
function Jn(e) {
  return /* @__PURE__ */ rn(e) ? /* @__PURE__ */ Jn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function rn(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function xt(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ao(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ce(e) {
  const n = e && e.__v_raw;
  return n ? /* @__PURE__ */ ce(n) : e;
}
function Pw(e) {
  return !_e(e, "__v_skip") && Object.isExtensible(e) && Co(e, "__v_skip", !0), e;
}
var sn = (e) => ye(e) ? /* @__PURE__ */ ls(e) : e, dr = (e) => ye(e) ? /* @__PURE__ */ Gu(e) : e;
// @__NO_SIDE_EFFECTS__
function ze(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Lw(e) {
  return Vw(e, !1);
}
function Vw(e, n) {
  return /* @__PURE__ */ ze(e) ? e : new $w(e, n);
}
var $w = class {
  constructor(e, n) {
    this.dep = new mc(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? e : /* @__PURE__ */ ce(e), this._value = n ? e : sn(e), this.__v_isShallow = n;
  }
  get value() {
    return process.env.NODE_ENV !== "production" ? this.dep.track({
      target: this,
      type: "get",
      key: "value"
    }) : this.dep.track(), this._value;
  }
  set value(e) {
    const n = this._rawValue, s = this.__v_isShallow || /* @__PURE__ */ xt(e) || /* @__PURE__ */ rn(e);
    e = s ? e : /* @__PURE__ */ ce(e), Cn(e, n) && (this._rawValue = e, this._value = s ? e : sn(e), process.env.NODE_ENV !== "production" ? this.dep.trigger({
      target: this,
      type: "set",
      key: "value",
      newValue: e,
      oldValue: n
    }) : this.dep.trigger());
  }
};
function pt(e) {
  return /* @__PURE__ */ ze(e) ? e.value : e;
}
var Fw = {
  get: (e, n, s) => n === "__v_raw" ? e : pt(Reflect.get(e, n, s)),
  set: (e, n, s, i) => {
    const l = e[n];
    return /* @__PURE__ */ ze(l) && !/* @__PURE__ */ ze(s) ? (l.value = s, !0) : Reflect.set(e, n, s, i);
  }
};
function qd(e) {
  return /* @__PURE__ */ Jn(e) ? e : new Proxy(e, Fw);
}
var Uw = class {
  constructor(e, n, s) {
    this.fn = e, this.setter = n, this._value = void 0, this.dep = new mc(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qi - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
  }
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && Ne !== this)
      return Pd(this, !0), !0;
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
// @__NO_SIDE_EFFECTS__
function Ww(e, n, s = !1) {
  let i, l;
  ne(e) ? i = e : (i = e.get, l = e.set);
  const u = new Uw(i, l, s);
  return process.env.NODE_ENV !== "production" && n && !s && (u.onTrack = n.onTrack, u.onTrigger = n.onTrigger), u;
}
var uo = {}, Mo = /* @__PURE__ */ new WeakMap(), Tr = void 0;
function Bw(e, n = !1, s = Tr) {
  if (s) {
    let i = Mo.get(s);
    i || Mo.set(s, i = []), i.push(e);
  } else process.env.NODE_ENV !== "production" && !n && vn("onWatcherCleanup() was called when there was no active watcher to associate with.");
}
function Hw(e, n, s = Oe) {
  const { immediate: i, deep: l, once: u, scheduler: a, augmentJob: f, call: p } = s, v = (z) => {
    (s.onWarn || vn)("Invalid watch source: ", z, "A watch source can only be a getter/effect function, a ref, a reactive object, or an array of these types.");
  }, m = (z) => l ? z : /* @__PURE__ */ xt(z) || l === !1 || l === 0 ? Yn(z, 1) : Yn(z);
  let b, O, A, K, L = !1, Z = !1;
  if (/* @__PURE__ */ ze(e) ? (O = () => e.value, L = /* @__PURE__ */ xt(e)) : /* @__PURE__ */ Jn(e) ? (O = () => m(e), L = !0) : J(e) ? (Z = !0, L = e.some((z) => /* @__PURE__ */ Jn(z) || /* @__PURE__ */ xt(z)), O = () => e.map((z) => {
    if (/* @__PURE__ */ ze(z)) return z.value;
    if (/* @__PURE__ */ Jn(z)) return m(z);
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
      return p ? p(e, 3, [K]) : e(K);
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
  const tt = (z) => {
    if (!(!(b.flags & 1) || !b.dirty && !z))
      if (n) {
        const Ie = b.run();
        if (z || l || L || (Z ? Ie.some(($e, Fe) => Cn($e, ie[Fe])) : Cn(Ie, ie))) {
          const $e = Tr;
          tn();
          try {
            A && A(), Tr = b;
            const Fe = [
              Ie,
              ie === uo ? void 0 : Z && ie[0] === uo ? [] : ie,
              K
            ];
            ie = Ie, p ? p(n, 3, Fe) : n(...Fe);
          } finally {
            Tr = $e, nn();
          }
        }
      } else b.run();
  };
  return f && f(tt), b = new Id(O), b.scheduler = a ? () => a(tt, !1) : tt, K = (z) => Bw(z, !1, b), A = b.onStop = () => {
    const z = Mo.get(b);
    if (z) {
      if (p) p(z, 4);
      else for (const Ie of z) Ie();
      Mo.delete(b);
    }
  }, process.env.NODE_ENV !== "production" && (b.onTrack = s.onTrack, b.onTrigger = s.onTrigger), n ? i ? tt(!0) : ie = b.run() : a ? a(tt.bind(null, !0), !0) : b.run(), X.pause = b.pause.bind(b), X.resume = b.resume.bind(b), X.stop = X, X;
}
function Yn(e, n = 1 / 0, s) {
  if (n <= 0 || !ye(e) || e.__v_skip || (s = s || /* @__PURE__ */ new Map(), (s.get(e) || 0) >= n)) return e;
  if (s.set(e, n), n--, /* @__PURE__ */ ze(e)) Yn(e.value, n, s);
  else if (J(e)) for (let i = 0; i < e.length; i++) Yn(e[i], n, s);
  else if (So(e) || qn(e)) e.forEach((i) => {
    Yn(i, n, s);
  });
  else if (Go(e)) {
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
  if (i) di(i, s, 11, [
    e + n.map((u) => {
      var a, f;
      return (f = (a = u.toString) == null ? void 0 : a.call(u)) != null ? f : JSON.stringify(u);
    }).join(""),
    s && s.proxy,
    l.map(({ vnode: u }) => `at <${ps(s, u.type)}>`).join(`
`),
    l
  ]);
  else {
    const u = [`[Vue warn]: ${e}`, ...n];
    l.length && u.push(`
`, ...Kw(l)), console.warn(...u);
  }
  nn(), Ou = !1;
}
function kw() {
  let e = Pr[Pr.length - 1];
  if (!e) return [];
  const n = [];
  for (; e; ) {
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
    n.push(...i === 0 ? [] : [`
`], ...Gw(s));
  }), n;
}
function Gw({ vnode: e, recurseCount: n }) {
  const s = n > 0 ? `... (${n} recursive calls)` : "", i = e.component ? e.component.parent == null : !1, l = ` at <${ps(e.component, e.type, i)}`, u = ">" + s;
  return e.props ? [
    l,
    ...jw(e.props),
    u
  ] : [l + u];
}
function jw(e) {
  const n = [], s = Object.keys(e);
  return s.slice(0, 3).forEach((i) => {
    n.push(...Jd(i, e[i]));
  }), s.length > 3 && n.push(" ..."), n;
}
function Jd(e, n, s) {
  return Te(n) ? (n = JSON.stringify(n), s ? n : [`${e}=${n}`]) : typeof n == "number" || typeof n == "boolean" || n == null ? s ? n : [`${e}=${n}`] : /* @__PURE__ */ ze(n) ? (n = Jd(e, /* @__PURE__ */ ce(n.value), !0), s ? n : [
    `${e}=Ref<`,
    n,
    ">"
  ]) : ne(n) ? [`${e}=fn${n.name ? `<${n.name}>` : ""}`] : (n = /* @__PURE__ */ ce(n), s ? n : [`${e}=`, n]);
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
    return l && cc(l) && l.catch((u) => {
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
  const l = n ? n.vnode : null, { errorHandler: u, throwUnhandledErrorInProduction: a } = n && n.appContext.config || Oe;
  if (n) {
    let f = n.parent;
    const p = n.proxy, v = process.env.NODE_ENV !== "production" ? yc[s] : `https://vuejs.org/error-reference/#runtime-${s}`;
    for (; f; ) {
      const m = f.ec;
      if (m) {
        for (let b = 0; b < m.length; b++) if (m[b](e, p, v) === !1) return;
      }
      f = f.parent;
    }
    if (u) {
      tn(), di(u, null, 10, [
        e,
        p,
        v
      ]), nn();
      return;
    }
  }
  zw(e, s, l, i, a);
}
function zw(e, n, s, i = !0, l = !1) {
  if (process.env.NODE_ENV !== "production") {
    const u = yc[n];
    if (s && go(s), B(`Unhandled error${u ? ` during execution of ${u}` : ""}`), s && _o(), i) throw e;
    console.error(e);
  } else {
    if (l) throw e;
    console.error(e);
  }
}
var wt = [], pn = -1, Sn = [], fr = null, ii = 0, Zd = /* @__PURE__ */ Promise.resolve(), To = null, Yw = 100;
function Xd(e) {
  const n = To || Zd;
  return e ? n.then(this ? e.bind(this) : e) : n;
}
function qw(e) {
  let n = pn + 1, s = wt.length;
  for (; n < s; ) {
    const i = n + s >>> 1, l = wt[i], u = Zi(l);
    u < e || u === e && l.flags & 2 ? n = i + 1 : s = i;
  }
  return n;
}
function Xo(e) {
  if (!(e.flags & 1)) {
    const n = Zi(e), s = wt[wt.length - 1];
    !s || !(e.flags & 2) && n >= Zi(s) ? wt.push(e) : wt.splice(qw(n), 0, e), e.flags |= 1, Qd();
  }
}
function Qd() {
  To || (To = Zd.then(rh));
}
function eh(e) {
  if (!J(e))
    fr && e.id === -1 ? fr.splice(ii + 1, 0, e) : e.flags & 1 || (Sn.push(e), e.flags |= 1);
  else for (let n = 0; n < e.length; n++) Sn.push(e[n]);
  Qd();
}
function th(e, n, s, i = pn + 1) {
  for (process.env.NODE_ENV !== "production" && (s = s || /* @__PURE__ */ new Map()); i < wt.length; i++) {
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
    const u = [...new Set(i)].sort((a, f) => Zi(a) - Zi(f));
    if (Sn.length = l, fr) {
      for (let a = 0; a < u.length; a++) fr.push(u[a]);
      return;
    }
    for (fr = u, process.env.NODE_ENV !== "production" && (e = e || /* @__PURE__ */ new Map()), ii = 0; ii < fr.length; ii++) {
      const a = fr[ii];
      process.env.NODE_ENV !== "production" && bc(e, a) || (a.flags & 4 && (a.flags &= -2), a.flags & 8 || a(), a.flags &= -2);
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
var Zi = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function rh(e) {
  process.env.NODE_ENV !== "production" && (e = e || /* @__PURE__ */ new Map());
  const n = process.env.NODE_ENV !== "production" ? (s) => bc(e, s) : Qe;
  try {
    for (pn = 0; pn < wt.length; pn++) {
      const s = wt[pn];
      if (s && !(s.flags & 8)) {
        if (process.env.NODE_ENV !== "production" && n(s)) continue;
        s.flags & 4 && (s.flags &= -2), di(s, s.i, s.i ? 15 : 14), s.flags & 4 || (s.flags &= -2);
      }
    }
  } finally {
    for (; pn < wt.length; pn++) {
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
    return us(`Maximum recursive updates exceeded${l ? ` in component <${l}>` : ""}. This means you have a reactive effect that is mutating its own dependencies and thus recursively triggering itself. Possible sources include component template, render function, updated hook or watcher source function.`, null, 10), !0;
  }
  return e.set(n, s + 1), !1;
}
var Bt = !1, vp = (e) => {
  try {
    return Bt;
  } finally {
    Bt = e;
  }
}, vo = /* @__PURE__ */ new Map();
process.env.NODE_ENV !== "production" && (os().__VUE_HMR_RUNTIME__ = {
  createRecord: Cu(ih),
  rerender: Cu(Qw),
  reload: Cu(ex)
});
var $r = /* @__PURE__ */ new Map();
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
    instances: /* @__PURE__ */ new Set()
  }), !0);
}
function Do(e) {
  return Kh(e) ? e.__vccOpts : e;
}
function Qw(e, n) {
  const s = $r.get(e);
  s && (s.initialDef.render = n, [...s.instances].forEach((i) => {
    n && (i.render = n, Do(i.type).render = n), i.renderCache = [], Bt = !0, i.job.flags & 8 || i.update(), Bt = !1;
  }));
}
function ex(e, n) {
  const s = $r.get(e);
  if (!s) return;
  n = Do(n), mp(s.initialDef, n);
  const i = [...s.instances];
  for (let l = 0; l < i.length; l++) {
    const u = i[l], a = Do(u.type);
    let f = vo.get(a);
    f || (a !== s.initialDef && mp(a, n), vo.set(a, f = /* @__PURE__ */ new Set())), f.add(u), u.appContext.propsCache.delete(u.type), u.appContext.emitsCache.delete(u.type), u.appContext.optionsCache.delete(u.type), u.ceReload ? (f.add(u), u.ceReload(n.styles), f.delete(u)) : u.parent ? Xo(() => {
      u.job.flags & 8 || (Bt = !0, u.parent.update(), Bt = !1, f.delete(u));
    }) : u.appContext.reload ? u.appContext.reload() : typeof window < "u" ? window.location.reload() : console.warn("[HMR] Root or manually mounted instance modified. Full reload required."), u.root.ce && u !== u.root && u.root.ce._removeChildStyle(a);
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
  hn = e, hn ? (hn.enabled = !0, Vi.forEach(({ event: l, args: u }) => hn.emit(l, ...u)), Vi = []) : typeof window < "u" && window.HTMLElement && !((i = (s = window.navigator) == null ? void 0 : s.userAgent) != null && i.includes("jsdom")) ? ((n.__VUE_DEVTOOLS_HOOK_REPLAY__ = n.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((l) => {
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
var rx = /* @__PURE__ */ wc("component:added"), sh = /* @__PURE__ */ wc("component:updated"), ix = /* @__PURE__ */ wc("component:removed"), sx = (e) => {
  hn && typeof hn.cleanupBuffer == "function" && !hn.cleanupBuffer(e) && ix(e);
};
// @__NO_SIDE_EFFECTS__
function wc(e) {
  return (n) => {
    cs(e, n.appContext.app, n.uid, n.parent ? n.parent.uid : void 0, n);
  };
}
var ox = /* @__PURE__ */ oh("perf:start"), lx = /* @__PURE__ */ oh("perf:end");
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
  if (ht === null)
    return process.env.NODE_ENV !== "production" && B("withDirectives can only be used inside render functions."), e;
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
    p && (tn(), mn(p, s, 8, [
      e.el,
      f,
      e,
      n
    ]), nn());
  }
}
function fx(e, n) {
  if (process.env.NODE_ENV !== "production" && (!Ze || Ze.isMounted) && B("provide() can only be used inside setup()."), Ze) {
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
var px = /* @__PURE__ */ Symbol.for("v-scx"), dx = () => {
  {
    const e = mo(px);
    return e || process.env.NODE_ENV !== "production" && B("Server rendering context not provided. Make sure to only call useSSRContext() conditionally in the server build."), e;
  }
};
function yo(e, n, s) {
  return process.env.NODE_ENV !== "production" && !ne(n) && B("`watch(fn, options?)` signature has been moved to a separate API. Use `watchEffect(fn, options?)` instead. `watch` now only supports `watch(source, cb, options?) signature."), ch(e, n, s);
}
function ch(e, n, s = Oe) {
  const { immediate: i, deep: l, flush: u, once: a } = s;
  process.env.NODE_ENV !== "production" && !n && (i !== void 0 && B('watch() "immediate" option is only respected when using the watch(source, callback, options?) signature.'), l !== void 0 && B('watch() "deep" option is only respected when using the watch(source, callback, options?) signature.'), a !== void 0 && B('watch() "once" option is only respected when using the watch(source, callback, options?) signature.'));
  const f = Me({}, s);
  process.env.NODE_ENV !== "production" && (f.onWarn = B);
  const p = n && i || !n && u !== "post";
  let v;
  if (es) {
    if (u === "sync") {
      const A = dx();
      v = A.__watcherHandles || (A.__watcherHandles = []);
    } else if (!p) {
      const A = () => {
      };
      return A.stop = Qe, A.resume = Qe, A.pause = Qe, A;
    }
  }
  const m = Ze;
  f.call = (A, K, L) => mn(A, m, K, L);
  let b = !1;
  u === "post" ? f.scheduler = (A) => {
    A.i = m, Mt(A, m && m.suspense);
  } : u !== "sync" && (b = !0, f.scheduler = (A, K) => {
    K ? A() : Xo(A);
  }), f.augmentJob = (A) => {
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
var gx = /* @__PURE__ */ Symbol("_vte"), Qo = (e) => e.__isTeleport, Au = /* @__PURE__ */ Symbol("_leaveCb");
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
  if (!el(e))
    return Qo(e.type) && e.children ? _x(e.children) : e;
  if (e.component) return e.component.subTree;
  const { shapeFlag: n, children: s } = e;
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
  } else if (e.shapeFlag & 128)
    e.ssContent.transition = n.clone(e.ssContent), e.ssFallback.transition = n.clone(e.ssFallback);
  else if (e.transition = n, e.type === Ut && J(e.children)) {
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
// @__NO_SIDE_EFFECTS__
function ph(e, n) {
  return ne(e) ? Me({ name: e.name }, n, { setup: e }) : e;
}
function dh(e) {
  e.ids = [
    e.ids[0] + e.ids[2]++ + "-",
    0,
    0
  ];
}
var yp = /* @__PURE__ */ new WeakSet();
function bp(e, n) {
  let s;
  return !!((s = Object.getOwnPropertyDescriptor(e, n)) && !s.configurable);
}
var Po = /* @__PURE__ */ new WeakMap();
function Hi(e, n, s, i, l = !1) {
  if (J(e)) {
    e.forEach((L, Z) => Hi(L, n && (J(n) ? n[Z] : n), s, i, l));
    return;
  }
  if (ki(i) && !l) {
    i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Hi(e, n, s, i.component.subTree);
    return;
  }
  const u = i.shapeFlag & 4 ? il(i.component) : i.el, a = l ? null : u, { i: f, r: p } = e;
  if (process.env.NODE_ENV !== "production" && !f) {
    B("Missing ref owner context. ref cannot be used on hoisted vnodes. A vnode with ref must be created inside the render function.");
    return;
  }
  const v = n && n.r, m = f.refs === Oe ? f.refs = {} : f.refs, b = f.setupState, O = /* @__PURE__ */ ce(b), A = b === Oe ? Cd : (L) => process.env.NODE_ENV !== "production" && (_e(O, L) && !/* @__PURE__ */ ze(O[L]) && B(`Template ref "${L}" used on a non-ref value. It will not work in the production build.`), yp.has(O[L])) || bp(m, L) ? !1 : _e(O, L), K = (L, Z) => !(process.env.NODE_ENV !== "production" && yp.has(L) || Z && bp(m, Z));
  if (v != null && v !== p) {
    if (Ep(n), Te(v))
      m[v] = null, A(v) && (b[v] = null);
    else if (/* @__PURE__ */ ze(v)) {
      const L = n;
      K(v, L.k) && (v.value = null), L.k && (m[L.k] = null);
    }
  }
  if (ne(p)) di(p, f, 12, [a, m]);
  else {
    const L = Te(p), Z = /* @__PURE__ */ ze(p);
    if (L || Z) {
      const pe = () => {
        if (e.f) {
          const X = L ? A(p) ? b[p] : m[p] : K(p) || !e.k ? p.value : m[e.k];
          if (l) J(X) && uc(X, u);
          else if (J(X))
            X.includes(u) || X.push(u);
          else if (L)
            m[p] = [u], A(p) && (b[p] = m[p]);
          else {
            const ie = [u];
            K(p, e.k) && (p.value = ie), e.k && (m[e.k] = ie);
          }
        } else L ? (m[p] = a, A(p) && (b[p] = a)) : Z ? (K(p, e.k) && (p.value = a), e.k && (m[e.k] = a)) : process.env.NODE_ENV !== "production" && B("Invalid template ref type:", p, `(${typeof p})`);
      };
      if (a) {
        const X = () => {
          pe(), Po.delete(e);
        };
        X.id = -1, Po.set(e, X), Mt(X, s);
      } else
        Ep(e), pe();
    } else process.env.NODE_ENV !== "production" && B("Invalid template ref type:", p, `(${typeof p})`);
  }
}
function Ep(e) {
  const n = Po.get(e);
  n && (n.flags |= 8, Po.delete(e));
}
var N1 = os().requestIdleCallback || ((e) => setTimeout(e, 1)), O1 = os().cancelIdleCallback || ((e) => clearTimeout(e)), ki = (e) => !!e.type.__asyncLoader, el = (e) => e.type.__isKeepAlive;
function vx(e, n) {
  hh(e, "a", n);
}
function mx(e, n) {
  hh(e, "da", n);
}
function hh(e, n, s = Ze) {
  const i = e.__wdc || (e.__wdc = () => {
    let l = s;
    for (; l; ) {
      if (l.isDeactivated) return;
      l = l.parent;
    }
    return e();
  });
  if (tl(n, i, s), s) {
    let l = s.parent;
    for (; l && l.parent; )
      el(l.parent.vnode) && yx(i, n, s, l), l = l.parent;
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
var Xn = (e) => (n, s = Ze) => {
  (!es || e === "sp") && tl(e, (...i) => n(...i), s);
}, bx = Xn("bm"), Ex = Xn("m"), wx = Xn("bu"), xx = Xn("u"), Nx = Xn("bum"), gh = Xn("um"), Ox = Xn("sp"), Sx = Xn("rtg"), Cx = Xn("rtc");
function Ax(e, n = Ze) {
  tl("ec", e, n);
}
var Mx = /* @__PURE__ */ Symbol.for("v-ndc");
function Tx(e, n, s, i) {
  let l;
  const u = s && s[i], a = J(e);
  if (a || Te(e)) {
    const f = a && /* @__PURE__ */ Jn(e);
    let p = !1, v = !1;
    f && (p = !/* @__PURE__ */ xt(e), v = /* @__PURE__ */ rn(e), e = qo(e)), l = new Array(e.length);
    for (let m = 0, b = e.length; m < b; m++) l[m] = n(p ? v ? dr(sn(e[m])) : sn(e[m]) : e[m], m, void 0, u && u[m]);
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      process.env.NODE_ENV !== "production" && B(`The v-for range expects a positive integer value but got ${e}.`), l = [];
    else {
      l = new Array(e);
      for (let f = 0; f < e; f++) l[f] = n(f + 1, f, void 0, u && u[f]);
    }
  else if (ye(e))
    if (e[Symbol.iterator]) l = Array.from(e, (f, p) => n(f, p, void 0, u && u[p]));
    else {
      const f = Object.keys(e);
      l = new Array(f.length);
      for (let p = 0, v = f.length; p < v; p++) {
        const m = f[p];
        l[p] = n(e[m], m, p, u && u[p]);
      }
    }
  else l = [];
  return s && (s[i] = l), l;
}
var Yu = (e) => e ? Wh(e) ? il(e) : Yu(e.parent) : null, Dx = (e) => {
  let n = !1;
  for (; ; ) {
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
}, Ix = (e) => {
  const n = e.subTree && Dx(e.subTree);
  return n === void 0 ? e.vnode.el : n;
}, Lr = /* @__PURE__ */ Me(/* @__PURE__ */ Object.create(null), {
  $: (e) => e,
  $el: (e) => process.env.NODE_ENV !== "production" ? Ix(e) : e.vnode.el,
  $data: (e) => e.data,
  $props: (e) => process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(e.props) : e.props,
  $attrs: (e) => process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(e.attrs) : e.attrs,
  $slots: (e) => process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(e.slots) : e.slots,
  $refs: (e) => process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(e.refs) : e.refs,
  $parent: (e) => Yu(e.parent),
  $root: (e) => Yu(e.root),
  $host: (e) => e.ce,
  $emit: (e) => e.emit,
  $options: (e) => Nc(e),
  $forceUpdate: (e) => e.f || (e.f = () => {
    Xo(e.update);
  }),
  $nextTick: (e) => e.n || (e.n = Xd.bind(e.proxy)),
  $watch: (e) => hx.bind(e)
}), xc = (e) => e === "_" || e === "$", Mu = (e, n) => e !== Oe && !e.__isScriptSetup && _e(e, n), _h = {
  get({ _: e }, n) {
    if (n === "__v_skip") return !0;
    const { ctx: s, setupState: i, data: l, props: u, accessCache: a, type: f, appContext: p } = e;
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
      }
      else {
        if (Mu(i, n))
          return a[n] = 1, i[n];
        if (l !== Oe && _e(l, n))
          return a[n] = 2, l[n];
        if (_e(u, n))
          return a[n] = 3, u[n];
        if (s !== Oe && _e(s, n))
          return a[n] = 4, s[n];
        qu && (a[n] = 0);
      }
    }
    const v = Lr[n];
    let m, b;
    if (v)
      return n === "$attrs" ? (Xe(e.attrs, "get", ""), process.env.NODE_ENV !== "production" && Vo()) : process.env.NODE_ENV !== "production" && n === "$slots" && Xe(e, "get", n), v(e);
    if ((m = f.__cssModules) && (m = m[n])) return m;
    if (s !== Oe && _e(s, n))
      return a[n] = 4, s[n];
    if (b = p.config.globalProperties, _e(b, n)) return b[n];
    process.env.NODE_ENV !== "production" && ht && (!Te(n) || n.indexOf("__v") !== 0) && (l !== Oe && xc(n[0]) && _e(l, n) ? B(`Property ${JSON.stringify(n)} must be accessed via $data because it starts with a reserved character ("$" or "_") and is not proxied on the render context.`) : e === ht && B(`Property ${JSON.stringify(n)} was accessed during render but is not defined on instance.`));
  },
  set({ _: e }, n, s) {
    const { data: i, setupState: l, ctx: u } = e;
    return Mu(l, n) ? (l[n] = s, !0) : process.env.NODE_ENV !== "production" && l.__isScriptSetup && _e(l, n) ? (B(`Cannot mutate <script setup> binding "${n}" from Options API.`), !1) : i !== Oe && _e(i, n) ? (i[n] = s, !0) : _e(e.props, n) ? (process.env.NODE_ENV !== "production" && B(`Attempting to mutate prop "${n}". Props are readonly.`), !1) : n[0] === "$" && n.slice(1) in e ? (process.env.NODE_ENV !== "production" && B(`Attempting to mutate public property "${n}". Properties starting with $ are reserved and readonly.`), !1) : (process.env.NODE_ENV !== "production" && n in e.appContext.config.globalProperties ? Object.defineProperty(u, n, {
      enumerable: !0,
      configurable: !0,
      value: s
    }) : u[n] = s, !0);
  },
  has({ _: { data: e, setupState: n, accessCache: s, ctx: i, appContext: l, props: u, type: a } }, f) {
    let p;
    return !!(s[f] || e !== Oe && f[0] !== "$" && _e(e, f) || Mu(n, f) || _e(u, f) || _e(i, f) || _e(Lr, f) || _e(l.config.globalProperties, f) || (p = a.__cssModules) && p[f]);
  },
  defineProperty(e, n, s) {
    return s.get != null ? e._.accessCache[n] = 0 : _e(s, "value") && this.set(e, n, s.value, null), Reflect.defineProperty(e, n, s);
  }
};
process.env.NODE_ENV !== "production" && (_h.ownKeys = (e) => (B("Avoid app logic that relies on enumerating keys on a component instance. The keys will be empty in production mode to avoid performance overhead."), Reflect.ownKeys(e)));
function Rx(e) {
  const n = {};
  return Object.defineProperty(n, "_", {
    configurable: !0,
    enumerable: !1,
    get: () => e
  }), Object.keys(Lr).forEach((s) => {
    Object.defineProperty(n, s, {
      configurable: !0,
      enumerable: !1,
      get: () => Lr[s](e),
      set: Qe
    });
  }), n;
}
function Px(e) {
  const { ctx: n, propsOptions: [s] } = e;
  s && Object.keys(s).forEach((i) => {
    Object.defineProperty(n, i, {
      enumerable: !0,
      configurable: !0,
      get: () => e.props[i],
      set: Qe
    });
  });
}
function Lx(e) {
  const { ctx: n, setupState: s } = e;
  Object.keys(/* @__PURE__ */ ce(s)).forEach((i) => {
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
  const e = /* @__PURE__ */ Object.create(null);
  return (n, s) => {
    e[s] ? B(`${n} property "${s}" is already defined in ${e[s]}.`) : e[s] = n;
  };
}
var qu = !0;
function $x(e) {
  const n = Nc(e), s = e.proxy, i = e.ctx;
  qu = !1, n.beforeCreate && xp(n.beforeCreate, e, "bc");
  const { data: l, computed: u, methods: a, watch: f, provide: p, inject: v, created: m, beforeMount: b, mounted: O, beforeUpdate: A, updated: K, activated: L, deactivated: Z, beforeDestroy: pe, beforeUnmount: X, destroyed: ie, unmounted: tt, render: z, renderTracked: Ie, renderTriggered: $e, errorCaptured: Fe, serverPrefetch: Pe, expose: gt, inheritAttrs: Kt, components: It, directives: Ur, filters: gs } = n, yn = process.env.NODE_ENV !== "production" ? Vx() : null;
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
    if (process.env.NODE_ENV !== "production" && cc(he) && B("data() returned a Promise - note data() cannot be async; If you intend to perform data fetching before component renders, use async setup() + <Suspense>."), !ye(he)) process.env.NODE_ENV !== "production" && B("data() should return an object.");
    else if (e.data = /* @__PURE__ */ ls(he), process.env.NODE_ENV !== "production") for (const de in he)
      yn("Data", de), xc(de[0]) || Object.defineProperty(i, de, {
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
      set: (on) => gr.value = on
    }), process.env.NODE_ENV !== "production" && yn("Computed", he);
  }
  if (f) for (const he in f) vh(f[he], i, s, he);
  if (p) {
    const he = ne(p) ? p.call(s) : p;
    Reflect.ownKeys(he).forEach((de) => {
      fx(de, he[de]);
    });
  }
  m && xp(m, e, "c");
  function st(he, de) {
    J(de) ? de.forEach((_t) => he(_t.bind(s))) : de && he(de.bind(s));
  }
  if (st(bx, b), st(Ex, O), st(wx, A), st(xx, K), st(vx, L), st(mx, Z), st(Ax, Fe), st(Cx, Ie), st(Sx, $e), st(Nx, X), st(gh, tt), st(Ox, Pe), J(gt))
    if (gt.length) {
      const he = e.exposed || (e.exposed = {});
      gt.forEach((de) => {
        Object.defineProperty(he, de, {
          get: () => s[de],
          set: (_t) => s[de] = _t,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  z && e.render === Qe && (e.render = z), Kt != null && (e.inheritAttrs = Kt), It && (e.components = It), Ur && (e.directives = Ur), Pe && dh(e);
}
function Fx(e, n, s = Qe) {
  J(e) && (e = Ju(e));
  for (const i in e) {
    const l = e[i];
    let u;
    ye(l) ? "default" in l ? u = mo(l.from || i, l.default, !0) : u = mo(l.from || i) : u = mo(l), /* @__PURE__ */ ze(u) ? Object.defineProperty(n, i, {
      enumerable: !0,
      configurable: !0,
      get: () => u.value,
      set: (a) => u.value = a
    }) : n[i] = u, process.env.NODE_ENV !== "production" && s("Inject", i);
  }
}
function xp(e, n, s) {
  mn(J(e) ? e.map((i) => i.bind(n.proxy)) : e.bind(n.proxy), n, s);
}
function vh(e, n, s, i) {
  let l = i.includes(".") ? ah(s, i) : () => s[i];
  if (Te(e)) {
    const u = n[e];
    ne(u) ? yo(l, u) : process.env.NODE_ENV !== "production" && B(`Invalid watch handler specified by key "${e}"`, u);
  } else if (ne(e)) yo(l, e.bind(s));
  else if (ye(e))
    if (J(e)) e.forEach((u) => vh(u, n, s, i));
    else {
      const u = ne(e.handler) ? e.handler.bind(s) : n[e.handler];
      ne(u) ? yo(l, u, e) : process.env.NODE_ENV !== "production" && B(`Invalid watch handler specified by key "${e.handler}"`, u);
    }
  else process.env.NODE_ENV !== "production" && B(`Invalid watch option: "${i}"`, e);
}
function Nc(e) {
  const n = e.type, { mixins: s, extends: i } = n, { mixins: l, optionsCache: u, config: { optionMergeStrategies: a } } = e.appContext, f = u.get(n);
  let p;
  return f ? p = f : !l.length && !s && !i ? p = n : (p = {}, l.length && l.forEach((v) => Lo(p, v, a, !0)), Lo(p, n, a)), ye(n) && u.set(n, p), p;
}
function Lo(e, n, s, i = !1) {
  const { mixins: l, extends: u } = n;
  u && Lo(e, u, s, !0), l && l.forEach((a) => Lo(e, a, s, !0));
  for (const a in n) if (i && a === "expose") process.env.NODE_ENV !== "production" && B('"expose" option is ignored when declared in mixins or extends. It should only be declared in the base component itself.');
  else {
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
  return e ? [...new Set([].concat(e, n))] : n;
}
function $i(e, n) {
  return e ? Me(/* @__PURE__ */ Object.create(null), e, n) : n;
}
function Op(e, n) {
  return e ? J(e) && J(n) ? [.../* @__PURE__ */ new Set([...e, ...n])] : Me(/* @__PURE__ */ Object.create(null), wp(e), wp(n ?? {})) : n;
}
function Bx(e, n) {
  if (!e) return n;
  if (!n) return e;
  const s = Me(/* @__PURE__ */ Object.create(null), e);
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
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
var Hx = 0;
function kx(e, n) {
  return function(i, l = null) {
    ne(i) || (i = Me({}, i)), l != null && !ye(l) && (process.env.NODE_ENV !== "production" && B("root props passed to app.mount() must be an object."), l = null);
    const u = mh(), a = /* @__PURE__ */ new WeakSet(), f = [];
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
        return a.has(m) ? process.env.NODE_ENV !== "production" && B("Plugin has already been applied to target app.") : m && ne(m.install) ? (a.add(m), m.install(v, ...b)) : ne(m) ? (a.add(m), m(v, ...b)) : process.env.NODE_ENV !== "production" && B('A plugin must either be a function or an object with an "install" function.'), v;
      },
      mixin(m) {
        return u.mixins.includes(m) ? process.env.NODE_ENV !== "production" && B("Mixin has already been applied to target app" + (m.name ? `: ${m.name}` : "")) : u.mixins.push(m), v;
      },
      component(m, b) {
        return process.env.NODE_ENV !== "production" && tc(m, u.config), b ? (process.env.NODE_ENV !== "production" && u.components[m] && B(`Component "${m}" has already been registered in target app.`), u.components[m] = b, v) : u.components[m];
      },
      directive(m, b) {
        return process.env.NODE_ENV !== "production" && uh(m), b ? (process.env.NODE_ENV !== "production" && u.directives[m] && B(`Directive "${m}" has already been registered in target app.`), u.directives[m] = b, v) : u.directives[m];
      },
      mount(m, b, O) {
        if (p)
          process.env.NODE_ENV !== "production" && B("App has already been mounted.\nIf you want to remount the same app, move your app creation logic into a factory function and create fresh app instances for each mount - e.g. `const createMyApp = () => createApp(App)`");
        else {
          process.env.NODE_ENV !== "production" && m.__vue_app__ && B("There is already an app instance mounted on the host container.\n If you want to mount another app on the same host container, you need to unmount the previous app by calling `app.unmount()` first.");
          const A = v._ceVNode || Tn(i, l);
          return A.appContext = u, O === !0 ? O = "svg" : O === !1 && (O = void 0), process.env.NODE_ENV !== "production" && (u.reload = () => {
            const K = hr(A);
            K.el = null, e(K, m, O);
          }), b && n ? n(A, m) : e(A, m, O), p = !0, v._container = m, m.__vue_app__ = v, process.env.NODE_ENV !== "production" && (v._instance = A.component, tx(v, Fp)), il(A.component);
        }
      },
      onUnmount(m) {
        process.env.NODE_ENV !== "production" && typeof m != "function" && B(`Expected function as first argument to app.onUnmount(), but got ${typeof m}`), f.push(m);
      },
      unmount() {
        p ? (mn(f, v._instance, 16), e(null, v._container), process.env.NODE_ENV !== "production" && (v._instance = null, nx(v)), delete v._container.__vue_app__) : process.env.NODE_ENV !== "production" && B("Cannot unmount an app that is not mounted.");
      },
      provide(m, b) {
        return process.env.NODE_ENV !== "production" && m in u.provides && (_e(u.provides, m) ? B(`App already provides property with key "${String(m)}". It will be overwritten with the new value.`) : B(`App already provides property with key "${String(m)}" inherited from its parent element. It will be overwritten with the new value.`)), u.provides[m] = b, v;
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
    const { emitsOptions: m, propsOptions: [b] } = e;
    if (m)
      if (!(n in m))
        (!b || !(Ar(ct(n)) in b)) && B(`Component emitted event "${n}" but it is neither declared in the emits option nor as an "${Ar(ct(n))}" prop.`);
      else {
        const O = m[n];
        ne(O) && (O(...s) || B(`Invalid event arguments: event validation failed for event "${n}".`));
      }
  }
  let l = s;
  const u = n.startsWith("update:"), a = u && Kx(i, n.slice(7));
  if (a && (a.trim && (l = s.map((m) => Te(m) ? m.trim() : m)), a.number && (l = l.map(pc))), process.env.NODE_ENV !== "production" && ux(e, n, l), process.env.NODE_ENV !== "production") {
    const m = n.toLowerCase();
    m !== n && i[Ar(m)] && B(`Event "${m}" is emitted in component ${ps(e, e.type)} but the handler is registered for "${n}". Note that HTML attributes are case-insensitive and you cannot use v-on to listen to camelCase events when using in-DOM templates. You should probably use "${Wt(n)}" instead of "${n}".`);
  }
  let f, p = i[f = Ar(n)] || i[f = Ar(ct(n))];
  !p && u && (p = i[f = Ar(Wt(n))]), p && mn(p, e, 6, l);
  const v = i[f + "Once"];
  if (v) {
    if (!e.emitted) e.emitted = {};
    else if (e.emitted[f]) return;
    e.emitted[f] = !0, mn(v, e, 6, l);
  }
}
var jx = /* @__PURE__ */ new WeakMap();
function yh(e, n, s = !1) {
  const i = s ? jx : n.emitsCache, l = i.get(e);
  if (l !== void 0) return l;
  const u = e.emits;
  let a = {}, f = !1;
  if (!ne(e)) {
    const p = (v) => {
      const m = yh(v, n, !0);
      m && (f = !0, Me(a, m));
    };
    !s && n.mixins.length && n.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  return !u && !f ? (ye(e) && i.set(e, null), null) : (J(u) ? u.forEach((p) => a[p] = null) : Me(a, u), ye(e) && i.set(e, a), a);
}
function nl(e, n) {
  return !e || !is(n) ? !1 : (n = n.slice(2), n = n === "Once" ? n : n.replace(/Once$/, ""), _e(e, n[0].toLowerCase() + n.slice(1)) || _e(e, Wt(n)) || _e(e, n));
}
var Zu = !1;
function Vo() {
  Zu = !0;
}
function Tu(e) {
  const { type: n, vnode: s, proxy: i, withProxy: l, propsOptions: [u], slots: a, attrs: f, emit: p, render: v, renderCache: m, props: b, data: O, setupState: A, ctx: K, inheritAttrs: L } = e, Z = Io(e);
  let pe, X;
  process.env.NODE_ENV !== "production" && (Zu = !1);
  try {
    if (s.shapeFlag & 4) {
      const z = l || i, Ie = process.env.NODE_ENV !== "production" && A.__isScriptSetup ? new Proxy(z, { get($e, Fe, Pe) {
        return B(`Property '${String(Fe)}' was accessed via 'this'. Avoid using 'this' in templates.`), Reflect.get($e, Fe, Pe);
      } }) : z;
      pe = dn(v.call(Ie, z, m, process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(b) : b, A, O, K)), X = f;
    } else {
      const z = n;
      process.env.NODE_ENV !== "production" && f === b && Vo(), pe = dn(z.length > 1 ? z(process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(b) : b, process.env.NODE_ENV !== "production" ? {
        get attrs() {
          return Vo(), /* @__PURE__ */ Mn(f);
        },
        slots: a,
        emit: p
      } : {
        attrs: f,
        slots: a,
        emit: p
      }) : z(process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(b) : b, null)), X = n.props ? f : zx(f);
    }
  } catch (z) {
    Vr.length = 0, us(z, e, 1), pe = Tn(Dt);
  }
  let ie = pe, tt;
  if (process.env.NODE_ENV !== "production" && pe.patchFlag > 0 && pe.patchFlag & 2048 && ([ie, tt] = bh(pe)), X && L !== !1) {
    const z = Object.keys(X), { shapeFlag: Ie } = ie;
    if (z.length) {
      if (Ie & 7)
        u && z.some(Yi) && (X = Yx(X, u)), ie = hr(ie, X, !1, !0);
      else if (process.env.NODE_ENV !== "production" && !Zu && ie.type !== Dt) {
        const $e = Object.keys(f), Fe = [], Pe = [];
        for (let gt = 0, Kt = $e.length; gt < Kt; gt++) {
          const It = $e[gt];
          is(It) ? Yi(It) || Fe.push(It[2].toLowerCase() + It.slice(3)) : Pe.push(It);
        }
        Pe.length && B(`Extraneous non-props attributes (${Pe.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text or teleport root nodes.`), Fe.length && B(`Extraneous non-emits event listeners (${Fe.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text root nodes. If the listener is intended to be a component custom event listener only, declare it using the "emits" option.`);
      }
    }
  }
  if (s.dirs && (process.env.NODE_ENV !== "production" && !Sp(ie) && B("Runtime directive used on component with non-element root node. The directives will not function as intended."), ie = hr(ie, null, !1, !0), ie.dirs = ie.dirs ? ie.dirs.concat(s.dirs) : s.dirs), s.transition) {
    const z = Qo(ie.type) && fh(ie) || ie;
    process.env.NODE_ENV !== "production" && !Sp(z) && B("Component inside <Transition> renders non-element root node that cannot be animated."), Ro(z, s.transition);
  }
  return process.env.NODE_ENV !== "production" && tt ? tt(ie) : pe = ie, Io(Z), pe;
}
var bh = (e) => {
  const n = e.children, s = e.dynamicChildren, i = hi(n, !1);
  if (i) {
    if (process.env.NODE_ENV !== "production" && i.patchFlag > 0 && i.patchFlag & 2048) return bh(i);
  } else return [e, void 0];
  const l = n.indexOf(i), u = s ? s.indexOf(i) : -1, a = (f) => {
    n[l] = f, s && (u > -1 ? s[u] = f : f.patchFlag > 0 && (e.dynamicChildren = [...s, f]));
  };
  return [dn(i), a];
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
var zx = (e) => {
  let n;
  for (const s in e) (s === "class" || s === "style" || is(s)) && ((n || (n = {}))[s] = e[s]);
  return n;
}, Yx = (e, n) => {
  const s = {};
  for (const i in e) (!Yi(i) || !(i.slice(9) in n)) && (s[i] = e[i]);
  return s;
}, Sp = (e) => e.shapeFlag & 7 || e.type === Dt;
function qx(e, n, s) {
  const { props: i, children: l, component: u } = e, { props: a, children: f, patchFlag: p } = n, v = u.emitsOptions;
  if (process.env.NODE_ENV !== "production" && (l || f) && Bt || n.dirs || n.transition) return !0;
  if (s && p >= 0) {
    if (p & 1024) return !0;
    if (p & 16)
      return i ? Cp(i, a, v) : !!a;
    if (p & 8) {
      const m = n.dynamicProps;
      for (let b = 0; b < m.length; b++) {
        const O = m[b];
        if (Eh(a, i, O) && !nl(v, O)) return !0;
      }
    }
  } else
    return (l || f) && (!f || !f.$stable) ? !0 : i === a ? !1 : i ? a ? Cp(i, a, v) : !0 : !!a;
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
function Jx({ vnode: e, parent: n, suspense: s }, i) {
  for (; n; ) {
    const l = n.subTree;
    if (l.suspense && l.suspense.activeBranch === e && (l.suspense.vnode.el = l.el = i, e = l), l === e)
      (e = n.vnode).el = i, n = n.parent;
    else break;
  }
  s && s.activeBranch === e && (s.vnode.el = i);
}
var wh = {}, xh = () => Object.create(wh), Nh = (e) => Object.getPrototypeOf(e) === wh;
function Zx(e, n, s, i = !1) {
  const l = {}, u = xh();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Oh(e, n, l, u);
  for (const a in e.propsOptions[0]) a in l || (l[a] = void 0);
  process.env.NODE_ENV !== "production" && Ch(n || {}, l, e), s ? e.props = i ? l : /* @__PURE__ */ Rw(l) : e.type.props ? e.props = l : e.props = u, e.attrs = u;
}
function Xx(e) {
  for (; e; ) {
    if (e.type.__hmrId) return !0;
    e = e.parent;
  }
}
function Qx(e, n, s, i) {
  const { props: l, attrs: u, vnode: { patchFlag: a } } = e, f = /* @__PURE__ */ ce(l), [p] = e.propsOptions;
  let v = !1;
  if (!(process.env.NODE_ENV !== "production" && Xx(e)) && (i || a > 0) && !(a & 16)) {
    if (a & 8) {
      const m = e.vnode.dynamicProps;
      for (let b = 0; b < m.length; b++) {
        let O = m[b];
        if (nl(e.emitsOptions, O)) continue;
        const A = n[O];
        if (p)
          if (_e(u, O))
            A !== u[O] && (u[O] = A, v = !0);
          else {
            const K = ct(O);
            l[K] = Xu(p, f, K, A, e, !1);
          }
        else A !== u[O] && (u[O] = A, v = !0);
      }
    }
  } else {
    Oh(e, n, l, u) && (v = !0);
    let m;
    for (const b in f) (!n || !_e(n, b) && ((m = Wt(b)) === b || !_e(n, m))) && (p ? s && (s[b] !== void 0 || s[m] !== void 0) && (l[b] = Xu(p, f, b, void 0, e, !0)) : delete l[b]);
    if (u !== f)
      for (const b in u) (!n || !_e(n, b)) && (delete u[b], v = !0);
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
    l && _e(l, m = ct(p)) ? !u || !u.includes(m) ? s[m] = v : (f || (f = {}))[m] = v : nl(e.emitsOptions, p) || (!(p in i) || v !== i[p]) && (i[p] = v, a = !0);
  }
  if (u) {
    const p = /* @__PURE__ */ ce(s), v = f || Oe;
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
        const { propsDefaults: v } = l;
        if (s in v) i = v[s];
        else {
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
var eN = /* @__PURE__ */ new WeakMap();
function Sh(e, n, s = !1) {
  const i = s ? eN : n.propsCache, l = i.get(e);
  if (l) return l;
  const u = e.props, a = {}, f = [];
  let p = !1;
  if (!ne(e)) {
    const m = (b) => {
      p = !0;
      const [O, A] = Sh(b, n, !0);
      Me(a, O), A && f.push(...A);
    };
    !s && n.mixins.length && n.mixins.forEach(m), e.extends && m(e.extends), e.mixins && e.mixins.forEach(m);
  }
  if (!u && !p)
    return ye(e) && i.set(e, Dr), Dr;
  if (J(u)) for (let m = 0; m < u.length; m++) {
    process.env.NODE_ENV !== "production" && !Te(u[m]) && B("props must be strings when using array syntax.", u[m]);
    const b = ct(u[m]);
    Ap(b) && (a[b] = Oe);
  }
  else if (u) {
    process.env.NODE_ENV !== "production" && !ye(u) && B("invalid props options", u);
    for (const m in u) {
      const b = ct(m);
      if (Ap(b)) {
        const O = u[m], A = a[b] = J(O) || ne(O) ? { type: O } : Me({}, O), K = A.type;
        let L = !1, Z = !0;
        if (J(K)) for (let pe = 0; pe < K.length; ++pe) {
          const X = K[pe], ie = ne(X) && X.name;
          if (ie === "Boolean") {
            L = !0;
            break;
          } else ie === "String" && (Z = !1);
        }
        else L = ne(K) && K.name === "Boolean";
        A[0] = L, A[1] = Z, (L || _e(A, "default")) && f.push(b);
      }
    }
  }
  const v = [a, f];
  return ye(e) && i.set(e, v), v;
}
function Ap(e) {
  return e[0] !== "$" && !Ui(e) ? !0 : (process.env.NODE_ENV !== "production" && B(`Invalid prop name: "${e}" is a reserved property.`), !1);
}
function tN(e) {
  return e === null ? "null" : typeof e == "function" ? e.name || "" : typeof e == "object" && e.constructor && e.constructor.name || "";
}
function Ch(e, n, s) {
  const i = /* @__PURE__ */ ce(n), l = s.propsOptions[0], u = Object.keys(e).map((a) => ct(a));
  for (const a in l) {
    let f = l[a];
    f != null && nN(a, i[a], f, process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(i) : i, !u.includes(a));
  }
}
function nN(e, n, s, i, l) {
  const { type: u, required: a, validator: f, skipCheck: p } = s;
  if (a && l) {
    B('Missing required prop: "' + e + '"');
    return;
  }
  if (!(n == null && !a)) {
    if (u != null && u !== !0 && !p) {
      let v = !1;
      const m = J(u) ? u : [u], b = [];
      for (let O = 0; O < m.length && !v; O++) {
        const { valid: A, expectedType: K } = iN(n, m[O]);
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
var rN = /* @__PURE__ */ Zn("String,Number,Boolean,Function,Symbol,BigInt");
function iN(e, n) {
  let s;
  const i = tN(n);
  if (i === "null") s = e === null;
  else if (rN(i)) {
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
  return s.length === 1 && Tp(l) && oN(l, u) && (i += ` with value ${a}`), i += `, got ${u} `, Tp(u) && (i += `with value ${f}.`), i;
}
function Mp(e, n) {
  return _n(e) ? e.toString() : n === "String" ? `"${e}"` : n === "Number" ? `${Number(e)}` : `${e}`;
}
function Tp(e) {
  return [
    "string",
    "number",
    "boolean"
  ].some((n) => e.toLowerCase() === n);
}
function oN(...e) {
  return e.every((n) => {
    const s = n.toLowerCase();
    return s !== "boolean" && s !== "symbol";
  });
}
var Oc = (e) => e === "_" || e === "_ctx" || e === "$stable", Sc = (e) => J(e) ? e.map(dn) : [dn(e)], lN = (e, n, s) => {
  if (n._n) return n;
  const i = cx((...l) => (process.env.NODE_ENV !== "production" && Ze && !(s === null && ht) && !(s && s.root !== Ze.root) && B(`Slot "${e}" invoked outside of the render function: this will not track dependencies used in the slot. Invoke the slot function inside the render function instead.`), Sc(n(...l))), s);
  return i._c = !1, i;
}, Ah = (e, n, s) => {
  const i = e._ctx;
  for (const l in e) {
    if (Oc(l)) continue;
    const u = e[l];
    if (ne(u)) n[l] = lN(l, u, i);
    else if (u != null) {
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
  const { vnode: i, slots: l } = e;
  let u = !0, a = Oe;
  if (i.shapeFlag & 32) {
    const f = n._;
    f ? process.env.NODE_ENV !== "production" && Bt ? (Qu(l, n, s), An(e, "set", "$slots")) : s && f === 1 ? u = !1 : Qu(l, n, s) : (u = !n.$stable, Ah(n, l)), a = n;
  } else n && (Mh(e, n), a = { default: 1 });
  if (u)
    for (const f in l) !Oc(f) && a[f] == null && delete l[f];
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
  return Ri !== void 0 || (typeof window < "u" && window.performance ? (Ri = !0, jn = window.performance) : Ri = !1), Ri;
}
function aN() {
  const e = [];
  if (process.env.NODE_ENV !== "production" && e.length) {
    const n = e.length > 1;
    console.warn(`Feature flag${n ? "s" : ""} ${e.join(", ")} ${n ? "are" : "is"} not explicitly defined. You are running the esm-bundler build of Vue, which expects these compile-time feature flags to be globally injected via the bundler config in order to get better tree-shaking in the production bundle.

For more details, see https://link.vuejs.org/feature-flags.`);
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
  const { insert: i, remove: l, patchProp: u, createElement: a, createText: f, createComment: p, setText: v, setElementText: m, parentNode: b, nextSibling: O, setScopeId: A = Qe, insertStaticContent: K } = e, L = (_, E, C, V = null, D = null, P = null, F = void 0, U = null, W = process.env.NODE_ENV !== "production" && Bt ? !1 : !!E.dynamicChildren) => {
    if (_ === E) return;
    _ && !Pi(_, E) && (V = Dn(_), Ge(_, D, P, !0), _ = null), E.patchFlag === -2 && (W = !1, E.dynamicChildren = null), E.dynamicChildren && _ && _.dynamicChildren && _.dynamicChildren.hasOnce && (E.dynamicChildren === Dr && (E.dynamicChildren = []), E.dynamicChildren.hasOnce = !0);
    const { type: I, ref: k, shapeFlag: H } = E;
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
    if (_ == null) i(E.el = f(E.children), C, V);
    else {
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
    } else
      E.el = _.el, E.anchor = _.anchor;
  }, tt = ({ el: _, anchor: E }, C, V) => {
    let D;
    for (; _ && _ !== E; )
      D = O(_), i(_, C, V), _ = D;
    i(E, C, V);
  }, z = ({ el: _, anchor: E }) => {
    let C;
    for (; _ && _ !== E; )
      C = O(_), l(_), _ = C;
    l(E);
  }, Ie = (_, E, C, V, D, P, F, U, W) => {
    if (E.type === "svg" ? F = "svg" : E.type === "math" && (F = "mathml"), _ == null) $e(E, C, V, D, P, F, U, W);
    else {
      const I = _.el && _.el._isVueCE ? _.el : null;
      try {
        I && I._beginPatch(), gt(_, E, D, P, F, U, W);
      } finally {
        I && I._endPatch();
      }
    }
  }, $e = (_, E, C, V, D, P, F, U) => {
    let W, I;
    const { props: k, shapeFlag: H, transition: q, dirs: re } = _;
    if (W = _.el = a(_.type, P, k && k.is, k), H & 8 ? m(W, _.children) : H & 16 && Pe(_.children, W, null, V, D, Du(_, P), F, U), re && Or(_, null, V, "created"), Fe(W, _, _.scopeId, F, V), k) {
      for (const be in k) be !== "value" && !Ui(be) && u(W, be, null, k[be], P, V);
      "value" in k && u(W, "value", null, k.value, P), (I = k.onVnodeBeforeMount) && Nn(I, V, _);
    }
    process.env.NODE_ENV !== "production" && (Co(W, "__vnode", _, !0), Co(W, "__vueParentComponent", V, !0)), re && Or(_, null, V, "beforeMount");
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
      if (process.env.NODE_ENV !== "production" && P.patchFlag > 0 && P.patchFlag & 2048 && (P = hi(P.children) || P), E === P || Dh(P.type) && (P.ssContent === E || P.ssFallback === E)) {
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
    let { patchFlag: W, dynamicChildren: I, dirs: k } = E;
    W |= _.patchFlag & 16;
    const H = _.props || Oe, q = E.props || Oe;
    let re;
    if (C && Sr(C, !1), (re = q.onVnodeBeforeUpdate) && Nn(re, C, E, _), k && Or(E, _, C, "beforeUpdate"), C && Sr(C, !0), (process.env.NODE_ENV !== "production" && Bt || I && (!_.dynamicChildren || _.dynamicChildren.length !== I.length)) && (W = 0, F = !1, I = null), (H.innerHTML && q.innerHTML == null || H.textContent && q.textContent == null) && m(U, ""), I ? (Kt(_.dynamicChildren, I, U, C, V, Du(E, D), P), process.env.NODE_ENV !== "production" && bo(_, E)) : F || _t(_, E, U, null, C, V, Du(E, D), P, !1), W > 0) {
      if (W & 16) It(U, H, q, C, D);
      else if (W & 2 && H.class !== q.class && u(U, "class", null, q.class, D), W & 4 && u(U, "style", H.style, q.style, D), W & 8) {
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
      if (E !== Oe)
        for (const P in E) !Ui(P) && !(P in C) && u(_, P, E[P], null, D, V);
      for (const P in C) {
        if (Ui(P)) continue;
        const F = C[P], U = E[P];
        F !== U && P !== "value" && u(_, P, U, F, D, V);
      }
      "value" in C && u(_, "value", E.value, C.value, D);
    }
  }, Ur = (_, E, C, V, D, P, F, U, W) => {
    const I = E.el = _ ? _.el : f(""), k = E.anchor = _ ? _.anchor : f("");
    let { patchFlag: H, dynamicChildren: q, slotScopeIds: re } = E;
    process.env.NODE_ENV !== "production" && (Bt || H & 2048) && (H = 0, W = !1, q = null), re && (U = U ? U.concat(re) : re), _ == null ? (i(I, C, V), i(k, C, V), Pe(E.children || [], C, k, D, P, F, U, W)) : H > 0 && H & 64 && q && _.dynamicChildren && _.dynamicChildren.length === q.length ? (Kt(_.dynamicChildren, q, C, D, P, F, U), process.env.NODE_ENV !== "production" ? bo(_, E) : (E.key != null || D && E === D.subTree) && bo(_, E, !0)) : _t(_, E, C, k, D, P, F, U, W);
  }, gs = (_, E, C, V, D, P, F, U, W) => {
    E.slotScopeIds = U, _ == null ? E.shapeFlag & 512 ? D.ctx.activate(E, C, V, F, W) : yn(E, C, V, D, P, F, W) : st(_, E, W);
  }, yn = (_, E, C, V, D, P, F) => {
    const U = _.component = xN(_, V, D);
    if (process.env.NODE_ENV !== "production" && U.type.__hmrId && Zw(U), process.env.NODE_ENV !== "production" && (go(_), kn(U, "mount")), el(_) && (U.ctx.renderer = zt), process.env.NODE_ENV !== "production" && kn(U, "init"), ON(U, !1, F), process.env.NODE_ENV !== "production" && Kn(U, "init"), process.env.NODE_ENV !== "production" && Bt && (_.el = null), U.asyncDep) {
      if (D && D.registerDep(U, he, F, P), !_.el) {
        const W = U.subTree = Tn(Dt);
        pe(null, W, E, C), _.placeholder = W.el;
      }
    } else he(U, _, E, C, D, P, F);
    process.env.NODE_ENV !== "production" && (_o(), Kn(U, "mount"));
  }, st = (_, E, C) => {
    const V = E.component = _.component;
    if (qx(_, E, C))
      if (V.asyncDep && !V.asyncResolved) {
        process.env.NODE_ENV !== "production" && go(E), E.el = _.el, E.placeholder = _.placeholder, de(V, E, C), process.env.NODE_ENV !== "production" && _o();
        return;
      } else
        V.next = E, V.update();
    else
      E.el = _.el, E.placeholder = _.placeholder, V.vnode = E;
  }, he = (_, E, C, V, D, P, F) => {
    const U = () => {
      if (_.isMounted) {
        let { next: H, bu: q, u: re, parent: fe, vnode: be } = _;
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
        process.env.NODE_ENV !== "production" && go(H || _.vnode), Sr(_, !1), H ? (H.el = be.el, de(_, H, F)) : H = be, q && ri(q), (Se = H.props && H.props.onVnodeBeforeUpdate) && Nn(Se, fe, H, be), Sr(_, !0), process.env.NODE_ENV !== "production" && kn(_, "render");
        const Ue = Tu(_);
        process.env.NODE_ENV !== "production" && Kn(_, "render");
        const vt = _.subTree;
        _.subTree = Ue, process.env.NODE_ENV !== "production" && kn(_, "patch"), L(vt, Ue, b(vt.el), Dn(vt), _, D, P), process.env.NODE_ENV !== "production" && Kn(_, "patch"), H.el = Ue.el, ve === null && Jx(_, Ue.el), re && Mt(re, D), (Se = H.props && H.props.onVnodeUpdated) && Mt(() => Nn(Se, fe, H, be), D), process.env.NODE_ENV !== "production" && sh(_), process.env.NODE_ENV !== "production" && _o();
      } else {
        let H;
        const { el: q, props: re } = E, { bm: fe, m: be, parent: ve, root: Se, type: Ue } = _, vt = ki(E);
        if (Sr(_, !1), fe && ri(fe), !vt && (H = re && re.onVnodeBeforeMount) && Nn(H, ve, E), Sr(_, !0), q && _i) {
          const ot = () => {
            process.env.NODE_ENV !== "production" && kn(_, "render"), _.subTree = Tu(_), process.env.NODE_ENV !== "production" && Kn(_, "render"), process.env.NODE_ENV !== "production" && kn(_, "hydrate"), _i(q, _.subTree, _, D, null), process.env.NODE_ENV !== "production" && Kn(_, "hydrate");
          };
          vt && Ue.__asyncHydrate ? Ue.__asyncHydrate(q, _, ot) : ot();
        } else {
          Se.ce && Se.ce._hasShadowRoot() && Se.ce._injectChildStyle(Ue, _.parent ? _.parent.type : void 0), process.env.NODE_ENV !== "production" && kn(_, "render");
          const ot = _.subTree = Tu(_);
          process.env.NODE_ENV !== "production" && Kn(_, "render"), process.env.NODE_ENV !== "production" && kn(_, "patch"), L(null, ot, C, V, _, D, P), process.env.NODE_ENV !== "production" && Kn(_, "patch"), E.el = ot.el;
        }
        if (be && Mt(be, D), !vt && (H = re && re.onVnodeMounted)) {
          const ot = E;
          Mt(() => Nn(H, ve, ot), D);
        }
        (E.shapeFlag & 256 || ve && ki(ve.vnode) && ve.vnode.shapeFlag & 256) && _.a && Mt(_.a, D), _.isMounted = !0, process.env.NODE_ENV !== "production" && rx(_), E = C = V = null;
      }
    };
    _.scope.on();
    const W = _.effect = new Id(U);
    _.scope.off();
    const I = _.update = W.run.bind(W), k = _.job = W.runIfDirty.bind(W);
    k.i = _, k.id = _.uid, W.scheduler = () => Xo(k), Sr(_, !0), process.env.NODE_ENV !== "production" && (W.onTrack = _.rtc ? (H) => ri(_.rtc, H) : void 0, W.onTrigger = _.rtg ? (H) => ri(_.rtg, H) : void 0), I();
  }, de = (_, E, C) => {
    E.component = _;
    const V = _.vnode.props;
    _.vnode = E, _.next = null, Qx(_, E.props, V, C), cN(_, E.children, C), tn(), th(_), nn();
  }, _t = (_, E, C, V, D, P, F, U, W = !1) => {
    const I = _ && _.children, k = _ ? _.shapeFlag : 0, H = E.children, { patchFlag: q, shapeFlag: re } = E;
    if (q > 0) {
      if (q & 128) {
        gr(I, H, C, V, D, P, F, U, W);
        return;
      } else if (q & 256) {
        Gt(I, H, C, V, D, P, F, U, W);
        return;
      }
    }
    re & 8 ? (k & 16 && jt(I, D, P), H !== I && m(C, H)) : k & 16 ? re & 16 ? gr(I, H, C, V, D, P, F, U, W) : jt(I, D, P, !0) : (k & 8 && m(C, ""), re & 16 && Pe(H, C, V, D, P, F, U, W));
  }, Gt = (_, E, C, V, D, P, F, U, W) => {
    _ = _ || Dr, E = E || Dr;
    const I = _.length, k = E.length, H = Math.min(I, k);
    let q = 0;
    for (; q < H; q++) {
      const re = E[q] = W ? zn(E[q]) : dn(E[q]);
      L(_[q], re, C, null, D, P, F, U, W);
    }
    I > k ? jt(_, D, P, !0, !1, H) : Pe(E, C, V, D, P, F, U, W, H);
  }, gr = (_, E, C, V, D, P, F, U, W) => {
    let I = 0;
    const k = E.length;
    let H = _.length - 1, q = k - 1;
    for (; I <= H && I <= q; ) {
      const re = _[I], fe = E[I] = W ? zn(E[I]) : dn(E[I]);
      if (Pi(re, fe)) L(re, fe, C, null, D, P, F, U, W);
      else break;
      I++;
    }
    for (; I <= H && I <= q; ) {
      const re = _[H], fe = E[q] = W ? zn(E[q]) : dn(E[q]);
      if (Pi(re, fe)) L(re, fe, C, null, D, P, F, U, W);
      else break;
      H--, q--;
    }
    if (I > H) {
      if (I <= q) {
        const re = q + 1, fe = re < k ? E[re].el : V;
        for (; I <= q; )
          L(null, E[I] = W ? zn(E[I]) : dn(E[I]), C, fe, D, P, F, U, W), I++;
      }
    } else if (I > q) for (; I <= H; )
      Ge(_[I], D, P, !0), I++;
    else {
      const re = I, fe = I, be = /* @__PURE__ */ new Map();
      for (I = fe; I <= q; I++) {
        const Ye = E[I] = W ? zn(E[I]) : dn(E[I]);
        Ye.key != null && (process.env.NODE_ENV !== "production" && be.has(Ye.key) && B("Duplicate keys found during update:", JSON.stringify(Ye.key), "Make sure keys are unique."), be.set(Ye.key, I));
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
        if (Ye.key != null) Nt = be.get(Ye.key);
        else for (ve = fe; ve <= q; ve++) if (Rn[ve - fe] === 0 && Pi(Ye, E[ve])) {
          Nt = ve;
          break;
        }
        Nt === void 0 ? Ge(Ye, D, P, !0) : (Rn[Nt - fe] = I + 1, Nt >= ot ? ot = Nt : vt = !0, L(Ye, E[Nt], C, null, D, P, F, U, W), Se++);
      }
      const Wr = vt ? hN(Rn) : Dr;
      for (ve = Wr.length - 1, I = Ue - 1; I >= 0; I--) {
        const Ye = fe + I, Nt = E[Ye], Br = E[Ye + 1], Hr = Ye + 1 < k ? Br.el || ec(Br) : V;
        Rn[I] === 0 ? L(null, Nt, C, Hr, D, P, F, U, W) : vt && (ve < 0 || I !== Wr[ve] ? on(Nt, C, Hr, 2) : ve--);
      }
    }
  }, on = (_, E, C, V, D = null) => {
    const { el: P, type: F, transition: U, children: W, shapeFlag: I } = _;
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
    if (V !== 2 && I & 1 && U)
      if (V === 0)
        U.persisted && !P[Au] ? i(P, E, C) : (U.beforeEnter(P), i(P, E, C), Mt(() => U.enter(P), D));
      else {
        const { leave: k, delayLeave: H, afterLeave: q } = U, re = () => {
          _.ctx.isUnmounted ? l(P) : i(P, E, C);
        }, fe = () => {
          const be = P._isLeaving || !!P[Au];
          P._isLeaving && P[Au](!0), U.persisted && !be ? re() : k(P, () => {
            re(), q && q();
          });
        };
        H ? H(P, re, fe) : fe();
      }
    else i(P, E, C);
  }, Ge = (_, E, C, V = !1, D = !1) => {
    const { type: P, props: F, ref: U, children: W, dynamicChildren: I, shapeFlag: k, patchFlag: H, dirs: q, cacheIndex: re, memo: fe } = _;
    if ((H === -2 || I && I.hasOnce) && (D = !1), U != null && (tn(), Hi(U, null, C, _, !0), nn()), re != null && (!_.ctx || _.ctx === E) && (E.renderCache[re] = void 0), k & 256) {
      E.ctx.deactivate(_);
      return;
    }
    const be = k & 1 && q, ve = !ki(_);
    let Se;
    if (ve && (Se = F && F.onVnodeBeforeUnmount) && Nn(Se, E, _), k & 6) ll(_.component, C, V);
    else {
      if (k & 128) {
        _.suspense.unmount(C, V);
        return;
      }
      be && Or(_, null, E, "beforeUnmount"), k & 64 ? _.type.remove(_, E, C, zt, V) : I && !I.hasOnce && (P !== Ut || H > 0 && H & 64) ? jt(I, E, C, !1, !0) : (P === Ut && H & 384 || !D && k & 16) && jt(W, E, C), V && _s(_);
    }
    const Ue = fe != null && re == null;
    (ve && (Se = F && F.onVnodeUnmounted) || be || Ue) && Mt(() => {
      Se && Nn(Se, E, _), be && Or(_, null, E, "unmounted"), Ue && (_.el = null);
    }, C);
  }, _s = (_) => {
    const { type: E, el: C, anchor: V, transition: D } = _, P = E === Ut;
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
      const { leave: W, delayLeave: I } = D, k = F.el, H = () => W(k, U);
      I ? I(k, U, H) : H();
    } else U();
  }, vs = (_, E) => {
    let C;
    for (; _ !== E; )
      C = O(_), l(_), _ = C;
    l(E);
  }, ll = (_, E, C) => {
    process.env.NODE_ENV !== "production" && _.type.__hmrId && Xw(_);
    const { bum: V, scope: D, job: P, subTree: F, um: U, m: W, a: I } = _;
    Dp(W), Dp(I), V && ri(V), D.stop(), P ? (P.flags |= 8, Ge(F, _, E, C)) : _.vnode.el && F && (F.transition = _.vnode.transition, Ge(F, _, E, C)), U && Mt(U, E), Mt(() => {
      _.isUnmounted = !0;
    }, E), process.env.NODE_ENV !== "production" && sx(_);
  }, jt = (_, E, C, V = !1, D = !1, P = 0) => {
    for (let F = P; F < _.length; F++) Ge(_[F], E, C, V, D);
  }, Dn = (_) => {
    if (_.shapeFlag & 6) return Dn(_.component.subTree);
    if (_.shapeFlag & 128) return _.suspense.next();
    const E = O(_.anchor || _.el), C = E && E[gx];
    return C ? O(C) : E;
  }, ms = (_, E, C) => {
    Jw(() => {
      _ == null ? E._vnode && Ge(E._vnode, null, null, !0) : L(E._vnode || null, _, E, null, null, null, C), E._vnode = _;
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
function Du({ type: e, props: n }, s) {
  return s === "svg" && e === "foreignObject" || s === "mathml" && e === "annotation-xml" && n && n.encoding && n.encoding.includes("html") ? void 0 : s;
}
function Sr({ effect: e, job: n }, s) {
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
    f.shapeFlag & 1 && !f.dynamicChildren && ((f.patchFlag <= 0 || f.patchFlag === 32) && (f = l[u] = zn(l[u]), f.el = a.el), !s && f.patchFlag !== -2 && bo(a, f)), f.type === as && (f.patchFlag === -1 && (f = l[u] = zn(f)), f.el = a.el), f.type === Dt && !f.el && (f.el = a.el), process.env.NODE_ENV !== "production" && f.el && (f.el.__vnode = f);
  }
}
function hN(e) {
  const n = e.slice(), s = [0];
  let i, l, u, a, f;
  const p = e.length;
  for (i = 0; i < p; i++) {
    const v = e[i];
    if (v !== 0) {
      if (l = s[s.length - 1], e[l] < v) {
        n[i] = l, s.push(i);
        continue;
      }
      for (u = 0, a = s.length - 1; u < a; )
        f = u + a >> 1, e[s[f]] < v ? u = f + 1 : a = f;
      v < e[s[u]] && (u > 0 && (n[i] = s[u - 1]), s[u] = i);
    }
  }
  for (u = s.length, a = s[u - 1]; u-- > 0; )
    s[u] = a, a = n[a];
  return s;
}
function Th(e) {
  const n = e.subTree.component;
  if (n)
    return n.asyncDep && !n.asyncResolved ? n : Th(n);
}
function Dp(e) {
  if (e) for (let n = 0; n < e.length; n++) e[n].flags |= 8;
}
function ec(e) {
  if (e.placeholder) return e.placeholder;
  const n = e.component;
  return n ? ec(n.subTree) : null;
}
var Dh = (e) => e.__isSuspense;
function gN(e, n) {
  n && n.pendingBranch ? J(e) ? n.effects.push(...e) : n.effects.push(e) : eh(e);
}
var Ut = /* @__PURE__ */ Symbol.for("v-fgt"), as = /* @__PURE__ */ Symbol.for("v-txt"), Dt = /* @__PURE__ */ Symbol.for("v-cmt"), Eo = /* @__PURE__ */ Symbol.for("v-stc"), Vr = [], Ht = null;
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
  return e.dynamicChildren = Xi > 0 ? Ht || Dr : null, Ih(), Xi > 0 && Ht && Ht.push(e), e;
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
    if (s && s.has(e.component))
      return e.shapeFlag &= -257, n.shapeFlag &= -513, !1;
  }
  return e.type === n.type && e.key === n.key;
}
var Rp, vN = (...e) => Lh(...Rp ? Rp(e, ht) : e), Ph = ({ key: e }) => e ?? null, wo = ({ ref: e, ref_key: n, ref_for: s }) => (typeof e == "number" && (e = "" + e), e != null ? Te(e) || /* @__PURE__ */ ze(e) || ne(e) ? {
  i: ht,
  r: e,
  k: n,
  f: !!s
} : e : null);
function Tt(e, n = null, s = null, i = 0, l = null, u = e === Ut ? 0 : 1, a = !1, f = !1) {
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
  if (f ? (Fo(p, s), u & 128 && e.normalize(p)) : s && (p.shapeFlag |= Te(s) ? 8 : 16), process.env.NODE_ENV !== "production" && p.key !== p.key && B("VNode created with invalid key (NaN). VNode type:", p.type), process.env.NODE_ENV !== "production" && n && p.shapeFlag & 1) {
    const v = n.innerHTML != null ? "innerHTML" : n.textContent != null ? "textContent" : null;
    v && mN(p.children) && B(`The \`${v}\` prop on <${p.type}> will override its children. Remove either the \`${v}\` prop or the children.`);
  }
  return Xi > 0 && !a && Ht && (p.patchFlag > 0 || u & 6) && p.patchFlag !== 32 && Ht.push(p), p;
}
function mN(e) {
  return Te(e) ? e !== "" : J(e) ? e.length > 0 : !1;
}
var Tn = process.env.NODE_ENV !== "production" ? vN : Lh;
function Lh(e, n = null, s = null, i = 0, l = null, u = !1) {
  if ((!e || e === Mx) && (process.env.NODE_ENV !== "production" && !e && B(`Invalid vnode type when creating vnode: ${e}.`), e = Dt), rl(e)) {
    const f = hr(e, n, !0);
    return s && Fo(f, s), Xi > 0 && !u && Ht && (f.shapeFlag & 6 ? Ht[Ht.indexOf(e)] = f : Ht.push(f)), f.patchFlag = -2, f;
  }
  if (Kh(e) && (e = e.__vccOpts), n) {
    n = yN(n);
    let { class: f, style: p } = n;
    f && !Te(f) && (n.class = hc(f)), ye(p) && (/* @__PURE__ */ Ao(p) && !J(p) && (p = Me({}, p)), n.style = dc(p));
  }
  const a = Te(e) ? 1 : Dh(e) ? 128 : Qo(e) ? 64 : ye(e) ? 4 : ne(e) ? 2 : 0;
  return process.env.NODE_ENV !== "production" && a & 4 && /* @__PURE__ */ Ao(e) && (e = /* @__PURE__ */ ce(e), B("Vue received a Component that was made a reactive object. This can lead to unnecessary performance overhead and should be avoided by marking the component with `markRaw` or using `shallowRef` instead of `ref`.", `
Component that was made reactive: `, e)), Tt(e, n, s, i, l, a, u, !0);
}
function yN(e) {
  return e ? /* @__PURE__ */ Ao(e) || Nh(e) ? Me({}, e) : e : null;
}
function hr(e, n, s = !1, i = !1) {
  const { props: l, ref: u, patchFlag: a, children: f, transition: p } = e, v = n ? bN(l || {}, n) : l, m = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: v,
    key: v && Ph(v),
    ref: n && n.ref ? s && u ? J(u) ? u.concat(wo(n)) : [u, wo(n)] : wo(n) : u,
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
  const { shapeFlag: i } = e;
  if (n == null) n = null;
  else if (J(n)) s = 16;
  else if (typeof n == "object")
    if (i & 65) {
      const l = n.default;
      l && (l._c && (l._d = !1), Fo(e, l()), l._c && (l._d = !0));
      return;
    } else {
      s = 32;
      const l = n._;
      !l && !Nh(n) ? n._ctx = ht : l === 3 && ht && (ht.slots._ === 1 ? n._ = 1 : (n._ = 2, e.patchFlag |= 1024));
    }
  else if (ne(n)) {
    if (i & 65) {
      Fo(e, { default: n });
      return;
    }
    n = {
      default: n,
      _ctx: ht
    }, s = 32;
  } else
    n = String(n), i & 64 ? (s = 16, n = [$h(n)]) : s = 8;
  e.children = n, e.shapeFlag |= s;
}
function bN(...e) {
  const n = {};
  for (let s = 0; s < e.length; s++) {
    const i = e[s];
    for (const l in i) if (l === "class")
      n.class !== i.class && (n.class = hc([n.class, i.class]));
    else if (l === "style") n.style = dc([n.style, i.style]);
    else if (is(l)) {
      const u = n[l], a = i[l];
      a && u !== a && !(J(u) && u.includes(a)) ? n[l] = u ? [].concat(u, a) : a : a == null && u == null && !Yi(l) && (n[l] = a);
    } else l !== "" && (n[l] = i[l]);
  }
  return n;
}
function Nn(e, n, s, i = null) {
  mn(e, n, 7, [s, i]);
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
    ids: n ? n.ids : [
      "",
      0,
      0
    ],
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
  return process.env.NODE_ENV !== "production" ? u.ctx = Rx(u) : u.ctx = { _: u }, u.root = n ? n.root : u, u.emit = Gx.bind(null, u), e.ce && e.ce(u), u;
}
var Ze = null, Uh = () => Ze || ht, Uo, Qi;
{
  const e = os(), n = (s, i) => {
    let l;
    return (l = e[s]) || (l = e[s] = []), l.push(i), (u) => {
      l.length > 1 ? l.forEach((a) => a(u)) : l[0](u);
    };
  };
  Uo = n("__VUE_INSTANCE_SETTERS__", (s) => Ze = s), Qi = n("__VUE_SSR_SETTERS__", (s) => es = s);
}
var fs = (e) => {
  const n = Ze;
  return Uo(e), e.scope.on(), () => {
    e.scope.off(), Uo(n);
  };
}, Pp = () => {
  Ze && Ze.scope.off(), Uo(null);
}, NN = /* @__PURE__ */ Zn("slot,component");
function tc(e, { isNativeTag: n }) {
  (NN(e) || n(e)) && B("Do not use built-in or reserved HTML elements as component id: " + e);
}
function Wh(e) {
  return e.vnode.shapeFlag & 4;
}
var es = !1;
function ON(e, n = !1, s = !1) {
  n && Qi(n);
  const { props: i, children: l } = e.vnode, u = Wh(e);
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
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, _h), process.env.NODE_ENV !== "production" && Px(e);
  const { setup: i } = s;
  if (i) {
    tn();
    const l = e.setupContext = i.length > 1 ? AN(e) : null, u = fs(e), a = di(i, e, 0, [process.env.NODE_ENV !== "production" ? /* @__PURE__ */ Mn(e.props) : e.props, l]), f = cc(a);
    if (nn(), u(), (f || e.sp) && !ki(e) && dh(e), f) {
      if (a.then(Pp, Pp), n) return a.then((p) => {
        Qi(!0);
        try {
          Lp(e, p, n);
        } finally {
          Qi(!1);
        }
      }).catch((p) => {
        us(p, e, 0);
      });
      e.asyncDep = a, process.env.NODE_ENV !== "production" && !e.suspense && B(`Component <${ps(e, s)}>: setup function returned a promise, but no <Suspense> boundary was found in the parent component tree. A component with async setup() must be nested in a <Suspense> in order to be rendered.`);
    } else Lp(e, a, n);
  } else Hh(e, n);
}
function Lp(e, n, s) {
  ne(n) ? e.type.__ssrInlineRender ? e.ssrRender = n : e.render = n : ye(n) ? (process.env.NODE_ENV !== "production" && rl(n) && B("setup() should not return VNodes directly - return a render function instead."), process.env.NODE_ENV !== "production" && (e.devtoolsRawSetupState = n), e.setupState = qd(n), process.env.NODE_ENV !== "production" && Lx(e)) : process.env.NODE_ENV !== "production" && n !== void 0 && B(`setup() should return an object. Received: ${n === null ? "null" : typeof n}`), Hh(e, s);
}
var xo, Vp, Bh = () => !xo;
function Hh(e, n, s) {
  const i = e.type;
  if (!e.render) {
    if (!n && xo && !i.render) {
      const l = i.template || Nc(e).template;
      if (l) {
        process.env.NODE_ENV !== "production" && kn(e, "compile");
        const { isCustomElement: u, compilerOptions: a } = e.appContext.config, { delimiters: f, compilerOptions: p } = i, v = Me(Me({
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
} : { get(e, n) {
  return Xe(e, "get", ""), e[n];
} };
function CN(e) {
  return new Proxy(e.slots, { get(n, s) {
    return Xe(e, "get", "$slots"), n[s];
  } });
}
function AN(e) {
  const n = (s) => {
    if (process.env.NODE_ENV !== "production" && (e.exposed && B("expose() should be called only once per setup()."), s != null)) {
      let i = typeof s;
      i === "object" && (J(s) ? i = "array" : /* @__PURE__ */ ze(s) && (i = "ref")), i !== "object" && B(`expose() should be passed a plain object, received ${i}.`);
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
var MN = /(?:^|[-_])\w/g, TN = (e) => e.replace(MN, (n) => n.toUpperCase()).replace(/[-_]/g, "");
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
    const l = (u) => {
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
  const s = /* @__PURE__ */ Ww(e, n, es);
  if (process.env.NODE_ENV !== "production") {
    const i = Uh();
    i && i.appContext.config.warnRecursiveComputed && (s._warnRecursive = !0);
  }
  return s;
};
function DN() {
  if (process.env.NODE_ENV === "production" || typeof window > "u") return;
  const e = { style: "color:#3ba776" }, n = { style: "color:#1677ff" }, s = { style: "color:#f5222d" }, i = { style: "color:#eb2f96" }, l = {
    __vue_custom_formatter: !0,
    header(b) {
      if (!ye(b)) return null;
      if (b.__isVue) return [
        "div",
        e,
        "VueInstance"
      ];
      if (/* @__PURE__ */ ze(b)) {
        tn();
        const O = b.value;
        return nn(), [
          "div",
          {},
          [
            "span",
            e,
            m(b)
          ],
          "<",
          f(O),
          ">"
        ];
      } else {
        if (/* @__PURE__ */ Jn(b)) return [
          "div",
          {},
          [
            "span",
            e,
            /* @__PURE__ */ xt(b) ? "ShallowReactive" : "Reactive"
          ],
          "<",
          f(b),
          `>${/* @__PURE__ */ rn(b) ? " (readonly)" : ""}`
        ];
        if (/* @__PURE__ */ rn(b)) return [
          "div",
          {},
          [
            "span",
            e,
            /* @__PURE__ */ xt(b) ? "ShallowReadonly" : "Readonly"
          ],
          "<",
          f(b),
          ">"
        ];
      }
      return null;
    },
    hasBody(b) {
      return b && b.__isVue;
    },
    body(b) {
      if (b && b.__isVue) return [
        "div",
        {},
        ...u(b.$)
      ];
    }
  };
  function u(b) {
    const O = [];
    b.type.props && b.props && O.push(a("props", /* @__PURE__ */ ce(b.props))), b.setupState !== Oe && O.push(a("setup", b.setupState)), b.data !== Oe && O.push(a("data", /* @__PURE__ */ ce(b.data)));
    const A = p(b, "computed");
    A && O.push(a("computed", A));
    const K = p(b, "inject");
    return K && O.push(a("injected", K)), O.push([
      "div",
      {},
      [
        "span",
        { style: i.style + ";opacity:0.66" },
        "$ (internal): "
      ],
      ["object", { object: b }]
    ]), O;
  }
  function a(b, O) {
    return O = Me({}, O), Object.keys(O).length ? [
      "div",
      { style: "line-height:1.25em;margin-bottom:0.6em" },
      [
        "div",
        { style: "color:#476582" },
        b
      ],
      [
        "div",
        { style: "padding-left:1.25em" },
        ...Object.keys(O).map((A) => [
          "div",
          {},
          [
            "span",
            i,
            A + ": "
          ],
          f(O[A], !1)
        ])
      ]
    ] : ["span", {}];
  }
  function f(b, O = !0) {
    return typeof b == "number" ? [
      "span",
      n,
      b
    ] : typeof b == "string" ? [
      "span",
      s,
      JSON.stringify(b)
    ] : typeof b == "boolean" ? [
      "span",
      i,
      b
    ] : ye(b) ? ["object", { object: O ? /* @__PURE__ */ ce(b) : b }] : [
      "span",
      s,
      String(b)
    ];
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
    if (J(K) && K.includes(O) || ye(K) && O in K || b.extends && v(b.extends, O, A) || b.mixins && b.mixins.some((L) => v(L, O, A))) return !0;
  }
  function m(b) {
    return /* @__PURE__ */ xt(b) ? "ShallowRef" : b.effect ? "ComputedRef" : "Ref";
  }
  window.devtoolsFormatters ? window.devtoolsFormatters.push(l) : window.devtoolsFormatters = [l];
}
var Fp = "3.5.44", kt = process.env.NODE_ENV !== "production" ? B : Qe, S1 = (process.env.NODE_ENV, hn), C1 = (process.env.NODE_ENV, Ec), nc = void 0, Up = typeof window < "u" && window.trustedTypes;
if (Up) try {
  nc = /* @__PURE__ */ Up.createPolicy("vue", { createHTML: (e) => e });
} catch (e) {
  process.env.NODE_ENV !== "production" && kt(`Error creating trusted types policy: ${e}`);
}
var jh = nc ? (e) => nc.createHTML(e) : (e) => e, IN = "http://www.w3.org/2000/svg", RN = "http://www.w3.org/1998/Math/MathML", Gn = typeof document < "u" ? document : null, Wp = Gn && /* @__PURE__ */ Gn.createElement("template"), PN = {
  insert: (e, n, s) => {
    n.insertBefore(e, s || null);
  },
  remove: (e) => {
    const n = e.parentNode;
    n && n.removeChild(e);
  },
  createElement: (e, n, s, i) => {
    const l = n === "svg" ? Gn.createElementNS(IN, e) : n === "mathml" ? Gn.createElementNS(RN, e) : s ? Gn.createElement(e, { is: s }) : Gn.createElement(e);
    return e === "select" && i && i.multiple != null && l.setAttribute("multiple", i.multiple), l;
  },
  createText: (e) => Gn.createTextNode(e),
  createComment: (e) => Gn.createComment(e),
  setText: (e, n) => {
    e.nodeValue = n;
  },
  setElementText: (e, n) => {
    e.textContent = n;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => Gn.querySelector(e),
  setScopeId(e, n) {
    e.setAttribute(n, "");
  },
  insertStaticContent(e, n, s, i, l, u) {
    const a = s ? s.previousSibling : n.lastChild;
    if (l && (l === u || l.nextSibling)) for (; n.insertBefore(l.cloneNode(!0), s), !(l === u || !(l = l.nextSibling)); )
      ;
    else {
      Wp.innerHTML = jh(i === "svg" ? `<svg>${e}</svg>` : i === "mathml" ? `<math>${e}</math>` : e);
      const f = Wp.content;
      if (i === "svg" || i === "mathml") {
        const p = f.firstChild;
        for (; p.firstChild; ) f.appendChild(p.firstChild);
        f.removeChild(p);
      }
      n.insertBefore(f, s);
    }
    return [a ? a.nextSibling : n.firstChild, s ? s.previousSibling : n.lastChild];
  }
}, LN = /* @__PURE__ */ Symbol("_vtc");
function VN(e, n, s) {
  const i = e[LN];
  i && (n = (n ? [n, ...i] : [...i]).join(" ")), n == null ? e.removeAttribute("class") : s ? e.setAttribute("class", n) : e.className = n;
}
var Bp = /* @__PURE__ */ Symbol("_vod"), $N = /* @__PURE__ */ Symbol("_vsh"), FN = /* @__PURE__ */ Symbol(process.env.NODE_ENV !== "production" ? "CSS_VAR_TEXT" : ""), UN = /(?:^|;)\s*display\s*:/;
function WN(e, n, s) {
  const i = e.style, l = Te(s);
  let u = !1;
  if (s && !l) {
    if (n)
      if (Te(n))
        for (const a of n.split(";")) {
          const f = a.slice(0, a.indexOf(":")).trim();
          s[f] == null && Fi(i, f, "");
        }
      else for (const a in n) s[a] == null && Fi(i, a, "");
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
  if (J(s)) s.forEach((i) => Fi(e, n, i));
  else if (s == null && (s = ""), process.env.NODE_ENV !== "production" && BN.test(s) && kt(`Unexpected semicolon at the end of '${n}' style value: '${s}'`), n.startsWith("--"))
    ao.test(s) ? e.setProperty(n, s.replace(ao, ""), "important") : e.setProperty(n, s);
  else {
    const i = HN(e, n);
    ao.test(s) ? e.setProperty(Wt(i), s.replace(ao, ""), "important") : e[i] = s;
  }
}
var Hp = [
  "Webkit",
  "Moz",
  "ms"
], Iu = {};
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
    (f !== p || !("_value" in e)) && (e.value = p), s == null && e.removeAttribute(n), e._value = s;
    return;
  }
  let a = !1;
  if (s === "" || s == null) {
    const f = typeof e[n];
    f === "boolean" ? s = Md(s) : s == null && f === "string" ? (s = "", a = !0) : f === "number" && (s = 0, a = !0);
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
var jp = /* @__PURE__ */ Symbol("_vei");
function GN(e, n, s, i, l = null) {
  const u = e[jp] || (e[jp] = {}), a = u[n];
  if (i && a) a.value = process.env.NODE_ENV !== "production" ? zp(i, n) : i;
  else {
    const [f, p] = YN(n);
    i ? si(e, f, u[n] = ZN(process.env.NODE_ENV !== "production" ? zp(i, n) : i, l), p) : a && (KN(e, f, a, p), u[n] = void 0);
  }
}
var jN = /(Once|Passive|Capture)$/, zN = /^on:?(?:Once|Passive|Capture)$/;
function YN(e) {
  let n, s;
  for (; (s = e.match(jN)) && !zN.test(e); )
    n || (n = {}), e = e.slice(0, e.length - s[1].length), n[s[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Wt(e.slice(2)), n];
}
var Ru = 0, qN = /* @__PURE__ */ Promise.resolve(), JN = () => Ru || (qN.then(() => Ru = 0), Ru = Date.now());
function ZN(e, n) {
  const s = (i) => {
    if (!i._vts) i._vts = Date.now();
    else if (i._vts <= s.attached) return;
    const l = s.value;
    if (J(l)) {
      const u = i.stopImmediatePropagation;
      i.stopImmediatePropagation = () => {
        u.call(i), i._stopped = !0;
      };
      const a = l.slice(), f = [i];
      for (let p = 0; p < a.length && !i._stopped; p++) {
        const v = a[p];
        v && mn(v, n, 5, f);
      }
    } else mn(l, n, 5, [i]);
  };
  return s.value = e, s.attached = JN(), s;
}
function zp(e, n) {
  return ne(e) || J(e) ? e : (kt(`Wrong type passed as event handler to ${n} - did you forget @ or : in front of your prop?
Expected function or array of functions, received type ${typeof e}.`), Qe);
}
var Yp = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, XN = (e, n, s, i, l, u) => {
  const a = l === "svg";
  n === "class" ? VN(e, i, a) : n === "style" ? WN(e, s, i) : is(n) ? Yi(n) || GN(e, n, s, i, u) : (n[0] === "." ? (n = n.slice(1), !0) : n[0] === "^" ? (n = n.slice(1), !1) : QN(e, n, i, a)) ? (Gp(e, n, i), !e.tagName.includes("-") && (n === "value" || n === "checked" || n === "selected") && Kp(e, n, i, a, u, n !== "value")) : e._isVueCE && (eO(e, n) || e._def.__asyncLoader && (/[A-Z]/.test(n) || !Te(i))) ? Gp(e, ct(n), i, u, n) : (n === "true-value" ? e._trueValue = i : n === "false-value" && (e._falseValue = i), Kp(e, n, i, a));
};
function QN(e, n, s, i) {
  if (i)
    return !!(n === "innerHTML" || n === "textContent" || n in e && Yp(n) && ne(s));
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
  return Array.isArray(s) ? s.some((l) => ct(l) === i) : Object.keys(s).some((l) => ct(l) === i);
}
var qp = {};
// @__NO_SIDE_EFFECTS__
function tO(e, n, s) {
  let i = /* @__PURE__ */ ph(e, n);
  Go(i) && (i = Me({}, i, n));
  class l extends rO {
    constructor(a) {
      super(i, a, s);
    }
  }
  return l.def = i, l;
}
var nO = typeof HTMLElement < "u" ? HTMLElement : class {
}, rO = class zh extends nO {
  constructor(n, s = {}, i = Qp) {
    super(), this._def = n, this._props = s, this._createApp = i, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && i !== Qp ? this._root = this.shadowRoot : (process.env.NODE_ENV !== "production" && this.shadowRoot && kt("Custom element has pre-rendered declarative shadow root but is not defined as hydratable. Use `defineSSRCustomElement`."), n.shadowRoot !== !1 ? (this.attachShadow(Me({}, n.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot) : this._root = this);
  }
  connectedCallback() {
    if (!this.isConnected) return;
    !this.shadowRoot && !this._resolved && this._parseSlots(), this._connected = !0;
    let n = this;
    for (; n = n && (n.assignedSlot || n.parentNode || n.host); ) if (n instanceof zh) {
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
      this._connected || (this._ob && (this._ob.disconnect(), this._ob = null), this._app && this._app.unmount(), this._instance && (this._instance.ce = void 0), this._app = this._instance = null, this._teleportTargets && (this._teleportTargets.clear(), this._teleportTargets = void 0));
    });
  }
  _processMutations(n) {
    for (const s of n) this._setAttr(s.attributeName);
  }
  _resolveDef() {
    if (this._pendingResolve) return this._pendingResolve;
    for (let i = 0; i < this.attributes.length; i++) this._setAttr(this.attributes[i].name);
    this._ob = new MutationObserver(this._processMutations.bind(this)), this._ob.observe(this, { attributes: !0 });
    const n = (i, l = !1) => {
      this._resolved = !0, this._pendingResolve = void 0;
      const { props: u, styles: a } = i;
      let f;
      if (u && !J(u)) for (const p in u) {
        const v = u[p];
        (v === Number || v && v.type === Number) && (p in this._props && (this._props[p] = cp(this._props[p])), (f || (f = /* @__PURE__ */ Object.create(null)))[ct(p)] = !0);
      }
      this._numberProps = f, this._resolveProps(i), this.shadowRoot ? this._applyStyles(a) : process.env.NODE_ENV !== "production" && a && kt("Custom element style injection is not supported when using shadowRoot: false"), this._connected && this._mount(i);
    }, s = this._def.__asyncLoader;
    if (s)
      return this._pendingResolve = s().then((i) => {
        i.configureApp = this._def.configureApp, n(this._def = i, !0);
      }), this._pendingResolve;
    n(this._def);
  }
  _mount(n) {
    process.env.NODE_ENV !== "production" && !n.name && (n.name = "VueElement"), this._app = this._createApp(n), this._inheritParentContext(), n.configureApp && n.configureApp(this._app), this._app._ceVNode = this._createVNode(), this._app.mount(this._root);
    const s = this._instance && this._instance.exposed;
    if (s)
      for (const i in s) _e(this, i) ? process.env.NODE_ENV !== "production" && kt(`Exposed property "${i}" already exists on custom element.`) : Object.defineProperty(this, i, { get: () => pt(s[i]) });
  }
  _resolveProps(n) {
    const { props: s } = n, i = J(s) ? s : Object.keys(s || {});
    for (const l of Object.keys(this)) l[0] !== "_" && i.includes(l) && this._setProp(l, this[l]);
    for (const l of i.map(ct))
      process.env.NODE_ENV !== "production" && l in Object.getPrototypeOf(this) && kt(`Custom element prop "${l}" conflicts with an existing property on the element and will overwrite it.`), Object.defineProperty(this, l, {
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
    if (s !== this._props[n] && (this._dirty = !0, s === qp ? delete this._props[n] : (this._props[n] = s, n === "key" && this._app && (this._app._ceVNode.key = s)), l && this._instance && this._update(), i)) {
      const u = this._ob;
      u && (this._processMutations(u.takeRecords()), u.disconnect()), s === !0 ? this.setAttribute(Wt(n), "") : typeof s == "string" || typeof s == "number" ? this.setAttribute(Wt(n), s + "") : s || this.removeAttribute(Wt(n)), u && u.observe(this, { attributes: !0 });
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
    return this._instance || (s.ce = (i) => {
      this._instance = i, i.ce = this, i.isCE = !0, process.env.NODE_ENV !== "production" && (i.ceReload = (u) => {
        this._styles && (this._styles.forEach((a) => this._root.removeChild(a)), this._styles.length = 0), this._styleAnchors.delete(this._def), this._applyStyles(u), this._instance = null, this._update();
      });
      const l = (u, a) => {
        this.dispatchEvent(new CustomEvent(u, Go(a[0]) ? Me({ detail: a }, a[0]) : { detail: a }));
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
      if (l && v.setAttribute("nonce", l), v.textContent = n[p], u.insertBefore(v, f || a), f = v, p === 0 && (i || this._styleAnchors.set(this._def, v), s && this._styleAnchors.set(s, v)), process.env.NODE_ENV !== "production")
        if (s) {
          if (s.__hmrId) {
            this._childStyles || (this._childStyles = /* @__PURE__ */ new Map());
            let m = this._childStyles.get(s.__hmrId);
            m || this._childStyles.set(s.__hmrId, m = []), m.push(v);
          }
        } else (this._styles || (this._styles = [])).push(v);
    }
  }
  _getStyleAnchor(n) {
    if (!n) return null;
    const s = this._styleAnchors.get(n);
    return s && s.parentNode === this.shadowRoot ? s : (s && this._styleAnchors.delete(n), null);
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
    for (; s = this.firstChild; ) {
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
          for (; b = m.nextNode(); ) b.setAttribute(v, "");
        }
        f.insertBefore(p, l);
      }
      else for (; l.firstChild; ) f.insertBefore(l.firstChild, l);
      f.removeChild(l);
    }
  }
  _getSlots() {
    const n = [this];
    this._teleportTargets && n.push(...this._teleportTargets);
    const s = /* @__PURE__ */ new Set();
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
    if (process.env.NODE_ENV !== "production" && (this._styleChildren.delete(n), this._styleAnchors.delete(n), this._childStyles && n.__hmrId)) {
      const s = this._childStyles.get(n.__hmrId);
      s && (s.forEach((i) => this._root.removeChild(i)), s.length = 0);
    }
  }
}, Jp = (e) => {
  const n = e.props["onUpdate:modelValue"] || !1;
  return J(n) ? (s) => ri(n, s) : n;
};
function iO(e) {
  e.target.composing = !0;
}
function Zp(e) {
  const n = e.target;
  n.composing && (n.composing = !1, n.dispatchEvent(new Event("input")));
}
var fo = /* @__PURE__ */ Symbol("_assign"), po = /* @__PURE__ */ Symbol("_initialValue");
function Pu(e, n, s) {
  return n && (e = e.trim()), s && (e = pc(e)), e;
}
var sO = {
  created(e, { modifiers: { lazy: n, trim: s, number: i } }, l) {
    e.parentNode && (e.type === "text" ? e[po] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[po] = e.defaultValue.replace(/\r\n?/g, `
`))), e[fo] = Jp(l);
    const u = i || l.props && l.props.type === "number";
    si(e, n ? "change" : "input", (a) => {
      a.target.composing || e[fo](Pu(e.value, s, u));
    }), (s || u) && si(e, "change", () => {
      e.value = Pu(e.value, s, u);
    }), n || (si(e, "compositionstart", iO), si(e, "compositionend", Zp), si(e, "change", Zp));
  },
  mounted(e, { value: n, modifiers: { trim: s, number: i } }) {
    const l = n ?? "", u = e[po];
    delete e[po], u !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== u ? e[fo](Pu(e.value, s, i)) : e.value = l;
  },
  beforeUpdate(e, { value: n, oldValue: s, modifiers: { lazy: i, trim: l, number: u } }, a) {
    if (e[fo] = Jp(a), e.composing) return;
    const f = (u || e.type === "number") && !/^0\d/.test(e.value) ? pc(e.value) : e.value, p = n ?? "";
    if (f === p) return;
    const v = e.getRootNode();
    (v instanceof Document || v instanceof ShadowRoot) && v.activeElement === e && e.type !== "range" && (i && n === s || l && e.value.trim() === p) || (e.value = p);
  }
}, oO = /* @__PURE__ */ Me({ patchProp: XN }, PN), Xp;
function Yh() {
  return Xp || (Xp = fN(oO));
}
var lO = ((...e) => {
  Yh().render(...e);
}), Qp = ((...e) => {
  const n = Yh().createApp(...e);
  process.env.NODE_ENV !== "production" && (cO(n), aO(n));
  const { mount: s } = n;
  return n.mount = (i) => {
    const l = fO(i);
    if (!l) return;
    const u = n._component;
    !ne(u) && !u.render && !u.template && (u.template = l.innerHTML), l.nodeType === 1 && (l.textContent = "");
    const a = s(l, !1, uO(l));
    return l instanceof Element && (l.removeAttribute("v-cloak"), l.setAttribute("data-v-app", "")), a;
  }, n;
});
function uO(e) {
  if (e instanceof SVGElement) return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function cO(e) {
  Object.defineProperty(e.config, "isNativeTag", {
    value: (n) => uw(n) || cw(n) || aw(n),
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
    return process.env.NODE_ENV !== "production" && !n && kt(`Failed to mount app: mount target selector "${e}" returned null.`), n;
  }
  return process.env.NODE_ENV !== "production" && window.ShadowRoot && e instanceof window.ShadowRoot && e.mode === "closed" && kt('mounting on a ShadowRoot with `{mode: "closed"}` may lead to unpredictable bugs'), e;
}
function pO() {
  DN();
}
process.env.NODE_ENV !== "production" && pO();
var dO = /* @__PURE__ */ J0(((e, n, s) => {
  (function() {
    var i, l = "4.18.1", u = 200, a = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", f = "Expected a function", p = "Invalid `variable` option passed into `_.template`", v = "Invalid `imports` option passed into `_.template`", m = "__lodash_hash_undefined__", b = 500, O = "__lodash_placeholder__", A = 1, K = 2, L = 4, Z = 1, pe = 2, X = 1, ie = 2, tt = 4, z = 8, Ie = 16, $e = 32, Fe = 64, Pe = 128, gt = 256, Kt = 512, It = 30, Ur = "...", gs = 800, yn = 16, st = 1, he = 2, de = 3, _t = 1 / 0, Gt = 9007199254740991, gr = 17976931348623157e292, on = NaN, Ge = 4294967295, _s = Ge - 1, vs = Ge >>> 1, ll = [
      ["ary", Pe],
      ["bind", X],
      ["bindKey", ie],
      ["curry", z],
      ["curryRight", Ie],
      ["flip", Kt],
      ["partial", $e],
      ["partialRight", Fe],
      ["rearg", gt]
    ], jt = "[object Arguments]", Dn = "[object Array]", ms = "[object AsyncFunction]", zt = "[object Boolean]", In = "[object Date]", _i = "[object DOMException]", _ = "[object Error]", E = "[object Function]", C = "[object GeneratorFunction]", V = "[object Map]", D = "[object Number]", P = "[object Null]", F = "[object Object]", U = "[object Promise]", W = "[object Proxy]", I = "[object RegExp]", k = "[object Set]", H = "[object String]", q = "[object Symbol]", re = "[object Undefined]", fe = "[object WeakMap]", be = "[object WeakSet]", ve = "[object ArrayBuffer]", Se = "[object DataView]", Ue = "[object Float32Array]", vt = "[object Float64Array]", ot = "[object Int8Array]", Rn = "[object Int16Array]", Wr = "[object Int32Array]", Ye = "[object Uint8Array]", Nt = "[object Uint8ClampedArray]", Br = "[object Uint16Array]", Hr = "[object Uint32Array]", xg = /\b__p \+= '';/g, Ng = /\b(__p \+=) '' \+/g, Og = /(__e\(.*?\)|\b__t\)) \+\n'';/g, Tc = /&(?:amp|lt|gt|quot|#39);/g, Dc = /[&<>"']/g, Sg = RegExp(Tc.source), Cg = RegExp(Dc.source), Ag = /<%-([\s\S]+?)%>/g, Mg = /<%([\s\S]+?)%>/g, Ic = /<%=([\s\S]+?)%>/g, Tg = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, Dg = /^\w*$/, Ig = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, ul = /[\\^$.*+?()[\]{}|]/g, Rg = RegExp(ul.source), cl = /^\s+/, Pg = /\s/, Lg = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, Vg = /\{\n\/\* \[wrapped with (.+)\] \*/, $g = /,? & /, Fg = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g, Rc = /[()=,{}\[\]\/\s]/, Ug = /\\(\\)?/g, Wg = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g, Pc = /\w*$/, Bg = /^[-+]0x[0-9a-f]+$/i, Hg = /^0b[01]+$/i, kg = /^\[object .+?Constructor\]$/, Kg = /^0o[0-7]+$/i, Gg = /^(?:0|[1-9]\d*)$/, jg = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g, ys = /($^)/, zg = /['\n\r\u2028\u2029\\]/g, bs = "\\ud800-\\udfff", Lc = "\\u0300-\\u036f\\ufe20-\\ufe2f\\u20d0-\\u20ff", Vc = "\\u2700-\\u27bf", $c = "a-z\\xdf-\\xf6\\xf8-\\xff", Yg = "\\xac\\xb1\\xd7\\xf7", qg = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", Jg = "\\u2000-\\u206f", Zg = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", Fc = "A-Z\\xc0-\\xd6\\xd8-\\xde", Uc = "\\ufe0e\\ufe0f", Wc = Yg + qg + Jg + Zg, al = "['’]", Xg = "[" + bs + "]", Bc = "[" + Wc + "]", Es = "[" + Lc + "]", Hc = "\\d+", Qg = "[" + Vc + "]", kc = "[" + $c + "]", Kc = "[^" + bs + Wc + Hc + Vc + $c + Fc + "]", fl = "\\ud83c[\\udffb-\\udfff]", e_ = "(?:" + Es + "|" + fl + ")", Gc = "[^" + bs + "]", pl = "(?:\\ud83c[\\udde6-\\uddff]){2}", dl = "[\\ud800-\\udbff][\\udc00-\\udfff]", kr = "[" + Fc + "]", jc = "\\u200d", zc = "(?:" + kc + "|" + Kc + ")", t_ = "(?:" + kr + "|" + Kc + ")", Yc = "(?:" + al + "(?:d|ll|m|re|s|t|ve))?", qc = "(?:" + al + "(?:D|LL|M|RE|S|T|VE))?", Jc = e_ + "?", Zc = "[" + Uc + "]?", n_ = "(?:" + jc + "(?:" + [
      Gc,
      pl,
      dl
    ].join("|") + ")" + Zc + Jc + ")*", r_ = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", i_ = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", Xc = Zc + Jc + n_, s_ = "(?:" + [
      Qg,
      pl,
      dl
    ].join("|") + ")" + Xc, o_ = "(?:" + [
      Gc + Es + "?",
      Es,
      pl,
      dl,
      Xg
    ].join("|") + ")", l_ = RegExp(al, "g"), u_ = RegExp(Es, "g"), hl = RegExp(fl + "(?=" + fl + ")|" + o_ + Xc, "g"), c_ = RegExp([
      kr + "?" + kc + "+" + Yc + "(?=" + [
        Bc,
        kr,
        "$"
      ].join("|") + ")",
      t_ + "+" + qc + "(?=" + [
        Bc,
        kr + zc,
        "$"
      ].join("|") + ")",
      kr + "?" + zc + "+" + Yc,
      kr + "+" + qc,
      i_,
      r_,
      Hc,
      s_
    ].join("|"), "g"), a_ = RegExp("[" + jc + bs + Lc + Uc + "]"), f_ = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/, p_ = [
      "Array",
      "Buffer",
      "DataView",
      "Date",
      "Error",
      "Float32Array",
      "Float64Array",
      "Function",
      "Int8Array",
      "Int16Array",
      "Int32Array",
      "Map",
      "Math",
      "Object",
      "Promise",
      "RegExp",
      "Set",
      "String",
      "Symbol",
      "TypeError",
      "Uint8Array",
      "Uint8ClampedArray",
      "Uint16Array",
      "Uint32Array",
      "WeakMap",
      "_",
      "clearTimeout",
      "isFinite",
      "parseInt",
      "setTimeout"
    ], d_ = -1, Re = {};
    Re[Ue] = Re[vt] = Re[ot] = Re[Rn] = Re[Wr] = Re[Ye] = Re[Nt] = Re[Br] = Re[Hr] = !0, Re[jt] = Re[Dn] = Re[ve] = Re[zt] = Re[Se] = Re[In] = Re[_] = Re[E] = Re[V] = Re[D] = Re[F] = Re[I] = Re[k] = Re[H] = Re[fe] = !1;
    var De = {};
    De[jt] = De[Dn] = De[ve] = De[Se] = De[zt] = De[In] = De[Ue] = De[vt] = De[ot] = De[Rn] = De[Wr] = De[V] = De[D] = De[F] = De[I] = De[k] = De[H] = De[q] = De[Ye] = De[Nt] = De[Br] = De[Hr] = !0, De[_] = De[E] = De[fe] = !1;
    var h_ = {
      À: "A",
      Á: "A",
      Â: "A",
      Ã: "A",
      Ä: "A",
      Å: "A",
      à: "a",
      á: "a",
      â: "a",
      ã: "a",
      ä: "a",
      å: "a",
      Ç: "C",
      ç: "c",
      Ð: "D",
      ð: "d",
      È: "E",
      É: "E",
      Ê: "E",
      Ë: "E",
      è: "e",
      é: "e",
      ê: "e",
      ë: "e",
      Ì: "I",
      Í: "I",
      Î: "I",
      Ï: "I",
      ì: "i",
      í: "i",
      î: "i",
      ï: "i",
      Ñ: "N",
      ñ: "n",
      Ò: "O",
      Ó: "O",
      Ô: "O",
      Õ: "O",
      Ö: "O",
      Ø: "O",
      ò: "o",
      ó: "o",
      ô: "o",
      õ: "o",
      ö: "o",
      ø: "o",
      Ù: "U",
      Ú: "U",
      Û: "U",
      Ü: "U",
      ù: "u",
      ú: "u",
      û: "u",
      ü: "u",
      Ý: "Y",
      ý: "y",
      ÿ: "y",
      Æ: "Ae",
      æ: "ae",
      Þ: "Th",
      þ: "th",
      ß: "ss",
      Ā: "A",
      Ă: "A",
      Ą: "A",
      ā: "a",
      ă: "a",
      ą: "a",
      Ć: "C",
      Ĉ: "C",
      Ċ: "C",
      Č: "C",
      ć: "c",
      ĉ: "c",
      ċ: "c",
      č: "c",
      Ď: "D",
      Đ: "D",
      ď: "d",
      đ: "d",
      Ē: "E",
      Ĕ: "E",
      Ė: "E",
      Ę: "E",
      Ě: "E",
      ē: "e",
      ĕ: "e",
      ė: "e",
      ę: "e",
      ě: "e",
      Ĝ: "G",
      Ğ: "G",
      Ġ: "G",
      Ģ: "G",
      ĝ: "g",
      ğ: "g",
      ġ: "g",
      ģ: "g",
      Ĥ: "H",
      Ħ: "H",
      ĥ: "h",
      ħ: "h",
      Ĩ: "I",
      Ī: "I",
      Ĭ: "I",
      Į: "I",
      İ: "I",
      ĩ: "i",
      ī: "i",
      ĭ: "i",
      į: "i",
      ı: "i",
      Ĵ: "J",
      ĵ: "j",
      Ķ: "K",
      ķ: "k",
      ĸ: "k",
      Ĺ: "L",
      Ļ: "L",
      Ľ: "L",
      Ŀ: "L",
      Ł: "L",
      ĺ: "l",
      ļ: "l",
      ľ: "l",
      ŀ: "l",
      ł: "l",
      Ń: "N",
      Ņ: "N",
      Ň: "N",
      Ŋ: "N",
      ń: "n",
      ņ: "n",
      ň: "n",
      ŋ: "n",
      Ō: "O",
      Ŏ: "O",
      Ő: "O",
      ō: "o",
      ŏ: "o",
      ő: "o",
      Ŕ: "R",
      Ŗ: "R",
      Ř: "R",
      ŕ: "r",
      ŗ: "r",
      ř: "r",
      Ś: "S",
      Ŝ: "S",
      Ş: "S",
      Š: "S",
      ś: "s",
      ŝ: "s",
      ş: "s",
      š: "s",
      Ţ: "T",
      Ť: "T",
      Ŧ: "T",
      ţ: "t",
      ť: "t",
      ŧ: "t",
      Ũ: "U",
      Ū: "U",
      Ŭ: "U",
      Ů: "U",
      Ű: "U",
      Ų: "U",
      ũ: "u",
      ū: "u",
      ŭ: "u",
      ů: "u",
      ű: "u",
      ų: "u",
      Ŵ: "W",
      ŵ: "w",
      Ŷ: "Y",
      ŷ: "y",
      Ÿ: "Y",
      Ź: "Z",
      Ż: "Z",
      Ž: "Z",
      ź: "z",
      ż: "z",
      ž: "z",
      Ĳ: "IJ",
      ĳ: "ij",
      Œ: "Oe",
      œ: "oe",
      ŉ: "'n",
      ſ: "s"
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
    }, m_ = parseFloat, y_ = parseInt, Qc = typeof global == "object" && global && global.Object === Object && global, b_ = typeof self == "object" && self && self.Object === Object && self, nt = Qc || b_ || Function("return this")(), gl = typeof e == "object" && e && !e.nodeType && e, _r = gl && typeof n == "object" && n && !n.nodeType && n, ea = _r && _r.exports === gl, _l = ea && Qc.process, Yt = (function() {
      try {
        var x = _r && _r.require && _r.require("util").types;
        return x || _l && _l.binding && _l.binding("util");
      } catch {
      }
    })(), ta = Yt && Yt.isArrayBuffer, na = Yt && Yt.isDate, ra = Yt && Yt.isMap, ia = Yt && Yt.isRegExp, sa = Yt && Yt.isSet, oa = Yt && Yt.isTypedArray;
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
        if (M(se, Ee, qe))
          return j = Ee, !1;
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
        return [S, x[S]];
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
        S[++M] = [se, j];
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
        S[++M] = [j, j];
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
    var nr = (function x(M) {
      M = M == null ? nt : nr.defaults(nt.Object(), M, nr.pick(nt, p_));
      var S = M.Array, j = M.Date, se = M.Error, Ee = M.Function, qe = M.Math, Ce = M.Object, Sl = M.RegExp, K_ = M.String, qt = M.TypeError, Os = S.prototype, G_ = Ee.prototype, zr = Ce.prototype, Ss = M["__core-js_shared__"], Cs = G_.toString, we = zr.hasOwnProperty, j_ = 0, va = (function() {
        var t = /[^.]+$/.exec(Ss && Ss.keys && Ss.keys.IE_PROTO || "");
        return t ? "Symbol(src)_1." + t : "";
      })(), As = zr.toString, z_ = Cs.call(Ce), Y_ = nt._, q_ = Sl("^" + Cs.call(we).replace(ul, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"), Ms = ea ? M.Buffer : i, rr = M.Symbol, Ts = M.Uint8Array, ma = Ms ? Ms.allocUnsafe : i, Ds = ga(Ce.getPrototypeOf, Ce), ya = Ce.create, ba = zr.propertyIsEnumerable, Is = Os.splice, Ea = rr ? rr.isConcatSpreadable : i, mi = rr ? rr.iterator : i, vr = rr ? rr.toStringTag : i, Rs = (function() {
        try {
          var t = wr(Ce, "defineProperty");
          return t({}, "", {}), t;
        } catch {
        }
      })(), J_ = M.clearTimeout !== nt.clearTimeout && M.clearTimeout, Z_ = j && j.now !== nt.Date.now && j.now, X_ = M.setTimeout !== nt.setTimeout && M.setTimeout, Ps = qe.ceil, Ls = qe.floor, Cl = Ce.getOwnPropertySymbols, Q_ = Ms ? Ms.isBuffer : i, wa = M.isFinite, ev = Os.join, tv = ga(Ce.keys, Ce), Je = qe.max, at = qe.min, nv = j.now, rv = M.parseInt, xa = qe.random, iv = Os.reverse, Al = wr(M, "DataView"), yi = wr(M, "Map"), Ml = wr(M, "Promise"), Yr = wr(M, "Set"), bi = wr(M, "WeakMap"), Ei = wr(Ce, "create"), Vs = bi && new bi(), qr = {}, sv = xr(Al), ov = xr(yi), lv = xr(Ml), uv = xr(Yr), cv = xr(bi), $s = rr ? rr.prototype : i, wi = $s ? $s.valueOf : i, Na = $s ? $s.toString : i;
      function h(t) {
        if (Be(t) && !le(t) && !(t instanceof ge)) {
          if (t instanceof Jt) return t;
          if (we.call(t, "__wrapped__")) return Sf(t);
        }
        return new Jt(t);
      }
      var Jr = /* @__PURE__ */ (function() {
        function t() {
        }
        return function(r) {
          if (!We(r)) return {};
          if (ya) return ya(r);
          t.prototype = r;
          var o = new t();
          return t.prototype = i, o;
        };
      })();
      function Fs() {
      }
      function Jt(t, r) {
        this.__wrapped__ = t, this.__actions__ = [], this.__chain__ = !!r, this.__index__ = 0, this.__values__ = i;
      }
      h.templateSettings = {
        escape: Ag,
        evaluate: Mg,
        interpolate: Ic,
        variable: "",
        imports: { _: h }
      }, h.prototype = Fs.prototype, h.prototype.constructor = h, Jt.prototype = Jr(Fs.prototype), Jt.prototype.constructor = Jt;
      function ge(t) {
        this.__wrapped__ = t, this.__actions__ = [], this.__dir__ = 1, this.__filtered__ = !1, this.__iteratees__ = [], this.__takeCount__ = Ge, this.__views__ = [];
      }
      function av() {
        var t = new ge(this.__wrapped__);
        return t.__actions__ = Ot(this.__actions__), t.__dir__ = this.__dir__, t.__filtered__ = this.__filtered__, t.__iteratees__ = Ot(this.__iteratees__), t.__takeCount__ = this.__takeCount__, t.__views__ = Ot(this.__views__), t;
      }
      function fv() {
        if (this.__filtered__) {
          var t = new ge(this);
          t.__dir__ = -1, t.__filtered__ = !0;
        } else
          t = this.clone(), t.__dir__ *= -1;
        return t;
      }
      function pv() {
        var t = this.__wrapped__.value(), r = this.__dir__, o = le(t), c = r < 0, d = o ? t.length : 0, g = Nm(0, d, this.__views__), y = g.start, w = g.end, N = w - y, R = c ? w : y - 1, T = this.__iteratees__, $ = T.length, G = 0, Y = at(N, this.__takeCount__);
        if (!o || !c && d == N && Y == N) return Ya(t, this.__actions__);
        var Q = [];
        e: for (; N-- && G < Y; ) {
          R += r;
          for (var oe = -1, ee = t[R]; ++oe < $; ) {
            var Ae = T[oe], me = Ae.iteratee, bt = Ae.type, xn = me(ee);
            if (bt == he) ee = xn;
            else if (!xn) {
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
      mr.prototype.clear = dv, mr.prototype.delete = hv, mr.prototype.get = gv, mr.prototype.has = _v, mr.prototype.set = vv;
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
        return o < 0 ? !1 : (o == r.length - 1 ? r.pop() : Is.call(r, o, 1), --this.size, !0);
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
        return c < 0 ? (++this.size, o.push([t, r])) : o[c][1] = r, this;
      }
      Pn.prototype.clear = mv, Pn.prototype.delete = yv, Pn.prototype.get = bv, Pn.prototype.has = Ev, Pn.prototype.set = wv;
      function Ln(t) {
        var r = -1, o = t == null ? 0 : t.length;
        for (this.clear(); ++r < o; ) {
          var c = t[r];
          this.set(c[0], c[1]);
        }
      }
      function xv() {
        this.size = 0, this.__data__ = {
          hash: new mr(),
          map: new (yi || Pn)(),
          string: new mr()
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
      Ln.prototype.clear = xv, Ln.prototype.delete = Nv, Ln.prototype.get = Ov, Ln.prototype.has = Sv, Ln.prototype.set = Cv;
      function yr(t) {
        var r = -1, o = t == null ? 0 : t.length;
        for (this.__data__ = new Ln(); ++r < o; ) this.add(t[r]);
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
        this.__data__ = new Pn(), this.size = 0;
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
          if (!yi || c.length < 199)
            return c.push([t, r]), this.size = ++o.size, this;
          o = this.__data__ = new Ln(c);
        }
        return o.set(t, r), this.size = o.size, this;
      }
      un.prototype.clear = Tv, un.prototype.delete = Dv, un.prototype.get = Iv, un.prototype.has = Rv, un.prototype.set = Pv;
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
        return t === t && (o !== i && (t = t <= o ? t : o), r !== i && (t = t >= r ? t : r)), t;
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
        g || (g = new un());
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
        o && (r = Le(r, Lt(o))), c ? (g = vl, y = !1) : r.length >= u && (g = vi, y = !1, r = new yr(r));
        e: for (; ++d < w; ) {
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
        for (o = ue(o), o < 0 && (o = -o > d ? 0 : d + o), c = c === i || c > d ? d : ue(c), c < 0 && (c += d), c = o > c ? 0 : Yf(c); o < c; ) t[o++] = r;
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
        e: for (; ++$ < d && R.length < N; ) {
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
        if (G && !T)
          return g || (g = new un()), y || ei(t) ? hf(t, r, o, c, d, g) : Em(t, r, N, o, c, d, g);
        if (!(o & Z)) {
          var Y = T && we.call(t, "__wrapped__"), Q = $ && we.call(r, "__wrapped__");
          if (Y || Q) {
            var oe = Y ? t.value() : t, ee = Q ? r.value() : r;
            return g || (g = new un()), d(oe, ee, o, c, g);
          }
        }
        return G ? (g || (g = new un()), wm(t, r, o, c, d, g)) : !1;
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
        for (; ++d < g; ) {
          w = o[d];
          var N = w[0], R = t[N], T = w[1];
          if (y && w[2]) {
            if (R === i && !(N in t)) return !1;
          } else {
            var $ = new un();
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
          if (d || (d = new un()), We(g)) em(t, r, y, o, Hs, c, d);
          else {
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
          T = N, G || Y || Q ? le(w) ? T = w : He(w) ? T = Ot(w) : Y ? ($ = !1, T = Za(N, !0)) : Q ? ($ = !1, T = Xa(N, !0)) : T = [] : Di(N) || Nr(N) ? (T = w, Nr(w) ? T = qf(w) : (!We(w) || Un(w)) && (T = vf(N))) : $ = !1;
        }
        $ && (y.set(N, T), d(T, N, c, g, y), y.delete(N)), Tl(t, o, T);
      }
      function Wa(t, r) {
        var o = t.length;
        if (o)
          return r += r < 0 ? o : 0, Fn(r, o) ? t[r] : i;
      }
      function Ba(t, r, o) {
        r.length ? r = Le(r, function(d) {
          return le(d) ? function(g) {
            return Er(g, d.length === 1 ? d[0] : d);
          } : d;
        }) : r = [At];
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
        for (t === r && (r = Ot(r)), o && (w = Le(t, Lt(o))); ++g < y; )
          for (var N = 0, R = r[g], T = o ? o(R) : R; (N = d(w, T, N, c)) > -1; )
            w !== t && Is.call(w, N, 1), Is.call(t, N, 1);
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
        for (var d = -1, g = Je(Ps((r - t) / (o || 1)), 0), y = S(g); g--; )
          y[c ? g : ++d] = t, t += o;
        return y;
      }
      function Bl(t, r) {
        var o = "";
        if (!t || r < 1 || r > Gt) return o;
        do
          r % 2 && (o += t), r = Ls(r / 2), r && (t += t);
        while (r);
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
        r < 0 && (r = -r > d ? 0 : d + r), o = o > d ? d : o, o < 0 && (o += d), d = r > o ? 0 : o - r >>> 0, r >>>= 0;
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
          for (; c < d; ) {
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
          if (y) var ee = c || Q;
          else R ? ee = Q && (c || G) : w ? ee = Q && G && (c || !Y) : N ? ee = Q && G && !Y && (c || !oe) : Y || oe ? ee = !1 : ee = c ? $ <= r : $ < r;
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
        if (o)
          y = !1, d = vl;
        else if (g >= u) {
          var R = r ? null : ym(t);
          if (R) return Ns(R);
          y = !1, d = vi, N = new yr();
        } else N = r ? [] : w;
        e: for (; ++c < g; ) {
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
        for (; ++o < c; ) {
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
          return d.func.apply(d.thisArg, er([c], d.args));
        }, o);
      }
      function Kl(t, r, o) {
        var c = t.length;
        if (c < 2) return c ? sr(t[0]) : [];
        for (var d = -1, g = S(c); ++d < c; )
          for (var y = t[d], w = -1; ++w < c; ) w != d && (g[d] = Ni(g[d] || y, t[w], r, o));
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
        return le(t) ? t : tu(t, r) ? [t] : Of(xe(t));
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
          if (N)
            return c >= w ? N : N * (o[c] == "desc" ? -1 : 1);
        }
        return t.index - r.index;
      }
      function ef(t, r, o, c) {
        for (var d = -1, g = t.length, y = o.length, w = -1, N = r.length, R = Je(g - y, 0), T = S(N + R), $ = !c; ++w < N; ) T[w] = r[w];
        for (; ++d < y; ) ($ || d < g) && (T[o[d]] = t[d]);
        for (; R--; ) T[w++] = t[d++];
        return T;
      }
      function tf(t, r, o, c) {
        for (var d = -1, g = t.length, y = -1, w = o.length, N = -1, R = r.length, T = Je(g - w, 0), $ = S(T + R), G = !c; ++d < T; ) $[d] = t[d];
        for (var Y = d; ++N < R; ) $[Y + N] = r[N];
        for (; ++y < w; ) (G || d < g) && ($[Y + o[y]] = t[d++]);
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
          for (g = t.length > 3 && typeof g == "function" ? (d--, g) : i, y && yt(o[0], o[1], y) && (g = d < 3 ? i : g, d = 1), r = Ce(r); ++c < d; ) {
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
              return new t();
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
          return Ae = me.length, w ? me = $m(me, w) : Q && Ae > 1 && me.reverse(), T && N < Ae && (me.length = N), this && this !== nt && this instanceof ee && (Bn = oe || Ai(Bn)), Bn.apply(fn, me);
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
            typeof o == "string" || typeof c == "string" ? (o = Vt(o), c = Vt(c)) : (o = ja(o), c = ja(c)), d = t(o, c);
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
          for (; N--; ) $[R++] = arguments[++w];
          return Rt(G, d ? o : this, $);
        }
        return y;
      }
      function cf(t) {
        return function(r, o, c) {
          return c && typeof c != "number" && yt(r, o, c) && (o = c = i), r = Wn(r), o === i ? (o = r, r = 0) : o = Wn(o), c = c === i ? r < o ? 1 : -1 : Wn(c), rm(r, o, c, t);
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
        var oe = [
          t,
          r,
          d,
          Y,
          $,
          Q,
          G,
          w,
          N,
          R
        ], ee = o.apply(i, oe);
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
      var ym = Yr && 1 / Ns(new Yr([, -0]))[1] == _t ? function(t) {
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
        if (R || (r &= ~($e | Fe), c = d = i), y = y === i ? y : Je(ue(y), 0), w = w === i ? w : ue(w), R -= d ? d.length : 0, r & Fe) {
          var T = c, $ = d;
          c = d = i;
        }
        var G = N ? i : Xl(t), Y = [
          t,
          r,
          o,
          c,
          d,
          T,
          $,
          g,
          y,
          w
        ];
        if (G && Pm(Y, G), t = Y[0], r = Y[1], o = Y[2], c = Y[3], d = Y[4], w = Y[9] = Y[9] === i ? N ? 0 : t.length : Je(Y[9] - R, 0), !w && r & (z | Ie) && (r &= ~(z | Ie)), !r || r == X) var Q = _m(t, r, o);
        else r == z || r == Ie ? Q = vm(t, r, w) : (r == $e || r == (X | $e)) && !d.length ? Q = mm(t, r, o, c) : Q = js.apply(i, Y);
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
        var $ = -1, G = !0, Y = o & pe ? new yr() : i;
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
          r[o] = [
            c,
            d,
            mf(d)
          ];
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
        } catch {
        }
        var d = As.call(t);
        return c && (r ? t[vr] = o : delete t[vr]), d;
      }
      var eu = Cl ? function(t) {
        return t == null ? [] : (t = Ce(t), Qn(Cl(t), function(r) {
          return ba.call(t, r);
        }));
      } : yu, gf = Cl ? function(t) {
        for (var r = []; t; )
          er(r, eu(t)), t = Ds(t);
        return r;
      } : yu, ft = mt;
      (Al && ft(new Al(/* @__PURE__ */ new ArrayBuffer(1))) != Se || yi && ft(new yi()) != V || Ml && ft(Ml.resolve()) != U || Yr && ft(new Yr()) != k || bi && ft(new bi()) != fe) && (ft = function(t) {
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
        return r && typeof t[0] == "string" && we.call(t, "index") && (o.index = t.index, o.input = t.input), o;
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
            return new c();
          case D:
          case H:
            return new c(t);
          case I:
            return fm(t);
          case k:
            return new c();
          case q:
            return pm(t);
        }
      }
      function Am(t, r) {
        var o = r.length;
        if (!o) return t;
        var c = o - 1;
        return r[c] = (o > 1 ? "& " : "") + r[c], r = r.join(o > 2 ? ", " : " "), t.replace(Lg, `{
/* [wrapped with ` + r + `] */
`);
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
        return w = r[5], w && (N = t[5], t[5] = N ? tf(N, w, r[6]) : w, t[6] = N ? tr(t[5], O) : r[6]), w = r[7], w && (t[7] = w), c & Pe && (t[8] = t[8] == null ? r[8] : at(t[8], r[8])), t[9] == null && (t[9] = r[9]), t[0] = r[0], t[1] = d, t;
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
        if (!(r === "constructor" && typeof t[r] == "function") && r != "__proto__")
          return t[r];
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
          } catch {
          }
          try {
            return t + "";
          } catch {
          }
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
        return r.__actions__ = Ot(t.__actions__), r.__index__ = t.__index__, r.__values__ = t.__values__, r;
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
        return er(le(o) ? Ot(o) : [o], lt(r, 1));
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
        return c ? (o && typeof o != "number" && yt(t, r, o) ? (r = 0, o = c) : (r = r == null ? 0 : ue(r), o = o === i ? c : ue(o)), Xt(t, r, o)) : [];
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
          if (He(o))
            return r = Je(o.length, r), !0;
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
        return r > 1 || this.__actions__.length || !(c instanceof ge) || !Fn(o) ? this.thru(d) : (c = c.slice(o, +o + (r ? 1 : 0)), c.__actions__.push({
          func: Qs,
          args: [d],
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
            args: [su],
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
        we.call(t, o) ? t[o].push(r) : bn(t, o, [r]);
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
        return t == null ? [] : (le(r) || (r = r == null ? [] : [r]), o = c ? i : o, le(o) || (o = o == null ? [] : [o]), Ba(t, r, o));
      }
      var ub = Gs(function(t, r, o) {
        t[o ? 0 : 1].push(r);
      }, function() {
        return [[], []];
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
        return o > 1 && yt(t, r[0], r[1]) ? r = [] : o > 2 && yt(r[0], r[1], r[2]) && (r = [r[0]]), Ba(t, lt(r, 1), []);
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
        r = en(r) || 0, We(o) && (T = !!o.leading, $ = "maxWait" in o, g = $ ? Je(en(o.maxWait) || 0, r) : g, G = "trailing" in o ? !!o.trailing : G);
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
            if ($)
              return Ja(w), w = Ti(Ae, r), Y(N);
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
        return o.cache = new (no.Cache || Ln)(), o;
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
        return We(o) && (c = "leading" in o ? !!o.leading : c, d = "trailing" in o ? !!o.trailing : d), Bf(t, r, {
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
        return le(t) ? t : [t];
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
      }), Nr = Pa(/* @__PURE__ */ (function() {
        return arguments;
      })()) ? Pa : function(t) {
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
        for (d && yt(r[0], r[1], d) && (c = 1); ++o < c; )
          for (var g = r[o], y = Ct(g), w = -1, N = y.length; ++w < N; ) {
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
        r != null && typeof r.toString != "function" && (r = As.call(r)), we.call(t, r) ? t[r].push(o) : t[r] = [o];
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
          return [c];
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
          d ? o = c ? new g() : [] : We(t) ? o = Un(g) ? Jr(Ds(t)) : {} : o = {};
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
        return o === i && (o = r, r = i), o !== i && (o = en(o), o = o === o ? o : 0), r !== i && (r = en(r), r = r === r ? r : 0), br(en(t), r, o);
      }
      function $E(t, r, o) {
        return r = Wn(r), o === i ? (o = r, r = 0) : o = Wn(o), t = en(t), Kv(t, r, o);
      }
      function FE(t, r, o) {
        if (o && typeof o != "boolean" && yt(t, r, o) && (r = o = i), o === i && (typeof r == "boolean" ? (o = r, r = i) : typeof t == "boolean" && (o = t, t = i)), t === i && r === i ? (t = 0, r = 1) : (t = Wn(t), r === i ? (r = t, t = 0) : r = Wn(r)), t > r) {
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
        return o && typeof o != "number" && yt(t, r, o) && (r = o = i), o = o === i ? Ge : o >>> 0, o ? (t = xe(t), t && (typeof r == "string" || r != null && !au(r)) && (r = Vt(r), !r && Gr(t)) ? lr(ln(t), 0, o) : t.split(r, o)) : [];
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
        var w, N, R = 0, T = r.interpolate || ys, $ = "__p += '", G = Sl((r.escape || ys).source + "|" + T.source + "|" + (T === Ic ? Wg : ys).source + "|" + (r.evaluate || ys).source + "|$", "g"), Y = "//# sourceURL=" + (we.call(r, "sourceURL") ? (r.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++d_ + "]") + `
`;
        t.replace(G, function(ee, Ae, me, bt, xn, cr) {
          return me || (me = bt), $ += t.slice(R, cr).replace(zg, R_), Ae && (w = !0, $ += `' +
__e(` + Ae + `) +
'`), xn && (N = !0, $ += `';
` + xn + `;
__p += '`), me && ($ += `' +
((__t = (` + me + `)) == null ? '' : __t) +
'`), R = cr + ee.length, ee;
        }), $ += `';
`;
        var Q = we.call(r, "variable") && r.variable;
        if (!Q) $ = `with (obj) {
` + $ + `
}
`;
        else if (Rc.test(Q)) throw new se(p);
        $ = (N ? $.replace(xg, "") : $).replace(Ng, "$1").replace(Og, "$1;"), $ = "function(" + (Q || "obj") + `) {
` + (Q ? "" : `obj || (obj = {});
`) + "var __t, __p = ''" + (w ? ", __e = _.escape" : "") + (N ? `, __j = Array.prototype.join;
function print() { __p += __j.call(arguments, '') }
` : `;
`) + $ + `return __p
}`;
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
          return [o(c[0]), c[1]];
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
            return N.apply(t, er([this.value()], arguments));
          });
        }), t;
      }
      function E0() {
        return nt._ === this && (nt._ = Y_), this;
      }
      function mu() {
      }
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
        return le(t) ? Le(t, cn) : $t(t) ? [t] : Ot(Of(xe(t)));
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
      return h.after = mb, h.ary = Vf, h.assign = sE, h.assignIn = Jf, h.assignInWith = Zf, h.assignWith = fu, h.at = oE, h.before = $f, h.bind = lu, h.bindAll = f0, h.bindKey = Ff, h.castArray = Tb, h.chain = Rf, h.chunk = Um, h.compact = Wm, h.concat = Bm, h.cond = p0, h.conforms = d0, h.constant = gu, h.countBy = qy, h.create = lE, h.curry = Uf, h.curryRight = Wf, h.debounce = Bf, h.defaults = uE, h.defaultsDeep = cE, h.defer = yb, h.delay = bb, h.difference = Hm, h.differenceBy = km, h.differenceWith = Km, h.drop = Gm, h.dropRight = jm, h.dropRightWhile = zm, h.dropWhile = Ym, h.fill = qm, h.filter = Zy, h.flatMap = eb, h.flatMapDeep = tb, h.flatMapDepth = nb, h.flatten = Mf, h.flattenDeep = Jm, h.flattenDepth = Zm, h.flip = Eb, h.flow = g0, h.flowRight = _0, h.fromPairs = Xm, h.functions = _E, h.functionsIn = vE, h.groupBy = rb, h.initial = ey, h.intersection = ty, h.intersectionBy = ny, h.intersectionWith = ry, h.invert = yE, h.invertBy = bE, h.invokeMap = sb, h.iteratee = _u, h.keyBy = ob, h.keys = rt, h.keysIn = Ct, h.map = eo, h.mapKeys = wE, h.mapValues = xE, h.matches = v0, h.matchesProperty = m0, h.memoize = no, h.merge = NE, h.mergeWith = Xf, h.method = y0, h.methodOf = b0, h.mixin = vu, h.negate = ro, h.nthArg = w0, h.omit = OE, h.omitBy = SE, h.once = wb, h.orderBy = lb, h.over = x0, h.overArgs = xb, h.overEvery = N0, h.overSome = O0, h.partial = uu, h.partialRight = Hf, h.partition = ub, h.pick = CE, h.pickBy = Qf, h.property = op, h.propertyOf = S0, h.pull = ly, h.pullAll = Df, h.pullAllBy = uy, h.pullAllWith = cy, h.pullAt = ay, h.range = C0, h.rangeRight = A0, h.rearg = Nb, h.reject = fb, h.remove = fy, h.rest = Ob, h.reverse = su, h.sampleSize = db, h.set = ME, h.setWith = TE, h.shuffle = hb, h.slice = py, h.sortBy = vb, h.sortedUniq = yy, h.sortedUniqBy = by, h.split = QE, h.spread = Sb, h.tail = Ey, h.take = wy, h.takeRight = xy, h.takeRightWhile = Ny, h.takeWhile = Oy, h.tap = Wy, h.throttle = Cb, h.thru = Qs, h.toArray = zf, h.toPairs = ep, h.toPairsIn = tp, h.toPath = R0, h.toPlainObject = qf, h.transform = DE, h.unary = Ab, h.union = Sy, h.unionBy = Cy, h.unionWith = Ay, h.uniq = My, h.uniqBy = Ty, h.uniqWith = Dy, h.unset = IE, h.unzip = ou, h.unzipWith = If, h.update = RE, h.updateWith = PE, h.values = ti, h.valuesIn = LE, h.without = Iy, h.words = ip, h.wrap = Mb, h.xor = Ry, h.xorBy = Py, h.xorWith = Ly, h.zip = Vy, h.zipObject = $y, h.zipObjectDeep = Fy, h.zipWith = Uy, h.entries = ep, h.entriesIn = tp, h.extend = Jf, h.extendWith = Zf, vu(h, h), h.add = L0, h.attempt = sp, h.camelCase = UE, h.capitalize = np, h.ceil = V0, h.clamp = VE, h.clone = Db, h.cloneDeep = Rb, h.cloneDeepWith = Pb, h.cloneWith = Ib, h.conformsTo = Lb, h.deburr = rp, h.defaultTo = h0, h.divide = $0, h.endsWith = WE, h.eq = an, h.escape = BE, h.escapeRegExp = HE, h.every = Jy, h.find = Xy, h.findIndex = Cf, h.findKey = aE, h.findLast = Qy, h.findLastIndex = Af, h.findLastKey = fE, h.floor = F0, h.forEach = Pf, h.forEachRight = Lf, h.forIn = pE, h.forInRight = dE, h.forOwn = hE, h.forOwnRight = gE, h.get = pu, h.gt = Vb, h.gte = $b, h.has = mE, h.hasIn = du, h.head = Tf, h.identity = At, h.includes = ib, h.indexOf = Qm, h.inRange = $E, h.invoke = EE, h.isArguments = Nr, h.isArray = le, h.isArrayBuffer = Fb, h.isArrayLike = St, h.isArrayLikeObject = He, h.isBoolean = Ub, h.isBuffer = ur, h.isDate = Wb, h.isElement = Bb, h.isEmpty = Hb, h.isEqual = kb, h.isEqualWith = Kb, h.isError = cu, h.isFinite = Gb, h.isFunction = Un, h.isInteger = kf, h.isLength = io, h.isMap = Kf, h.isMatch = jb, h.isMatchWith = zb, h.isNaN = Yb, h.isNative = qb, h.isNil = Zb, h.isNull = Jb, h.isNumber = Gf, h.isObject = We, h.isObjectLike = Be, h.isPlainObject = Di, h.isRegExp = au, h.isSafeInteger = Xb, h.isSet = jf, h.isString = so, h.isSymbol = $t, h.isTypedArray = ei, h.isUndefined = Qb, h.isWeakMap = eE, h.isWeakSet = tE, h.join = iy, h.kebabCase = kE, h.last = Qt, h.lastIndexOf = sy, h.lowerCase = KE, h.lowerFirst = GE, h.lt = nE, h.lte = rE, h.max = U0, h.maxBy = W0, h.mean = B0, h.meanBy = H0, h.min = k0, h.minBy = K0, h.stubArray = yu, h.stubFalse = bu, h.stubObject = M0, h.stubString = T0, h.stubTrue = D0, h.multiply = G0, h.nth = oy, h.noConflict = E0, h.noop = mu, h.now = to, h.pad = jE, h.padEnd = zE, h.padStart = YE, h.parseInt = qE, h.random = FE, h.reduce = cb, h.reduceRight = ab, h.repeat = JE, h.replace = ZE, h.result = AE, h.round = j0, h.runInContext = x, h.sample = pb, h.size = gb, h.snakeCase = XE, h.some = _b, h.sortedIndex = dy, h.sortedIndexBy = hy, h.sortedIndexOf = gy, h.sortedLastIndex = _y, h.sortedLastIndexBy = vy, h.sortedLastIndexOf = my, h.startCase = e0, h.startsWith = t0, h.subtract = z0, h.sum = Y0, h.sumBy = q0, h.template = n0, h.times = I0, h.toFinite = Wn, h.toInteger = ue, h.toLength = Yf, h.toLower = r0, h.toNumber = en, h.toSafeInteger = iE, h.toString = xe, h.toUpper = i0, h.trim = s0, h.trimEnd = o0, h.trimStart = l0, h.truncate = u0, h.unescape = c0, h.uniqueId = P0, h.upperCase = a0, h.upperFirst = hu, h.each = Pf, h.eachRight = Lf, h.first = Tf, vu(h, (function() {
        var t = {};
        return En(h, function(r, o) {
          we.call(h.prototype, o) || (t[o] = r);
        }), t;
      })(), { chain: !1 }), h.VERSION = l, Pt([
        "bind",
        "bindKey",
        "curry",
        "curryRight",
        "partial",
        "partialRight"
      ], function(t) {
        h[t].placeholder = h;
      }), Pt(["drop", "take"], function(t, r) {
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
      }), Pt([
        "filter",
        "map",
        "takeWhile"
      ], function(t, r) {
        var o = r + 1, c = o == st || o == de;
        ge.prototype[t] = function(d) {
          var g = this.clone();
          return g.__iteratees__.push({
            iteratee: te(d, 3),
            type: o
          }), g.__filtered__ = g.__filtered__ || c, g;
        };
      }), Pt(["head", "last"], function(t, r) {
        var o = "take" + (r ? "Right" : "");
        ge.prototype[t] = function() {
          return this[o](1).value()[0];
        };
      }), Pt(["initial", "tail"], function(t, r) {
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
        return o.__filtered__ && (t > 0 || r < 0) ? new ge(o) : (t < 0 ? o = o.takeRight(-t) : t && (o = o.drop(t)), r !== i && (r = ue(r), o = r < 0 ? o.dropRight(-r) : o.take(r - t)), o);
      }, ge.prototype.takeRightWhile = function(t) {
        return this.reverse().takeWhile(t).reverse();
      }, ge.prototype.toArray = function() {
        return this.take(Ge);
      }, En(ge.prototype, function(t, r) {
        var o = /^(?:filter|find|map|reject)|While$/.test(r), c = /^(?:head|last)$/.test(r), d = h[c ? "take" + (r == "last" ? "Right" : "") : r], g = c || /^find/.test(r);
        d && (h.prototype[r] = function() {
          var y = this.__wrapped__, w = c ? [1] : arguments, N = y instanceof ge, R = w[0], T = N || le(y), $ = function(Ae) {
            var me = d.apply(h, er([Ae], w));
            return c && G ? me[0] : me;
          };
          T && o && typeof R == "function" && R.length != 1 && (N = T = !1);
          var G = this.__chain__, Y = !!this.__actions__.length, Q = g && !G, oe = N && !Y;
          if (!g && T) {
            y = oe ? y : new ge(this);
            var ee = t.apply(y, w);
            return ee.__actions__.push({
              func: Qs,
              args: [$],
              thisArg: i
            }), new Jt(ee, G);
          }
          return Q && oe ? t.apply(this, w) : (ee = this.thru($), Q ? c ? ee.value()[0] : ee.value() : ee);
        });
      }), Pt([
        "pop",
        "push",
        "shift",
        "sort",
        "splice",
        "unshift"
      ], function(t) {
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
      }), qr[js(i, ie).name] = [{
        name: "wrapper",
        func: i
      }], ge.prototype.clone = av, ge.prototype.reverse = fv, ge.prototype.value = pv, h.prototype.at = By, h.prototype.chain = Hy, h.prototype.commit = ky, h.prototype.next = Ky, h.prototype.plant = jy, h.prototype.reverse = zy, h.prototype.toJSON = h.prototype.valueOf = h.prototype.value = Yy, h.prototype.first = h.prototype.head, mi && (h.prototype[mi] = Gy), h;
    })();
    typeof define == "function" && typeof define.amd == "object" && define.amd ? (nt._ = nr, define(function() {
      return nr;
    })) : _r ? ((_r.exports = nr)._ = nr, gl._ = nr) : nt._ = nr;
  }).call(s);
})), ed = dO();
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
    const f = { ...a }, p = qh().config.getRef(), { identifier: v } = n();
    p.plugins || (p.plugins = {}), p.plugins[v] || (p.plugins[v] = {});
    const m = p.plugins[v];
    p.plugins[v] = (0, ed.merge)(f, m);
    const b = /* @__PURE__ */ Lw((0, ed.clone)(p.plugins[v]));
    return yo(() => b, (O) => {
      p.plugins[v] = O;
    }, { deep: !0 }), b;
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
}, M1 = window.__PLUGINSYS__.Dialog, T1 = window.__PLUGINSYS__.ContextMenu, D1 = window.__PLUGINSYS__.Composables.useContextMenu, ds = [
  {
    id: "lrc-red",
    label: "lrc.red",
    detail: "Apple timings by recording, syllable by syllable",
    wordSynced: !0
  },
  {
    id: "bini",
    label: "BiniLyrics",
    detail: "The same Apple timings, matched on the recording itself",
    wordSynced: !0
  },
  {
    id: "better-lyrics",
    label: "BetterLyrics",
    detail: "Apple Music timings, word by word",
    wordSynced: !0
  },
  {
    id: "better-lyrics-portato",
    label: "BetterLyrics Portato",
    detail: "QQ Music karaoke timings through BetterLyrics",
    wordSynced: !0
  },
  {
    id: "paxsenix",
    label: "PaxSenix",
    detail: "Apple Music timings through the original keyless provider",
    wordSynced: !0
  },
  {
    id: "paxsenix-spotify",
    label: "PaxSenix: Spotify",
    detail: "Spotify lyrics with PaxSenix fallback; API key required",
    wordSynced: !1
  },
  {
    id: "paxsenix-musixmatch",
    label: "PaxSenix: Musixmatch",
    detail: "Musixmatch timings with PaxSenix fallback; API key required",
    wordSynced: !0
  },
  {
    id: "lyrics-plus",
    label: "LyricsPlus",
    detail: "Syllable by syllable, on community mirrors",
    wordSynced: !0
  },
  {
    id: "unison",
    label: "Unison",
    detail: "Contributed by listeners, so it has what nobody licensed",
    wordSynced: !0
  },
  {
    id: "kugou",
    label: "KuGou",
    detail: "Whole lines, strong outside the English catalogue",
    wordSynced: !1
  },
  {
    id: "lrclib",
    label: "LRCLIB",
    detail: "Whole lines only, and always up",
    wordSynced: !1
  },
  {
    id: "musixmatch",
    label: "Musixmatch",
    detail: "Whole lines, from the biggest lyrics database there is",
    wordSynced: !1
  },
  {
    id: "genius",
    label: "Genius",
    detail: "Plain text fallback, massive web catalogue",
    wordSynced: !1
  }
], rc = (e) => ds.find((n) => n.id === e);
function bO(e) {
  const n = ds.map((i) => i.id), s = [...new Set(e)].filter((i) => n.includes(i));
  return n.forEach((i, l) => {
    if (s.includes(i)) return;
    const u = n.slice(0, l).reverse().find((a) => s.includes(a));
    s.splice(u ? s.indexOf(u) + 1 : 0, 0, i);
  }), s;
}
var EO = [
  /\s*[([]\s*(feat|ft|featuring|with)\b[^)\]]*[)\]]/gi,
  /\s+(feat|ft|featuring)\.?\s+.*$/gi,
  /\s*[([]\s*(official\s*)?(music\s*)?(video|audio|visuali[sz]er|lyrics?\s*video|lyrics?|m\/?v|hd|hq|4k|full\s*song)\s*[)\]]/gi,
  /\s*[([]\s*official\s*[)\]]/gi
];
function wO(e) {
  let n = e;
  for (const s of EO) n = n.replace(s, " ");
  return n.replace(/\s+/g, " ").trim().replace(/[,\-–—]+$/, "").trim() || e.trim();
}
function xO(e) {
  return e.replace(/ - Topic$/, "").trim() || e.trim();
}
var Zh = "cider-lyric-sources:settings", fi = {
  order: ds.map((e) => e.id),
  disabled: ["paxsenix-spotify", "paxsenix-musixmatch"],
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
    return { ...fi };
  }
}
var Ve = /* @__PURE__ */ ls(NO());
function hs() {
  const { order: e, disabled: n, paxsenixKey: s, pinned: i } = Ve;
  localStorage.setItem(Zh, JSON.stringify({
    order: e,
    disabled: n,
    paxsenixKey: s,
    pinned: i
  }));
}
function OO(e, n) {
  Ve.disabled = n ? Ve.disabled.filter((s) => s !== e) : [.../* @__PURE__ */ new Set([...Ve.disabled, e])], hs();
}
function SO(e, n) {
  const s = [...Ve.order], i = s.indexOf(e), l = i + n;
  i < 0 || l < 0 || l >= s.length || ([s[i], s[l]] = [s[l], s[i]], Ve.order = s, hs());
}
function CO() {
  Object.assign(Ve, {
    ...fi,
    order: [...fi.order],
    disabled: [...fi.disabled]
  }), hs();
}
function Xh() {
  return Ve.pinned ? [Ve.pinned] : Ve.order.filter((e) => !Ve.disabled.includes(e));
}
var dt = /* @__PURE__ */ ls({
  track: null,
  sources: {},
  winner: null,
  blocked: [],
  log: []
});
function Lu(e) {
  dt.log = [`${(/* @__PURE__ */ new Date()).toLocaleTimeString()}  ${e}`, ...dt.log].slice(0, 8);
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
    return [...new Set([
      e?.id,
      n?.appleId,
      n?.videoId
    ].filter((s) => !!s))];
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
var eg = (e) => e.text.length === 0, DO = (e) => e.words.length > 0 || e.sungUntilMs !== null;
function tg(e) {
  const n = e.words.at(-1)?.endMs ?? e.sungUntilMs ?? e.timeMs;
  return Math.max(n, e.background ? tg(e.background) : n);
}
function ng(e, n) {
  const s = e.filter((i) => i.endChar > i.startChar && i.startChar < n).sort((i, l) => i.startChar - l.startChar);
  return s.length < 2 ? [] : s.map((i, l) => ({
    startMs: i.startMs,
    endMs: Math.max(i.startMs, i.endMs),
    startChar: l === 0 ? 0 : i.startChar,
    endChar: s[l + 1]?.startChar ?? n
  }));
}
var td = /[㐀-鿿぀-ヿ　-〿＀-￯฀-๿]/, nd = (e) => e !== void 0 && /\s/.test(e);
function Fr(e, n = !1) {
  const s = n || e.some((v) => /\s/.test(v.raw)), i = [];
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
    s && l.length > 0 && !nd(v.raw[0]) && !td.test(l.at(-1)) && !td.test(m[0]) || p(), l || (a = v.startMs, f = v.startMs);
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
  for (let s = e.length - 1; s >= 0; s--) if (e[s] === ")") n++;
  else if (e[s] === "(" && (n--, n === 0))
    return s > 0 ? s : null;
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
  return e.map((n) => {
    if (n.background || eg(n)) return n;
    const s = IO(n.text);
    if (s === null) return n;
    const i = n.text.slice(0, s).trimEnd(), l = n.text.slice(s).trim();
    if (!i || !/[\p{L}\p{N}]/u.test(l)) return n;
    if (!n.words.length) return {
      ...n,
      text: i,
      background: Ke(n.timeMs, l, { sungUntilMs: n.sungUntilMs })
    };
    const u = RO(n.words, s);
    if (!u || u <= 0) return n;
    const a = n.words.slice(u);
    return {
      ...n,
      text: i,
      words: n.words.slice(0, u),
      background: Ke(a[0].startMs, l, { words: a })
    };
  });
}
var LO = 0.85;
function rg(e, n) {
  let s = !0, i = null, l = 0, u = 0;
  const a = e.map((f) => {
    if (!f) return "start";
    const p = n[f] ?? (f === "v1000" ? "group" : f === "v2000" ? "other" : "person");
    return u += 1, p === "group" ? "start" : (i === null ? s = p !== "other" : f !== i && (s = !s), i = f, s || (l += 1), s ? "start" : "end");
  });
  return u === 0 || l / u < LO ? a : a.map((f) => f === "start" ? "end" : "start");
}
var VO = 6e3, $O = 15e3, ig = /* @__PURE__ */ new Set();
async function je(e, { headers: n, patient: s, signal } = {}) {
  try {
    const i = await fetch(e, {
      headers: {
        Accept: "application/json, text/plain, */*",
        ...n
      },
      signal: signal?AbortSignal.any([signal,AbortSignal.timeout(s ? $O : VO)]):AbortSignal.timeout(s ? $O : VO),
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
var FO = /* @__PURE__ */ new Set(["x-translation", "x-roman"]), UO = "x-bg";
function Ki(e) {
  const n = e?.trim();
  if (!n) return null;
  if (n.endsWith("ms")) {
    const l = Number(n.slice(0, -2));
    return Number.isFinite(l) ? Math.trunc(l) : null;
  }
  const s = n.replace(/s$/, "").split(":").map(Number);
  if (s.some((l) => !Number.isFinite(l)) || s.length > 3) return null;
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
  return Array.from(e.children).some((n) => n.getAttribute("begin") || sg(n));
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
  const i = id(n), l = id(s), u = l.length ? Ke(l[0].startMs, l.map((f) => f.text).join(" "), { words: l }) : null;
  if (!i.length) {
    const f = e.textContent?.trim() ?? "", p = Ki(e.getAttribute("begin"));
    if (p === null || !f) return null;
    const v = Ki(e.getAttribute("end"));
    return Ke(p, f, { sungUntilMs: v !== null && v > p ? v : null });
  }
  const a = Ki(e.getAttribute("begin")) ?? i[0].startMs;
  return Ke(Math.min(a, i[0].startMs), i.map((f) => f.text).join(" "), {
    words: i,
    background: u
  });
}
function lg(e) {
  try {
    const n = new DOMParser().parseFromString(e, "text/xml");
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
    const u = rg(l.map((a) => a.agent), s);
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
  const n = e.split(/\r?\n/).map((i) => BO.exec(i.trim())).filter((i) => !!i).map((i) => ({
    timeMs: Ir(i[1], i[2], i[3]),
    words: [...i[4].matchAll(HO)],
    plain: i[4].trim()
  })).sort((i, l) => i.timeMs - l.timeMs);
  if (!n.some((i) => i.words.length)) return [];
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
    p.length && s.push(Ke(Math.min(i.timeMs, p[0].startMs), p.map((v) => v.text).join(" "), { words: p }));
  }), gi(s);
}
var Vu = /\[(\d{1,2}):(\d{2})[.:](\d{2,3})\]/, sd = /<(\d{1,3}):(\d{2})[.:](\d{2,3})>/g, KO = "<R>";
function sl(e) {
  const n = [];
  for (const l of e.split(/\r?\n/)) {
    const u = Vu.exec(l);
    if (!u) continue;
    const a = [u];
    let f = u.index + u[0].length;
    for (let O = Vu.exec(l.slice(f)); O?.index === 0; O = Vu.exec(l.slice(f)))
      a.push(O), f += O[0].length;
    let p = l.slice(f), v = "start";
    p.startsWith(KO) && (p = p.slice(3), v = "end");
    const m = [...p.matchAll(sd)], b = m.map((O, A) => {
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
  return i && i.text && i.timeMs >= 4e3 ? [Ke(0, ""), ...s] : s;
}
var cg = /^\[(\d{1,8}),(\d{1,8})\](.*)$/, ag = /\((\d{1,8}),(\d{1,8})(?:,\d{1,8})?\)([^()]*)/g, fg = /([^()]*)\((\d{1,8}),(\d{1,8})(?:,\d{1,8})?\)/g, GO = /\(\d{1,8},\d{1,8}(?:,\d{1,8})?\)/g, jO = /LyricContent\s*=\s*"([^"]*)"/i;
function pg(e) {
  const n = jO.exec(e)?.[1];
  return n ? n.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : e;
}
function zO(e) {
  return pg(e).split(/\r?\n/).some((n) => {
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
    }), p = Fr([...a.matchAll(ag)].map((A) => f(A[3], A[1], A[2]))), v = Fr([...a.matchAll(fg)].map((A) => f(A[1], A[2], A[3]))), m = (A) => A.reduce((K, L) => K + L.text.length, 0), b = m(p) >= m(v) ? p : v;
    if (!b.length) continue;
    const O = ts(a.replace(GO, "")).trim();
    O && n.push(Ke(Math.min(l, b[0].startMs), O, {
      words: b,
      sungUntilMs: u > 0 ? l + u : null
    }));
  }
  return gi(n.sort((s, i) => s.timeMs - i.timeMs));
}
var qO = [
  "ttml",
  "ttmlContent",
  "lyrics",
  "lrc",
  "content",
  "text",
  "plainLyrics",
  "syncedLyrics",
  "line",
  "lines",
  "lyric",
  "data",
  "result",
  "response"
];
function oi(e) {
  if (e == null) return null;
  if (typeof e == "string") {
    const n = e.trim();
    try {
      const s = JSON.parse(n);
      if (s && typeof s == "object") return oi(s);
    } catch {
    }
    return n;
  }
  if (Array.isArray(e)) return e.map(oi).filter(Boolean).join(`
`) || null;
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
    const s = n.split(`
`).slice(1);
    s.at(-1)?.trim() === "```" && s.pop(), n = s.join(`
`).trim();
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
  return /\b(?:lyrics? (?:not found|unavailable)|error)\b/i.test(e) ? [] : e.split(/\r?\n/).map((n) => n.trim()).filter((n) => n && !/^\[[A-Za-z]+:.*\]$/.test(n)).map((n) => Ke(0, n));
}
function hg(e) {
  const n = JO(e);
  if (!n) return null;
  const s = ZO(n);
  let i, l = null;
  return /<tt(?:\s|>)/i.test(s) || /http:\/\/www\.w3\.org\/ns\/ttml/i.test(s) ? (i = lg(s), l = s) : zO(s) ? i = YO(s) : s.trimStart().startsWith("<") ? i = [] : (i = ug(s), i.length || (i = sl(s)), i.length || (i = dg(s))), i.some((u) => u.text.trim()) ? {
    lines: i,
    ttml: l
  } : null;
}
var Wo = (e) => {
  if (!e) return null;
  const n = lg(e);
  return n.length ? {
    lines: n,
    ttml: e
  } : null;
}, pi = (e) => e?.some((n) => n.text.trim()) ? {
  lines: e,
  ttml: null
} : null, ol = (e) => e > 0 ? Math.floor(e / 1e3) : null;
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
var QO = /* @__PURE__ */ new Set([
  "live",
  "remix",
  "remixed",
  "mix",
  "acoustic",
  "unplugged",
  "instrumental",
  "karaoke",
  "cappella",
  "acapella",
  "demo",
  "edit",
  "version",
  "cover",
  "sped",
  "slowed",
  "reverb",
  "nightcore",
  "lofi",
  "orchestral",
  "extended"
]), _g = /[([][^)\]]*[)\]]/g, eS = /\s*(?:,|&|;|\/|\s+and\s+|\s+x\s+|\s+with\s+|\s+feat\.?\s+|\s+ft\.?\s+)\s*/i, Bo = (e) => e.normalize("NFD").replace(new RegExp("\\p{Mn}+", "gu"), "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, " ").replace(/\s+/g, " ").trim(), od = (e) => Bo(e.replace(_g, " ").split(" - ")[0]) || Bo(e), ld = (e) => new Set(Bo(`${(e.match(_g) ?? []).join(" ")} ${e.includes(" - ") ? e.slice(e.indexOf(" - ") + 3) : ""}`).split(" ").filter((n) => QO.has(n))), ud = (e) => new Set(e.split(eS).map(Bo).filter(Boolean)), tS = (e, n) => e.size === n.size && [...e].every((s) => n.has(s));
function nS(e, n, s, i) {
  const l = od(n), u = ld(n), a = ud(s), f = i / 1e3, p = (v) => i > 0 && v.duration != null ? Math.abs(v.duration - f) : 0;
  return e.filter((v) => !!v.title && !!sc(v.isrc) && od(v.title) === l && tS(ld(v.title), u) && (!a.size || [...ud(v.artist ?? "")].some((m) => a.has(m))) && p(v) <= 3).sort((v, m) => p(v) - p(m))[0] ?? null;
}
async function rS(e, n) {
  const s = sc(e.isrc);
  if (s) {
    const l = Wo(await n(s));
    if (l) return l;
  }
  const i = sc(nS(it(await je(et(`${gg}search.json`, { q: `${e.title} ${e.artist}`.trim() })))?.hits ?? [], e.title, e.artist, e.durationMs)?.isrc);
  return i && i !== s ? Wo(await n(i)) : null;
}
async function vg(e) {
  const n = e.isrc ? et("https://lyrics-api.binimum.org/", { isrc: e.isrc }) : et("https://lyrics-api.binimum.org/", {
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
var sS = (e) => mg("https://lyrics-api.boidu.dev/getLyrics", e), oS = (e) => mg("https://lyrics-api.boidu.dev/qq/getLyrics", e);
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
var cd = [
  "id",
  "trackId",
  "track_id",
  "realId"
], uS = [
  "name",
  "title",
  "trackName",
  "track_name"
], cS = ["artistName", "artist_name"], aS = [
  "durationInMillis",
  "durationMs",
  "duration_ms",
  "duration"
], ci = (e, n) => n.map((s) => e[s]).find((s) => typeof s == "string" && s.trim() !== "" || typeof s == "number")?.toString().trim(), fS = (e, n) => n.map((s) => e[s]).find((s) => typeof s == "number"), pS = (e) => !e || e <= 0 ? 0 : e < 1e4 ? e * 1e3 : e;
function dS(e) {
  const n = e.artists ?? e.artist;
  return typeof n == "string" ? n : Array.isArray(n) ? n.map((s) => typeof s == "string" ? s : s && typeof s == "object" ? ci(s, [
    "name",
    "artistName",
    "title"
  ]) : null).filter(Boolean).join(", ") || null : n && typeof n == "object" ? ci(n, [
    "name",
    "artistName",
    "title"
  ]) ?? null : null;
}
function Ho(e, n = []) {
  if (Array.isArray(e)) e.forEach((s) => Ho(s, n));
  else if (e && typeof e == "object") {
    const s = e, i = s.attributes && typeof s.attributes == "object" ? s.attributes : s, l = ci(s, cd) ?? ci(i, cd), u = ci(i, uS);
    l && u && n.push({
      id: l,
      title: u,
      artist: ci(i, cS) ?? dS(i) ?? "",
      durationMs: pS(fS(i, aS))
    }), Object.values(s).forEach((a) => Ho(a, n));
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
  const n = it(e), s = (a) => {
    if (Array.isArray(a)) {
      for (const f of a) {
        const p = s(f);
        if (p) return p;
      }
      return null;
    }
    if (a && typeof a == "object") {
      const f = a.content;
      if (Array.isArray(f) && f.some((p) => p && typeof p == "object" && "timestamp" in p)) return f;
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
    const m = v.map((L) => typeof L.text == "string" ? L.text : null).filter((L) => L !== null);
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
    const A = Fr(O, !0), K = O.length !== m.filter((L) => L.trim()).length;
    l.push(Ke(Math.min(p, A[0]?.startMs ?? p), K ? m.map((L) => L.trim()).join(" ") : A.map((L) => L.text).join(" "), {
      words: K ? [] : A,
      sungUntilMs: b
    }));
  });
  const u = gi(l);
  return u.some((a) => a.text.trim()) ? u : null;
}
var ns = (e) => e ? pi(gS(e)) ?? hg(e) : null;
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
    headers: { Authorization: `Bearer ${s.replace(/^Bearer\s+/i, "").trim()}` }
  });
}
async function yg(e, n) {
  const s = await Ko("lyrics/lrcget", { q: `${e.title} ${e.artist}` }, n), i = it(s), l = Array.isArray(i?.lyrics) ? i.lyrics : null;
  return l?.length ? l.map((u) => {
    const a = ns(JSON.stringify(u));
    if (!a) return null;
    const f = Ho([u])[0], p = f ? ko(f.title, e.title, 20, 10) + ko(f.artist, e.artist, 15, 5) : 0, v = Math.max(0, ...a.lines.map((m) => Math.max(m.timeMs, m.sungUntilMs ?? 0, m.words.at(-1)?.endMs ?? 0)));
    return {
      parsed: a,
      score: p,
      distance: e.durationMs > 0 ? Math.abs(v - e.durationMs) : 0
    };
  }).filter((u) => !!u).sort((u, a) => a.score - u.score || u.distance - a.distance)[0]?.parsed ?? null : ns(s);
}
async function vS(e, n) {
  if (!n) return null;
  const s = hS(it(await Ko("spotify/search", { q: `${e.title} ${e.artist}` }, n)), e)?.id;
  return (s ? ns(await Ko("lyrics/spotify", { id: s }, n)) : null) ?? yg(e, n);
}
async function mS(e, n) {
  return n ? ns(await Ko("lyrics/musixmatch", {
    t: e.title,
    a: e.artist,
    d: String(Math.floor(e.durationMs / 1e3))
  }, n)) ?? yg(e, n) : null;
}
var ad = ["https://lyricsplus.prjktla.my.id", "https://lyricsplus.binimum.org"], ho = null;
function yS(e) {
  const n = [];
  for (const u of e.lyrics ?? []) {
    if (typeof u.time != "number") continue;
    const a = Fr((u.syllabus ?? []).filter((p) => typeof p.text == "string" && typeof p.time == "number").map((p) => ({
      startMs: p.time,
      endMs: p.time + (p.duration ?? 0),
      raw: p.text
    })), !0);
    let f = null;
    a.length ? f = Ke(Math.min(u.time, a[0].startMs), a.map((p) => p.text).join(" "), { words: a }) : u.text?.trim() && (f = Ke(u.time, u.text.trim(), { sungUntilMs: u.duration && u.duration > 0 ? u.time + u.duration : null })), f && n.push({
      line: f,
      element: u.element
    });
  }
  n.sort((u, a) => u.line.timeMs - a.line.timeMs);
  const s = {};
  for (const [u, a] of Object.entries(e.metadata?.agents ?? {})) a.type && (s[a.alias ?? u] = a.type);
  const i = (u) => u && typeof u == "object" && !Array.isArray(u) && typeof u.singer == "string" ? u.singer : null, l = rg(n.map((u) => i(u.element)), s);
  return gi(n.map((u, a) => {
    const f = Array.isArray(u.element) && u.element.some((p) => p === "opposite" || p === "right");
    return {
      ...u.line,
      alignment: l[a] === "end" || f ? "end" : "start"
    };
  }));
}
async function bS(e) {
  const n = ho ? [ho, ...ad.filter((s) => s !== ho)] : ad;
  return new Promise((s) => {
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
var fd = (e) => e.replace(/[(（].*?[)）]/g, "").trim() || e, ES = /^\[\d{2}:\d{2}\.\d{2,3}\].*/, pd = /.+\][^[]+[:：].+/;
function wS(e) {
  const n = e.split(/\r?\n/).filter((u) => ES.test(u));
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
  return i.slice(0, i.length - l).join(`
`);
}
var xS = /\[\d{2}:\d{2}\.\d{2,3}\]/g, NS = /纯音乐.*欣赏/;
function OS(e) {
  const n = e.split(/\r?\n/).map((s) => s.replace(xS, "").trim()).filter(Boolean);
  return n.length > 0 && n.every((s) => NS.test(s));
}
async function SS(e) {
  const n = `${fd(e.title)} - ${fd(e.artist)}${e.album ? ` ${e.album}` : ""}`, s = Math.floor(e.durationMs / 1e3), i = { route: "extension" }, l = (it(await je(et("https://mobileservice.kugou.com/api/v3/search/song", {
    version: 9108,
    plat: 0,
    pagesize: 8,
    showtype: 0,
    keyword: n
  }), i))?.data?.info ?? []).filter((f) => s <= 0 || Math.abs((f.duration ?? -1) - s) <= 8).sort((f, p) => Math.abs((f.duration ?? 0) - s) - Math.abs((p.duration ?? 0) - s)).map((f) => f.hash);
  let u;
  for (const f of l)
    if (u = it(await je(et("https://lyrics.kugou.com/search", {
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
    const f = wS(new TextDecoder().decode(Uint8Array.from(atob(a.content), (p) => p.charCodeAt(0))));
    return OS(f) ? null : pi(sl(f));
  } catch {
    return null;
  }
}
var CS = /\((?:from|feat\.?|official|lyrical|video|audio|remix)[^)]*\)|\[[^\]]*\]|\b(?:official (?:video|audio|music video)|lyrical|full song|4k video)\b/gi, dd = (e) => e.replace(CS, " ").split(" | ")[0].replace(/\s+/g, " ").trim() || e;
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
  }))) ?? []).filter((u) => u.syncedLyrics?.trim()).sort((u, a) => Math.abs((u.duration ?? 0) - i) - Math.abs((a.duration ?? 0) - i))[0]?.syncedLyrics), l ? pi(sl(l)) : null;
}
var No = "https://apic.musixmatch.com/ws/1.1", Oo = "mobile-app-v1.0", hd = "f09016176ba43a1cfd1031fbd6b3d26c", MS = crypto.randomUUID(), li = null, Li = null;
async function TS() {
  if (li) return li;
  const e = { route: "extension" };
  try {
    const n = (await je("https://www.musixmatch.com/search", e))?.match(/src=["']([^"']*\/_next\/static\/chunks\/pages\/_app-[^"']+\.js)["']/i)?.[1], s = (n ? await je(new URL(n, "https://www.musixmatch.com/search").toString(), e) : null)?.match(/from\(\s*["']([^"']+)["']\s*\.split/)?.[1];
    li = (s ? atob([...s].reverse().join("")) : "").trim() || hd;
  } catch {
    li = hd;
  }
  return li;
}
async function gd(e, n) {
  const s = e.replace(/%20/g, "+").replace(/ /g, "+"), i = /* @__PURE__ */ new Date(), l = `${i.getUTCFullYear()}${String(i.getUTCMonth() + 1).padStart(2, "0")}${String(i.getUTCDate()).padStart(2, "0")}`, u = await crypto.subtle.importKey("raw", new TextEncoder().encode(n), {
    name: "HMAC",
    hash: "SHA-256"
  }, !1, ["sign"]), a = new Uint8Array(await crypto.subtle.sign("HMAC", u, new TextEncoder().encode(`${s}${l}`))), f = btoa(String.fromCharCode(...a));
  return `${s}&signature=${encodeURIComponent(f)}&signature_protocol=sha256`;
}
async function $u(e) {
  for (let n = 0; n < 2; n++) {
    const s = await TS();
    if (!Li && (Li = it(await je(await gd(et(`${No}/token.get`, {
      app_id: Oo,
      guid: MS,
      format: "json"
    }), s), { route: "extension" }))?.message?.body?.user_token ?? null, !Li))
      return null;
    const i = it(await je(await gd(e(Li), s), { route: "extension" })), l = i?.message?.header?.status_code;
    if (i && l !== 401 && l !== 402) return i.message?.body ?? null;
    Li = null, li = null;
  }
  return null;
}
function DS(e) {
  const n = (it(e) ?? []).map((s) => {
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
    const p = Fr(f, !0), v = (s.x ?? "").trim() || p.map((m) => m.text).join(" ");
    return v ? Ke(Math.min(i, p[0]?.startMs ?? i), v, {
      words: p,
      sungUntilMs: l > i ? l : null
    }) : null;
  }).filter((s) => !!s).sort((s, i) => s.timeMs - i.timeMs);
  return gi(n);
}
async function IS(e) {
  const n = Math.floor(e.durationMs / 1e3), s = ((await $u((f) => et(`${No}/track.search`, {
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
  })))?.track_list ?? []).map((f) => f.track), i = (f) => {
    const p = f.track_name.trim().toLowerCase(), v = e.title.trim().toLowerCase();
    let m = p === v ? 80 : p.includes(v) || v.includes(p) ? 40 : 0;
    if ((f.artist_name ?? "").toLowerCase().includes(e.artist.toLowerCase()) && (m += 40), f.track_length != null) {
      const b = Math.abs(f.track_length - n);
      m += b <= 2 ? 30 : b <= 5 ? 15 : b <= 10 ? 5 : -20;
    }
    return m;
  }, l = s.sort((f, p) => i(p) - i(f))[0];
  if (!l) return null;
  if (l.has_richsync) {
    const f = (await $u((v) => et(`${No}/track.richsync.get`, {
      app_id: Oo,
      format: "json",
      track_id: l.track_id,
      usertoken: v
    })))?.richsync?.richsync_body, p = f ? DS(f) : [];
    if (p.some((v) => v.words.length)) return {
      lines: p,
      ttml: null
    };
  }
  if (!l.has_subtitles) return null;
  const u = (await $u((f) => et(`${No}/track.subtitle.get`, {
    app_id: Oo,
    format: "json",
    track_id: l.track_id,
    subtitle_format: "mxm",
    usertoken: f
  })))?.subtitle?.subtitle_body, a = it(u ?? null) ?? [];
  return pi(a.filter((f) => f.text.trim()).map((f) => Ke(Math.trunc(f.time.total * 1e3), f.text.trim())));
}
var RS = /\s*[([]\s*(?:from|feat\.?|ft\.?|featuring|with|prod\.?|produced by|official|lyrical|video|audio|remix|music video|visualizer|mv|hd|4k|hq|full song)[^)\]]*[)\]]|\s*\b(?:official\s+(?:music\s+)?(?:video|audio)|lyrical(?:\s+video)?|full\s+song|4k\s+video|hd\s+video|music\s+video)\b/gi, _d = (e) => e.replace(/[♪♫★☆【】《》「」~_]/g, " ").replace(RS, " ").replace(/\b(?:prod(?:uced)?\.?(?:\s+by)?)\s+.*$/i, " ").split(" | ")[0].replace(/\s+/g, " ").trim() || e.trim();
function PS(e) {
  const n = new DOMParser().parseFromString(e, "text/html");
  let s = [...n.querySelectorAll('div[data-lyrics-container="true"]')];
  s.length || (s = [...n.querySelectorAll("div.lyrics")]);
  let i = "";
  for (const a of s)
    a.querySelectorAll('[data-exclude-from-selection="true"], [class*="LyricsHeader__Container"], [class*="SongBioPreview"], [class*="InreadAd"], button, script, style').forEach((f) => f.remove()), a.querySelectorAll("br").forEach((f) => f.replaceWith(`
`)), i += `${a.textContent ?? ""}
`;
  const l = i.replace(/[  ﻿]/g, " ").replace(/\d*You might also like/gi, "").trim().replace(/\d*Embed\s*$/i, "").trim(), u = [];
  for (const a of l.split(`
`)) {
    const f = a.trim().replace(/\d*Embed\s*$/i, "").trim();
    f ? u.push(Ke(0, ts(f))) : u.length && u.at(-1).text && u.push(Ke(0, ""));
  }
  for (; u.length && !u[0].text; ) u.shift();
  for (; u.length && !u.at(-1).text; ) u.pop();
  return u;
}
async function LS(e) {
  const n = _d(e.title), s = _d(e.artist), i = n.replace(/\s*[([].*?[)\]]/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim(), l = [.../* @__PURE__ */ new Set([
    `${s} ${n}`.trim(),
    `${s} ${i}`.trim(),
    i || n
  ])];
  for (const u of l) {
    const a = it(await je(et("https://genius.com/api/search/multi", { q: u }), { route: "extension" }))?.response?.sections?.find((A) => A.type === "song")?.hits?.map((A) => A.result).filter((A) => !!A) ?? [], f = (i || n).toLowerCase(), p = s.toLowerCase(), v = p.split(/\s*(?:,|&|;|\/|\s+and\s+|\s+x\s+|\s+with\s+|\s+feat\.?\s+|\s+ft\.?\s+)\s*/).filter((A) => A.length > 1), m = a.map((A) => {
      const K = String(A.title ?? "").toLowerCase(), L = String(A.artist_names ?? "").toLowerCase(), Z = !!f && (K === f || K.includes(f) || f.includes(K)), pe = !!p && (L === p || L.includes(p) || p.includes(L) || v.some((tt) => L.includes(tt)));
      if (!Z || p && !pe) return null;
      let X = (K === f ? 50 : Z ? 25 : 0) + (pe ? L === p ? 40 : 20 : 0);
      const ie = String(A.path ?? "");
      return /translation/i.test(ie) && !f.includes("translation") && (X -= 30), /tracklist|album-art/i.test(ie) && (X -= 50), X > 0 ? {
        hit: A,
        score: X
      } : null;
    }).filter((A) => !!A).sort((A, K) => K.score - A.score)[0]?.hit.url;
    if (typeof m != "string") continue;
    const b = await je(m, { route: "extension" }), O = b ? PS(b) : [];
    if (O.length) return {
      lines: O,
      ttml: null
    };
  }
  return null;
}
var Gi = (e) => e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), pr = (e) => (Math.max(0, e) / 1e3).toFixed(3);
function vd(e) {
  return e.map((n) => n.syllables.length ? n.syllables.map((s) => `<span begin="${pr(s.startMs)}" end="${pr(s.endMs)}">${Gi(n.text.slice(s.startChar, s.endChar))}</span>`).join("") : `<span begin="${pr(n.startMs)}" end="${pr(n.endMs)}">${Gi(n.text)}</span>`).join(" ");
}
function Cc(e, n = "en") {
  const s = e.filter((p) => !eg(p)), i = s.some((p) => p.timeMs > 0 || p.words.length), l = s.some((p) => p.words.length), u = s.some((p) => p.alignment === "end"), a = s.map((p, v) => {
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
var VS = 2500, $S = 432e5, ui = /* @__PURE__ */ new Map();
function md(e, n) {
  !n || !e || (ui.delete(e), ui.set(e, n), ui.size > 100 && ui.delete(ui.keys().next().value));
}
var FS = 5e3, Ac = /* @__PURE__ */ new Map();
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
    wordSynced: s.some((i) => i.words.length),
    synced: s.some((i) => i.timeMs > 0 || i.words.length)
  };
}
function WS(e, n) {
  return Promise.race([e, new Promise((s) => setTimeout(() => s(null), n))]);
}
var Fu = /* @__PURE__ */ new Map();
function yd(e, n = {}) {
  const { only: s } = n, i = s ? [s] : Xh().filter((f) => f !== "genius");
  if (!i.length) return Promise.resolve(null);
  const l = `${e.videoId}|${e.durationMs}|${e.title}|${e.artist}|${s ?? ""}|${i.join(",")}`, u = Ac.get(l);
  if (u?.result && Date.now() - u.at < $S) return Promise.resolve(u.result);
  let a = Fu.get(l);
  return a || (a = BS(e, n, i, l).finally(() => Fu.delete(l)), Fu.set(l, a)), a;
}
async function BS(e, { onSource: n, signal }, s, i) {
  const { paxsenixKey: l } = Ve, u = {
    videoId: e.videoId,
    appleId: e.appleId,
    title: wO(e.title),
    artist: xO(e.artist),
    durationMs: e.durationMs,
    album: e.album,
    isrc: e.isrc ?? ui.get(e.videoId) ?? null
  };
  let a = null;
  !u.isrc && s.includes("bini") && (a = await WS(vg(u).catch(() => null), VS), a?.isrc && (md(e.videoId, a.isrc), u.isrc = a.isrc));
  const f = /* @__PURE__ */ new Map(), p = (L) => {
    let Z = f.get(L);
    return Z || (Z = je(L,{signal}), f.set(L, Z)), Z;
  }, v = (L) => {
    switch (L) {
      case "lrc-red":
        return rS(u, p);
      case "bini":
        return iS(u, p, a).then((Z) => (md(e.videoId, Z?.isrc), Z));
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
  }, m = (L) => (n?.(L, "pending"), v(L).catch(() => null).then((Z) => {
    const pe=Z?.lines?.some(X=>X.text.trim())?US(L,Z):null;if(pe&&!validateTTML(pe.ttml,e.durationMs))return null;
    return n?.(L, pe ? "found" : "missing"), pe;
  }));
  let b = null, O = null, A = null;
  for (let offset=0;offset<s.length&&!A;offset+=3) {
    signal?.throwIfAborted();
    const K=s.slice(offset,offset+3).map(L=>clsTimeout(Promise.resolve().then(()=>m(L)),s.length===1?9500:3000));
    for (const L of K) {
    const Z = await L;
    if (Z) {
      if (Z.wordSynced && validateTTML(Z.ttml,e.durationMs)?.syncType==='syllable') {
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
var HS = { class: "q-px-lg plugin-base cls-settings" }, kS = {
  key: 0,
  class: "blocked"
}, KS = { class: "sources" }, GS = ["checked", "onChange"], jS = { class: "text" }, zS = {
  key: 0,
  class: "state"
}, YS = ["disabled", "onClick"], qS = ["disabled", "onClick"], JS = { class: "key" }, ZS = {
  key: 1,
  class: "log"
}, XS = {
  key: 2,
  class: "blocked"
}, QS = /* @__PURE__ */ ph({
  __name: "MySettings",
  setup(e) {
    const n = Mc, s = Gh(() => Ve.order.map((f) => rc(f) ?? ds[0])), i = (f) => dt.sources[f];
    function l(f, p) {
      OO(f, p.target.checked), n();
    }
    function u(f, p) {
      SO(f, p), n();
    }
    function a() {
      Ve.paxsenixKey = Ve.paxsenixKey.trim(), hs();
    }
    return (f, p) => (ar(), Cr("div", HS, [
      p[3] || (p[3] = Tt("h3", null, "Lyric sources", -1)),
      p[4] || (p[4] = Tt("p", { class: "hint" }, ` Sources are tried in this order; word-by-word lyrics always beat line-by-line. Genius is only used when nothing else, not even real community lyrics, has the song. They feed Cider's "Community" lyrics provider (word-by-word): pick Community under "Lyrics from", then press "Refresh lyrics". Apple Music, Musixmatch and NetEase stay Cider's own. `, -1)),
      pt(Ve).pinned ? (ar(), Cr("div", kS, "Only " + Mr(pt(rc)(pt(Ve).pinned)?.label) + ` is being asked (set in Cider's lyrics menu). Choose "Auto" there to use this list.`, 1)) : co("", !0),
      Tt("ul", KS, [(ar(!0), Cr(Ut, null, Tx(pt(s), (v, m) => (ar(), Cr("li", { key: v.id }, [
        Tt("input", {
          type: "checkbox",
          checked: !pt(Ve).disabled.includes(v.id),
          onChange: (b) => l(v.id, b)
        }, null, 40, GS),
        Tt("div", jS, [Tt("strong", null, Mr(v.label), 1), Tt("small", null, Mr(v.detail), 1)]),
        i(v.id) ? (ar(), Cr("span", zS, Mr(i(v.id)), 1)) : co("", !0),
        Tt("button", {
          disabled: m === 0,
          onClick: (b) => u(v.id, -1)
        }, "▲", 8, YS),
        Tt("button", {
          disabled: m === pt(s).length - 1,
          onClick: (b) => u(v.id, 1)
        }, "▼", 8, qS)
      ]))), 128))]),
      Tt("label", JS, [p[2] || (p[2] = $h(" PaxSenix API key (optional, enables the two PaxSenix routes) ", -1)), ax(Tt("input", {
        type: "password",
        "onUpdate:modelValue": p[0] || (p[0] = (v) => pt(Ve).paxsenixKey = v),
        onChange: a,
        placeholder: "not configured"
      }, null, 544), [[sO, pt(Ve).paxsenixKey]])]),
      pt(dt).log.length ? (ar(), Cr("pre", ZS, Mr(pt(dt).log.join(`
`)), 1)) : co("", !0),
      pt(dt).blocked.length ? (ar(), Cr("div", XS, " Blocked by the web view (no CORS headers): " + Mr(pt(dt).blocked.join(", ")), 1)) : co("", !0),
      Tt("button", {
        class: "reset",
        onClick: p[1] || (p[1] = (v) => {
          pt(CO)(), pt(n)();
        })
      }, "Reset to default")
    ]));
  }
}), e1 = (e, n) => {
  const s = e.__vccOpts || e;
  for (const [i, l] of n) s[i] = l;
  return s;
}, t1 = /* @__PURE__ */ e1(QS, [["__scopeId", "data-v-7cf3c5ee"]]), n1 = {
  ce_prefix: "cls",
  identifier: "daz-public-sources-lr",
  name: "Lyric Sources",
  description: "Lyrics from lrc.red, BiniLyrics, LRCLIB, KuGou, Genius and more, through Cider's Community lyrics provider.",
  version: "0.1.2+local.561",
  author: "Dazaike",
  repo: "https://github.com/Dazaike/cider-lyric-sources",
  pluginKitVersion: "4.0.0",
  entry: { "plugin.js": { type: "main" } }
}, bd = /* @__PURE__ */ new WeakMap();
function r1(e) {
  let n = bd.get(e);
  return n || (n = Cc(e.lines), bd.set(e, n)), n;
}
function i1(e, n) {
  const s = e.lines.map((p) => p.text.trim()).filter((p) => p && !/^\[[^\]]*\]$/.test(p)), i = (p) => p.length + 8, l = s.reduce((p, v) => p + i(v), 0), u = n > 0 ? n : 18e4, a = u * 0.9;
  let f = u * 0.04;
  return s.map((p) => {
    const v = i(p) / l * a, m = Ke(Math.round(f), p, { sungUntilMs: Math.round(f + v) });
    return f += v, m;
  });
}
var s1 = (e) => e.wordSynced ? "word" : e.synced ? "line" : "plain (estimated line timing)";
function o1(e, n) {
  return e.synced ? r1(e) : Cc(e.lines.map(line=>Ke(0,line.text)));
}
var bg = (e) => new Response(JSON.stringify(e), {
  status: 200,
  headers: { "Content-Type": "application/json" }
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
// Local compatibility patch: accurate timing, bounded fallback, native Apple Music lookup.
const clsAppleCache=new Map(), clsAppleJobs=new Map();
function clsTimeout(p,ms){let timer;return Promise.race([Promise.resolve(p).catch(()=>null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms)})]).finally(()=>clearTimeout(timer));}
async function clsNativeApple(track){const id=track.appleId;if(!/^\d+$/.test(id||""))return null;const cached=clsAppleCache.get(id);if(cached&&Date.now()-cached.at<(cached.value?600000:15000))return cached.value;if(clsAppleJobs.has(id))return clsAppleJobs.get(id);
 const job=(async()=>{const app=window.CiderApp;if(typeof app?.v3!=="function")return null;for(const endpoint of ["syllable-lyrics","lyrics"]){try{const result=await clsTimeout(app.v3(`/v1/catalog/$STOREFRONT/songs/${id}/${endpoint}`,{}, {suppressServiceIssue:true,throwOnHTTPError:true}),4000);const rows=result?.data?.data??result?.data??result;const row=Array.isArray(rows)?rows[0]:rows;const a=row?.attributes??row;const valid=clsValidTTML(a?.ttml);if(valid)return {ttml:valid.ttml,syncType:valid.syncType,language:valid.language,writers:a?.writers??[]};}catch{}}return null;})().then(value=>{clsAppleCache.set(id,{at:Date.now(),value});while(clsAppleCache.size>100)clsAppleCache.delete(clsAppleCache.keys().next().value);return value;}).finally(()=>clsAppleJobs.delete(id));clsAppleJobs.set(id,job);return job;}
const clsResolveJobs=new Map(), clsRetried=new Map();
const CLS52_KEY="cider.cls52.cache.v1",CLS52_ON="cider.cls52.cacheEnabled";let cls52Epoch=0;
let clsReadRaw,clsReadEntries=[];
function cls52Read(){try{const raw=localStorage.getItem(CLS52_KEY)||"[]";if(raw!==clsReadRaw){
  const entries=JSON.parse(raw);clsReadEntries=Array.isArray(entries)?entries.filter(x=>x&&typeof x.key==="string"&&Number.isFinite(x.at)&&typeof x.value?.ttml==="string"):[];clsReadRaw=raw;
}const limit=Date.now()-86400000;return clsReadEntries.filter(entry=>entry.at>limit);}catch{return [];}}
function cls52Get(key){if(localStorage.getItem(CLS52_ON)!=="true")return null;const item=cls52Read().find(x=>x.key===key);return item&&clsValidTTML(item.value.ttml)?item.value:null;}
async function cls52Put(key,res,epoch){if(epoch!==cls52Epoch||localStorage.getItem(CLS52_ON)!=="true")return;try{const value=await res.clone().json();if(epoch!==cls52Epoch||!clsValidTTML(value.ttml)||value.ttml.length>250000)return;const arr=[{key,at:Date.now(),value},...cls52Read().filter(x=>x.key!==key)].slice(0,40);while(arr.length>1&&JSON.stringify(arr).length>850000)arr.pop();localStorage.setItem(CLS52_KEY,JSON.stringify(arr));}catch{}}
function cls52Clear(){cls52Epoch++;clsWarm.clear();clsQuality.clear();clsProposals.clear();localStorage.removeItem(CLS52_KEY);clsAppleCache.clear();}
function cls52Status(){const entries=cls52Read();return {cacheEnabled:localStorage.getItem(CLS52_ON)==="true",cacheEntries:entries.length,cacheBytes:new Blob([JSON.stringify(entries)]).size,winner:dt.winner,sources:{...dt.sources},blocked:[...dt.blocked]};}

function clsValidTTML(value,duration){return validateTTML(value,duration);}

const clsQuality = new Map(), clsWarm = new Map(), clsProposals = new Map();
const clsOpt=k=>localStorage.getItem("sm56."+k)!=="false";function clsManual(l){try{const p=window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"),i=Jh.nowPlayingItem,live=Qh(i)?.videoId===l.videoId,ids=[l.appleId,l.videoId,live?i?.id:null].filter(Boolean);return ids.some(id=>p?.getEffectiveProvider?.(String(id),live?i?.attributes?.audioLocale:undefined)==="user")}catch{return false}} const clsKey = l => JSON.stringify(["priority4",clsOpt("auto"),clsOpt("tie"),clsManual(l),l.appleId||'',l.videoId||'',l.title,l.artist,l.album,l.durationMs,Xh(),Ve.pinned]);
function clsLookup(l,id){
  const cached=clsWarm.get(clsKey(l));
  return cached&&Date.now()<cached.until ? cached.value : cls52Get(clsKey(l));
}
async function clsTimingProposal(track,original,signal){
  if(!track?.appleId||!original||!track.durationMs)return {reason:'An exact Apple Music reference or manually verified matching TTML is required.'};
  signal?.throwIfAborted();
  const key=clsKey(track),epoch=cls52Epoch;
  const cached=clsProposals.get(key);
  if(cached?.original===original)return cached;
  const reference=await clsNativeApple(track);
  signal?.throwIfAborted();
  if(epoch!==cls52Epoch)return {reason:'The lyrics source changed. Load the current lyrics again.'};
  if(!reference?.ttml)return {reason:'Apple Music has no accessible timed reference for this recording.'};
  const proposal=proposeTiming(original,reference.ttml,track.durationMs);
  if(!proposal.ttml)return proposal;
  const result={...proposal,reference:reference.ttml};
  clsProposals.set(key,result);
  if(clsProposals.size>12)clsProposals.delete(clsProposals.keys().next().value);
  return result;
}
async function u1(fetchNative,url,init,id,options={}){
  const track=options.track??TO(id), signal=options.signal??init?.signal;
  if(!track||!clsOpt("auto")&&!Ve.pinned&&!clsManual(track))return fetchNative(url,init);
  const key=clsKey(track), epoch=cls52Epoch, jobKey=`${epoch}|${key}`;
  const current=()=>!options.track&&!signal?.aborted&&epoch===cls52Epoch&&!!TO(id);
  const priorityReply=v=>bg(!options.track&&(Ve.pinned||clsManual(track)||!clsOpt("tie"))&&v?.syncType==="line"?{...v,syncType:"word"}:v);const render=value=>{if(current()){dt.track=track;dt.winner=value?.contributorName??null;dt.blocked=[...ig];}};
  if(!options.force){const cache=clsLookup(track,id);if(cache){render(cache);return priorityReply(cache);}}
  const wait=async promise=>{const result=await promise;signal?.throwIfAborted();render(result);return priorityReply(result);};
  if(clsResolveJobs.has(jobKey))return wait(clsResolveJobs.get(jobKey));
  const job=(async()=>{
    let timedOut=false, communityState='unknown';
    const asValue=(data,label,language,writers)=>{
      const validated=clsValidTTML(data,track.durationMs);
      if(!validated)return null;
      return {ttml:validated.ttml,syncType:validated.syncType,language:language||validated.language,writers:Array.isArray(writers)?writers:[],contributorName:label,issues:validated.issues};
    };
    const resolveCommunity=async()=>{
      try{const response=await fetchNative(url,{...init,signal});
        if(response.status===404){communityState='missing';return null;}
        if(!response.ok){communityState='unavailable';return null;}
        const data=await response.json();communityState=data.code==='NOT_FOUND'?'missing':'found';
        return data.code==='NOT_FOUND'?null:asValue(data.ttml,data.contributorName??'Community',data.language,data.writers);
      }catch{communityState='unavailable';return null;}
    };
    const chosen=async()=>{const pin=Ve.pinned,apple=(pin||clsManual(track))?null:await clsNativeApple(track).catch(()=>null),am=apple?asValue(apple.ttml,"Apple Music",apple.language,apple.writers):null;signal?.throwIfAborted();if(am?.syncType==="syllable")return am;let alt=null;try{const ext=await clsTimeout(yd(track,{signal,onSource:(id,status)=>{if(current())Ed(id,status)}}),15000);if(ext)alt=asValue(ext.ttml??Cc(ext.lines),ext.label)}catch{}signal?.throwIfAborted();if(pin||["syllable","word"].includes(alt?.syncType))return alt;if(am?.syncType==="line"&&(clsOpt("tie")||alt?.syncType!=="line"))return am;if(alt?.syncType==="line")return alt;const community=await clsTimeout(resolveCommunity(),4000);if(["syllable","line"].includes(community?.syncType))return community;if(alt||am||community)return alt||am||community; if(Xh().includes('genius')){const fallback=await clsTimeout(yd(track,{only:'genius',signal}),7000);if(fallback)return asValue(fallback.ttml??Cc(fallback.lines),fallback.label);}
      return null;
    };
    let timer;
    let result=await Promise.race([chosen(),new Promise(resolve=>{timer=setTimeout(()=>{timedOut=true;resolve(null);},28000);})]).finally(()=>clearTimeout(timer));
    signal?.throwIfAborted();
    if(!result&&clsOpt("retry")&&current()&&clsKey(track)===key){await new Promise(r=>setTimeout(r,700));if(current()&&clsKey(track)===key){const retry=await clsTimeout(yd(track,{signal}),4200);if(retry)result=asValue(retry.ttml??Cc(retry.lines),retry.label);signal?.throwIfAborted()}}const state=result?.syncType==='syllable'?'Word-by-word':result?.syncType==='line'?'Line-by-line':result?'Unsynced':timedOut||communityState!=='missing'||ig.size?'Provider unavailable':'No lyrics found';
    const value=result??{code:'NOT_FOUND'};
    if(epoch===cls52Epoch){
      const prior=clsWarm.get(key)?.value??cls52Get(key);
      if(prior?.syncType==='syllable'&&value.syncType!=='syllable')return prior;
      clsQuality.set(key,{quality:state,provider:result?.contributorName,issues:result?.issues??[]});
      if(clsQuality.size>350)clsQuality.delete(clsQuality.keys().next().value);
      const hours=Math.min(168,Math.max(1,Number(options.reviewHours)||24));
      if(result)clsWarm.set(key,{value,until:Date.now()+(state==='Word-by-word'?86400000:result?hours*3600000:state==='No lyrics found'?3600000:120000)});
      if(clsWarm.size>90)clsWarm.delete(clsWarm.keys().next().value);
      if(result)void cls52Put(key,bg(result),epoch);
      if(!Ve.pinned&&track.appleId&&['line','syllable'].includes(result?.syncType)&&result.contributorName!=='Apple Music'){
        void clsTimingProposal(track,result.ttml,signal).catch(()=>{});
      }
    }
    return value;
  })();
  clsResolveJobs.set(jobKey,job);
  try{return await wait(job);}catch(error){if(signal?.aborted)throw error;return fetchNative(url,init);}
  finally{if(clsResolveJobs.get(jobKey)===job)clsResolveJobs.delete(jobKey);}
}
async function clsPrefetch(resource,options={}){
  const track=Qh(resource), id=track?.appleId??resource?.id;
  if(!track||!/^\d+$|^i\.[\w.-]+$/.test(String(id)))return {quality:'Unverified track'};
  if(window.CiderApp?.config?.getValue?.('lyrics.thirdPartySources')===false)return {quality:'Third-party sources disabled'};
  const response=await u1(ji?.bind(window)??window.fetch,`https://exp-rise.cider.sh/api/v1/lyrics/user/${encodeURIComponent(id)}`,undefined,id,{...options,track});
  const value=await response.json().catch(()=>null);
  return clsQuality.get(clsKey(track))??{quality:value?.syncType==='syllable'?'Word-by-word':value?.syncType==='line'?'Line-by-line':value?.ttml?'Unsynced':'Provider unavailable',provider:value?.contributorName,issues:value?.issues??[]};
}

var c1 = /^https:\/\/exp-rise\.cider\.sh\/api\/v1\/lyrics\/user\/([^/?]+)\/?(?:\?|$)/, ji = null, clsFetchWrapper = null;
let clsSyncTimer,clsActiveId="",clsPending="",clsDone="",clsRetryAt=0,clsOwned=null; function clsRestore(){const o=clsOwned;clsOwned=null;if(!o)return;const {p,id,old}=o;if(p.preferences.trackOverrides?.[id]?.provider!=="user")return;p.setTrackOverride(id,{provider:old});Eg()?.clearForTrack(id)} async function clsSync(){ const item=Jh.nowPlayingItem,t=Qh(item),l=Eg(),p=window.CiderApp?.app?.config?.globalProperties?.$pinia?._s?.get("lyrics-preferences"),c=window.__CLS52__; if(!t||!p||!l||!c)return; const key=t.videoId; if(clsActiveId!==key){clsRestore();clsActiveId=key;clsDone="";clsRetryAt=0} if(!clsOpt("auto")||clsDone===key||clsPending||Date.now()<clsRetryAt||p.preferences.thirdPartySources===false||p.preferences.defaultProvider!=="auto")return; const id=[t.appleId,key,item.id].filter(Boolean).map(String).find(v=>l.decisions[v]?.provider==="Apple Music"); if(!id)return; const d=l.decisions[id],mode=()=>p.getEffectiveProvider(id,item.attributes?.audioLocale),before=mode(),old=p.preferences.trackOverrides?.[id]?.provider; if(d.timingType!=="Line"||!["auto","user","apple"].includes(before)||before==="apple"&&old!=="apple")return; clsPending=key;clsRetryAt=Date.now()+60000; try{ const r=await c.resolve(item); if(!clsOpt("auto")||!clsSyncTimer||Qh(Jh.nowPlayingItem)?.videoId!==key||mode()!==before||l.decisions[id]!==d||d.timingType!=="Line"||!r?.ttml||r.contributorName==="Apple Music"||!(["syllable","word"].includes(r.syncType)||!clsOpt("tie")&&r.syncType==="line"))return; clsDone=key; if(before!=="user"){p.setTrackOverride(id,{provider:"user"});clsOwned={p,id,old:old??"auto"}} clsWarm.set(clsKey(t),{value:r,until:Date.now()+3600000}); l.requestRefresh(id); console.info("[Lyric Sources] Selected",r.contributorName,r.syncType) }finally{clsPending=""}} function a1() {
  if (ji) return;
  const e = window.fetch.bind(window);
  ji = window.fetch, window.fetch = clsFetchWrapper = (n, s) => {
    const i = typeof n == "string" ? n : n instanceof URL ? n.href : n.url, l = c1.exec(i);
    if(!l)return e(n,s);try{return u1(e,n,s,decodeURIComponent(l[1]));}catch{return e(n,s);}
  };
}
function f1() {
  if(ji && window.fetch===clsFetchWrapper)window.fetch=ji;ji=null;clsFetchWrapper=null;
}
var rs = "data-cls", oc = "cls-panel-style", p1 = `
.cls-row { display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 8px 12px; }
.cls-row .lyrics-panel-row__text { display: flex; flex-direction: column; }
.cls-picker { display: flex; flex-direction: column; gap: 4px; }
.cls-trigger { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 7px 10px; border: 0; border-radius: 8px; font: inherit; font-size: 12px; color: inherit; background: rgba(255,255,255,.08); cursor: pointer; transition: background .15s; }
.cls-trigger:hover, .cls-picker[data-open] .cls-trigger { background: rgba(255,255,255,.14); }
.cls-chevron { opacity: .6; transition: transform .15s; }
.cls-picker[data-open] .cls-chevron { transform: rotate(180deg); }
.cls-list { max-height: 190px; overflow-y: auto; padding: 4px; border-radius: 10px; background: rgba(255,255,255,.06); }
.cls-option { display: block; width: 100%; padding: 6px 10px; border: 0; border-radius: 7px; font: inherit; font-size: 12px; text-align: left; color: inherit; background: transparent; cursor: pointer; }
.cls-option:hover { background: rgba(255,255,255,.12); }
.cls-option[data-active] { background: rgba(255,255,255,.16); font-weight: 600; }
.cls-via { padding: 2px 14px 8px; font-size: 11px; opacity: .65; }
`;
function d1() {
  if (document.getElementById(oc)) return;
  const e = document.createElement("style");
  e.id = oc, e.textContent = p1, document.head.append(e);
}
var h1 = (e) => e.textContent?.trim().startsWith("Community") ?? !1;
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
  const s = [...e.querySelectorAll(".lyrics-panel-group .lyrics-panel-row")].find(h1);
  if (!s?.querySelector(".lyrics-panel-row__lead")?.children.length) {
    s?.click();
    return;
  }
  [...e.querySelectorAll("button.lyrics-panel-row")].filter((i) => !i.closest(".lyrics-panel-group") && !i.closest(".lyrics-panel-head")).at(-1)?.click();
}
var lc = [{
  value: "",
  label: "Auto (all, in order)"
}, ...ds.map((e) => ({
  value: e.id,
  label: e.label
}))], Nd = (e) => lc.find((n) => n.value === e)?.label ?? lc[0].label;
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
    p.type = "button", p.className = "cls-option", p.setAttribute("role", "option"), p.dataset.value = f.value, p.textContent = f.label, p.toggleAttribute("data-active", f.value === Ve.pinned), u.append(p);
  }
  const a = (f) => f.stopPropagation();
  return n.addEventListener("click", a), s.addEventListener("click", () => {
    u.hidden = !u.hidden, n.toggleAttribute("data-open", !u.hidden), u.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }), u.addEventListener("click", (f) => {
    const p = f.target.closest(".cls-option");
    if (!p) return;
    const v = p.dataset.value;
    u.querySelectorAll("[data-active]").forEach((m) => m.removeAttribute("data-active")), p.setAttribute("data-active", ""), i.textContent = Nd(v), u.hidden = !0, n.removeAttribute("data-open"), _1(e, v);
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
  u.className = "lyrics-panel-row__sub", u.textContent = "Used by Community", i.append(l, u), s.append(i, v1(e)), e.append(n, s);
}
function y1(e) {
  if (!(e.querySelector(".lyrics-panel-row")?.textContent?.trim() ?? "").startsWith("Community") || !dt.winner) return;
  const n = document.createElement("div");
  n.className = "cls-via", n.setAttribute(rs, ""), n.textContent = `Lyrics via ${dt.winner}`, e.append(n);
}
function b1() {
  for (const e of document.querySelectorAll(".lyrics-panel-page"))
    e.querySelector(`[${rs}]`) || (e.querySelector(".lyrics-panel-head") ? m1(e) : y1(e));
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
  !n || n.closest(".lyrics-panel-group") || n.closest(".lyrics-panel-head") || !n.closest(".lyrics-panel-page") || (Mc(), Eg()?.lyricStore.splice(0));
}
function w1() {
  zi || (d1(), document.addEventListener("click", wg, !0), zi = new MutationObserver((e) => {
    Uu || !e.some(E1) || (Uu = !0, requestAnimationFrame(() => {
      Uu = !1, b1();
    }));
  }), zi.observe(document.body, {
    childList: !0,
    subtree: !0
  }));
}
function x1() {
  zi?.disconnect(), zi = null, document.removeEventListener("click", wg, !0), document.querySelectorAll(`[${rs}]`).forEach((e) => e.remove()), document.getElementById(oc)?.remove();
}
var Od = { settings: /* @__PURE__ */ tO(t1, { shadowRoot: !1 }) }, { plugin: I1, setupConfig: R1, customElementName: Sd, goToPage: P1, useCPlugin: L1 } = _O({
  ...n1,
  CustomElements: Od,
  setup() {
    for (const [e, n] of Object.entries(Od)) {
      const s = Sd(e);
      customElements.get(s) || customElements.define(s, n);
    }
    this.SettingsElement = Sd("settings"), a1(), w1(), clsSyncTimer=setInterval(()=>clsSync().catch(e=>console.warn("[Lyric Sources]",e)),1200), window.__CLS52__={applyPriority(){clsRestore();clsDone="";clsRetryAt=0;const l=Eg(),ids=MO().map(String),id=ids.find(k=>l?.decisions?.[k])||Qh(Jh.nowPlayingItem)?.videoId;for(const k of ids)l?.clearForTrack(k);if(id)l?.requestRefresh(id)},status:cls52Status,clear:cls52Clear,prefetch:clsPrefetch,timing:proposeTiming,proposeFor(resource,original,signal){return clsTimingProposal(Qh(resource),original,signal);},read(resource){const l=Qh(resource);return l?clsLookup(l,resource.id):null;},async resolve(resource){const l=Qh(resource);if(!l)return null;const cached=clsLookup(l,resource.id);if(cached)return cached;await clsPrefetch(resource);return clsLookup(l,resource.id);},quality(resource){const l=Qh(resource);return l?clsQuality.get(clsKey(l)):null;},proposal(resource){const l=Qh(resource);return l?clsProposals.get(clsKey(l)):null;},retry(){cls52Clear();Mc();return g1();}}, window.addEventListener("beforeunload", () => {
      clearInterval(clsSyncTimer);clsSyncTimer=null;clsRestore();f1(), x1(); delete window.__CLS52__;
    }, { once: !0 });
  }
});
export {
  Od as CustomElements,
  Sd as customElementName,
  I1 as default,
  P1 as goToPage,
  R1 as setupConfig,
  L1 as useCPlugin
};
