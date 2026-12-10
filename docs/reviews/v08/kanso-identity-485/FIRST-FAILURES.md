# First observations — Kanso 485

The first title selector lost to the existing visual-direction owner, so the intended wrapping did not appear. The author observed that active rule and moved the change to its actual CSS owner. The same first check also assumed a 52 px header; the real baseline was already **53 px including its border**. The final comparison uses that measured baseline and retains the same 53 px height. [Owner-build receipt](../../../../evidence/v08/kanso-identity-485/03-owner-build.json).

The original compact header clipped the working-version distinction at 390 px and both tested titles at 320 px. The final four title observations retain the original note IDs, actual full titles, viewport and per-source scroll position. Each final title fits within its two-line header area. [Final comparison](../../../../evidence/v08/kanso-identity-485/04-reading-identities-final.json).

Skill 486's actual mechanism replay exposed a **220 ms** mobile-navigation backdrop animation in frozen Kanso 480 under reduced motion. That original observation remains in [the 486 receipt](../../../../evidence/v08/skill-observations-486/MECHANISM-REPLAY.json). The 485 product repair changes the recorded reduced-motion animation count from 1 to 0 and retains the normal animation. [Native replay](../../../../evidence/v08/kanso-identity-485/05-native-motion.json).
