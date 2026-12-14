export async function enableMocking(enabled: boolean): Promise<void> {
  // __MOCKS_ALLOWED__ is false in staging and production builds, which drops the mock code.
  if (!__MOCKS_ALLOWED__ || !enabled) {
    return
  }
  const { worker } = await import('../mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}
