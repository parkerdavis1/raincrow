import { PUBLIC_INCREMENT_DAILY_COUNT } from '$app/env/public';

import { dev } from '$app/env';
import { dailyCount } from '#lib/store.js';
import { get } from 'svelte/store';

export function incrementDailyCount() {
	if (!dev || PUBLIC_INCREMENT_DAILY_COUNT === 'TRUE') {
		let count = parseInt(get(dailyCount)); // string -> number
		count += 1;
		dailyCount.set(count.toString()); // number -> string
		console.log('$dailyCount: ', get(dailyCount));
	}
}
