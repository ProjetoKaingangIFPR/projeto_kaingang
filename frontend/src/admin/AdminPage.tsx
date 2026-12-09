import React, { useEffect, useState } from "react";
<<<<<<< HEAD
import { ArrowLeft, BookOpen, Images, LoaderCircle, LockKeyhole, MapPinned } from "lucide-react";
import VirtualVisitsPage from "../VirtualVisitsPage";
import StoryManager from "./StoryManager";
=======
import {
  ArrowLeft,
  KeyRound,
  LayoutTemplate,
  LockKeyhole,
  LogOut,
  MapPinned,
} from "lucide-react";
import VirtualVisitsPage from "../VirtualVisitsPage";
import HomeEditorPage from "./HomeEditorPage";
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
import ChangePasswordModal from "./ChangePasswordModal";
import { api } from "./api";

type AdminSection = "hub" | "home" | "tour";

export default function AdminPage() {
  const [session, setSession] = useState<{
    authenticated: boolean;
    configured: boolean;
  } | null>(null);
  const [section, setSection] = useState<AdminSection>("hub");
  const [changingPassword, setChangingPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
<<<<<<< HEAD
  const [section, setSection] = useState<"home" | "visits" | "stories" | "culture">("home");
  const [changingPassword, setChangingPassword] = useState(false);
=======

>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
  const checkSession = () => {
    setError("");
    api<{ authenticated: boolean; configured: boolean }>("/api/admin/session")
      .then(setSession)
      .catch(() =>
        setError("Não foi possível conectar ao servidor. Tente novamente."),
      );
  };
  useEffect(checkSession, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setPassword("");
      setSection("hub");
      setSession({ authenticated: true, configured: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao entrar.");
    } finally {
      setBusy(false);
    }
  };

<<<<<<< HEAD
  function endSession(message = "") {
    setNotice(message);
    setSection("home");
    setChangingPassword(false);
    setSession({ authenticated: false, configured: true });
  }

  async function logout() {
    setBusy(true);
    setError("");
=======
  const endSession = (message?: string) => {
    setNotice(message || "");
    setSection("hub");
    setSession({ authenticated: false, configured: true });
  };

  const logoutFromHub = async () => {
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
    try {
      await api("/api/admin/logout", { method: "POST" });
      endSession();
    } catch {
      setError("Não foi possível sair. Tente novamente.");
<<<<<<< HEAD
    } finally {
      setBusy(false);
    }
  }

  if (session?.authenticated) {
    const goHome = () => setSection("home");
    if (section === "visits") {
      return <VirtualVisitsPage administrative onBackToAdmin={goHome} onSessionEnd={endSession} />;
    }
    if (section === "stories") return <StoryManager key="stories" onClose={goHome} />;
    if (section === "culture") return <StoryManager key="culture" culturalWeeks onClose={goHome} />;

    return (
      <main className="min-h-screen bg-neutral-950 px-5 py-8 text-white sm:px-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <nav aria-label="Conta administrativa" className="mb-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <a href="/" className="mr-auto inline-flex items-center gap-2 underline underline-offset-4 transition-colors hover:text-red-300"><ArrowLeft size={16} aria-hidden="true" /> Voltar ao site</a>
            <button disabled={busy} onClick={() => setChangingPassword(true)} className="underline underline-offset-4 transition-colors enabled:hover:text-red-300 enabled:cursor-pointer disabled:opacity-50">Alterar senha</button>
            <button disabled={busy} onClick={logout} className="underline underline-offset-4 transition-colors enabled:hover:text-red-300 enabled:cursor-pointer disabled:opacity-50">{busy ? "Saindo…" : "Sair"}</button>
          </nav>
          {error && <p role="alert" className="mb-4 text-red-300">{error}</p>}
          <h1 className="mb-7 text-4xl font-semibold sm:text-5xl">Painel administrativo</h1>
          <div className="grid gap-4 sm:grid-cols-2">
            <button onClick={() => setSection("culture")} className="rounded-lg border border-white/15 bg-neutral-900 p-6 text-left cursor-pointer transition-colors hover:border-red-400/70 hover:bg-neutral-800 active:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-4">
              <Images aria-hidden="true" className="mb-4 text-red-300"/>
              <span className="font-display block text-2xl font-semibold">Memórias da Escola</span>
              <span className="mt-2 block text-neutral-300">Gerenciar fotos, vídeos e áudios dos eventos da escola por ano.</span>
            </button>
            <button onClick={() => setSection("visits")} className="rounded-lg border border-white/15 bg-neutral-900 p-6 text-left cursor-pointer transition-colors hover:border-red-400/70 hover:bg-neutral-800 active:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-4">
              <MapPinned aria-hidden="true" className="mb-4 text-red-300" />
              <span className="font-display block text-2xl font-semibold">Visitas virtuais</span>
              <span className="mt-2 block text-neutral-300">Editar a planta, os ambientes e os pontos da visita.</span>
            </button>
            <button onClick={() => setSection("stories")} className="rounded-lg border border-white/15 bg-neutral-900 p-6 text-left cursor-pointer transition-colors hover:border-red-400/70 hover:bg-neutral-800 active:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-4">
              <BookOpen aria-hidden="true" className="mb-4 text-red-300" />
              <span className="font-display block text-2xl font-semibold">Histórias contadas</span>
              <span className="mt-2 block text-neutral-300">Publicar fotos, vídeos e áudios e gerenciar o armazenamento.</span>
            </button>
          </div>
          {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)}
            onChanged={() => endSession("Senha alterada. Entre novamente com a nova senha.")} />}
=======
    }
  };

  if (session?.authenticated) {
    if (section === "home") {
      return (
        <HomeEditorPage
          onBackToAdmin={() => setSection("hub")}
          onSessionEnd={endSession}
        />
      );
    }

    if (section === "tour") {
      return (
        <VirtualVisitsPage
          administrative
          onBackToAdmin={() => setSection("hub")}
          onSessionEnd={endSession}
        />
      );
    }

    return (
      <main className="min-h-screen bg-[#101812] text-white flex items-center justify-center px-4 py-12">
        {changingPassword && (
          <ChangePasswordModal
            onClose={() => setChangingPassword(false)}
            onChanged={() => {
              setChangingPassword(false);
              endSession("Senha alterada. Entre novamente com a nova senha.");
            }}
          />
        )}

        <div className="w-full max-w-2xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <a
              href="/"
              className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"
            >
              <ArrowLeft size={16} /> Voltar ao site
            </a>

            <div className="flex items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => setChangingPassword(true)}
                className="inline-flex items-center gap-1.5 text-white/80 hover:text-white cursor-pointer"
              >
                <KeyRound size={15} /> Alterar senha
              </button>
              <button
                type="button"
                onClick={logoutFromHub}
                className="inline-flex items-center gap-1.5 text-white/80 hover:text-white cursor-pointer"
              >
                <LogOut size={15} /> Sair
              </button>
            </div>
          </div>

          <p className="text-xs tracking-widest uppercase text-white/50 mb-2">
            Memórias da Escola Indígena
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Painel administrativo
          </h1>
          <p className="text-sm text-white/65 mb-8">
            Escolha qual área do site você deseja editar.
          </p>

          {error && (
            <p role="alert" className="mb-4 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <button
              type="button"
              onClick={() => setSection("home")}
              className="group text-left rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25 p-6 transition-all cursor-pointer"
            >
              <div className="inline-flex rounded-xl bg-[#8B0000] p-3 mb-4">
                <LayoutTemplate size={24} />
              </div>
              <h2 className="text-lg font-bold">Editor da Home</h2>
              <p className="text-sm text-white/65 mt-2">
                Edite títulos, textos, imagens e seções da página inicial
                visualmente com o Puck.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSection("tour")}
              className="group text-left rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25 p-6 transition-all cursor-pointer"
            >
              <div className="inline-flex rounded-xl bg-[#8B0000] p-3 mb-4">
                <MapPinned size={24} />
              </div>
              <h2 className="text-lg font-bold">Editor de Planta 360°</h2>
              <p className="text-sm text-white/65 mt-2">
                Gerencie paredes, pontos panorâmicos e obras na visita virtual.
              </p>
            </button>
          </div>
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#101812] text-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-8"
        >
          <ArrowLeft size={16} /> Voltar ao site
        </a>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-9 shadow-2xl">
          <div className="inline-flex rounded-xl bg-[#8B0000] p-3 mb-6">
            <LockKeyhole size={24} />
          </div>
          <p className="text-xs tracking-widest uppercase text-white/50 mb-2">
            Memórias da Escola Indígena
          </p>
          <h1 className="text-2xl font-bold">Painel administrativo</h1>
          <p className="text-sm text-white/65 mt-3 mb-6">
<<<<<<< HEAD
            Entre para gerenciar as histórias do acervo e a visita virtual.
=======
            Entre para gerenciar a página inicial e os pontos da visita virtual.
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
          </p>
          {!session ? (
            <div role={error ? "alert" : "status"} aria-busy={!error} className="text-sm text-white/70">
              {!error && <LoaderCircle size={16} className="mr-2 inline animate-spin" aria-hidden="true" />}
              {error || "Verificando acesso…"}
              {error && (
                <button onClick={checkSession} className="block underline mt-3 transition-colors hover:text-red-300">
                  Tentar novamente
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={login} className="space-y-5">
              {!session.configured && (
                <p role="alert" className="text-sm text-amber-200">
                  O acesso administrativo ainda não está disponível. Contate o
                  responsável pelo site.
                </p>
              )}
              {notice && (
                <p role="status" className="text-sm text-green-200">
                  {notice}
                </p>
              )}
              <div>
                <label htmlFor="admin-username" className="block text-sm mb-2">
                  Usuário
                </label>
                <input
                  id="admin-username"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-3 py-3 outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-sm mb-2">
                  Senha
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-black/25 px-3 py-3 outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-300">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy || !session.configured}
                className="w-full flex justify-center items-center gap-2 rounded-lg bg-[#8B0000] enabled:hover:bg-[#a30000] px-4 py-3 font-semibold disabled:opacity-50"
              >
                <MapPinned size={18} />
                {busy ? "Entrando…" : "Entrar no painel"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
