import { useEffect } from "react";

// PLANTED ISSUE (R4, reliability/medium): `setInterval` is started here but
// the effect never returns a cleanup function to clear it. When the
// component using this hook unmounts, the interval keeps firing forever --
// holding onto a stale closure over `callback` and continuing to do work
// (and potentially call `setState` on an unmounted component) indefinitely.
// The fix is a standard `useEffect` cleanup: `return () => clearInterval(id)`.
// See ANSWER_KEY.md (R4).
export function usePolling(callback: () => void, intervalMs: number): void {
  useEffect(() => {
    setInterval(callback, intervalMs);
  }, [callback, intervalMs]);
}
