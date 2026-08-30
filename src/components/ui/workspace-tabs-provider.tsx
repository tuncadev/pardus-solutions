"use client";

import { createContext, type ReactNode, use, useCallback, useMemo, useState } from "react";
import type { WorkspacePageId } from "@/content/pages";

type WorkspaceTabsState = {
  openTabIds: ReadonlySet<WorkspacePageId>;
};

type WorkspaceTabsActions = {
  closeTab: (pageId: WorkspacePageId) => void;
  openTab: (pageId: WorkspacePageId) => void;
};

type WorkspaceTabsContextValue = {
  state: WorkspaceTabsState;
  actions: WorkspaceTabsActions;
};

const WorkspaceTabsContext = createContext<WorkspaceTabsContextValue | null>(null);

export function WorkspaceTabsProvider({
  children,
  initialPageIds,
}: {
  children: ReactNode;
  initialPageIds: WorkspacePageId[];
}) {
  const [openTabIds, setOpenTabIds] = useState<ReadonlySet<WorkspacePageId>>(
    () => new Set(initialPageIds),
  );
  const closeTab = useCallback((pageId: WorkspacePageId) => {
    setOpenTabIds((current) => {
      if (!current.has(pageId)) return current;

      const next = new Set(current);
      next.delete(pageId);
      return next;
    });
  }, []);
  const openTab = useCallback((pageId: WorkspacePageId) => {
    setOpenTabIds((current) => {
      if (current.has(pageId)) return current;

      return new Set([...current, pageId]);
    });
  }, []);
  const value = useMemo<WorkspaceTabsContextValue>(
    () => ({
      state: { openTabIds },
      actions: { closeTab, openTab },
    }),
    [closeTab, openTab, openTabIds],
  );

  return <WorkspaceTabsContext value={value}>{children}</WorkspaceTabsContext>;
}

export function useWorkspaceTabs() {
  const context = use(WorkspaceTabsContext);

  if (!context) {
    throw new Error("Workspace tab controls must be used inside WorkspaceTabsProvider");
  }

  return context;
}
