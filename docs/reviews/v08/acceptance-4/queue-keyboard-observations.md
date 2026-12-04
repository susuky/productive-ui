# Additional keyboard observations after first vote freeze

C/H/J/L were each opened at 390×640. After opening Billing, Tab reached the owner selector. Home/ArrowDown/ArrowDown/Enter selected Mina. The first replay assumed that one subsequent Tab reached Save; actual focus evidence showed it was still on the native select, so it had not activated Save. These initial observations are preserved in anonymous/workflow/keyboard-results.json and are not labeled product Save failures.

The corrected replay advances Tab until the actually focused control is Save changes, then presses Enter. All four saved Mina and retained it after reload. See anonymous/workflow/keyboard-corrected-results.json and queue-keyboard-corrected.cjs. C also retained an unsaved Mina draft across reload in the first attempt, while the other three reloaded the saved Alex value. This is additional post-freeze evidence; the frozen anonymous rankings remain unchanged.
