import { getChecklistInfo } from '#lib/services/weather/getChecklistInfo.js';
import { getWeatherForStartAndEnd } from '#lib/services/weather/openWeather.js';
import { validateChecklistId } from '#lib/services/validation.js';
import { fail } from '@sveltejs/kit';
import { getTimezone } from '#lib/services/timezone/getTimezone.js';
import { getLunarPhase } from '#lib/services/getLunarPhase.js';

export default async function postGetWeather({ fetch, request, cookies }) {
	const lang = cookies.get('lang');
	console.log('LANG FROM COOKIE', lang);

	let data;
	try {
		data = await request.formData();
	} catch {
		return fail(400, {
			type: 'checklistValidate',
			checklistId: ''
		});
	}

	const checklistId = data.get('checklistId');

	// dayjsTimes needs to be kept separate from the response
	// object because you cannot send dayjs objects via JSON
	let dayjsTimes = {
		offset: 0,
		start: {
			localTime: null,
			unixTime: null
		},
		end: {
			localTime: null,
			unixTime: null
		}
	};

	let postWeather = {
		checklistInfo: {
			checklistId: null,
			locationId: null,
			startTime: null,
			obsTimeValid: null,
			durationHrs: null,
			endTime: null,
			lat: null,
			lon: null,
			locationName: null
		},
		location: {
			lat: null,
			lon: null
		},
		weatherResults: {
			start: null,
			end: null
		},
		language: lang,
		timeZoneOffset: null
	};

	// ---- Server-side form validation ----
	if (!validateChecklistId(checklistId)) {
		return fail(400, {
			type: 'checklistValidate',
			checklistId
		});
	}

	// ---- Get checklist info ----
	const checklistResponse = await getChecklistInfo(checklistId, fetch); // svelte fetch is used so it can be intercepted by the server hooks
	// if (checklistResponse.error) return { postError: checklistResponse.error }; // Return errors if they exist
	if (checklistResponse.error) {
		return fail(400, {
			type: 'checklistResponse',
			message: checklistResponse.error,
			checklistId
		});
	}

	// ---- Handle data ----
	postWeather.checklistInfo = checklistResponse.checklistInfo;
	postWeather.location = checklistResponse.location;
	dayjsTimes = checklistResponse.dayjsTimes;
	// console.log('postWeather', postWeather);
	// console.log('dayjsTimes', dayjsTimes);

	// ---- Get unixtime from timezone ----
	let tz;
	try {
		tz = await getTimezone(postWeather.location.lat, postWeather.location.lon, fetch);
	} catch (error) {
		return fail(400, {
			type: 'timezoneOffsetError',
			message: 'Error getting time zone for checklist coordinates'
		});
	}
	dayjsTimes.start.unixTime = dayjsTimes.start.localTime.tz(tz, true).unix();
	if (dayjsTimes.end.localTime) {
		dayjsTimes.end.unixTime = dayjsTimes.end.localTime.tz(tz, true).unix();
	}

	// ---- Query weather ----
	postWeather.weatherResults = await getWeatherForStartAndEnd(postWeather, dayjsTimes, fetch);
	// if (postWeather.weatherResults.error) return { postError: postWeather.weatherResults.error }; // Return errors if they exist
	if (postWeather.weatherResults.error) {
		return fail(400, {
			type: 'openweatherResponse',
			message: postWeather.weatherResults.error,
			checklistId
		});
	}

	// --- Add in lunar phase ---
	let lunarPhaseEmoji = null;
	try {
		lunarPhaseEmoji = getLunarPhase(dayjsTimes.start.localTime.toDate(), postWeather.location.lat);
	} catch (e) {
		console.error('getLunarPhase failed in postGetWeather', e);
	}
	postWeather.weatherResults.start.lunarPhase = lunarPhaseEmoji;

	try {
		JSON.stringify(postWeather);
	} catch (error) {
		console.log('postWeather not serializable', error);
	}

	return { postWeather };
}
