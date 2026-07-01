/**
 * Centralized error reporting utility.
 * In a production environment, this should wrap a service like Sentry, LogRocket, or Datadog.
 */
export const reportError = (
  message: string,
  error?: unknown,
  context?: Record<string, unknown>,
) => {
  // Justification: This is the centralized error reporting utility. 
  // It intentionally outputs to the console as a fallback until a remote service (e.g. Sentry) is fully integrated.
  console.error(`[Error Report] ${message}`, error, context || "");

  // TODO: Integrate with Sentry or similar observability tool
  // if (process.env.NODE_ENV === 'production') {
  //   Sentry.captureException(error, { extra: context });
  // }
};
