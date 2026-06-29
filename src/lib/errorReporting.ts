/**
 * Centralized error reporting utility.
 * In a production environment, this should wrap a service like Sentry, LogRocket, or Datadog.
 */
export const reportError = (
  message: string,
  error?: unknown,
  context?: Record<string, any>,
) => {
  // eslint-disable-next-line no-console
  console.error(`[Error Report] ${message}`, error, context || "");

  // TODO: Integrate with Sentry or similar observability tool
  // if (process.env.NODE_ENV === 'production') {
  //   Sentry.captureException(error, { extra: context });
  // }
};
