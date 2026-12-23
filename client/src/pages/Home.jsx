import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import api from "../api";
import Intro, { introPlayed } from "../components/ui/Intro";
import Reveal from "../components/ui/Reveal";

const img = (url) => (url ? { backgroundImage: `url("${encodeURI(url)}")` } : {});

function MyBooking() {
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const send = async (path, body) => {
    try { setError(""); const r = await api(path, body); setInfo((old) => ({ ...old, ...r })); }
    catch (e) { setError(e.message); setInfo(null); }
  };
  const submit = (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); setForm(f); send("/lookup", f); };
  return (
    <section id="booking" className="section"><div className="wrap max-w-xl">
      <h2 className="text-4xl font-bold mb-6">Your booking</h2>
      <form onSubmit={submit} className="grid gap-3">
        <input name="ref" placeholder="Booking reference" className="field" required />
        <input name="phone" placeholder="Mobile number used to book" className="field" required />
        <button className="btn-primary">Check status</button>
      </form>
      <p role="status" className="my-4 font-semibold">{error || (info && `${info.date} at ${info.time}, ${info.guests} guests: ${info.status}`)}</p>
      {["Pending", "Confirmed"].includes(info?.status) && <button className="btn-outline" onClick={() => send("/cancel", form)}>Cancel booking</button>}
    </div></section>
  );
}

export default function Home() {
  const [ready, setReady] = useState(introPlayed);
  const [course, setCourse] = useState("All");
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 600], [0, 120]);
  const fade = useTransform(scrollY, [0, 500], [1, 0]);
  const [site, setSite] = useState({ branches: [], offers: [], content: { menu: [] } });
  const [msg, setMsg] = useState("");
  const [branch, setBranch] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [slots, setSlots] = useState([]);
  const branchId = branch || site.branches[0]?._id;
  const loadSlots = () => branchId && date && api(`/availability?branch=${branchId}&date=${date}`).then(setSlots).catch((e) => setMsg(e.message));
  useEffect(() => { loadSlots(); const t = setInterval(loadSlots, 20000); return () => clearInterval(t); }, [branchId, date]);
  const open = slots.filter((s) => s.left > 0);
  const c = site.content;
  useEffect(() => { api("/site").then(setSite).catch((e) => setMsg(e.message)); }, []);
  const book = async (e) => {
    e.preventDefault();
    try { const r = await api("/bookings", Object.fromEntries(new FormData(e.target))); setMsg(`Request received. Your reference is ${r.ref}.`); loadSlots(); }
    catch (err) { setMsg(err.message); }
  };
  return (
    <main>
      <Intro name={c.title || "Barbeque Odisha"} onDone={() => setReady(true)} />
      <header className="relative overflow-hidden bg-night">
        <div className="hero-bg" style={img(c.heroImage)} />
        <div className="absolute inset-0 bg-black/60" />
        {Array.from({ length: 18 }, (_, i) => <span key={i} aria-hidden="true" className="spice" style={{ left: `${(i * 37) % 100}%`, width: 3 + (i % 4) * 2, height: 3 + (i % 4) * 2, animationDuration: `${7 + (i % 5)}s`, animationDelay: `${(i % 9) * 0.8}s` }} />)}
        <motion.div style={{ y: lift, opacity: fade }} className="relative wrap min-h-[80vh] flex flex-col justify-center pt-16 pb-28 text-white">
          <h1 className="!text-white text-6xl md:text-8xl font-bold max-w-3xl mb-6">{(c.title || "").split(" ").map((w, i) => <motion.span key={i} className="inline-block mr-4" initial={{ opacity: 0, y: 60, rotate: 6 }} animate={ready ? { opacity: 1, y: 0, rotate: 0 } : undefined} transition={{ delay: 0.6 + i * 0.2, type: "spring" }}>{w}</motion.span>)}</h1>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 1.1 }}>
            <p className="text-xl max-w-xl mb-8">{c.tagline}</p>
            <a href="#reserve" className="btn-primary mr-3">Reserve a table</a><a href="#menu" className="btn border border-white">See the menu</a>
          </motion.div>
        </motion.div>
      </header>
      <div id="reserve" className="wrap relative -mt-16 scroll-mt-24">
        <form onSubmit={book} className="bg-surface text-ink p-6 rounded-lg shadow-soft grid sm:grid-cols-2 gap-3">
              <h2 className="sm:col-span-2 text-2xl font-bold">Book a table</h2>
              <select name="branch" value={branchId || ""} onChange={(e) => setBranch(e.target.value)} className="field" aria-label="Branch" required>{site.branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}</select>
              <input name="date" type="date" className="field" aria-label="Date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toLocaleDateString("en-CA")} required />
              <select name="time" className="field" aria-label="Time">{open.map((s) => <option key={s.time} value={s.time}>{s.time} ({s.left} seats left)</option>)}</select>
              <input name="guests" type="number" min="1" max="20" defaultValue="2" className="field" aria-label="Guests" />
              <input name="name" placeholder="Name" className="field" required />
              <input name="phone" placeholder="Mobile number" className="field" required />
              <input name="note" placeholder="Special request (optional)" className="field sm:col-span-2" />
              <button className="btn-primary sm:col-span-2 disabled:opacity-50" disabled={!open.length}>{open.length ? "Request booking" : "Booking closed"}</button>
              <p role="status" className="sm:col-span-2 font-semibold">{msg}</p>
            </form>
      </div>
      {c.menu.length > 0 && <div className="overflow-hidden bg-night text-night-fg py-4 mt-16" aria-hidden="true"><div className="marquee">
        {[0, 1].map((n) => <div key={n} className="flex">{[...c.menu, ...c.menu].map((d, k) => <span key={k} className="font-heading text-3xl px-6 whitespace-nowrap">{d.name} <span className="text-pop">✦</span></span>)}</div>)}
      </div></div>}
      <section className="section"><div className="wrap grid md:grid-cols-2 gap-10 items-center">
        <Reveal><h2 className="text-4xl font-bold mb-4">{c.storyTitle}</h2><p>{c.story}</p></Reveal>
        <motion.div initial={{ opacity: 0, x: 80, rotate: 4 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.9 }}><div className="float h-96 rounded-[3rem_0.5rem] bg-soft bg-cover bg-center shadow-soft" style={img(c.storyImage)} /></motion.div>
      </div></section>
      <section id="menu" className="section bg-soft"><div className="wrap"><Reveal><h2 className="text-4xl font-bold mb-6">Menu</h2></Reveal>
        <div className="flex flex-wrap gap-2 mb-8">{["All", ...new Set(c.menu.map((d) => d.category))].map((cat) => <button key={cat} aria-pressed={course === cat} className={course === cat ? "btn-primary" : "btn-outline"} onClick={() => setCourse(cat)}>{cat}</button>)}</div>
        <motion.div layout className="grid md:grid-cols-3 gap-6"><AnimatePresence mode="popLayout">
          {c.menu.filter((d) => course === "All" || d.category === course).map((d, i) => <motion.div layout key={d._id} initial={{ opacity: 0, y: 40, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.12 }}>
            <div className="card p-5 h-full">
              {d.image && <div className="h-44 rounded-lg mb-3 overflow-hidden"><div className="zoom h-full bg-cover bg-center" style={img(d.image)} /></div>}
              <small className="text-pop font-bold">{d.category}</small>
              <p className="flex justify-between gap-3 font-bold"><span>{d.name}</span><span>₹{d.price}</span></p>
            </div></motion.div>)}
        </AnimatePresence></motion.div>
      </div></section>
      <section id="offers" className="section"><div className="wrap"><h2 className="text-4xl font-bold mb-8">Offers</h2>
        <div className="grid md:grid-cols-3 gap-6">{site.offers.map((o) => <div key={o._id} className="offer card p-6"><h3 className="text-xl mb-2">{o.title}</h3><p>{o.text}</p><small>Valid until {o.until}</small></div>)}</div>
      </div></section>
      <section id="locations" className="section bg-soft"><div className="wrap"><h2 className="text-4xl font-bold mb-8">Locations</h2>
        <div className="grid md:grid-cols-3 gap-6">{site.branches.map((b, i) => <motion.div key={b._id} initial={{ opacity: 0, rotateX: 60, y: 40 }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.6 }} className="card p-6"><h3 className="text-xl mb-2">{b.name}</h3><p>{b.address}<br />{b.phone}</p><a className="text-brand font-semibold" href={`https://maps.google.com/?q=${encodeURIComponent(b.address)}`} target="_blank" rel="noreferrer">Get directions</a></motion.div>)}</div>
      </div></section>
      <MyBooking />
    </main>
  );
}
