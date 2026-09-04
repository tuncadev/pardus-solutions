export const systemWelcomeStorageKey = "pardus.system-welcome-v1";
export const systemWelcomeCompleteValue = "complete";

const serializedStorageKey = JSON.stringify(systemWelcomeStorageKey);
const serializedCompleteValue = JSON.stringify(systemWelcomeCompleteValue);

export const systemWelcomeInitScript = `(() => {
  let status = "pending";

  try {
    if (window.localStorage.getItem(${serializedStorageKey}) === ${serializedCompleteValue}) {
      status = "complete";
    }
  } catch {}

  document.documentElement.dataset.systemWelcome = status;
})();`;
