import { getWeatherForStartAndEnd } from '#lib/services/weather/openWeather.js';
import { parseLatlon } from '#lib/services/parseLatlon.js';
import dayjs from '#lib/services/dayjsExtended.js';
import { fail } from '@sveltejs/kit';
import {
	validateLatlon,
	validateDate,
	validateStartTime,
	validateDuration
} from '#lib/services/validation.js';
// import { find } from 'geo-tz';
import { getTimezone } from '#lib/services/timezone/getTimezone.js';
import { getLunarPhase } from '#lib/services/getLunarPhase.js';

// FormData values can be File objects, which SvelteKit cannot serialize in an
// action response. Only ever pass strings through to the response payload.
const formString = (value) => (typeof value === 'string' ? value : '');

export default async function preGetWeather({ fetch, request, cookies }) {
	const lang = cookies.get('lang');

	let data;
	try {
		data = await request.formData();
	} catch {
		return fail(400, {
			type: 'malformedForm',
			message: 'Could not parse form data',
			errors: ['form'],
			latlon: '',
			date: '',
			startTime: '',
			duration: null
		});
	}

	const latlon = formString(data.get('latlon'));
	const date = formString(data.get('date'));
	const startTime = formString(data.get('startTime'));
	const duration = parseInt(formString(data.get('duration')));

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

	let preWeather = {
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
	let errorObj = {
		errors: [],
		latlon,
		date,
		startTime,
		duration
	};
	const latlonValid = validateLatlon(latlon);
	const dateValid = validateDate(date);
	const startTimeValid = validateStartTime(startTime);
	const durationValid = validateDuration(duration);

	if (!latlonValid || !dateValid || !startTimeValid || !durationValid) {
		if (!latlonValid) errorObj.errors.push('latlon');
		if (!dateValid) errorObj.errors.push('date');
		if (!startTimeValid) errorObj.errors.push('startTime');
		if (!durationValid) errorObj.errors.push('duration');
		return fail(400, errorObj);
	}

	// ---- Handle data ----
	preWeather.location = parseLatlon(latlon);
	dayjsTimes.start.localTime = dayjs(`${date} ${startTime}`, 'YYYY-MM-DD HH:mm');
	dayjsTimes.end.localTime = dayjs(dayjsTimes.start.localTime).add(duration, 'minute');

	// ---- Get unixtime from timezone ----
	let tz;
	try {
		tz = await getTimezone(preWeather.location.lat, preWeather.location.lon, fetch);
	} catch (error) {
		return fail(400, {
			...errorObj,
			type: 'timezoneOffsetError',
			message: 'Error getting time zone for given coordinates'
		});
	}
	dayjsTimes.start.unixTime = dayjsTimes.start.localTime.tz(tz, true).unix();
	if (dayjsTimes.end.localTime) {
		dayjsTimes.end.unixTime = dayjsTimes.end.localTime.tz(tz, true).unix();
	}

	// ---- Query weather ----
	preWeather.weatherResults = await getWeatherForStartAndEnd(preWeather, dayjsTimes, fetch);
	if (preWeather.weatherResults.error) {
		return fail(400, {
			...errorObj,
			type: 'GetWeatherForStartAndEnd error',
			message: String(preWeather.weatherResults.error)
		});
	}

	// --- Add in lunar phase ---
	let lunarPhaseEmoji = null;
	try {
		lunarPhaseEmoji = getLunarPhase(dayjsTimes.start.localTime.toDate(), preWeather.location.lat);
	} catch (e) {
		console.error('getLunarPhase failed in preGetWeather', e);
	}
	preWeather.weatherResults.start.lunarPhase = lunarPhaseEmoji;

	try {
		JSON.stringify(preWeather);
	} catch (error) {
		console.log('preWeather not serializable', error);
	}

	return { preWeather };
}
