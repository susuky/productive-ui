# Afterimage: keyboard reading and saving

The [published-release CI](https://github.com/susuky/productive-ui/actions/runs/47416509216) reached a different focus target at 320 × 568: the new scrollable film body received the next Tab before Save. The original assertion expected Save immediately.

[Actual native-browser observations](native-observation.json) show that desktop and 390 px still reach Save immediately. At 320 px the 471 px reading region contains 578 px of film information. Page Down scrolls it by 107 px, and the next Tab reaches the actual City save control.

The focused check now accepts that reading stop only when it is actually scrollable, exercises Page Up or Page Down and verifies that its scroll position changes, then continues with Tab and Enter to save. The exact saved-state assertion and subsequent persistence, recovery and keyboard paths remain in place.

- [Original failure](original-ci-failure.txt)
- [Precise test change](source.patch)
- [Actual run](result.json) and [browser output](stdout.txt)
- [Native scroll focus at 320 px](native-scroll-focus-320.png)

No product behavior or independent review score was changed by this correction.
