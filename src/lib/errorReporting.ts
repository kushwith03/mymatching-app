/**
 * Centralized error reporting utility.
 * In a production environment, this should wrap a service like Sentry, LogRocket, or Datadog.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const reportError = (message: string, error?: unknown, context?: Record<string, any>) => {
   
  console.error(`[Error Report] ${message}`, error, context || '');
  
  // TODO: Integrate with Sentry or similar observability tool
  // if (process.env.NODE_ENV === 'production') {
  //   Sentry.captureException(error, { extra: context });
  // }
};
