import * as Sentry from '@sentry/node';

export function sentryCaptureError(error: any): void {
  console.log(error);
  Sentry.captureException(error);
}
