import React, { useCallback, useEffect, useState } from "react";
import { Compass, ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Navbar } from "./components/layout/Navbar";
import { TourData, EditorMode } from "./virtual-tour/types";
import { DEFAULT_TOUR } from "./virtual-tour/data/defaultTour";
import { Header } from "./virtual-tour/components/Header";
import { Viewer360 } from "./virtual-tour/components/Viewer360";
import { InteractiveFloorPlan } from "./virtual-tour/components/InteractiveFloorPlan";
import { FloorPlanEditor } from "./virtual-tour/components/FloorPlanEditor";
import { api, ApiError } from "./admin/api";
import ChangePasswordModal from "./admin/ChangePasswordModal";

<<<<<<< HEAD
type VirtualVisitsPageProps = {
=======
export default function VirtualVisitsPage({
  administrative = false,
  onBackToAdmin,
  onSessionEnd,
}: {
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
  administrative?: boolean;
  onBackToAdmin?: () => void;
  onSessionEnd?: (message?: string) => void;
  onBackToAdmin?: () => void;
};

export default function VirtualVisitsPage(props: VirtualVisitsPageProps) {
  const [visitStarted, setVisitStarted] = useState(false);

  const startVisit = () => {
    setVisitStarted(true);
    window.scrollTo(0, 0);
  };

  const navigateFromIntro = (id: string) => {
    if (id === "visitas" || id === "visitas-info") return;
    const destination = id === "sobre"
      ? "/sobre"
      : id === "historias"
        ? "/historias-contadas"
        : id === "escola" || id === "memorias-escola"
          ? "/memorias-da-escola"
        : `/#${id === "escola" ? "memorias-escola" : id}`;
    window.history.pushState({}, "", destination);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.setTimeout(() => {
      const target = document.getElementById(id === "escola" ? "memorias-escola" : id);
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
    }, 0);
  };

  if (props.administrative || visitStarted) {
    return <VirtualTourExperience {...props} />;
  }

  return (
    <div className="min-h-screen bg-[#730000] font-sans text-white selection:bg-white selection:text-[#730000]">
      <Navbar activeSection="visitas" onSelectNav={navigateFromIntro} />
      <main className="relative isolate before:absolute before:inset-x-0 before:bottom-0 before:-z-10 before:h-1/4 before:bg-black md:before:inset-y-0 md:before:left-[68%] md:before:h-auto">
        <section
          aria-labelledby="visitas-titulo"
          className="mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-7xl content-center items-center gap-8 px-5 py-10 sm:px-8 md:min-h-[calc(100svh-4rem)] md:grid-cols-[5fr_7fr] md:gap-10 md:py-16 lg:gap-16 lg:px-12"
        >
          <div className="max-w-xl">
            <h1 id="visitas-titulo" className="text-5xl font-medium leading-[0.96] tracking-tight sm:text-6xl lg:text-8xl">
              Visitas virtuais
            </h1>
            <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/85">
              Nesta página você poderá conhecer o espaço físico e geográfico da Escola
              Segsõ Tánh Sá e da Aldeia Kaingang. Sejam bem-vindos!
            </p>
            <button
              type="button"
              onClick={startVisit}
              className="mt-7 inline-flex cursor-pointer items-center justify-center gap-3 rounded-[3px] border border-white/70 px-7 py-4 font-semibold text-white transition-colors hover:bg-white hover:text-[#730000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Acessar a visita
              <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
          <img
            src="/images/intro_visita_virtual.jpg"
            alt="Araucária ao lado de uma estrada de terra sob o céu azul."
            width={640}
            height={480}
            className="h-auto w-full max-w-[640px] justify-self-center shadow-[0_12px_32px_rgba(0,0,0,0.16)] md:justify-self-end"
          />
        </section>
      </main>
    </div>
  );
}

function VirtualTourExperience({
  administrative = false,
  onSessionEnd,
  onBackToAdmin,
}: VirtualVisitsPageProps) {
  const [tourData, setTourData] = useState<TourData>(DEFAULT_TOUR);
  const [mode, setMode] = useState<EditorMode>(
    administrative ? "editor" : "view",
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [expired, setExpired] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPointId, setCurrentPointId] = useState(
    tourData.startingPointId || tourData.points[0]?.id || "p1",
  );
  const [cameraHeading, setCameraHeading] = useState(0);
  const [cameraFov, setCameraFov] = useState(75);
  const [showFloorArrows, setShowFloorArrows] = useState(true);
  const [isFloorPlanExpanded, setIsFloorPlanExpanded] = useState(false);

  const loadTour = useCallback(() => {
    setLoading(true);
    setLoadError("");
    api<{ tour: TourData | null }>("/api/tour")
      .then(({ tour }) => {
        const data = tour || DEFAULT_TOUR;
        setTourData(data);
        setCurrentPointId(data.startingPointId);
      })
      .catch(() =>
        setLoadError(
          "Não foi possível carregar a visita virtual. Tente novamente.",
        ),
      )
      .finally(() => setLoading(false));
  }, [administrative]);
  useEffect(loadTour, [loadTour]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const updateTour = (updated: TourData) => {
    if (!administrative) return;
    // O editor permite apagar o ponto inicial; escolha outro ponto existente.
    setTourData({
      ...updated,
      startingPointId: updated.points.some(
        (p) => p.id === updated.startingPointId,
      )
        ? updated.startingPointId
        : updated.points[0]?.id || "",
    });
    setDirty(true);
    setMessage("");
  };

  const saveTour = async () => {
    setSaving(true);
    setMessage("");
    setSaveError(false);
    const snapshot = tourData;
    try {
      await api("/api/admin/tour", {
        method: "PUT",
        body: JSON.stringify(snapshot),
      });
      setDirty(false);
      setExpired(false);
      setMessage("Planta salva e publicada na visita virtual.");
    } catch (error) {
      setSaveError(true);
      setMessage(
        error instanceof Error ? error.message : "Falha ao salvar a planta.",
      );
      if (error instanceof ApiError && error.status === 401) setExpired(true);
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    if (saving) return;
    if (
      dirty &&
      !window.confirm("Há alterações não salvas. Deseja sair e descartá-las?")
    )
      return;
    try {
      await api("/api/admin/logout", { method: "POST" });
      onSessionEnd?.();
    } catch {
      setSaveError(true);
      setMessage("Não foi possível sair. Tente novamente.");
    }
  };

  useEffect(() => {
    if (!tourData.points.some((point) => point.id === currentPointId)) {
      setCurrentPointId(tourData.points[0]?.id || "p1");
    }
  }, [tourData.points, currentPointId]);

  const currentPoint =
    tourData.points.find((point) => point.id === currentPointId) ||
    tourData.points[0];

  const handleCameraHeadingChange = useCallback(
    (heading: number, fov: number) => {
      setCameraHeading(heading);
      setCameraFov(fov);
    },
    [],
  );

  const handleDeleteHotspot = (hotspotId: string) => {
    if (!currentPoint) return;
    updateTour({
      ...tourData,
      points: tourData.points.map((point) =>
        point.id === currentPoint.id
          ? {
              ...point,
              hotspots: (point.hotspots || []).filter(
                (hotspot) => hotspot.id !== hotspotId,
              ),
            }
          : point,
      ),
    });
  };

  const returnToSite = () => {
    if (saving) return;
    if (
      dirty &&
      !window.confirm("Há alterações não salvas. Deseja sair e descartá-las?")
    )
      return;
    if (onBackToAdmin) {
      onBackToAdmin();
      return;
    }
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <div className="flex h-screen w-full select-none flex-col overflow-hidden bg-[#101812] text-neutral-900">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#101812] px-4 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={returnToSite}
          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
<<<<<<< HEAD
          {onBackToAdmin ? "Voltar ao painel" : "Voltar ao site"}
=======
          {onBackToAdmin ? "Painel" : "Voltar ao site"}
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
        </button>
        <div className="hidden items-center gap-2 text-xs font-semibold text-white/60 sm:flex">
          <Compass className="h-4 w-4" />
          {administrative
            ? "Painel administrativo · Editor de planta"
            : "Memórias da Escola Indígena"}
        </div>
        {administrative ? (
          <div className="flex gap-2">
            <button
              disabled={saving}
              onClick={() => {
                if (
                  dirty &&
                  !window.confirm(
                    "Trocar a senha encerrará seu acesso. Salve a planta antes para não perder as alterações. Deseja continuar?",
                  )
                )
                  return;
                setChangingPassword(true);
              }}
              className="px-3 py-2 text-sm text-white/80 enabled:hover:text-white disabled:opacity-50"
            >
              Alterar senha
            </button>
            <button
              onClick={logout}
              className="px-3 py-2 text-sm text-white/80 hover:text-white"
            >
              Sair
            </button>
          </div>
        ) : (
          <div className="w-24 sm:w-40" />
        )}
      </div>

      {administrative && changingPassword && (
        <ChangePasswordModal
          onClose={() => setChangingPassword(false)}
          onChanged={() => {
            setDirty(false);
            onSessionEnd?.("Senha alterada. Entre novamente com a nova senha.");
          }}
        />
      )}
      {administrative && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1c2720] px-4 py-3 text-white">
          <div>
            <h1 className="font-semibold text-sm">Editor de planta</h1>
            <p
              role="status"
              className={`text-xs mt-1 ${saveError ? "text-red-300" : "text-white/65"}`}
            >
              {message ||
                (dirty
                  ? "Alterações ainda não publicadas."
                  : "Gerencie ambientes, paredes e pontos 360°.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {expired && (
              <a
                href="/painel"
                target="_blank"
                rel="noreferrer"
                className="underline text-sm transition-colors hover:text-red-300"
              >
                Entrar novamente em outra aba e tentar salvar
              </a>
            )}
            <button
              onClick={saveTour}
              disabled={!dirty || saving || loading || Boolean(loadError)}
              className="rounded-lg bg-[#8B0000] enabled:hover:bg-[#a30000] px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando…" : "Salvar e publicar"}
            </button>
          </div>
        </div>
      )}

      <Header
        canEdit={administrative}
        mode={mode}
        onSetMode={setMode}
        tourTitle={tourData.title}
        points={tourData.points}
        currentPointId={currentPointId}
        onSelectPoint={setCurrentPointId}
      />

      <main
        inert={saving}
        className="relative w-full flex-1 overflow-hidden bg-neutral-950"
      >
        {loading || loadError ? (
          <div
            className="flex h-full flex-col gap-4 items-center justify-center text-white/70"
            role="status"
          >
            {loading && !loadError && <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />}
            {loadError || "Carregando visita virtual…"}
            {loadError && (
              <button onClick={loadTour} className="underline transition-colors hover:text-white">
                Tentar novamente
              </button>
            )}
          </div>
        ) : mode === "view" ? (
          <div className="relative h-full w-full">
            {currentPoint ? (
              <Viewer360
                currentPoint={currentPoint}
                allPoints={tourData.points}
                onNavigateToPoint={setCurrentPointId}
                onCameraHeadingChange={handleCameraHeadingChange}
                showFloorArrows={showFloorArrows}
                onToggleFloorArrows={() =>
                  setShowFloorArrows((value) => !value)
                }
                onDeleteHotspot={
                  administrative ? handleDeleteHotspot : undefined
                }
              />
            ) : (
              <div className="flex h-full items-center justify-center text-neutral-400">
                Nenhum ponto 360 disponível.
              </div>
            )}
            <div className="pointer-events-auto absolute bottom-6 left-6 z-20">
              <InteractiveFloorPlan
                tourData={tourData}
                currentPointId={currentPointId}
                cameraHeadingRad={cameraHeading}
                cameraFovDeg={cameraFov}
                onSelectPoint={setCurrentPointId}
                isExpanded={isFloorPlanExpanded}
                onToggleExpand={() => setIsFloorPlanExpanded((value) => !value)}
              />
            </div>
          </div>
        ) : (
          <div
            className={`h-full ${saving ? "pointer-events-none opacity-60" : ""}`}
            inert={saving}
          >
            <FloorPlanEditor
              tourData={tourData}
              onUpdateTourData={updateTour}
              onLaunchTour={(startingPointId) => {
                if (startingPointId) setCurrentPointId(startingPointId);
                setMode("view");
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
