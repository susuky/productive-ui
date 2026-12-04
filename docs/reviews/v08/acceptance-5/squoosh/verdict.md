# Squoosh direct-observation verdict

Frozen before rubric, input skill and run provenance. Builds supplied at ports 5842 (before) and 5843 (after); this comparison uses the same Large photo and settled compressor states.

## Decision
The after version is a consequential phone improvement. At 390×640 with MozJPEG settings open, the before version places Edit, Resize and Reduce palette above compression and covers most of the photograph. The after version puts Compress and a compact Edit disclosure on one header and fits the whole photograph above the controls. The subject, quality value and resulting download remain visible together. That is a useful spatial change in the exact state where a person judges compression. Desktop character and layout are almost unchanged.

## Actual work
Both versions loaded the Large photo, completed MozJPEG compression, and fitted the image to the desktop viewport at 21%. I deliberately zoomed to 26%, resized to phone, and observed both retain that deliberate zoom. Explicit Fit then produced 9% on phone. Fit existed and worked in the before version; credit for adding it is withheld.

Using keyboard activation of the MozJPEG settings control, I changed quality from 75 to 50, waited for the actual output URL to change, and downloaded each generated photo.jpg. Each was 485,649 bytes. Both decoded as RGB JPEG, 3872×2592, and the after output preview visibly contains the red panda photograph. The UI reported 486 kB and an 83% reduction. The after settings-open state refitted to 7% to leave the full image above the shorter controls. Its Edit disclosure exposed Resize and Reduce palette when requested.

## Remaining friction
The after version still presents a dense cluster of symbol controls and two result bars. Fit's relationship to the currently open settings is learned through using it. Most desktop controls retain the same visual weight; there is no large desktop improvement. The phone improvement is strong enough to prefer after for this task, while the overall visual identity remains the established Squoosh interface.

## Evidence
- complete-operations.json: settled viewport, quality change and download observations.
- decoded-outputs.json and actual before-quality-50-photo.jpg / after-quality-50-photo.jpg: downloaded image results.
- before-ready-fit-desktop.jpg / after-ready-fit-desktop.jpg: settled desktop comparison.
- before-quality-50-settings-phone.jpg / after-quality-50-settings-phone.jpg: decisive phone comparison.
- after-edit-options-phone.jpg: disclosed occasional options.
- before-ready-intentional-zoom-phone.jpg / after-ready-intentional-zoom-phone.jpg: deliberate zoom preserved across resize.
- before-ready-fit-narrow.jpg / after-ready-fit-narrow.jpg: 320px observation.

Earlier *-fit-desktop.jpg captures from squoosh-fit.cjs were taken before compression settled and showed a blank 100% view. The settled ready-fit captures above are the judged states. Large desktop PNGs exceeded the image viewer's size limit; final JPEG screenshots were directly viewed instead.
