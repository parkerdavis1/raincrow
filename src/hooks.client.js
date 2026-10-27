import { handleErrorWithSentry } from '@sentry/sveltekit';
import * as Sentry from '@sentry/sveltekit';
import { PUBLIC_SENTRY_DSN } from '$env/static/public';

Sentry.init({
	dsn: PUBLIC_SENTRY_DSN,
	// Disabled when no DSN is configured (local dev, or a fork that
	// hasn't set up its own Sentry project yet).
	enabled: Boolean(PUBLIC_SENTRY_DSN)
});

// If you have a custom error handler, pass it to `handleErrorWithSentry`
export const handleError = handleErrorWithSentry();
