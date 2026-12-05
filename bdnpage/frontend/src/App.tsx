import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Projects } from "./pages/Projects";
import { Careers } from "./pages/Careers";
import { Customize } from "./pages/Customize";
import { Search } from "./pages/Search";
import { AdminLogin } from "./pages/admin/Login";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboard } from "./pages/admin/Dashboard";
import { AdminResource } from "./pages/admin/Resource";
import { AdminSocial } from "./pages/admin/Social";
import { NotFound } from "./pages/NotFound";
import { ScrollProgress } from "./components/ScrollProgress";
import { Preloader } from "./components/Preloader";
import { CustomCursor } from "./components/CustomCursor";
import { FloatingSocial } from "./components/FloatingSocial";

const titles: Record<string, string> = {
  "/": "BDN — Digital Solutions Studio",
  "/about": "About BDN — Digital Solutions Studio",
  "/projects": "Projects — BDN",
  "/careers": "Careers — BDN",
  "/customize": "Build a custom package — BDN",
};

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = titles[pathname] ?? "BDN — Digital Solutions Studio";

    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const id = hash.replace("#", "");
    let frame = 0;
    const attempts = [80, 420];

    const timers = attempts.map((delay) =>
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (!target) return;
        frame = window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }, delay),
    );

    return () => {
      timers.forEach(window.clearTimeout);
      window.cancelAnimationFrame(frame);
    };
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <Preloader />
      <ScrollProgress />
      <CustomCursor />
      <FloatingSocial />
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/customize" element={<Customize />} />
        <Route path="/search" element={<Search />} />
        <Route path="/dashboard/login" element={<AdminLogin />} />
        <Route path="/dashboard" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="social" element={<AdminSocial />} />
          <Route path=":resource" element={<AdminResource />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
