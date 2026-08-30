"use client";

import { useActionState } from "react";
import { initialStudioFormState, type StudioFormState } from "@/app/studio/action-state";
import { loginAction } from "@/app/studio/actions";
import { studioContent } from "@/content/studio";

export function StudioLoginForm() {
  const [state, action, pending] = useActionState<StudioFormState, FormData>(
    loginAction,
    initialStudioFormState,
  );

  return (
    <form action={action} className="studio-form">
      <div className="studio-field">
        <label htmlFor="studio-username">{studioContent.login.username}</label>
        <input
          id="studio-username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={80}
          required
        />
      </div>
      <div className="studio-field">
        <label htmlFor="studio-password">{studioContent.login.password}</label>
        <input
          id="studio-password"
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={256}
          required
        />
      </div>
      <p className="studio-form-message" data-state={state.status} aria-live="polite">
        {state.message}
      </p>
      <button className="studio-primary-button" type="submit" disabled={pending}>
        {pending ? studioContent.login.submitting : studioContent.login.submit}
      </button>
    </form>
  );
}
