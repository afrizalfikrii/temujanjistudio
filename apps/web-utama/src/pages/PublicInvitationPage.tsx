import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import type { TemplateId } from "@temu-janji/shared";
import type { AureliaDemoData } from "@invitations/data/demos/aurelia";
import type { EloraDemoData } from "@invitations/data/demos/elora";
import type { ModernClassicDemoData } from "@invitations/data/demos/modern-classic";
import type { RoselleDemoData } from "@invitations/data/demos/roselle";
import type { SekarDemoData } from "@invitations/data/demos/sekar";
import type { VelouraDemoData } from "@invitations/data/demos/veloura";
import {
  adaptAureliaInvitation,
  adaptEloraInvitation,
  adaptModernClassicInvitationFromBase,
  adaptRoselleInvitation,
  adaptSekarInvitation,
  adaptVelouraInvitation,
  type AnyAdaptedThemeData,
} from "@invitations/lib/adapters/allThemeAdapters";
import {
  fetchPublicInvitation,
  submitPublicRsvp,
  submitPublicWish,
  type PublicInvitationPayload,
} from "@invitations/lib/publicInvitation";
import "@invitations/index.css";
import {
  PUBLIC_SITE_ORIGIN,
  validateInvitationSlug,
  type TemplateSlug,
} from "../types/order";
import { NotFoundPage } from "./NotFoundPage";

const AureliaTheme = lazy(() => import("@invitations/themes/aurelia/AureliaTheme"));
const EloraTheme = lazy(() => import("@invitations/themes/elora/EloraTheme"));
const ModernClassicTheme = lazy(
  () => import("@invitations/themes/modern-classic/ModernClassicTheme"),
);
const RoselleTheme = lazy(() => import("@invitations/themes/roselle/RoselleTheme"));
const SekarTheme = lazy(() => import("@invitations/themes/sekar/SekarTheme"));
const VelouraTheme = lazy(() => import("@invitations/themes/veloura/VelouraTheme"));

const TEMPLATE_SLUG_TO_ID: Record<TemplateSlug, TemplateId> = {
  classique: "modern-classic",
  prestige: "aurelia",
  verdant: "elora",
  tendre: "roselle",
  monograph: "veloura",
  pusaka: "sekar",
};

function adaptByThemeId(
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

function upsertMetaTag(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonicalLink(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function InvitationLoadingScreen() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#f8f6f1] px-6 py-14 text-[#28231f]"
    >
      <div className="max-w-sm border border-[#c8b28d]/60 bg-[#f1ede5]/75 px-8 py-9 text-center">
        <p className="font-['Italiana',serif] text-3xl text-[#28231f]">
          temu janji.
        </p>
        <div className="mx-auto my-4 h-px w-10 bg-[#c8b28d]" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e8175]">
          Membuka Undangan...
        </p>
      </div>
    </main>
  );
}

type LoadState =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      templateSlug: TemplateSlug;
      themeId: TemplateId;
      invitationSlug: string;
      data: AnyAdaptedThemeData;
      coverImageUrl: string | null;
    };

export function PublicInvitationPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const normalizedSlug = useMemo(() => slug.trim().toLowerCase(), [slug]);
  const slugValidation = useMemo(
    () => validateInvitationSlug(normalizedSlug),
    [normalizedSlug],
  );

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!slugValidation.valid) {
      setState({ status: "not_found" });
      return;
    }

    const controller = new AbortController();
    setState({ status: "loading" });

    void (async () => {
      try {
        const result = await fetchPublicInvitation(
          null,
          normalizedSlug,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        if (result.status === "not_found") {
          setState({ status: "not_found" });
          return;
        }
        if (result.status === "error") {
          setState({ status: "error", message: result.message });
          return;
        }

        const tplSlug = result.data.template_slug as TemplateSlug;
        const themeId = TEMPLATE_SLUG_TO_ID[tplSlug];
        if (!themeId) {
          setState({ status: "not_found" });
          return;
        }

        const adapted = adaptByThemeId(themeId, result.data);
        const coverPhoto =
          result.data.gallery.find((g) => g.is_cover) ??
          result.data.gallery[0] ??
          null;

        setState({
          status: "ready",
          templateSlug: tplSlug,
          themeId,
          invitationSlug: result.data.invitation_slug,
          data: adapted,
          coverImageUrl: coverPhoto?.url ?? null,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({
          status: "error",
          message: "Gagal memuat undangan. Silakan coba beberapa saat lagi.",
        });
      }
    })();

    return () => controller.abort();
  }, [normalizedSlug, slugValidation.valid, reloadTick]);

  useEffect(() => {
    if (state.status !== "ready") return;
    const coupleTitle = `${state.data.bride.shortName} & ${state.data.groom.shortName}`;
    const pageTitle = `The Wedding of ${coupleTitle} | Temu Janji Studio`;
    const description = `Undangan pernikahan digital ${coupleTitle} — ${state.data.city}.`;
    const canonicalUrl = `${PUBLIC_SITE_ORIGIN}/${state.invitationSlug}`;

    document.title = pageTitle;
    upsertMetaTag("name", "description", description);
    upsertMetaTag("property", "og:title", pageTitle);
    upsertMetaTag("property", "og:description", description);
    upsertMetaTag("property", "og:url", canonicalUrl);
    if (state.coverImageUrl) {
      upsertMetaTag("property", "og:image", state.coverImageUrl);
    }
    upsertCanonicalLink(canonicalUrl);
  }, [state]);

  if (!slugValidation.valid || state.status === "not_found") {
    return <NotFoundPage />;
  }

  if (state.status === "loading") {
    return <InvitationLoadingScreen />;
  }

  if (state.status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f6f1] px-6 py-12 text-center text-[#28231f]">
        <div className="max-w-md border border-[#c8b28d]/70 bg-[#f1ede5]/75 p-8">
          <p className="font-['Italiana',serif] text-3xl">temu janji.</p>
          <p className="mt-4 text-sm text-[#5c5249]">{state.message}</p>
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="button button-dark mt-6 min-h-[44px] cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </main>
    );
  }

  const submitProps = {
    onSubmitRsvp: async (payload: {
      guestName: string;
      attendance: "attending" | "not_attending";
      guestCount: number;
    }) => {
      await submitPublicRsvp({
        template: state.templateSlug,
        slug: state.invitationSlug,
        ...payload,
      });
    },
    onSubmitWish: async (payload: { guestName: string; message: string }) =>
      submitPublicWish({
        template: state.templateSlug,
        slug: state.invitationSlug,
        ...payload,
      }),
  };

  const renderTheme = () => {
    switch (state.themeId) {
      case "modern-classic":
        return (
          <ModernClassicTheme
            data={state.data as ModernClassicDemoData}
            {...submitProps}
          />
        );
      case "aurelia":
        return (
          <AureliaTheme
            data={state.data as AureliaDemoData}
            {...submitProps}
          />
        );
      case "elora":
        return (
          <EloraTheme data={state.data as EloraDemoData} {...submitProps} />
        );
      case "roselle":
        return (
          <RoselleTheme
            data={state.data as RoselleDemoData}
            {...submitProps}
          />
        );
      case "veloura":
        return (
          <VelouraTheme
            data={state.data as VelouraDemoData}
            {...submitProps}
          />
        );
      case "sekar":
        return (
          <SekarTheme data={state.data as SekarDemoData} {...submitProps} />
        );
    }
  };

  return <Suspense fallback={<InvitationLoadingScreen />}>{renderTheme()}</Suspense>;
}
