/**
 * WebGL capability and low-power device detection helpers.
 * Safe to import in client components; guards against SSR environments.
 */

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
};

/**
 * Checks whether the current browser context can create a WebGL2 or WebGL1 context.
 */
export function isWebGLSupported(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");

    if (!gl) {
      return false;
    }

    // Release the probe context immediately if supported
    if ("getExtension" in gl && typeof gl.getExtension === "function") {
      const loseExt = gl.getExtension("WEBGL_lose_context");
      loseExt?.loseContext();
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Detects mobile viewports or constrained hardware/network conditions where
 * the 3D scene should wait for an explicit user tap before loading.
 */
export function isLowPowerOrMobile(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  if (window.innerWidth < 768) {
    return true;
  }

  const nav = navigator as NavigatorWithHints;

  if (
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency > 0 &&
    nav.hardwareConcurrency <= 4
  ) {
    return true;
  }

  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) {
    return true;
  }

  if (nav.connection?.saveData === true) {
    return true;
  }

  return false;
}
