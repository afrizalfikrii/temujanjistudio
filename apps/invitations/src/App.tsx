import { Suspense, lazy, useEffect, useState } from "react";
import type { TemplateId } from "@temu-janji/shared";
import { aureliaDemo, type AureliaDemoData } from "./data/demos/aurelia";
import { eloraDemo, type EloraDemoData } from "./data/demos/elora";
import {
  modernClassicDemo,
  type ModernClassicDemoData,
} from "./data/demos/modern-classic";
import { roselleDemo, type RoselleDemoData } from "./data/demos/roselle";
import { sekarDemo, type SekarDemoData } from "./data/demos/sekar";
import { velouraDemo, type VelouraDemoData } from "./data/demos/veloura";
import {
  adaptAureliaInvitation,
  adaptEloraInvitation,
  adaptModernClassicInvitationFromBase,
  adaptRoselleInvitation,
  adaptSekarInvitation,
  adaptVelouraInvitation,
  type AnyAdaptedThemeData,
} from "./lib/adapters/allThemeAdapters";
import {
  fetchPublicInvitation,
  submitPublicRsvp,
  submitPublicWish,
  type PublicInvitationPayload,
} from "./lib/publicInvitation";

const AureliaTheme = lazy(() => import("./themes/aurelia/AureliaTheme"));
const EloraTheme = lazy(() => import("./themes/elora/EloraTheme"));
const ModernClassicTheme = lazy(() => import("./themes/modern-classic/ModernClassicTheme"));
const RoselleTheme = lazy(() => import("./themes/roselle/RoselleTheme"));
const SekarTheme = lazy(() => import("./themes/sekar/SekarTheme"));
const VelouraTheme = lazy(() => import("./themes/veloura/VelouraTheme"));

type PublicThemeSlug =
  | "classique"
  | "prestige"
  | "verdant"
  | "tendre"
  | "monograph"
  | "pusaka";

interface ThemeRouteMeta {
  id: TemplateId;
  publicSlug: PublicThemeSlug;
  name: string;
  style: string;
  demoPath: `/${PublicThemeSlug}`;
  title: string;
  description: string;
}

const THEME_CATALOG: ThemeRouteMeta[] = [
  {
    id: "modern-classic",
    publicSlug: "classique",
    name: "CLASSIQUE",
    style: "Modern Classic",
    demoPath: "/classique",
    title: `${modernClassicDemo.bride.shortName} & ${modernClassicDemo.groom.shortName} — CLASSIQUE | Temu Janji Studio`,
    description: "Demo undangan digital tema CLASSIQUE (Modern Classic) oleh Temu Janji Studio.",
  },
  {
    id: "aurelia",
    publicSlug: "prestige",
    name: "PRESTIGE",
    style: "Luxury Classic",
    demoPath: "/prestige",
    title: `${aureliaDemo.groom.shortName} & ${aureliaDemo.bride.shortName} — PRESTIGE | Temu Janji Studio`,
    description: "Demo undangan digital tema PRESTIGE (Luxury Classic) oleh Temu Janji Studio.",
  },
  {
    id: "elora",
    publicSlug: "verdant",
    name: "VERDANT",
    style: "Botanical Minimalist",
    demoPath: "/verdant",
    title: `${eloraDemo.groom.shortName} & ${eloraDemo.bride.shortName} — VERDANT | Temu Janji Studio`,
    description: "Demo undangan digital tema VERDANT (Botanical Minimalist) oleh Temu Janji Studio.",
  },
  {
    id: "roselle",
    publicSlug: "tendre",
    name: "TENDRE",
    style: "Korean Romance",
    demoPath: "/tendre",
    title: `${roselleDemo.groom.shortName} & ${roselleDemo.bride.shortName} — TENDRE | Temu Janji Studio`,
    description: "Demo undangan digital tema TENDRE (Korean Romance) oleh Temu Janji Studio.",
  },
  {
    id: "veloura",
    publicSlug: "monograph",
    name: "MONOGRAPH",
    style: "Modern Editorial",
    demoPath: "/monograph",
    title: `${velouraDemo.groom.shortName} & ${velouraDemo.bride.shortName} — MONOGRAPH | Temu Janji Studio`,
    description: "Demo undangan digital tema MONOGRAPH (Modern Editorial) oleh Temu Janji Studio.",
  },
  {
    id: "sekar",
    publicSlug: "pusaka",
    name: "PUSAKA",
    style: "Contemporary Javanese",
    demoPath: "/pusaka",
    title: `${sekarDemo.bride.shortName} & ${sekarDemo.groom.shortName} — PUSAKA | Temu Janji Studio`,
    description: "Demo undangan digital tema PUSAKA (Contemporary Javanese) oleh Temu Janji Studio.",
  },
];

const PUBLIC_SLUG_MAP: Record<PublicThemeSlug, ThemeRouteMeta> = {
  classique: THEME_CATALOG[0],
  prestige: THEME_CATALOG[1],
  verdant: THEME_CATALOG[2],
  tendre: THEME_CATALOG[3],
  monograph: THEME_CATALOG[4],
  pusaka: THEME_CATALOG[5],
};

const LEGACY_TO_PUBLIC: Record<TemplateId, PublicThemeSlug> = {
  "modern-classic": "classique",
  aurelia: "prestige",
  elora: "verdant",
  roselle: "tendre",
  veloura: "monograph",
  sekar: "pusaka",
};

interface ResolvedDemoRoute {
  activeMeta: ThemeRouteMeta | null;
  invitationSlug: string | null;
  redirectUrl: string | null;
  externalRedirectUrl: string | null;
}

function getCanonicalShortOrigin(): string {
  const configured = import.meta.env.VITE_WEB_UTAMA_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "https://temujanjistudio.vercel.app";
}

function isPublicSlug(value: string): value is PublicThemeSlug {
  return value in PUBLIC_SLUG_MAP;
}

function isLegacyId(value: string): value is TemplateId {
  return value in LEGACY_TO_PUBLIC;
}

function resolveDemoRoute(): ResolvedDemoRoute {
  const params = new URLSearchParams(window.location.search);
  const queryDemo = params.get("demo")?.toLowerCase().trim();
  const trimmedPath = window.location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  const segments = trimmedPath ? trimmedPath.split("/").filter(Boolean) : [];

  if (queryDemo && segments.length === 0) {
    if (isPublicSlug(queryDemo)) {
      return {
        activeMeta: PUBLIC_SLUG_MAP[queryDemo],
        invitationSlug: null,
        redirectUrl: null,
        externalRedirectUrl: null,
      };
    }
    if (isLegacyId(queryDemo)) {
      const targetSlug = LEGACY_TO_PUBLIC[queryDemo];
      params.set("demo", targetSlug);
      return {
        activeMeta: PUBLIC_SLUG_MAP[targetSlug],
        invitationSlug: null,
        redirectUrl: `${window.location.pathname}?${params.toString()}${window.location.hash}`,
        externalRedirectUrl: null,
      };
    }
  }

  if (segments.length === 1) {
    const [singlePart] = segments;
    if (isPublicSlug(singlePart)) {
      return {
        activeMeta: PUBLIC_SLUG_MAP[singlePart],
        invitationSlug: null,
        redirectUrl: null,
        externalRedirectUrl: null,
      };
    }
    if (isLegacyId(singlePart)) {
      const targetSlug = LEGACY_TO_PUBLIC[singlePart];
      return {
        activeMeta: PUBLIC_SLUG_MAP[targetSlug],
        invitationSlug: null,
        redirectUrl: `/${targetSlug}${window.location.search}${window.location.hash}`,
        externalRedirectUrl: null,
      };
    }
    // Short slug undangan langsung (misal /andi-sinta) -> muat tanpa nama tema
    return {
      activeMeta: null,
      invitationSlug: singlePart,
      redirectUrl: null,
      externalRedirectUrl: null,
    };
  }

  if (segments.length === 2) {
    const [themePart, invitationSlug] = segments;
    if (isPublicSlug(themePart) || isLegacyId(themePart)) {
      return {
        activeMeta: null,
        invitationSlug,
        redirectUrl: null,
        externalRedirectUrl: `${getCanonicalShortOrigin()}/${invitationSlug}${window.location.search}${window.location.hash}`,
      };
    }
  }

  return {
    activeMeta: null,
    invitationSlug: null,
    redirectUrl: null,
    externalRedirectUrl: null,
  };
}

function upsertHeadLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function upsertMetaTag(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

type PublicLoadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; meta: ThemeRouteMeta; data: AnyAdaptedThemeData }
  | { status: "not_found" }
  | { status: "error"; message: string };

function adaptInvitationByTheme(
  themeId: TemplateId,
  payload: PublicInvitationPayload,
): AnyAdaptedThemeData {
  switch (themeId) {
    case "modern-classic":
      return adaptModernClassicInvitationFromBase(payload);
    case "aurelia":
      return adaptAureliaInvitation(payload);
    case "elora":
      return adaptEloraInvitation(payload);
    case "roselle":
      return adaptRoselleInvitation(payload);
    case "veloura":
      return adaptVelouraInvitation(payload);
    case "sekar":
      return adaptSekarInvitation(payload);
  }
}

function PublicInvitationLoadingScreen({ themeLabel }: { themeLabel?: string }) {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#f8f6f1] px-6 py-14 text-[#28231f]"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[#e9e0d5]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border border-transparent border-t-[#c8b28d]"
            style={{ animationDuration: "1.8s" }}
          />
          <span
            className="text-2xl italic tracking-tight text-[#40362f]"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            tj.
          </span>
        </div>

        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8e8175]">
          {themeLabel ? `${themeLabel} · ` : ""}Temu Janji Studio
        </p>
        <p
          className="mt-2 text-2xl text-[#28231f]"
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          Menyiapkan Undangan...
        </p>
        <div className="mt-5 h-[1px] w-28 overflow-hidden bg-[#e9e0d5]">
          <div className="h-full w-1/2 animate-pulse bg-[#c8b28d]" />
        </div>
      </div>
    </main>
  );
}

function PublicInvitationStatusScreen({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-14 text-[#28231f]">
      <div className="max-w-md border border-[#d9d2c8] bg-white p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
          Temu Janji Studio
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5c5249]">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex items-center rounded border border-[#40362f] px-4 py-2 text-xs font-medium text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1]"
          >
            Coba Lagi
          </button>
        )}
      </div>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState<ResolvedDemoRoute>(() => resolveDemoRoute());
  const [publicState, setPublicState] = useState<PublicLoadState>({ status: "idle" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveDemoRoute());
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    if (route.externalRedirectUrl) {
      window.location.replace(route.externalRedirectUrl);
      return;
    }

    if (route.redirectUrl) {
      window.history.replaceState({}, "", route.redirectUrl);
    }

    const activeMeta =
      publicState.status === "ready" ? publicState.meta : route.activeMeta;
    const isDynamic = Boolean(route.invitationSlug);
    const canonicalPath = isDynamic
      ? `/${route.invitationSlug}`
      : activeMeta
        ? activeMeta.demoPath
        : "/";
    const canonicalUrl = isDynamic
      ? `${getCanonicalShortOrigin()}${canonicalPath}`
      : `${window.location.origin}${canonicalPath}`;

    if (activeMeta && !isDynamic) {
      document.title = activeMeta.title;
      upsertMetaTag("description", activeMeta.description);
    } else if (isDynamic && publicState.status === "ready") {
      const coupleTitle = `${publicState.data.bride.shortName} & ${publicState.data.groom.shortName}`;
      document.title = `${coupleTitle} — ${activeMeta?.name ?? "CLASSIQUE"} | Temu Janji Studio`;
      upsertMetaTag(
        "description",
        `Undangan pernikahan digital ${coupleTitle} — Temu Janji Studio.`,
      );
    } else if (isDynamic) {
      document.title = "Undangan Pernikahan | Temu Janji Studio";
      upsertMetaTag("description", "Undangan pernikahan digital Temu Janji Studio.");
    } else {
      document.title = "Temu Janji Studio — Aplikasi Undangan Digital";
      upsertMetaTag(
        "description",
        "Galeri demo undangan digital Temu Janji Studio — The Timeless Archive: CLASSIQUE, PRESTIGE, VERDANT, TENDRE, MONOGRAPH, dan PUSAKA.",
      );
    }
    upsertHeadLink("canonical", canonicalUrl);
  }, [route, publicState]);

  useEffect(() => {
    const invitationSlug = route.invitationSlug;

    if (route.externalRedirectUrl || !invitationSlug) {
      setPublicState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    setPublicState({ status: "loading" });

    void (async () => {
      try {
        const result = await fetchPublicInvitation(
          route.activeMeta?.publicSlug ?? null,
          invitationSlug,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        if (result.status === "ok") {
          const resolvedSlug = result.data.template_slug as PublicThemeSlug;
          const resolvedMeta = PUBLIC_SLUG_MAP[resolvedSlug] ?? route.activeMeta;
          if (!resolvedMeta) {
            setPublicState({ status: "not_found" });
            return;
          }
          setPublicState({
            status: "ready",
            meta: resolvedMeta,
            data: adaptInvitationByTheme(resolvedMeta.id, result.data),
          });
        } else if (result.status === "not_found") {
          setPublicState({ status: "not_found" });
        } else {
          setPublicState({ status: "error", message: result.message });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setPublicState({
          status: "error",
          message: "Gagal memuat undangan. Silakan coba kembali.",
        });
      }
    })();

    return () => controller.abort();
  }, [route.activeMeta, route.invitationSlug, reloadTick]);

  const navigateTo = (path: string) => {
    window.history.pushState({}, "", path);
    setRoute(resolveDemoRoute());
    window.scrollTo(0, 0);
  };

  const activeSlug = route.activeMeta?.id ?? null;

  if (route.invitationSlug) {
    if (publicState.status === "loading" || publicState.status === "idle") {
      return <PublicInvitationLoadingScreen themeLabel={route.activeMeta?.name} />;
    }

    if (publicState.status === "not_found") {
      return (
        <PublicInvitationStatusScreen
          title="Undangan Tidak Ditemukan"
          message="Tautan undangan tidak tersedia, sudah tidak aktif, atau belum diterbitkan."
        />
      );
    }

    if (publicState.status === "error") {
      return (
        <PublicInvitationStatusScreen
          title="Terjadi Kendala"
          message={publicState.message}
          onRetry={() => setReloadTick((n) => n + 1)}
        />
      );
    }

    const resolvedMeta = publicState.meta;

    const submitProps = {
      onSubmitRsvp: async (payload: {
        guestName: string;
        attendance: "attending" | "not_attending";
        guestCount: number;
      }) => {
        await submitPublicRsvp({
          template: resolvedMeta.publicSlug,
          slug: route.invitationSlug!,
          ...payload,
        });
      },
      onSubmitWish: async (payload: { guestName: string; message: string }) =>
        submitPublicWish({
          template: resolvedMeta.publicSlug,
          slug: route.invitationSlug!,
          ...payload,
        }),
    };

    const renderDynamicTheme = () => {
      switch (resolvedMeta.id) {
        case "modern-classic":
          return (
            <ModernClassicTheme
              data={publicState.data as ModernClassicDemoData}
              {...submitProps}
            />
          );
        case "aurelia":
          return (
            <AureliaTheme
              data={publicState.data as AureliaDemoData}
              {...submitProps}
            />
          );
        case "elora":
          return (
            <EloraTheme
              data={publicState.data as EloraDemoData}
              {...submitProps}
            />
          );
        case "roselle":
          return (
            <RoselleTheme
              data={publicState.data as RoselleDemoData}
              {...submitProps}
            />
          );
        case "veloura":
          return (
            <VelouraTheme
              data={publicState.data as VelouraDemoData}
              {...submitProps}
            />
          );
        case "sekar":
          return (
            <SekarTheme
              data={publicState.data as SekarDemoData}
              {...submitProps}
            />
          );
      }
    };

    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel={resolvedMeta.name} />}>
        {renderDynamicTheme()}
      </Suspense>
    );
  }

  if (activeSlug === "modern-classic") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="CLASSIQUE" />}>
        <ModernClassicTheme data={modernClassicDemo} />
      </Suspense>
    );
  }

  if (activeSlug === "aurelia") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="PRESTIGE" />}>
        <AureliaTheme data={aureliaDemo} />
      </Suspense>
    );
  }

  if (activeSlug === "elora") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="VERDANT" />}>
        <EloraTheme data={eloraDemo} />
      </Suspense>
    );
  }

  if (activeSlug === "roselle") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="TENDRE" />}>
        <RoselleTheme data={roselleDemo} />
      </Suspense>
    );
  }

  if (activeSlug === "veloura") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="MONOGRAPH" />}>
        <VelouraTheme data={velouraDemo} />
      </Suspense>
    );
  }

  if (activeSlug === "sekar") {
    return (
      <Suspense fallback={<PublicInvitationLoadingScreen themeLabel="PUSAKA" />}>
        <SekarTheme data={sekarDemo} />
      </Suspense>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-6 py-14 text-[#28231f]">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8e8175]">
          Temu Janji Studio · The Timeless Archive
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Aplikasi Undangan Digital Terpadu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5c5249]">
          Rute publik yang tersedia:{" "}
          {THEME_CATALOG.map((template, index) => (
            <span key={template.id}>
              {index > 0 && (index === THEME_CATALOG.length - 1 ? ", dan " : ", ")}
              <code className="rounded bg-[#e9e0d5] px-1.5 py-0.5">{template.demoPath}</code>
            </span>
          ))}
          .
        </p>

        <section className="mt-8 rounded-lg border border-[#d9d2c8] bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold">
            Daftar Koleksi ({THEME_CATALOG.length})
          </h2>
          <ul className="mt-4 divide-y divide-[#eee8de]">
            {THEME_CATALOG.map((template) => (
              <li
                key={template.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <span className="font-medium">{template.name}</span>{" "}
                  <span className="text-xs text-[#8e8175]">— {template.style}</span>
                </div>
                <a
                  href={template.demoPath}
                  onClick={(event) => {
                    event.preventDefault();
                    navigateTo(template.demoPath);
                  }}
                  className="inline-flex w-fit items-center rounded border border-[#40362f] px-3 py-1.5 text-xs font-medium text-[#40362f] transition hover:bg-[#40362f] hover:text-[#f8f6f1]"
                >
                  Buka Demo {template.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
