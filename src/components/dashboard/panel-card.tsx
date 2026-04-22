"use client";

import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { XMarkIcon } from "@heroicons/react/24/outline";
import type { PanelDefinition, PanelId } from "@/lib/panel-config";
import { cn } from "@/lib/utils";

type PanelCardInnerProps = {
  panel: PanelDefinition;
  onClose?: (panelId: PanelId) => void;
  dragHandle?: ReactNode;
  isDragging?: boolean;
  floating?: boolean;
  size?: {
    width: number;
    height: number;
  } | null;
};

function PanelCardInner({
  panel,
  onClose,
  dragHandle,
  isDragging = false,
  floating = false,
  size = null,
}: PanelCardInnerProps) {
  const PanelIcon = panel.icon;
  const sizingClassName = floating
    ? "w-[min(23rem,calc(100vw-7.25rem))] shrink-0"
    : "w-full min-w-0 shrink-0";
  const floatingStyle = floating && size
    ? {
        width: size.width,
        height: size.height,
      }
    : undefined;

  return (
    <section
      style={floatingStyle}
      className={cn(
        "relative flex h-[calc(100dvh-3rem)] min-h-[34rem] flex-col overflow-hidden rounded-[1.8rem] border border-white/70 bg-white/68 backdrop-blur-xl shadow-[var(--panel-shadow)] lg:h-[calc(100dvh-4rem)]",
        sizingClassName,
        isDragging && "scale-[1.01] shadow-[0_30px_90px_rgba(15,23,42,0.18)]",
        floating && "cursor-grabbing",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-6 top-0 h-32 rounded-full blur-3xl",
          panel.haloClassName,
        )}
      />

      <header className="relative z-10 flex items-start justify-between gap-3 border-b border-slate-200/70 px-4 py-4">
        <div className="min-w-0 flex-1">
          {dragHandle}
        </div>

        <button
          type="button"
          aria-label={`Close ${panel.title} panel`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white/70 text-slate-500 transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:text-slate-700"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => onClose?.(panel.id)}
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </header>

      <div className="relative z-10 flex flex-1 flex-col px-4 py-4">
        <div
          className={cn(
            "relative flex flex-1 overflow-hidden rounded-[1.5rem] border p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]",
            panel.previewClassName,
          )}
        >
          <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-white/60 blur-2xl" />
          <div className="relative flex h-full w-full min-h-40 items-end justify-end">
            <div className="rounded-[1.3rem] border border-white/80 bg-white/70 p-4 text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.08)]">
              <PanelIcon className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type SortablePanelCardProps = {
  canDrag: boolean;
  panel: PanelDefinition;
  onClose: (panelId: PanelId) => void;
  onNodeChange?: (node: HTMLDivElement | null) => void;
};

export function SortablePanelCard({
  canDrag,
  panel,
  onClose,
  onNodeChange,
}: SortablePanelCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    disabled: !canDrag,
    id: panel.id,
    transition: {
      duration: 320,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const PanelIcon = panel.icon;
  const dragHandleProps = canDrag ? { ...attributes, ...listeners } : {};

  const setRefs = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    onNodeChange?.(node);
  };

  return (
    <div
      ref={setRefs}
      style={style}
      className="touch-pan-y min-w-[18rem] shrink-0 basis-0 flex-1"
    >
      <PanelCardInner
        panel={panel}
        onClose={onClose}
        isDragging={isDragging}
        dragHandle={
          <div
            className={cn(
              "flex min-w-0 items-center gap-3 rounded-[1.1rem] px-2 py-1 text-left text-slate-700",
              canDrag && "transition hover:bg-white/55",
            )}
            {...dragHandleProps}
          >
            <div className="rounded-[1rem] border border-white/80 bg-white/70 p-2 shadow-[0_8px_16px_rgba(15,23,42,0.05)]">
              <PanelIcon className="h-6 w-6" />
            </div>
            <p className="truncate text-lg font-semibold tracking-tight text-slate-900">
              {panel.title}
            </p>
          </div>
        }
      />
    </div>
  );
}

export function PanelDragOverlay({
  panel,
  size,
}: {
  panel: PanelDefinition;
  size: {
    width: number;
    height: number;
  } | null;
}) {
  const PanelIcon = panel.icon;

  return (
    <PanelCardInner
      panel={panel}
      floating
      isDragging
      size={size}
      dragHandle={
        <div className="flex min-w-0 items-center gap-3 rounded-[1.1rem] px-2 py-1 text-left text-slate-700">
          <div className="rounded-[1rem] border border-white/80 bg-white/70 p-2 shadow-[0_8px_16px_rgba(15,23,42,0.05)]">
            <PanelIcon className="h-6 w-6" />
          </div>
          <p className="truncate text-lg font-semibold tracking-tight text-slate-900">
            {panel.title}
          </p>
        </div>
      }
    />
  );
}
