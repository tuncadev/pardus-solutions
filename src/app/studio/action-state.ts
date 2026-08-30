export type StudioFormState = {
  status: "idle" | "error" | "success";
  message: string;
};

export const initialStudioFormState: StudioFormState = { status: "idle", message: "" };

export type StudioContentSaveState = StudioFormState & {
  savedAt?: string;
  revision?: string;
};

export const initialStudioContentSaveState: StudioContentSaveState = {
  status: "idle",
  message: "",
};
