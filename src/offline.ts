/**
 * Makes the app work offline and keeps it current.
 *
 * Browsers decide for themselves when to look for a new version, and Safari was seen to keep an old
 * one across several visits. So this asks on every start and whenever the app comes back into view.
 * A new version is installed in the background and used the next time the page loads.
 */
export function enableOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      // Fails without a connection, which is fine: the saved version keeps working.
      const check = () => registration.update().catch(() => {})
      check()
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
    } catch {
      // Private windows can refuse. The app still works online.
    }
  })
}
