/**
 * OpenTelemetry bootstrap
 *
 * Next.js 15 imports this file automatically before starting the server.
 * The filename and location are fixed by Next.js convention — this cannot
 * be renamed or moved.
 *
 * This is where tracing, metrics, and logging are initialised so that
 * every subsequent request is instrumented from the first one.
 *
 * TODO: Initialise @opentelemetry/sdk-node here when observability is configured.
 */

export async function register() {
  // OpenTelemetry initialisation goes here.
  // It runs once at server startup, not on every request.

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Node.js runtime — safe to use Node.js APIs here
    // await import('./lib/telemetry/otel-setup')
  }
}
