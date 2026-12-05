# Initial integration probe

The first run ended with a Playwright scroll-into-view timeout on a hidden comparison image. In after mode the before image is intentionally hidden. The initial script is preserved in integration-review-initial.py; screenshots completed before the timeout remain in integration/.

The follow-up selects visible main images for loading and layout verification. It keeps the same pages, viewports, product-switch actions and expected current routes. This is a selector correction, with no product change.

Remote process: 577aacbadf0849478b9945afe0bc9037. Exit 1. Error: Locator.scroll_into_view_if_needed, element is not visible, 29996 ms timeout.
