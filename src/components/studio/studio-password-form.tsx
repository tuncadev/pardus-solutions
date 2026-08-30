"use client";

import { useActionState } from "react";
import { initialStudioFormState, type StudioFormState } from "@/app/studio/action-state";
import { changePasswordAction } from "@/app/studio/actions";
import { studioContent } from "@/content/studio";

export function StudioPasswordForm() {
  const [state, action, pending] = useActionState<StudioFormState, FormData>(
    changePasswordAction,
    initialStudioFormState,
  );

  return (
    <form action={action} className="studio-form studio-password-form">
      <div className="studio-field">
        <label htmlFor="current-password">{studioContent.account.currentPassword}</label>
        <input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          maxLength={256}
          required
        />
      </div>
      <div className="studio-field-grid">
        <div className="studio-field">
          <label htmlFor="new-password">{studioContent.account.newPassword}</label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={256}
            required
          />
        </div>
        <div className="studio-field">
          <label htmlFor="confirm-password">{studioContent.account.confirmPassword}</label>
          <input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={256}
            required
          />
        </div>
      </div>
      <p className="studio-field-hint">{studioContent.account.passwordHint}</p>
      <p className="studio-form-message" data-state={state.status} aria-live="polite">
        {state.message}
      </p>
      <button className="studio-primary-button" type="submit" disabled={pending}>
        {pending ? studioContent.account.submitting : studioContent.account.submit}
      </button>
    </form>
  );
}
