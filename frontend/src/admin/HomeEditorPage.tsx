import { useCallback, useEffect, useState } from "react";
import { Puck } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { usePuckKit } from "puck-kit/editor";
import headingAnalyzer from "@puckeditor/plugin-heading-analyzer";
import "@puckeditor/plugin-heading-analyzer/dist/index.css";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { api, ApiError } from "./api";
import { homeConfig, type HomeData } from "../puck/homeConfig";
import { DEFAULT_HOME_DATA } from "../puck/defaultHomeData";

interface HomeEditorPageProps {
  onBackToAdmin: () => void;
  onSessionEnd: (message?: string) => void;
}

export default function HomeEditorPage({
  onBackToAdmin,
  onSessionEnd,
}: HomeEditorPageProps) {
  const kit = usePuckKit(homeConfig);

  const [initialData, setInitialData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState(false);
  const [expired, setExpired] = useState(false);

  const loadHome = useCallback(() => {
    setLoading(true);
    setStatusMessage("");
    setStatusError(false);

    api<{ data: HomeData | null }>("/api/home")
      .then((res) => {
        setInitialData(res?.data || DEFAULT_HOME_DATA);
      })
      .catch((error) => {
        setInitialData(DEFAULT_HOME_DATA);
        if (error instanceof ApiError && error.status !== 404) {
          setStatusError(true);
          setStatusMessage(
            "Não foi possível carregar o conteúdo salvo. Usando padrão atual.",
          );
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(loadHome, [loadHome]);

  const handlePublish = async (data: HomeData) => {
    setSaving(true);
    setStatusMessage("");
    setStatusError(false);

    try {
      await api("/api/admin/home", {
        method: "PUT",
        body: JSON.stringify(data),
      });
      setExpired(false);
      setStatusMessage("Home salva e publicada no site!");
    } catch (error) {
      setStatusError(true);
      setStatusMessage(
        error instanceof Error ? error.message : "Falha ao salvar a Home.",
      );
      if (error instanceof ApiError && error.status === 401) {
        setExpired(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api("/api/admin/logout", { method: "POST" });
      onSessionEnd();
    } catch {
      setStatusError(true);
      setStatusMessage("Não foi possível sair. Tente novamente.");
    }
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#101812]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#101812] px-4 py-2.5 text-white">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToAdmin}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Painel
          </button>
          <span className="text-xs text-white/50">|</span>
          <span className="text-sm font-semibold">Editor Visual da Home</span>
        </div>

        <div className="flex items-center gap-3">
          {statusMessage && (
            <span
              role="status"
              className={`text-xs font-medium ${
                statusError ? "text-red-300" : "text-emerald-300"
              }`}
            >
              {statusMessage}
            </span>
          )}
          {expired && (
            <a
              href="/painel"
              target="_blank"
              rel="noreferrer"
              className="text-xs underline text-amber-200"
            >
              Entrar novamente em outra aba
            </a>
          )}
          {saving && <span className="text-xs text-white/70">Publicando…</span>}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver Home
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 text-xs text-white/80 hover:text-white cursor-pointer"
          >
            Sair
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 bg-white">
        {loading || !initialData ? (
          <div className="flex h-full items-center justify-center bg-[#101812] text-sm text-white/70">
            Carregando editor da Home…
          </div>
        ) : (
          <Puck
            config={homeConfig}
            data={initialData}
            onPublish={handlePublish}
            {...kit}
            plugins={[...kit.plugins, headingAnalyzer]}
            metadata={{ activeSection: "inicio" }}
          />
        )}
      </div>
    </div>
  );
}
