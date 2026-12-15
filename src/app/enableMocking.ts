// A mock worker installed on an earlier visit stays in the browser and keeps intercepting requests.
async function removeMockWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) {
    return
  }
  const registrations = await navigator.serviceWorker.getRegistrations()
  const mockRegistrations = registrations.filter(({ active, waiting, installing }) =>
    [active, waiting, installing].some((worker) =>
      worker?.scriptURL.endsWith('/mockServiceWorker.js'),
    ),
  )
  await Promise.all(mockRegistrations.map((registration) => registration.unregister()))
}

export async function enableMocking(enabled: boolean): Promise<void> {
  // __MOCKS_ALLOWED__ is false in staging and production builds, which drops the mock code.
  if (!__MOCKS_ALLOWED__ || !enabled) {
    await removeMockWorker()
    return
  }
  const { worker } = await import('../mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}
