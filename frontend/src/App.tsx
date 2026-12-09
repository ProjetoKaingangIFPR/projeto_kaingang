import React, { useEffect, useState } from "react";
import { Render } from "@puckeditor/core";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { AboutSection } from "./components/sections/AboutSection";
import VirtualVisitsPage from "./VirtualVisitsPage";
import AdminPage from "./admin/AdminPage";
<<<<<<< HEAD
import { AboutSection } from "./components/sections/AboutSection";
import { StoriesSection } from "./components/sections/StoriesSection";
import { SchoolMemoriesPage } from "./components/sections/SchoolMemoriesPage";
=======
import { api } from "./admin/api";
import { homeConfig, type HomeData } from "./puck/homeConfig";
import { DEFAULT_HOME_DATA } from "./puck/defaultHomeData";
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)

function MainApp() {
  const [activeSection, setActiveSection] = useState("inicio");
  const [homeData, setHomeData] = useState<HomeData>(DEFAULT_HOME_DATA);

  useEffect(() => {
    let active = true;
    api<{ data: HomeData | null }>("/api/home")
      .then((res) => {
        if (active && res?.data) {
          setHomeData(res.data);
        }
      })
      .catch(() => {
        // Mantém DEFAULT_HOME_DATA caso o endpoint ainda não exista ou falhe
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNavSelect = (id: string) => {
    if (id === "eventos-escola") {
      window.history.pushState({}, "", "/memorias-da-escola#semanas-culturais");
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.setTimeout(() => {
        document.getElementById("semanas-culturais")?.scrollIntoView();
      }, 0);
      return;
    }
    setActiveSection(id);
    if (id === "sobre" || id === "historias" || id === "escola" || id === "memorias-escola") {
      window.history.pushState({}, "", id === "sobre" ? "/sobre" : id === "historias" ? "/historias-contadas" : "/memorias-da-escola");
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.scrollTo(0, 0);
      return;
    }
    if (id === "inicio") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (id === "visitas" || id === "visitas-info") {
      window.history.pushState({}, "", "/visitas-virtuais");
      window.dispatchEvent(new PopStateEvent("popstate"));
    } else if (
      id === "contato" ||
      id === "fale-conosco" ||
<<<<<<< HEAD
      id === "sobre" ||
      id === "manual"
=======
      id === "manual" ||
      id === "historias"
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
    ) {
      const el =
        document.getElementById(id) ||
        document.getElementById("contato") ||
        document.querySelector("footer");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <Render
      config={homeConfig}
      data={homeData}
      metadata={{ activeSection, onSelectNav: handleNavSelect }}
    />
  );
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  useEffect(() => {
    const preventMediaContextMenu = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("img, video, audio")) {
        event.preventDefault();
      }
    };
    const preventMediaDrag = (event: DragEvent) => {
      if (event.target instanceof Element && event.target.closest("img, video, audio")) {
        event.preventDefault();
      }
    };
    document.addEventListener("contextmenu", preventMediaContextMenu);
    document.addEventListener("dragstart", preventMediaDrag);
    return () => {
      document.removeEventListener("contextmenu", preventMediaContextMenu);
      document.removeEventListener("dragstart", preventMediaDrag);
    };
  }, []);

  if (pathname === "/painel" || pathname === "/painel/") return <AdminPage />;

  const isStoriesPage = pathname === "/historias-contadas" || pathname === "/historias-contadas/";
  const isSchoolPage = pathname === "/memorias-da-escola" || pathname === "/memorias-da-escola/";

  if (pathname === "/sobre" || pathname === "/sobre/" || isStoriesPage || isSchoolPage) {
    const navigateFromAbout = (id: string) => {
      if (id === "sobre" || id === "historias" || id === "escola" || id === "memorias-escola") {
        window.history.pushState({}, "", id === "sobre" ? "/sobre" : id === "historias" ? "/historias-contadas" : "/memorias-da-escola");
        window.dispatchEvent(new PopStateEvent("popstate"));
        window.scrollTo(0, 0);
        return;
      }
      const tour = id === "visitas" || id === "visitas-info";
      window.history.pushState({}, "", tour ? "/visitas-virtuais" : `/#${id}`);
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.setTimeout(() => {
        const target = document.getElementById(
          id === "escola" ? "memorias-escola" : id,
        );
        if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      }, 0);
    };
    return (
      <div className="min-h-screen bg-neutral-950 font-sans flex flex-col">
<<<<<<< HEAD
        <Navbar activeSection={isSchoolPage ? "escola" : isStoriesPage ? "historias" : "sobre"} onSelectNav={navigateFromAbout} />
        <main className="flex-1">{isSchoolPage ? <SchoolMemoriesPage /> : isStoriesPage ? <StoriesSection /> : <AboutSection />}</main>
        {!isStoriesPage && <Footer onSelectNav={navigateFromAbout} />}
=======
        <Navbar activeSection="sobre" onSelectNav={navigateFromAbout} />
        <main className="flex-1">
          <AboutSection />
        </main>
        <Footer onSelectNav={navigateFromAbout} />
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
      </div>
    );
  }

  if (pathname === "/visitas-virtuais") {
    return <VirtualVisitsPage />;
  }

  return <MainApp />;
}
