"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import {
  initialStudioContentSaveState,
  type StudioContentSaveState,
} from "@/app/studio/action-state";
import { saveStudioContentAction } from "@/app/studio/actions";
import { studioContent } from "@/content/studio";
import type { AppLocale } from "@/i18n/routing";
import type { StudioContentField } from "@/lib/studio-content/fields";

function humanize(value: string) {
  if (/^\d+$/.test(value)) return `Item ${Number(value) + 1}`;

  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/^./, (character) => character.toUpperCase());
}

export function StudioContentEditorForm({
  resourceId,
  locale,
  revision,
  fields,
}: {
  resourceId: string;
  locale: AppLocale;
  revision: string;
  fields: StudioContentField[];
}) {
  const fieldCountLabel = (count: number) =>
    (count === 1 ? studioContent.editor.fieldCountSingle : studioContent.editor.fieldCount).replace(
      "{count}",
      String(count),
    );
  const [state, action, pending] = useActionState<StudioContentSaveState, FormData>(
    saveStudioContentAction,
    initialStudioContentSaveState,
  );
  const [dirty, setDirty] = useState(false);
  const [savedAfterReload, setSavedAfterReload] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const saveMarkerKey = `studio-content-save:${resourceId}:${locale}`;
  const groups = useMemo(() => {
    const groupedFields = new Map<string, StudioContentField[]>();
    for (const field of fields) {
      const group = groupedFields.get(field.group) ?? [];
      group.push(field);
      groupedFields.set(field.group, group);
    }
    return groupedFields;
  }, [fields]);

  useEffect(() => {
    const marker = window.sessionStorage.getItem(saveMarkerKey);
    if (state.status === "error") {
      window.sessionStorage.removeItem(saveMarkerKey);
      return;
    }
    const savedMarker = marker?.startsWith("saved:") ?? false;
    if (state.status !== "success" && !savedMarker && (!marker || marker === revision)) return;

    if (state.status === "success") {
      formRef.current
        ?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[type='text'], textarea")
        .forEach((field) => {
          field.defaultValue = field.value;
        });
    }
    window.sessionStorage.setItem(saveMarkerKey, `saved:${state.revision ?? revision}`);
    const frame = window.requestAnimationFrame(() => {
      setDirty(false);
      setSavedAfterReload(true);
    });
    const timeout = window.setTimeout(() => {
      window.sessionStorage.removeItem(saveMarkerKey);
      setSavedAfterReload(false);
    }, 6_000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [revision, saveMarkerKey, state.revision, state.savedAt, state.status]);

  useEffect(() => {
    if (!dirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const handleNavigation = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (target && !window.confirm(studioContent.editor.unsavedConfirm)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleNavigation, true);
    };
  }, [dirty]);

  return (
    <form
      ref={formRef}
      action={action}
      className="studio-editor-form"
      onInput={() => {
        setDirty(true);
        setSavedAfterReload(false);
      }}
      onSubmit={() => {
        window.sessionStorage.setItem(saveMarkerKey, state.revision ?? revision);
      }}
      onKeyDown={(event) => {
        if (
          dirty &&
          !pending &&
          (event.ctrlKey || event.metaKey) &&
          event.key.toLocaleLowerCase("en-US") === "s"
        ) {
          event.preventDefault();
          formRef.current?.requestSubmit();
        }
      }}
    >
      <input type="hidden" name="resourceId" value={resourceId} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="revision" value={state.revision ?? revision} />

      <div className="studio-editor-sections">
        {[...groups.entries()].map(([group, groupFields]) => (
          <section key={group} className="studio-editor-section" aria-labelledby={`group-${group}`}>
            <header>
              <h2 id={`group-${group}`}>{group}</h2>
              <span>{fieldCountLabel(groupFields.length)}</span>
            </header>
            <div className="studio-editor-fields">
              {groupFields.map((field) => {
                const context = field.path.slice(1, -1).map(humanize).join(" / ");
                const fieldId = `studio-${field.key.slice(6)}`;

                return (
                  <div key={field.key} className="studio-editor-field">
                    <label htmlFor={fieldId}>
                      <span>{field.label}</span>
                      {context ? <small>{context}</small> : null}
                    </label>
                    {field.multiline ? (
                      <textarea
                        id={fieldId}
                        name={field.key}
                        defaultValue={field.value}
                        rows={Math.min(8, Math.max(3, Math.ceil(field.value.length / 76)))}
                        maxLength={12_000}
                        autoComplete="off"
                        required
                      />
                    ) : (
                      <input
                        id={fieldId}
                        name={field.key}
                        type="text"
                        defaultValue={field.value}
                        maxLength={12_000}
                        autoComplete="off"
                        required
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <footer className="studio-editor-actions">
        <p data-state={savedAfterReload ? "success" : state.status} aria-live="polite">
          {state.message || (savedAfterReload ? studioContent.editor.saved : "")}
        </p>
        <div>
          <button
            type="reset"
            className="studio-secondary-button"
            onClick={() => {
              setDirty(false);
              setSavedAfterReload(false);
            }}
          >
            {studioContent.editor.reset}
          </button>
          <button type="submit" className="studio-primary-button" disabled={pending || !dirty}>
            {pending ? studioContent.editor.saving : studioContent.editor.save}
          </button>
        </div>
      </footer>
    </form>
  );
}
