<script>
	export let currentDateTime;

	import { preFormInput, preFormValidationErrors } from '#lib/store.js';
	import { _ } from '#lib/services/i18n.js';
	import { validateDate } from '#lib/services/validation.js';

	if (!$preFormInput.date) {
		$preFormInput.date = currentDateTime.format('YYYY-MM-DD');
	}

	// Validation
	$: if (validateDate($preFormInput.date)) {
		$preFormValidationErrors.date = false;
	}

	const dateFocusout = () => {
		if (!validateDate($preFormInput.date)) {
			$preFormValidationErrors.date = true;
		}
	};
</script>

<div class="date-input full-width">
	<label for="date">{$_('pre_submit.date')}</label>
	<br />
	<input
		form="preGetWeather"
		type="date"
		name="date"
		id="date"
		bind:value={$preFormInput.date}
		on:focusout={dateFocusout}
		class:input-error={$preFormValidationErrors.date}
	/>
	{#if $preFormValidationErrors.date}
		<span class="error-message">{$_('pre_submit.date_error')}</span>
	{/if}
</div>

<style>
	input {
		appearance: none;
	}
</style>
