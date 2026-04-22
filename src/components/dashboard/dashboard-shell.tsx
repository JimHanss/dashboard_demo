"use client";

import { useEffect, useRef, useState } from "react";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import type { PanelId } from "@/lib/panel-config";
import {
  defaultPanelOrder,
  defaultPanelVisibility,
  panelDefinitions,
} from "@/lib/panel-config";
import { cn } from "@/lib/utils";
import { PanelDragOverlay, SortablePanelCard } from "./panel-card";

const DESKTOP_PANEL_BREAKPOINT = 1200;

const dropAnimation = {
  duration: 280,
  easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
};

export function DashboardShell() {
  const [panelOrder, setPanelOrder] = useState(defaultPanelOrder);
  const [panelVisibility, setPanelVisibility] = useState(
    defaultPanelVisibility,
  );
  const [activePanelId, setActivePanelId] = useState<PanelId | null>(null);
  const [activePanelSize, setActivePanelSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [isDragEnabled, setIsDragEnabled] = useState(false);
  const panelNodeMapRef = useRef<
    Partial<Record<PanelId, HTMLDivElement | null>>
  >({});

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 160,
        tolerance: 10,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const orderedPanels = panelOrder.map((panelId) => panelDefinitions[panelId]);
  const visiblePanelIds = panelOrder.filter(
    (panelId) => panelVisibility[panelId],
  );
  const activePanel = activePanelId ? panelDefinitions[activePanelId] : null;
  const panelRowMinWidth = visiblePanelIds.length
    ? `max(100%, calc(${visiblePanelIds.length} * 18rem + ${Math.max(
        visiblePanelIds.length - 1,
        0,
      )} * 1rem))`
    : undefined;

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${DESKTOP_PANEL_BREAKPOINT - 1}px)`,
    );

    const syncDragAvailability = (event?: MediaQueryListEvent) => {
      const nextIsDragEnabled = event ? event.matches : mediaQuery.matches;

      setIsDragEnabled(nextIsDragEnabled);

      if (!nextIsDragEnabled) {
        setActivePanelId(null);
        setActivePanelSize(null);
      }
    };

    syncDragAvailability();
    mediaQuery.addEventListener("change", syncDragAvailability);

    return () => {
      mediaQuery.removeEventListener("change", syncDragAvailability);
    };
  }, []);

  const togglePanel = (panelId: PanelId) => {
    setPanelVisibility((current) => ({
      ...current,
      [panelId]: !current[panelId],
    }));
  };

  const handleClosePanel = (panelId: PanelId) => {
    setPanelVisibility((current) => ({
      ...current,
      [panelId]: false,
    }));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const panelId = event.active.id as PanelId;
    const panelNode = panelNodeMapRef.current[panelId];
    const panelRect = panelNode?.getBoundingClientRect();

    setActivePanelId(panelId);

    if (panelRect) {
      setActivePanelSize({
        width: panelRect.width,
        height: panelRect.height,
      });
      return;
    }

    const initialRect = event.active.rect.current.initial;

    if (initialRect) {
      setActivePanelSize({
        width: initialRect.width,
        height: initialRect.height,
      });
    }
  };

  const clearActiveDrag = () => {
    setActivePanelId(null);
    setActivePanelSize(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    clearActiveDrag();

    if (!over || active.id === over.id) {
      return;
    }

    setPanelOrder((current) => {
      const oldIndex = current.indexOf(active.id as PanelId);
      const newIndex = current.indexOf(over.id as PanelId);

      if (oldIndex === -1 || newIndex === -1) {
        return current;
      }

      return arrayMove(current, oldIndex, newIndex);
    });
  };

  return (
    <div className="min-h-screen">
      <div className="flex min-h-screen">
        <aside className="sticky top-0 flex h-screen w-[5.75rem] shrink-0 flex-col border-r border-white/70 bg-white/70 px-3 py-4 backdrop-blur-xl">
          <div className="flex flex-1 flex-col gap-3">
            {orderedPanels.map((panel) => {
              const PanelIcon = panel.icon;
              const isOpen = panelVisibility[panel.id];

              return (
                <button
                  key={panel.id}
                  type="button"
                  aria-pressed={isOpen}
                  onClick={() => togglePanel(panel.id)}
                  className={cn(
                    "group flex flex-col items-center gap-2 rounded-[1.55rem] border px-2 py-3 text-center transition duration-300",
                    isOpen
                      ? "border-slate-200/80 bg-white/78 text-slate-800 shadow-[0_16px_32px_rgba(15,23,42,0.06)] hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
                      : "border-transparent bg-slate-200/18 text-slate-300 hover:bg-slate-200/32 hover:text-slate-500",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex rounded-[1rem] p-2 transition",
                      isOpen
                        ? "bg-slate-900/[0.04] text-slate-700"
                        : "bg-slate-200/40 text-slate-300",
                    )}
                  >
                    <PanelIcon className="h-6 w-6" />
                  </span>
                  <span className="text-sm font-medium">{panel.railLabel}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToHorizontalAxis]}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={clearActiveDrag}
          >
            <div className="min-w-0 flex-1 overflow-x-auto px-4 py-4 min-[1100px]:overflow-x-hidden lg:px-5 lg:py-5">
              {visiblePanelIds.length > 0 ? (
                <SortableContext
                  items={visiblePanelIds}
                  strategy={horizontalListSortingStrategy}
                >
                  <div
                    className="flex w-full gap-4 pb-2"
                    style={
                      panelRowMinWidth
                        ? {
                            minWidth: panelRowMinWidth,
                          }
                        : undefined
                    }
                  >
                    {visiblePanelIds.map((panelId) => (
                      <SortablePanelCard
                        key={panelId}
                        canDrag={isDragEnabled}
                        panel={panelDefinitions[panelId]}
                        onClose={handleClosePanel}
                        onNodeChange={(node) => {
                          panelNodeMapRef.current[panelId] = node;
                        }}
                      />
                    ))}
                  </div>
                </SortableContext>
              ) : (
                <div className="h-full min-h-[34rem]" />
              )}
            </div>

            <DragOverlay adjustScale={false} dropAnimation={dropAnimation}>
              {activePanel ? (
                <PanelDragOverlay panel={activePanel} size={activePanelSize} />
              ) : null}
            </DragOverlay>
          </DndContext>
        </main>
      </div>
    </div>
  );
}
