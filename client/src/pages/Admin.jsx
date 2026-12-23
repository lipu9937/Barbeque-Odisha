import { useEffect, useState } from "react";
import api from "../api";

const NEXT = { Pending: ["Confirmed", "Rejected"], Confirmed: ["Checked In", "No Show", "Cancelled"], "Checked In": ["Completed"] };
const values = (e) => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };

// A small form built from a list of [key, label, type]
function Editor({ fields, item = {}, onSave, onDelete, label = "Save" }) {
  return (
    <form className="card hover:translate-y-0 p-5 grid gap-2 content-start" onSubmit={async (e) => { const form = e.target; const data = values(e); if ((await onSave(data)) && !item._id) form.reset(); }}>
      {fields.map(([key, text, type = "text"]) => <label key={key} className="text-sm font-bold">{text}<input name={key} type={type} defaultValue={item[key] ?? ""} className="field !py-2" /></label>)}
      <button className="btn-primary">{label}</button>
      {onDelete && <button type="button" className="btn-outline" onClick={() => window.confirm("Delete this?") && onDelete()}>Delete</button>}
    </form>
  );
}
const BRANCH = [["name", "Name"], ["address", "Address"], ["phone", "Phone"], ["capacity", "Seats per time slot", "number"]];
const OFFER = [["title", "Title"], ["text", "Details"], ["until", "Valid until", "date"]];
const DISH = [["category", "Category"], ["name", "Dish"], ["price", "Price (₹)", "number"], ["image", "Photo link"]];
const SITE = [["title", "Restaurant name"], ["tagline", "Tagline"], ["heroImage", "Main photo link"], ["storyTitle", "Story heading"], ["story", "Story"], ["storyImage", "Story photo link"], ["footer", "Footer text"], ["slots", "Booking times, separated by commas"]];

export default function Admin() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("Bookings");
  const [msg, setMsg] = useState("");
  const run = async (fn) => {
    try { setMsg(""); await fn?.(); setData(await api("/dashboard")); if (fn) setMsg("Saved."); return true; }
    catch (e) { setMsg(e.message); return false; }
  };
  useEffect(() => { if (sessionStorage.getItem("token")) run(); }, []);
  const send = (path, body, method) => run(() => api(path, body, method));
  const logout = () => { sessionStorage.clear(); setData(null); setTab("Bookings"); setMsg(""); };

  if (!data) return (
    <main className="section wrap max-w-md"><form onSubmit={(e) => { const f = values(e); run(async () => sessionStorage.setItem("token", (await api("/login", f)).token)); }} className="grid gap-3">
      <h1 className="text-4xl font-bold">Manager and staff login</h1>
      <input name="email" type="email" placeholder="Email" className="field" required />
      <input name="password" type="password" placeholder="Password" className="field" required />
      <button className="btn-primary">Log in</button><p role="alert">{msg}</p>
    </form></main>
  );
  const { role, content, branches } = data;
  const tabs = ["Bookings", ...(role !== "employee" ? ["Capacity and branches", "Website", "Menu", "Offers"] : []), ...(role === "admin" ? ["Employees"] : [])];
  const saveContent = (body) => send("/content", body, "PUT");
  const saveDish = (i, dish) => saveContent({ menu: dish ? (i < content.menu.length ? content.menu.map((d, n) => (n === i ? dish : d)) : [...content.menu, dish]) : content.menu.filter((_, n) => n !== i) });
  const list = (path, fields, items) => (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((x) => <Editor key={x._id} fields={fields} item={x} onSave={(b) => send(`/${path}/${x._id}`, b, "PUT")} onDelete={() => send(`/${path}/${x._id}`, undefined, "DELETE")} />)}
      <Editor fields={fields} label="Add new" onSave={(b) => send(`/${path}`, b)} />
    </div>
  );

  return (
    <main className="section wrap">
      <div className="flex flex-wrap justify-between gap-3 mb-4"><h1 className="text-4xl font-bold">{data.name || "Staff"} ({role})</h1>
        <div className="flex gap-2"><button className="btn-outline" onClick={() => run()}>Refresh</button><button className="btn-outline" onClick={logout}>Log out</button></div></div>
      <div className="flex flex-wrap gap-2 mb-4">{tabs.map((t) => <button key={t} className={t === tab ? "btn-primary" : "btn-outline"} onClick={() => { setTab(t); setMsg(""); }}>{t}</button>)}</div>
      <p role="status" className="min-h-6 mb-3 font-semibold">{msg}</p>

      {tab === "Bookings" && <div className="overflow-x-auto"><table className="w-full text-left bg-surface">
        <thead><tr>{["Guest", "Branch", "When", "Guests", "Status", "Paid (₹)", "Actions"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
        <tbody>{data.bookings.map((b) => <tr key={b._id} className="border-t border-slate-200 align-top">
          <td className="p-3">{b.name}<br />{b.phone}<br /><small>{b.ref} {b.note}</small></td>
          <td className="p-3">{branches.find((x) => x._id === b.branch)?.name}</td>
          <td className="p-3">{b.date} {b.time}</td><td className="p-3">{b.guests}</td><td className="p-3">{b.status}</td>
          <td className="p-3"><form onSubmit={(e) => send(`/bookings/${b._id}`, values(e), "PATCH")} className="flex gap-1"><input name="paid" type="number" min="0" defaultValue={b.paid} className="field !w-24 !py-1" /><button className="btn-outline !px-3 !py-1">Save</button></form></td>
          <td className="p-3">{(NEXT[b.status] || []).map((s) => <button key={s} className="btn-outline !px-3 !py-1 m-1" onClick={() => send(`/bookings/${b._id}`, { status: s }, "PATCH")}>{s}</button>)}</td>
        </tr>)}</tbody>
      </table></div>}

      {tab === "Capacity and branches" && <>
        <div className="flex flex-wrap gap-2 mb-4">{branches.map((b) => <button key={b._id} className="btn-outline" onClick={() => send(`/branches/${b._id}`, { bookingOpen: !b.bookingOpen }, "PUT")}>{b.name}: booking {b.bookingOpen ? "open (close it)" : "closed (open it)"}</button>)}</div>
        {list("branches", BRANCH, branches)}</>}
      {tab === "Website" && <div className="max-w-xl"><Editor key={content.updatedAt} fields={SITE} item={{ ...content, slots: content.slots.join(", ") }} onSave={(b) => saveContent({ ...b, slots: b.slots.split(",").map((s) => s.trim()).filter(Boolean) })} /></div>}
      {tab === "Menu" && <div className="grid md:grid-cols-3 gap-4">
        {content.menu.map((d, i) => <Editor key={d._id} fields={DISH} item={d} onSave={(x) => saveDish(i, x)} onDelete={() => saveDish(i)} />)}
        <Editor fields={DISH} label="Add dish" onSave={(x) => saveDish(content.menu.length, x)} />
      </div>}
      {tab === "Offers" && list("offers", OFFER, data.offers)}
      {tab === "Employees" && <div className="grid md:grid-cols-2 gap-6">
        <form className="grid gap-2 content-start" onSubmit={async (e) => { const form = e.target; if (await send("/users", values(e))) form.reset(); }}>
          <input name="name" placeholder="Employee name" className="field" required />
          <input name="email" type="email" placeholder="Login email" className="field" required />
          <input name="password" type="password" placeholder="Password (8+ characters)" minLength="8" autoComplete="new-password" className="field" required />
          <select name="role" className="field" aria-label="Role"><option value="employee">Employee</option><option value="manager">Manager</option></select>
          <select name="branch" className="field" aria-label="Branch">{branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}</select>
          <button className="btn-primary">Create employee</button>
        </form>
        <ul>{data.users.map((u) => <li key={u._id} className="flex justify-between gap-3 border-b border-slate-200 py-3"><span>{u.name} ({u.role})<br /><small>{u.email}</small></span>
          {u.role !== "admin" && <button className="btn-outline !py-1" onClick={() => window.confirm("Remove this login?") && send(`/users/${u._id}`, undefined, "DELETE")}>Remove</button>}</li>)}</ul>
      </div>}
    </main>
  );
}
