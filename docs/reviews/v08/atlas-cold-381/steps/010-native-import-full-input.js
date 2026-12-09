const p=R.main.page;await p.locator('input[type=file][accept*=".atlas"]').setInputFiles(R.path.join(R.candidate,'inputs/final-workspace.atlas'));return await R.snap('11-native-import-preview');
