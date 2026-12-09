import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run from any directory. The argument is an owned extraction's after directory.
const afterArgument = process.argv[2];
if (!afterArgument) {
    console.error('Usage: node prepare-portable.mjs <owned-extracted-after-directory>');
    process.exitCode = 1;
} else {
    const here = fileURLToPath(new URL('.', import.meta.url));
    const repository = fileURLToPath(new URL('../../../../', import.meta.url));
    const after = path.resolve(afterArgument);
    const source = path.join(after, 'atlas-source');
    fs.statSync(path.join(source, 'package.json'));

    const layers = [
        ['384', 'docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas/source'],
        ['396', 'docs/reviews/v08/actual-refinement-396/source'],
        ['404', 'docs/reviews/v08/actual-refinement-404/candidate'],
        ['408', 'docs/reviews/v08/actual-refinement-408/candidate'],
    ];
    for (const [version, relativeSource] of layers) {
        fs.cpSync(path.join(repository, relativeSource), source, {
            recursive: true,
            force: true,
            dereference: true,
        });
        console.log('Applied source layer ' + version);
    }

    const materials = path.join(repository, 'docs/reviews/v08/release-checks/completed-reviews-386/materials/atlas');
    fs.copyFileSync(path.join(materials, 'build.config.mts'), path.join(after, 'build.config.mts'));
    fs.copyFileSync(path.join(here, 'build-portable.mjs'), path.join(after, 'build.mjs'));
    fs.mkdirSync(path.join(after, 'review-tools'), { recursive: true });
    fs.copyFileSync(path.join(here, 'launch-portable.py'), path.join(after, 'review-tools/launch-atlas.py'));
    console.log('Copied the owned configuration and the relative-path 408 build/launcher helpers.');
    console.log('Prepared: ' + path.relative(process.cwd(), after));
}
