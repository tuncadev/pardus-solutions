export type StudioFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialStudioFormState: StudioFormState = { status: "idle", message: "" };
