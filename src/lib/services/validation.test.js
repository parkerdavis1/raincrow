import { describe, expect, test } from 'vitest';
import { validateLatlon, validateDate, validateStartTime, validateChecklistId } from './validation';

describe('Validate Lat Lon', () => {
	test('validates valid lat lon', () => {
		expect(validateLatlon('33.33, -22.22')).toBe(true);
		expect(validateLatlon('33.0, -82.2')).toBe(true);
	});
	test('Rejects invalid latlon', () => {
		expect(validateLatlon('-91.00, 111.11')).toBe(false);
		expect(validateLatlon('91.00, 111.11')).toBe(false);
		expect(validateLatlon('44.4, -181.0')).toBe(false);
		expect(validateLatlon('44.4, 181.0')).toBe(false);
	});
	test('Rejects missing or non-string latlon without throwing', () => {
		[null, undefined, 123, {}, []].forEach((value) => {
			expect(validateLatlon(value)).toBe(false);
		});
	});
});

describe('Validate other form fields', () => {
	test('Rejects missing or non-string dates without throwing', () => {
		[null, undefined, 123, {}, []].forEach((value) => {
			expect(validateDate(value)).toBe(false);
		});
		expect(validateDate('2026-10-27')).toBe(true);
	});

	test('Rejects missing or non-string start times without throwing', () => {
		[null, undefined, 123, {}, []].forEach((value) => {
			expect(validateStartTime(value)).toBe(false);
		});
		expect(validateStartTime('16:55')).toBe(true);
	});

	test('Rejects missing or non-string checklist ids without throwing', () => {
		[null, undefined, 123, {}, []].forEach((value) => {
			expect(validateChecklistId(value)).toBe(false);
		});
		expect(validateChecklistId('S1234567')).toBe(true);
	});
});
