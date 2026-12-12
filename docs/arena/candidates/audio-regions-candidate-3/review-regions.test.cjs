// With upstream/src served over HTTP, run node review-regions.test.cjs [URL].
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');

async function check(page) {
	const sample = join(__dirname, 'sample.wav');
	const field = page.getByRole('textbox', {name: 'Region name'});
	const rows = page.locator('#rr_list li');
	const open = async () => {
		await page.goto(process.argv[2] || 'http://127.0.0.1:8000/index.html');
		await page.waitForTimeout(400);
		const welcome = page.locator('.pk_modal_cancel');
		if (await welcome.isVisible()) await welcome.click();
		const pick = page.waitForEvent('filechooser');
		await page.evaluate(() => editor.fireEvent('RequestLoadLocalFile'));
		await (await pick).setFiles(sample);
		await field.waitFor();
	};
	const download = async () => {
		const pending = page.waitForEvent('download');
		await page.locator('.rr_export').click();
		return JSON.parse(readFileSync(await (await pending).path(), 'utf8'));
	};
	const upload = async data => {
		await page.locator('#pk_reviews input[type=file]').setInputFiles({
			name: 'review.json', mimeType: 'application/json',
			buffer: Buffer.from(JSON.stringify(data))
		});
	};

	await open();
	await field.fill('No selection');
	assert(await page.locator('.rr_add').isDisabled());
	const range = {name: 'Interview A', start: 1.23456789, end: 4.56789123};
	await page.evaluate(r => editor.fireEvent('RequestSelect', false, [r.start, r.end]), range);
	await field.fill('  ');
	assert(await page.locator('.rr_add').isDisabled());
	await field.fill('Opening');
	await field.press('Enter');
	await rows.getByRole('button', {name: 'Rename Opening'}).click();
	const edit = page.getByRole('textbox', {name: 'Rename region'});
	await edit.fill(range.name);
	await edit.press('Enter');
	await rows.getByRole('button', {name: 'Delete Interview A'}).click();
	await page.getByRole('button', {name: 'Undo delete Interview A'}).click();

	const expected = {source: 'sample.wav', regions: [range]};
	assert.deepEqual(await download(), expected);
	await open();
	await rows.locator('.rr_select').click();
	const actual = await page.evaluate(() => {
		const {start, end} = editor.engine.wavesurfer.regions.list[0];
		return [start, end];
	});
	assert.deepEqual(actual, [range.start, range.end]);
	await upload([range, {...range, end: 9}]);
	await page.locator('.rr_error').waitFor();
	assert.deepEqual(await download(), expected);
	await rows.locator('.rr_delete').click();
	await upload(expected);
	await rows.first().waitFor();
	assert.deepEqual(await download(), expected);
}

(async () => {
	const browser = await chromium.launch({args:['--disable-gpu']});
	try {
		for (const [width, height] of [[1440,900], [390,640], [320,480]]) {
			const page = await browser.newPage({viewport: {width, height}});
			await check(page);
			await page.close();
			console.log('Passed', width, height);
		}
	} finally {
		await browser.close();
	}
})().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
