import { aureliaDemo, type AureliaDemoData } from "../../data/demos/aurelia";
import { eloraDemo, type EloraDemoData } from "../../data/demos/elora";
import {
  modernClassicDemo,
  type ModernClassicDemoData,
} from "../../data/demos/modern-classic";
import { roselleDemo, type RoselleDemoData } from "../../data/demos/roselle";
import { sekarDemo, type SekarDemoData } from "../../data/demos/sekar";
import { velouraDemo, type VelouraDemoData } from "../../data/demos/veloura";
import type { PublicInvitationPayload } from "../publicInvitation";
import { buildBaseInvitationData } from "./invitationBaseAdapter";

export type AnyAdaptedThemeData =
  | ModernClassicDemoData
  | AureliaDemoData
  | EloraDemoData
  | RoselleDemoData
  | VelouraDemoData
  | SekarDemoData;

export function adaptAureliaInvitation(
  payload: PublicInvitationPayload,
): AureliaDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    aureliaDemo,
    aureliaDemo.closingMessage,
  );

  return {
    ...aureliaDemo,
    ...baseData,
    heroDayName: formatted.heroDayName,
    heroDateDisplay: formatted.fullMonthDateLabel || aureliaDemo.heroDateDisplay,
    heroImageUrl: formatted.coverPhotoUrl ?? aureliaDemo.heroImageUrl,
    heroImageAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    navMonogram: `${formatted.groomInitial} & ${formatted.brideInitial}`,
    monogramLeft: formatted.groomInitial,
    monogramRight: formatted.brideInitial,
    countdownDateLabel: `${formatted.fullMonthDateLabel} · ${formatted.city}`,
    closingImageUrl: formatted.thirdPhotoUrl ?? aureliaDemo.heroImageUrl,
    closingMessage: formatted.closingText,
    footerLabel: `${formatted.groomShort} & ${formatted.brideShort} · Temu Janji Studio`,
  };
}

export function adaptEloraInvitation(
  payload: PublicInvitationPayload,
): EloraDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    eloraDemo,
    eloraDemo.closingMessage,
  );

  return {
    ...eloraDemo,
    ...baseData,
    heroDateText: formatted.fullMonthDateLabel || eloraDemo.heroDateText,
    heroImageUrl: formatted.coverPhotoUrl ?? eloraDemo.heroImageUrl,
    heroImageAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    heroDateParts: [formatted.dayNum, formatted.monthNum, formatted.yearShort],
    verticalNote: `${formatted.city.toUpperCase()} · ${formatted.yearFull}`,
    countdownImageUrl: formatted.secondaryPhotoUrl ?? eloraDemo.countdownImageUrl,
    countdownImageAlt: `${formatted.brideShort} dan ${formatted.groomShort}`,
    closingMessage: formatted.closingText,
    closingDateDisplay: formatted.openingDateNumeric,
    closingImageUrl: formatted.thirdPhotoUrl ?? eloraDemo.closingImageUrl,
    closingImageAlt: `${formatted.brideShort} dan ${formatted.groomShort}`,
    footerMonogram: `${formatted.groomInitial} / ${formatted.brideInitial}`,
    footerText: `Temu Janji Studio · ${formatted.city}`,
  };
}

export function adaptRoselleInvitation(
  payload: PublicInvitationPayload,
): RoselleDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    roselleDemo,
    roselleDemo.closingMessage,
  );

  return {
    ...roselleDemo,
    ...baseData,
    heroMark: `${formatted.groomInitial} · ${formatted.brideInitial}`,
    heroDateText: formatted.fullMonthDateLabel || roselleDemo.heroDateText,
    heroImageUrl: formatted.coverPhotoUrl ?? roselleDemo.heroImageUrl,
    heroImageAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    introDayNumber: formatted.dayNum,
    introMonthYear: formatted.monthYearLabel || roselleDemo.introMonthYear,
    storyFinaleLocationDate: `${formatted.city} · ${formatted.fullMonthDateLabel}`,
    storyFinaleQuote: `“${formatted.quoteText}”`,
    galleryQuoteLine1: `“${formatted.quoteText}”`,
    galleryQuoteLine2: "",
    closingImageUrl: formatted.thirdPhotoUrl ?? roselleDemo.heroImageUrl,
    closingMessage: formatted.closingText,
    closingDateDisplay: formatted.openingDateNumeric,
    footerLabel: `${formatted.groomShort} & ${formatted.brideShort} · Temu Janji Studio`,
  };
}

export function adaptVelouraInvitation(
  payload: PublicInvitationPayload,
): VelouraDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    velouraDemo,
    velouraDemo.closingMessage,
  );

  return {
    ...velouraDemo,
    ...baseData,
    heroImageUrl: formatted.coverPhotoUrl ?? velouraDemo.heroImageUrl,
    heroImageAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    heroDayName: formatted.heroDayName,
    heroDateDisplay: formatted.openingDateNumeric,
    storyImageUrl: formatted.secondaryPhotoUrl ?? velouraDemo.storyImageUrl,
    storyImageAlt: `Kisah ${formatted.brideShort} dan ${formatted.groomShort}`,
    detailsDateLabel: formatted.fullMonthDateLabel || velouraDemo.detailsDateLabel,
    galleryQuote: `“${formatted.quoteText}”`,
    closingTopQuote: `“${formatted.quoteText}”`,
    closingDateDisplay: formatted.openingDateNumeric,
    closingMessage: formatted.closingText,
    closingImageUrl: formatted.thirdPhotoUrl ?? velouraDemo.closingImageUrl,
    closingImageAlt: `${formatted.brideShort} dan ${formatted.groomShort}`,
  };
}

export function adaptSekarInvitation(
  payload: PublicInvitationPayload,
): SekarDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    sekarDemo,
    sekarDemo.closingMessage,
  );

  return {
    ...sekarDemo,
    ...baseData,
    monogram: `${formatted.brideInitial} · ${formatted.groomInitial}`,
    heroDateDisplay: formatted.fullMonthDateLabel || sekarDemo.heroDateDisplay,
    heroLocationBadge: formatted.city,
    heroImageUrl: formatted.coverPhotoUrl ?? sekarDemo.heroImageUrl,
    heroImageAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    storyFeaturedImageUrl:
      formatted.secondaryPhotoUrl ?? sekarDemo.storyFeaturedImageUrl,
    storyFeaturedImageAlt: `Kisah ${formatted.brideShort} dan ${formatted.groomShort}`,
    introGreeting: formatted.introGreeting ?? sekarDemo.introGreeting,
    introQuoteTranslation:
      formatted.introQuoteTranslation ?? sekarDemo.introQuoteTranslation,
    countdownDateLabel: `${formatted.fullMonthDateLabel} · ${formatted.city}`,
    galleryQuote: `“${formatted.quoteText}”`,
    closingImageUrl: formatted.thirdPhotoUrl ?? sekarDemo.heroImageUrl,
    closingMessage: formatted.closingText,
    closingDateDisplay: formatted.openingDateNumeric,
    hashtag: formatted.hashtag,
  };
}

export function adaptModernClassicInvitationFromBase(
  payload: PublicInvitationPayload,
): ModernClassicDemoData {
  const { baseData, formatted } = buildBaseInvitationData(
    payload,
    modernClassicDemo,
    modernClassicDemo.closingMessage,
  );

  return {
    ...modernClassicDemo,
    ...baseData,
    openingDateLabel: formatted.fullMonthDateLabel || modernClassicDemo.openingDateLabel,
    openingDateNumeric: formatted.openingDateNumeric,
    heroDayName: formatted.heroDayName,
    heroShortDate: formatted.heroShortDate,
    heroPhotoUrl: formatted.coverPhotoUrl ?? modernClassicDemo.heroPhotoUrl,
    heroPhotoAlt: `Potret ${formatted.brideShort} dan ${formatted.groomShort}`,
    storyImageUrl: formatted.secondaryPhotoUrl ?? modernClassicDemo.storyImageUrl,
    storyImageAlt: `Kisah ${formatted.brideShort} dan ${formatted.groomShort}`,
    eventDayTitle: formatted.dayMonthLabel || modernClassicDemo.eventDayTitle,
    eventYearWords: formatted.yearFull || modernClassicDemo.eventYearWords,
    galleryQuote: `“${formatted.quoteText}”`,
    closingMessage: formatted.closingText,
    closingPhotoUrl: formatted.thirdPhotoUrl ?? modernClassicDemo.closingPhotoUrl,
    closingPhotoAlt: `${formatted.brideShort} dan ${formatted.groomShort}`,
    footerText: "Temu Janji Studio",
    hashtag: formatted.hashtag,
  };
}
