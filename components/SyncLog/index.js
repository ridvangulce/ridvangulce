import { useEffect, useState } from "react";

// Decorative, illustrative log of the kind of sync jobs described on the page.
const POOL = [
  ["trendyol", "orders.pull"],
  ["amazon-sp", "inventory.push"],
  ["hepsiburada", "price.update"],
  ["n11", "stock.sync"],
  ["erp", "products.diff"],
  ["payments", "webhook.verify"],
  ["amazon-sp", "orders.pull"],
  ["trendyol", "stock.sync"],
  ["mysql", "catalog.reindex"],
  ["hepsiburada", "orders.pull"],
];

const MAX_ROWS = 7;

const stamp = (d) =>
  [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

// Fixed first paint so server and client render the same markup.
const initial = POOL.slice(0, 4).map(([src, op], i) => ({
  id: i,
  time: `09:41:0${i + 1}`,
  src,
  op,
}));

const SyncLog = () => {
  const [rows, setRows] = useState(initial);

  useEffect(() => {
    // Re-stamp the first rows with the visitor's clock so the times read in order.
    const now = Date.now();
    setRows((prev) =>
      prev.map((r, i) => ({ ...r, time: stamp(new Date(now - (prev.length - i) * 1900)) }))
    );
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = initial.length;
    const timer = setInterval(() => {
      const [src, op] = POOL[n % POOL.length];
      const row = { id: n, time: stamp(new Date()), src, op };
      n += 1;
      setRows((prev) => [...prev, row].slice(-MAX_ROWS));
    }, 1900);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="term" aria-hidden="true">
      <div className="term-bar">
        <div className="term-dots">
          <i />
          <i />
          <i />
        </div>
        <span>integrations/sync.log</span>
      </div>
      <div className="term-body">
        {rows.map((r) => (
          <div className="log-row" key={r.id}>
            <span className="log-time">{r.time}</span>
            <span className="log-src">{r.src}</span>
            <span className="log-op">{r.op}</span>
            <span className="log-ok">ok</span>
          </div>
        ))}
        <div>
          <span className="log-time">$</span>
          <span className="caret" />
        </div>
      </div>
      <div className="term-foot">
        <span>orders · stock · price</span>
        <span>sample output</span>
      </div>
    </div>
  );
};

export default SyncLog;
