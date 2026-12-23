import ReactDOM from "react-dom/client";
import { useEffect, useState } from "react";
import api from "./api";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./context/ThemeContext";
import ThemeToggle from "./components/ui/ThemeToggle";
import { BackToTop, ScrollProgress } from "./components/ui/ScrollEffects";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import "./index.css";

function Footer() {
  const [c, setC] = useState({});
  useEffect(() => { api("/site").then((d) => setC(d.content)).catch(() => {}); }, []);
  return <footer className="bg-night text-night-fg py-10"><div className="wrap">{c.title} {c.footer}</div></footer>;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider><MotionConfig reducedMotion="user"><BrowserRouter>
    <ScrollProgress />
    <nav className="glass sticky top-0 z-50"><div className="wrap flex flex-wrap items-center gap-4 py-3">
      <Link to="/" className="mr-auto font-heading text-xl font-bold text-brand">Barbeque Odisha</Link>
      <a href="/#menu">Menu</a><a href="/#offers">Offers</a><a href="/#locations">Locations</a><a href="/#booking">My booking</a><Link to="/admin" className="btn-primary !px-4 !py-2">Manager login</Link><ThemeToggle />
    </div></nav>
    <Routes><Route path="/admin" element={<Admin />} /><Route path="*" element={<Home />} /></Routes>
    <Footer />
    <BackToTop />
  </BrowserRouter></MotionConfig></ThemeProvider>
);
