import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SENTRY_DSN: { public: true, static: true },
	PUBLIC_USE_MOCK_API: { public: true, static: true },
	PUBLIC_INCREMENT_DAILY_COUNT: { public: true, static: true },
	EBIRD_KEY: { static: true },
	OPENWEATHER_KEY: { static: true },
	TIMEZONE_API_URL: { static: true }
});
