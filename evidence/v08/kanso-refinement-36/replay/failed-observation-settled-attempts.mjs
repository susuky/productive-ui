// Preserved from the recorded execution inputs. Neither helper is used by the final replay.
export async function originalAttempt(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(document.getAnimations().map(a => a.finished));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
export async function finiteOnlyAttempt(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(document.getAnimations().filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
