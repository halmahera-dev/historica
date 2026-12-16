import { css, definePrimitive } from "@ui-sdk/core";

type HoldButtonOptions = { duration?: number; onConfirm?: () => void };
type Phase = "idle" | "holding" | "confirmed";

const nudgeMs = 1500;
const afterConfirmMs = 1000;

function isHoldKey(event: Event) {
  const { key } = event as KeyboardEvent;
  return key === " " || key === "Enter";
}

const holdButton = definePrimitive({
  name: "hold-button",
  options: { duration: "number", onConfirm: "callback" },
  state: (options: HoldButtonOptions) => ({
    phase: "idle" as Phase,
    nudged: false,
    duration: options.duration ?? 1000,
  }),
  sync: (options) => (options.duration === undefined ? {} : { duration: options.duration }),
  api: (context) => {
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
    let afterTimer: ReturnType<typeof setTimeout> | undefined;
    let pointerHeld = false;
    let swallowTap = false;

    const phase = () => context.store.get().phase;

    function confirm() {
      clearTimeout(holdTimer);
      context.store.set({ phase: "confirmed", nudged: false });
      context.options().onConfirm?.();
    }

    context.onDestroy(() => {
      clearTimeout(holdTimer);
      clearTimeout(nudgeTimer);
      clearTimeout(afterTimer);
    });

    return {
      start(source: "pointer" | "key") {
        pointerHeld = source === "pointer";
        if (phase() !== "idle") return;
        clearTimeout(nudgeTimer);
        context.store.set({ phase: "holding", nudged: false });
        holdTimer = setTimeout(confirm, context.store.get().duration);
      },
      release() {
        clearTimeout(holdTimer);
        if (phase() === "confirmed" && pointerHeld) swallowTap = true;
        if (phase() !== "idle") context.store.set({ phase: "idle" });
      },
      abandon() {
        pointerHeld = false;
        clearTimeout(holdTimer);
        if (phase() === "holding") context.store.set({ phase: "idle" });
      },
      tap() {
        const heldByPointer = pointerHeld;
        pointerHeld = false;
        if (swallowTap) {
          swallowTap = false;
          return;
        }
        if (heldByPointer) {
          context.store.set({ nudged: true });
          clearTimeout(nudgeTimer);
          nudgeTimer = setTimeout(() => context.store.set({ nudged: false }), nudgeMs);
          return;
        }
        confirm();
        clearTimeout(afterTimer);
        afterTimer = setTimeout(() => context.store.set({ phase: "idle" }), afterConfirmMs);
      },
      confirm,
    };
  },
  slots: (slot) => ({
    root: slot<{}, { phase: Phase; nudged: boolean }>({
      state: (state) => ({ phase: state.phase, nudged: state.nudged }),
      attrs: (state) => ({
        type: "button",
        "data-holding": state.phase === "holding" ? "" : undefined,
        "data-confirmed": state.phase === "confirmed" ? "" : undefined,
        "data-nudged": state.nudged ? "" : undefined,
        style: css({ "--hold-duration": `${state.duration}ms` }),
      }),
      press: ({ api }) => api.tap(),
      on: {
        pointerdown: (event, { api }) => {
          if (event.button === 0) api.start("pointer");
        },
        pointerup: (_event, { api }) => api.release(),
        pointerleave: (_event, { api }) => api.abandon(),
        pointercancel: (_event, { api }) => api.abandon(),
        contextmenu: (event) => event.preventDefault(),
        blur: (_event, { api }) => api.abandon(),
        keydown: (event, { api }) => {
          if (isHoldKey(event)) {
            event.preventDefault();
            if (!event.repeat) api.start("key");
          } else if (event.key === "Escape") {
            api.abandon();
          }
        },
        keyup: (event, { api }) => {
          if (!isHoldKey(event)) return;
          event.preventDefault();
          api.release();
        },
      },
    }),
  }),
  agent: { actions: ["confirm"] },
});

export { holdButton };
export type { HoldButtonOptions, Phase };
