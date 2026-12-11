import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { FiArrowRight, FiCheck, FiPlay, FiRotateCcw, FiX } from "react-icons/fi";

// A small, turn-based game about keeping an online shop in sync. Orders flow
// from four marketplaces through a sync step into the stock list; four things
// go wrong and the visitor picks what to do in plain language. Everything is
// simulated in the browser.

const NS = "http://www.w3.org/2000/svg";

const SOURCES = [
  { id: "s0", name: "Trendyol", log: "trendyol" },
  { id: "s1", name: "Amazon", log: "amazon-sp" },
  { id: "s2", name: "Hepsiburada", log: "hepsiburada" },
  { id: "s3", name: "N11", log: "n11" },
];
const SRC = { x: 6, w: 112, h: 34, ys: [8, 62, 116, 170] };
const SYNC = { x: 190, y: 74, w: 100, h: 64 };
const DB = { x: 364, y: 74, w: 110, h: 64 };
const MID = 106;

const CALM = {};

// fx flags understood by the map:
//   refuse: Amazon rejects most requests     dup: Trendyol sends twins
//   slow: stock writes crawl and queue       race: two orders hit stock at once
//   mute: [source indexes that stop sending] flush: drop everything waiting
// Option text lives in COPY below, in the same order as the options here.
const PROBLEMS = [
  {
    hot: ["s1"],
    tone: "bad",
    fx: { refuse: true },
    options: [
      { fx: { refuse: true } },
      { right: true, term: "exponential backoff" },
      { fx: { mute: [1] } },
    ],
  },
  {
    hot: ["s0"],
    tone: "warn",
    fx: { dup: true },
    options: [
      { fx: { dup: true } },
      { right: true, term: "idempotency key" },
      { fx: { mute: [0] } },
    ],
  },
  {
    hot: ["db"],
    tone: "warn",
    fx: { slow: true },
    options: [
      { fx: { slow: true, flush: true } },
      { right: true, term: "database index" },
      { fx: { mute: [0, 1, 2, 3] } },
    ],
  },
  {
    hot: ["s2", "s3"],
    tone: "bad",
    fx: { race: true },
    options: [
      { fx: { race: true } },
      { right: true, term: "row lock" },
      { fx: { race: true } },
    ],
  },
];

const COPY = {
  en: {
    map: {
      sync: "Sync",
      stock: "Stock list",
      label: "Orders flow from four marketplaces through a sync step into the stock list",
    },
    card: {
      cta: "What happens when it breaks?",
      foot: "simulation",
      incident: "mini game ready",
      badge: "Mini game · 1 min",
      alertTitle: "Amazon orders just stopped. Can you get them back?",
      fix: "Play",
    },
    alert: {
      badge: "Mini game",
      text: "My demo shop just broke. Can you fix it?",
      accept: "Play · 1 min",
      close: "Dismiss",
    },
    game: {
      bar: "Keep the shop in sync",
      close: "Close",
      introTitle: "You run a small online shop",
      intro1:
        "It sells on four marketplaces at once. Every sale has to reach one stock list, or the shop ends up selling things it doesn’t have. Keeping all of that in agreement is my job.",
      intro2:
        "Four things are about to go wrong. For each one, pick what you would do and watch what happens. There is no timer.",
      legendOk: "order arrived",
      legendWarn: "something is off",
      legendBad: "order lost",
      start: "Start",
      problemOf: (i, n) => `Problem ${i} of ${n}`,
      question: "What would you do?",
      chose: "You chose",
      trying: "Trying it. Watch the dots above…",
      fixed: "That fixed it",
      notQuite: "Not quite",
      term: "In engineer terms:",
      next: "Next problem",
      finish: "Finish",
      retry: "Try something else",
      doneKicker: "Shift over",
      doneTitle: "The shop is back in sync",
      doneText: (n, first) =>
        `You fixed ${n} problems, ${first} on the first try. This is the kind of work I do on real shops: marketplaces, payments and the data underneath them.`,
      seeWork: "See my experience",
      again: "Play again",
    },
    problems: [
      {
        title: "Amazon keeps saying “slow down”",
        story:
          "Our system asks Amazon for new orders many times a second. Amazon has a limit, and now it refuses some of the requests. Those orders never arrive.",
        options: [
          {
            label: "Keep asking at the same speed",
            result: "Nothing changes. Amazon refuses again, and the harder we push, the longer it blocks us.",
          },
          {
            label: "Wait a little longer after every “no”",
            result:
              "Orders arrive again. After each refusal the system waits a bit longer before asking, so it stays under the limit.",
          },
          {
            label: "Stop asking Amazon",
            result: "Amazon stops complaining, but now none of its orders arrive at all.",
          },
        ],
      },
      {
        title: "Trendyol sends the same order twice",
        story:
          "When our reply is a little slow, Trendyol thinks its message got lost and sends the order again. The stock list counts it twice, so it shows fewer items than you really have.",
        options: [
          {
            label: "Count both, just in case",
            result:
              "Stock keeps dropping twice for one sale. Soon the shop says “sold out” with products still on the shelf.",
          },
          {
            label: "Check the order number and skip ones we’ve already seen",
            result: "Each order now counts once, however many times it is sent.",
          },
          {
            label: "Stop listening to Trendyol",
            result: "No more duplicates, and no more Trendyol orders either.",
          },
        ],
      },
      {
        title: "The stock list has become slow",
        story:
          "The shop grew to tens of thousands of products. For every sale, the system reads the whole list from the top to find one product. Orders start to queue.",
        options: [
          {
            label: "Restart the stock system",
            result: "The waiting orders are thrown away, and a moment later the queue is back.",
          },
          {
            label: "Add an index, like the one at the back of a book",
            result: "The system now jumps straight to the right product instead of reading the whole list.",
          },
          {
            label: "Pause all sales until it catches up",
            result: "The queue clears, but the shop earns nothing while it is paused.",
          },
        ],
      },
      {
        title: "Two customers bought the last item",
        story:
          "One item is left. A customer on Hepsiburada and a customer on N11 buy it in the same second. Both orders see “1 in stock”, and both go through.",
        options: [
          {
            label: "Let both through and apologise to one later",
            result: "It keeps happening. Someone always pays for an item you can’t send.",
          },
          {
            label: "Let only one order change the stock at a time",
            result: "The second order now waits a moment, sees zero in stock and is turned down politely.",
          },
          {
            label: "Show less stock than you really have",
            result:
              "It hides the problem for a while. On a busy day the spare items run out and it happens again.",
          },
        ],
      },
    ],
  },
  tr: {
    map: {
      sync: "Senkron",
      stock: "Stok listesi",
      label: "Siparişler dört pazaryerinden senkron adımına, oradan stok listesine akar",
    },
    card: {
      cta: "Bozulunca ne olur?",
      foot: "simülasyon",
      incident: "mini oyun hazır",
      badge: "Mini oyun · 1 dk",
      alertTitle: "Amazon siparişleri durdu. Geri getirebilir misin?",
      fix: "Oyna",
    },
    alert: {
      badge: "Mini oyun",
      text: "Demo mağazam az önce bozuldu. Düzeltebilir misin?",
      accept: "Oyna · 1 dk",
      close: "Kapat",
    },
    game: {
      bar: "Mağazayı senkron tut",
      close: "Kapat",
      introTitle: "Küçük bir internet mağazan var",
      intro1:
        "Mağaza aynı anda dört pazaryerinde satış yapıyor. Her satış tek bir stok listesine ulaşmalı; yoksa mağaza elinde olmayan ürünü satmaya başlar. Bütün bunları birbiriyle uyumlu tutmak benim işim.",
      intro2:
        "Birazdan dört şey ters gidecek. Her birinde ne yapacağını seç ve sonucu izle. Süre sınırı yok.",
      legendOk: "sipariş ulaştı",
      legendWarn: "bir terslik var",
      legendBad: "sipariş kayboldu",
      start: "Başla",
      problemOf: (i, n) => `Sorun ${i} / ${n}`,
      question: "Sen olsan ne yapardın?",
      chose: "Seçimin",
      trying: "Deneniyor. Yukarıdaki noktaları izle…",
      fixed: "Sorun çözüldü",
      notQuite: "Tam olmadı",
      term: "Mühendis dilinde:",
      next: "Sıradaki sorun",
      finish: "Bitir",
      retry: "Başka bir şey dene",
      doneKicker: "Nöbet bitti",
      doneTitle: "Mağaza yeniden senkron",
      doneText: (n, first) =>
        `${n} sorunu çözdün, ${first} tanesini ilk denemede. Gerçek mağazalarda yaptığım iş bu: pazaryerleri, ödemeler ve hepsinin altındaki veri.`,
      seeWork: "Deneyimime göz at",
      again: "Tekrar oyna",
    },
    problems: [
      {
        title: "Amazon sürekli “yavaşla” diyor",
        story:
          "Sistemimiz Amazon’a saniyede defalarca “yeni sipariş var mı?” diye soruyor. Amazon’un bir sınırı var ve artık isteklerin bir kısmını geri çeviriyor. O siparişler hiç ulaşmıyor.",
        options: [
          {
            label: "Aynı hızda sormaya devam et",
            result: "Hiçbir şey değişmiyor. Amazon yine reddediyor; üsteledikçe bizi daha uzun süre engelliyor.",
          },
          {
            label: "Her “hayır”da biraz daha uzun bekle",
            result:
              "Siparişler yeniden geliyor. Sistem her retten sonra bir öncekinden biraz daha uzun bekliyor ve sınırın altında kalıyor.",
          },
          {
            label: "Amazon’a sormayı bırak",
            result: "Amazon artık şikayet etmiyor, ama oradan tek bir sipariş de gelmiyor.",
          },
        ],
      },
      {
        title: "Trendyol aynı siparişi iki kez gönderiyor",
        story:
          "Yanıtımız biraz gecikince Trendyol mesajın kaybolduğunu sanıp siparişi yeniden gönderiyor. Stok listesi onu iki kez sayıyor ve elindekinden az ürün gösteriyor.",
        options: [
          {
            label: "Ne olur ne olmaz, ikisini de say",
            result:
              "Tek satış için stok iki kez düşmeye devam ediyor. Yakında rafta ürün varken mağaza “tükendi” diyecek.",
          },
          {
            label: "Sipariş numarasına bak, daha önce geleni atla",
            result: "Her sipariş artık bir kez sayılıyor; kaç kez gönderilirse gönderilsin.",
          },
          {
            label: "Trendyol’u dinlemeyi bırak",
            result: "Çift sipariş kalmadı, ama Trendyol siparişi de kalmadı.",
          },
        ],
      },
      {
        title: "Stok listesi yavaşladı",
        story:
          "Mağaza on binlerce ürüne ulaştı. Sistem her satışta tek bir ürünü bulmak için bütün listeyi baştan sona okuyor. Siparişler sırada birikmeye başlıyor.",
        options: [
          {
            label: "Stok sistemini yeniden başlat",
            result: "Bekleyen siparişler çöpe gidiyor, biraz sonra kuyruk yeniden oluşuyor.",
          },
          {
            label: "Kitapların arkasındaki dizin gibi bir dizin ekle",
            result: "Sistem artık bütün listeyi okumadan doğrudan doğru ürüne gidiyor.",
          },
          {
            label: "Kuyruk eriyene kadar satışları durdur",
            result: "Kuyruk eriyor, ama mağaza dururken hiç para kazanmıyor.",
          },
        ],
      },
      {
        title: "Son ürünü iki müşteri birden aldı",
        story:
          "Tek ürün kaldı. Biri Hepsiburada’dan, biri N11’den aynı saniyede satın alıyor. İki sipariş de “stokta 1 var” görüyor ve ikisi de onaylanıyor.",
        options: [
          {
            label: "İkisini de onayla, birinden sonra özür dile",
            result: "Bu hep tekrarlanır. Her seferinde biri, gönderemeyeceğin bir ürünün parasını öder.",
          },
          {
            label: "Stoku aynı anda yalnızca tek sipariş değiştirebilsin",
            result: "İkinci sipariş artık bir an bekliyor, stokun sıfır olduğunu görüyor ve nazikçe reddediliyor.",
          },
          {
            label: "Stoku olduğundan az göster",
            result:
              "Sorunu bir süre gizler. Yoğun bir günde yedek ürünler de biter ve aynı şey yine olur.",
          },
        ],
      },
    ],
  },
};

const useCopy = () => {
  const { locale } = useRouter();
  return COPY[locale] || COPY.en;
};

// One display order per problem, so the right answer is not always in the
// same place, and never in the same place twice in a row.
const shuffledOrders = () => {
  let last = -1;
  return PROBLEMS.map((p) => {
    const right = p.options.findIndex((o) => o.right);
    let order;
    do {
      order = p.options.map((_, i) => i).sort(() => Math.random() - 0.5);
    } while (order.indexOf(right) === last);
    last = order.indexOf(right);
    return order;
  });
};

const OK_OPS = ["orders.pull", "stock.sync", "price.update", "inventory.push"];

const stamp = (d) =>
  [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Animated map                                                        */
/* ------------------------------------------------------------------ */

const PipelineMap = ({ fx = CALM, hot = [], tone = "bad" }) => {
  const copy = useCopy().map;
  const layer = useRef(null);
  const fxRef = useRef(fx);

  useEffect(() => {
    fxRef.current = fx;
  }, [fx]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const g = layer.current;
    let raf = 0;
    let last = 0;
    let dots = [];
    let seenFx = fxRef.current;
    const next = [200, 700, 1200, 1700];
    let pairAt = 0;
    let timeoutAt = 0;

    const add = (props) => {
      const d = { t: 0, fade: 1, fading: false, cls: "", e: null, ...props };
      if (!reduced && g) {
        d.e = document.createElementNS(NS, "circle");
        d.e.setAttribute("r", "4.5");
        g.appendChild(d.e);
      }
      dots.push(d);
    };

    const tick = (now) => {
      const f = fxRef.current;
      if (!last) {
        last = now;
        next.forEach((v, i) => (next[i] = now + v));
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const mute = f.mute || [];

      if (f !== seenFx) {
        seenFx = f;
        if (f.flush) {
          dots.forEach((d) => {
            if (d.t >= 1 && !d.fading) {
              d.fading = true;
              d.fcls = "is-bad";
            }
          });
        }
      }

      for (let i = 0; i < 4; i += 1) {
        if (now >= next[i]) {
          next[i] = now + 1500 + Math.random() * 500;
          if (!mute.includes(i)) {
            add({ src: i, refused: i === 1 && f.refuse && Math.random() < 0.8 });
            if (i === 0 && f.dup) add({ src: 0, t: -0.2, dup: true });
          }
        }
      }
      if (f.race && now >= pairAt) {
        pairAt = now + 2200;
        add({ src: 2, pair: true });
        add({ src: 3, pair: true });
      }

      let queue = 0;
      let oldest = null;

      dots = dots.filter((d) => {
        let cls = "is-ok";
        let x;
        let y;
        if (d.fading) {
          d.fade -= dt * 1.8;
          if (d.fade <= 0) {
            if (d.e) d.e.remove();
            return false;
          }
          x = d.fx;
          y = d.fy + (1 - d.fade) * 28;
          cls = d.fcls;
        } else {
          const before = d.t;
          d.t += dt * (d.t >= 1 && f.slow ? 0.09 : 0.6);
          if (d.t < 1) {
            const p = Math.max(0, d.t);
            const y0 = SRC.ys[d.src] + SRC.h / 2;
            x = SRC.x + SRC.w + (SYNC.x - SRC.x - SRC.w) * p;
            y = y0 + (MID - y0) * p;
            if (d.dup) cls = "is-warn";
            if (d.pair && f.race) cls = "is-bad";
            if (d.refused) {
              cls = "is-bad";
              if (d.t >= 0.55) {
                d.fading = true;
                d.fcls = "is-bad";
              }
            }
          } else {
            if (before < 1 && d.dup && !f.dup) {
              d.fading = true;
              d.fcls = "is-muted";
            }
            const p = d.t - 1;
            x = SYNC.x + SYNC.w + (DB.x - SYNC.x - SYNC.w) * Math.min(1, p);
            y = MID;
            if (f.slow || d.dup) cls = "is-warn";
            if (d.pair && f.race) cls = "is-bad";
            if (!d.fading) {
              if (p >= 1) {
                if (d.e) d.e.remove();
                return false;
              }
              queue += 1;
              if (!oldest || d.t > oldest.t) oldest = d;
            }
          }
          d.fx = x;
          d.fy = y;
          if (d.fading) cls = d.fcls;
        }
        if (d.e) {
          d.e.setAttribute("cx", x.toFixed(1));
          d.e.setAttribute("cy", y.toFixed(1));
          d.e.style.opacity = d.t < 0 ? 0 : d.fade;
          if (cls !== d.cls) {
            d.cls = cls;
            d.e.setAttribute("class", `oc-dot ${cls}`);
          }
        }
        return true;
      });

      // Orders that wait too long give up.
      if (f.slow && queue > 7 && oldest && now >= timeoutAt) {
        timeoutAt = now + 900;
        oldest.fading = true;
        oldest.fcls = "is-bad";
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      dots.forEach((d) => d.e && d.e.remove());
    };
  }, []);

  const midY = (i) => SRC.ys[i] + SRC.h / 2;
  const cls = (id) => `oc-node${hot.includes(id) ? ` is-${tone}` : ""}`;
  const muted = fx.mute || [];

  return (
    <svg
      className="oc-map"
      viewBox="0 0 480 212"
      role="img"
      aria-label={copy.label}
    >
      {SOURCES.map((s, i) => (
        <line key={s.id} className="oc-wire" x1={SRC.x + SRC.w} y1={midY(i)} x2={SYNC.x} y2={MID} />
      ))}
      <line className="oc-wire" x1={SYNC.x + SYNC.w} y1={MID} x2={DB.x} y2={MID} />
      {SOURCES.map((s, i) => (
        <g key={s.id} className={`${cls(s.id)}${muted.includes(i) ? " is-off" : ""}`}>
          <rect x={SRC.x} y={SRC.ys[i]} width={SRC.w} height={SRC.h} rx="8" />
          <text x={SRC.x + SRC.w / 2} y={midY(i) + 4.5} textAnchor="middle">
            {s.name}
          </text>
        </g>
      ))}
      <g className={cls("sync")}>
        <rect x={SYNC.x} y={SYNC.y} width={SYNC.w} height={SYNC.h} rx="8" />
        <text x={SYNC.x + SYNC.w / 2} y={MID + 4.5} textAnchor="middle">
          {copy.sync}
        </text>
      </g>
      <g className={cls("db")}>
        <rect x={DB.x} y={DB.y} width={DB.w} height={DB.h} rx="8" />
        <text x={DB.x + DB.w / 2} y={MID + 4.5} textAnchor="middle">
          {copy.stock}
        </text>
      </g>
      <g ref={layer} aria-hidden="true" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Hero card: the calm pipeline, with a way into the game              */
/* ------------------------------------------------------------------ */

const INCIDENT_FX = { refuse: true };
const INCIDENT_HOT = ["s1"];
const NONE = [];

export const PipelineCard = ({ onPlay, incident = false }) => {
  const copy = useCopy().card;
  const [logs, setLogs] = useState([]);
  const count = useRef(0);
  const broken = useRef(incident);

  useEffect(() => {
    broken.current = incident;
  }, [incident]);

  useEffect(() => {
    const push = () => {
      count.current += 1;
      const n = count.current;
      const bad = broken.current && n % 2 === 0;
      const row = bad
        ? { id: n, time: stamp(new Date()), src: "amazon-sp", op: "orders.pull", status: "429", bad }
        : {
            id: n,
            time: stamp(new Date()),
            src: SOURCES[broken.current ? [0, 2, 3][n % 3] : n % 4].log,
            op: OK_OPS[(n * 3) % OK_OPS.length],
            status: "ok",
            bad,
          };
      setLogs((prev) => [...prev, row].slice(-4));
    };
    push();
    if (prefersReducedMotion()) return undefined;
    const timer = setInterval(push, 1400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`term oc${incident ? " is-incident" : ""}`}>
      <div className="term-bar">
        <div className="term-dots">
          <i />
          <i />
          <i />
        </div>
        <span>integrations/sync</span>
      </div>
      <PipelineMap fx={incident ? INCIDENT_FX : CALM} hot={incident ? INCIDENT_HOT : NONE} />
      {incident && (
        <div className="oc-alert" role="status">
          <div className="oc-alert-text">
            <span className="play-badge">{copy.badge}</span>
            <b>{copy.alertTitle}</b>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onPlay}>
            <FiPlay size={14} /> {copy.fix}
          </button>
        </div>
      )}
      <div className="oc-log" aria-hidden="true">
        {logs.map((r) => (
          <div className="log-row" key={r.id}>
            <span className="log-time">{r.time}</span>
            <span className="log-src">{r.src}</span>
            <span className="log-op">{r.op}</span>
            <span className={r.bad ? "log-err" : "log-ok"}>{r.status}</span>
          </div>
        ))}
      </div>
      <div className="term-foot">
        <span className={incident ? "oc-state" : ""}>{incident ? copy.incident : copy.foot}</span>
        {!incident && (
          <button type="button" className="oc-try" onClick={onPlay}>
            {copy.cta} <FiArrowRight size={13} />
          </button>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Incident alert: a thin, non-blocking strip under the header         */
/* ------------------------------------------------------------------ */

export const IncidentAlert = ({ onAccept, onDismiss }) => {
  const copy = useCopy().alert;
  return (
    <aside className="alertbar" role="status">
      <span className="play-icon" aria-hidden="true">
        <FiPlay size={13} />
      </span>
      <span className="alertbar-text">
        <span className="play-badge">{copy.badge}</span>
        {copy.text}
      </span>
      <button type="button" className="alertbar-go" onClick={onAccept}>
        {copy.accept} <FiArrowRight size={14} />
      </button>
      <button type="button" className="alertbar-x" onClick={onDismiss} aria-label={copy.close}>
        <FiX size={15} />
      </button>
    </aside>
  );
};

/* ------------------------------------------------------------------ */
/* The game, in a dialog                                               */
/* ------------------------------------------------------------------ */

export const ShiftGame = ({ onClose, onSolved }) => {
  const all = useCopy();
  const copy = all.game;
  const dialog = useRef(null);
  const timer = useRef(0);

  // step: intro | problem | trying | result | done
  const [step, setStep] = useState("intro");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [tried, setTried] = useState([]);
  const [firstTry, setFirstTry] = useState(0);
  const [fx, setFx] = useState(CALM);
  const [orders, setOrders] = useState(null);

  const problem = PROBLEMS[idx];
  const text = all.problems[idx];
  const option = picked !== null ? problem.options[picked] : null;
  const optionText = picked !== null ? text.options[picked] : null;
  const order = orders ? orders[idx] : problem.options.map((_, i) => i);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (dialog.current) dialog.current.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      clearTimeout(timer.current);
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose]);

  const showProblem = (i) => {
    setIdx(i);
    setPicked(null);
    setTried([]);
    setFx(PROBLEMS[i].fx);
    setStep("problem");
  };

  const begin = () => {
    setOrders(shuffledOrders());
    setFirstTry(0);
    showProblem(0);
  };

  const choose = (i) => {
    const o = problem.options[i];
    setPicked(i);
    setFx(o.right ? CALM : { ...o.fx });
    setStep("trying");
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        if (o.right && tried.length === 0) setFirstTry((n) => n + 1);
        setStep("result");
      },
      prefersReducedMotion() ? 400 : 3200
    );
  };

  const retry = () => {
    setTried((t) => [...t, picked]);
    setPicked(null);
    setFx(problem.fx);
    setStep("problem");
  };

  const next = () => {
    if (idx + 1 < PROBLEMS.length) showProblem(idx + 1);
    else {
      setFx(CALM);
      setStep("done");
      if (onSolved) onSolved();
    }
  };

  const showsHot = step === "problem" || (step !== "intro" && step !== "done" && option && !option.right);

  const renderBody = () => {
    if (step === "intro") {
      return (
        <>
          <h2 className="game-title" id="game-title">
            {copy.introTitle}
          </h2>
          <p className="game-text">{copy.intro1}</p>
          <p className="game-text">{copy.intro2}</p>
          <div className="game-legend" aria-hidden="true">
            <span>
              <i className="is-ok" /> {copy.legendOk}
            </span>
            <span>
              <i className="is-warn" /> {copy.legendWarn}
            </span>
            <span>
              <i className="is-bad" /> {copy.legendBad}
            </span>
          </div>
          <button type="button" className="btn btn-primary" onClick={begin}>
            {copy.start} <FiArrowRight className="arrow" size={16} />
          </button>
        </>
      );
    }

    if (step === "done") {
      return (
        <>
          <div className="game-kicker is-ok">{copy.doneKicker}</div>
          <h2 className="game-title" id="game-title">
            {copy.doneTitle}
          </h2>
          <p className="game-text">{copy.doneText(PROBLEMS.length, firstTry)}</p>
          <div className="game-actions">
            <a className="btn btn-primary" href="#experience" onClick={onClose}>
              {copy.seeWork} <FiArrowRight className="arrow" size={16} />
            </a>
            <button type="button" className="btn btn-ghost" onClick={begin}>
              <FiRotateCcw size={15} /> {copy.again}
            </button>
          </div>
        </>
      );
    }

    const head = (
      <>
        <div className={`game-kicker is-${problem.tone}`}>
          {copy.problemOf(idx + 1, PROBLEMS.length)}
        </div>
        <h2 className="game-title" id="game-title">
          {text.title}
        </h2>
      </>
    );

    if (step === "problem") {
      return (
        <>
          {head}
          <p className="game-text">{text.story}</p>
          <div className="game-q">{copy.question}</div>
          <div className="game-options">
            {order.map((i, pos) => (
              <button
                key={i}
                type="button"
                className="game-option"
                disabled={tried.includes(i)}
                onClick={() => choose(i)}
              >
                <span className="game-option-key">{String.fromCharCode(65 + pos)}</span>
                {text.options[i].label}
              </button>
            ))}
          </div>
        </>
      );
    }

    if (step === "trying") {
      return (
        <>
          {head}
          <div className="game-choice">
            <span>{copy.chose}</span>
            {optionText.label}
          </div>
          <p className="game-wait" role="status">
            <span className="game-spinner" aria-hidden="true" /> {copy.trying}
          </p>
        </>
      );
    }

    // result
    return (
      <>
        {head}
        <div className={`game-result ${option.right ? "is-ok" : "is-bad"}`} role="status">
          <div className="game-result-head">
            {option.right ? <FiCheck size={16} /> : <FiX size={16} />}
            {option.right ? copy.fixed : copy.notQuite}
          </div>
          <p>{optionText.result}</p>
          {option.term && (
            <p className="game-term">
              {copy.term} <b>{option.term}</b>
            </p>
          )}
        </div>
        {option.right ? (
          <button type="button" className="btn btn-primary" onClick={next}>
            {idx + 1 < PROBLEMS.length ? copy.next : copy.finish}{" "}
            <FiArrowRight className="arrow" size={16} />
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={retry}>
            {copy.retry}
          </button>
        )}
      </>
    );
  };

  return (
    <div className="game-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="game"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-title"
        tabIndex={-1}
        ref={dialog}
      >
        <div className="game-bar">
          <div className="game-pips" aria-hidden="true">
            {PROBLEMS.map((p, i) => (
              <i
                key={i}
                className={
                  step === "done" || (step !== "intro" && i < idx)
                    ? "is-done"
                    : step !== "intro" && i === idx
                    ? "is-now"
                    : ""
                }
              />
            ))}
          </div>
          <span className="game-bar-label">{copy.bar}</span>
          <button type="button" className="icon-btn game-close" onClick={onClose} aria-label={copy.close}>
            <FiX size={17} />
          </button>
        </div>
        <div className="game-map">
          <PipelineMap fx={fx} hot={showsHot ? problem.hot : []} tone={problem.tone} />
        </div>
        <div className="game-body">{renderBody()}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Wiring: when the shop breaks, and when the alert shows              */
/* ------------------------------------------------------------------ */

const DISMISSED_KEY = "shift-alert-dismissed";
const INCIDENT_DELAY = 3000;

export const useShiftGame = () => {
  const [open, setOpen] = useState(false);
  const [incident, setIncident] = useState(false);
  const [alert, setAlert] = useState(false);

  // The hero card breaks a few seconds after every page load. The alert strip
  // comes with it, unless the visitor already dismissed it in this tab.
  useEffect(() => {
    const t = setTimeout(() => {
      setIncident(true);
      let dismissed = false;
      try {
        dismissed = sessionStorage.getItem(DISMISSED_KEY) === "1";
      } catch (e) {
        dismissed = false;
      }
      setAlert(!dismissed);
    }, INCIDENT_DELAY);
    return () => clearTimeout(t);
  }, []);

  const play = useCallback(() => {
    setAlert(false);
    setOpen(true);
  }, []);

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch (e) {
      // Private mode: the alert may show again on the next page load.
    }
    setAlert(false);
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const solved = useCallback(() => setIncident(false), []);

  return { open, incident: incident && !open, alert: alert && !open, play, dismiss, close, solved };
};
