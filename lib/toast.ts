export type ToastMsg = { text: string; href?: string; cta?: string; tone?: "error"; id: number };

/** Show a short confirmation (or error) at the bottom of the screen. */
export function toast(text: string, href?: string, cta?: string) {
  window.dispatchEvent(new CustomEvent<ToastMsg>("pws-toast", { detail: { text, href, cta, id: Date.now() } }));
}
toast.error = (text: string) => {
  window.dispatchEvent(new CustomEvent<ToastMsg>("pws-toast", { detail: { text, tone: "error", id: Date.now() } }));
};
