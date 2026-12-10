# Original Skill 445 replacement files

The seven complete inputs originally supplied by the author are preserved as .md.txt files. Each original .md path is an archive locator. The reviewed 60-file [candidate](../candidate/) remains unchanged.

From the Productive UI repository root, copy frozen 429 to a new package directory, then restore the original replacement values:

~~~sh
cp -a docs/reviews/v08/skill-refinement-429/candidate /tmp/productive-ui-445-original
python3 docs/reviews/v08/skill-refinement-445/replacements/restore-replacements.py /tmp/productive-ui-445-original
~~~

The command writes only the seven named files into the chosen destination. The remaining 429 package files keep their original values. The exact source-only review 450 points to the complete candidate directory.

## Complete archived inputs

- [SKILL.md](SKILL.md.txt)
- [references/platforms.md](references/platforms.md.txt)
- [references/source-auditing.md](references/source-auditing.md.txt)
- [references/accessibility.md](references/accessibility.md.txt)
- [references/measure.md](references/measure.md.txt)
- [references/frontend-engineering.md](references/frontend-engineering.md.txt)
- [references/interaction.md](references/interaction.md.txt)
