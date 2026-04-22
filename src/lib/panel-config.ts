import type { ComponentType, SVGProps } from "react";
import {
  ChatBubbleBottomCenterIcon,
  MapIcon,
  MusicalNoteIcon,
} from "@heroicons/react/24/outline";

export type PanelId = "map" | "music" | "chat";

type PanelIcon = ComponentType<SVGProps<SVGSVGElement>>;

type PanelMetric = {
  label: string;
  value: string;
};

type PanelUpdate = {
  title: string;
  detail: string;
};

export type PanelDefinition = {
  id: PanelId;
  title: string;
  railLabel: string;
  eyebrow: string;
  subtitle: string;
  icon: PanelIcon;
  chipClassName: string;
  haloClassName: string;
  previewClassName: string;
  metrics: PanelMetric[];
  updates: PanelUpdate[];
};

export const panelDefinitions: Record<PanelId, PanelDefinition> = {
  map: {
    id: "map",
    title: "Map",
    railLabel: "Map",
    eyebrow: "Geo routing",
    subtitle: "Routes, pin density, and travel handoff stay visible while you sort.",
    icon: MapIcon,
    chipClassName: "border-cyan-200 bg-cyan-500/10 text-cyan-700",
    haloClassName: "bg-gradient-to-r from-cyan-400/28 via-sky-400/12 to-transparent",
    previewClassName:
      "border-cyan-100/80 bg-gradient-to-br from-cyan-500/12 via-white to-sky-500/12",
    metrics: [
      { label: "Routes", value: "12" },
      { label: "Pins", value: "148" },
      { label: "ETA drift", value: "4m" },
      { label: "Coverage", value: "98%" },
    ],
    updates: [
      {
        title: "Morning handoff",
        detail: "Pickup clusters now lean east after the latest reorder.",
      },
      {
        title: "Map sync",
        detail: "Keep this panel open for live route monitoring.",
      },
    ],
  },
  music: {
    id: "music",
    title: "Music",
    railLabel: "Music",
    eyebrow: "Playback desk",
    subtitle: "Queue health, currently playing, and tempo snapshots in one place.",
    icon: MusicalNoteIcon,
    chipClassName: "border-amber-200 bg-amber-400/12 text-amber-700",
    haloClassName:
      "bg-gradient-to-r from-amber-400/28 via-orange-400/14 to-transparent",
    previewClassName:
      "border-amber-100/80 bg-gradient-to-br from-amber-400/12 via-white to-orange-400/12",
    metrics: [
      { label: "Playing", value: "03:17" },
      { label: "Queue", value: "24" },
      { label: "Energy", value: "82%" },
      { label: "Devices", value: "3" },
    ],
    updates: [
      {
        title: "Live queue",
        detail: "The next two tracks are aligned for the current session mood.",
      },
      {
        title: "Crossfade",
        detail: "Natural transitions pair nicely with the drag animation feel.",
      },
    ],
  },
  chat: {
    id: "chat",
    title: "Chat",
    railLabel: "Chat",
    eyebrow: "Team thread",
    subtitle: "Recent replies, unread count, and discussion context stay nearby.",
    icon: ChatBubbleBottomCenterIcon,
    chipClassName: "border-emerald-200 bg-emerald-500/10 text-emerald-700",
    haloClassName:
      "bg-gradient-to-r from-emerald-400/28 via-teal-400/12 to-transparent",
    previewClassName:
      "border-emerald-100/80 bg-gradient-to-br from-emerald-500/12 via-white to-teal-500/12",
    metrics: [
      { label: "Unread", value: "08" },
      { label: "Active", value: "5" },
      { label: "Reply SLA", value: "9m" },
      { label: "Mentions", value: "3" },
    ],
    updates: [
      {
        title: "Quick sync",
        detail: "This panel is ideal for testing open/close states from the left rail.",
      },
      {
        title: "Pinned note",
        detail: "Drag order should stay mirrored between icons and panels.",
      },
    ],
  },
};

export const defaultPanelOrder: PanelId[] = ["map", "music", "chat"];

export const defaultPanelVisibility: Record<PanelId, boolean> = {
  map: true,
  music: true,
  chat: true,
};
