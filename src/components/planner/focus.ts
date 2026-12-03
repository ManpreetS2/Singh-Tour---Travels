/** Move the customer to a control: bring it into view, then focus it. */
export function goTo(selector: string, block: ScrollLogicalPosition = "center") {
  const el = document.querySelector<HTMLElement>(selector);
  el?.scrollIntoView({ block });
  el?.focus({ preventScroll: true });
}

/** Land on a step so its heading sits under the header and step bar. */
export function goToStep(n: number) {
  document.getElementById(`tp-step-${n}`)?.scrollIntoView({ block: "start" });
  document.getElementById(`tp-ch-${n}`)?.focus({ preventScroll: true });
}

export function goToReview() {
  document.getElementById("tp-review")?.scrollIntoView({ block: "start" });
  document.getElementById("tp-ledger-title")?.focus({ preventScroll: true });
}
