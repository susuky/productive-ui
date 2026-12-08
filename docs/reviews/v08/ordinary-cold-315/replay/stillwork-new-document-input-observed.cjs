// Observed operation transcript, recorded after the executed business-stage3a command. This file was not replayed.
const text = newBusinessExpected.stillwork.document.text;
await pages.stillwork.getByRole('textbox', {name: 'Document text', exact: true}).fill(text);
await chooseFile(pages.stillwork, pages.stillwork.getByRole('button', {name: 'Attach image', exact: true}), EV + '/original-media/stillwork-workspace/family-kitchen.jpg');
await pages.stillwork.getByRole('button', {name: 'Save', exact: true}).click();
