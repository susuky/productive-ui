# Use Apple's curated heritage, web and copy materials

Routes: [Select materials](#retain-the-selected-materials) · [Heritage](#build-a-heritage-direction) · [Web screen](#build-an-apple-style-web-screen) · [Brazilian Portuguese](#write-brazilian-portuguese-interface-copy)

Use this route for retro Mac, classic iOS, Platinum, Aqua or NeXTSTEP character; an Apple-style web screen; or Brazilian Portuguese interface copy. Keep native HIG/API decisions on the existing [Apple guidance route](apple-guidance.md).

## Retain the selected materials

Read the current [Apple Design entry](https://github.com/dickwu/apple-design-skill/blob/main/SKILL.md) and obtain the selected authored files from that repository. Use this concrete acquisition for an Apple-style web build:

~~~sh
apple_sources=".tools/apple-design"
apple_origin="https://raw.githubusercontent.com/dickwu/apple-design-skill/main"
for source_file in LICENSE NOTICE.md references/web-build.md references/tokens.md assets/apple-style.css scripts/contrast.mjs
do
  mkdir -p "$apple_sources/$(dirname "$source_file")"
  curl --fail --location "$apple_origin/$source_file" --output "$apple_sources/$source_file"
done
~~~

Select the smallest applicable set:

| Requested work | Keep with LICENSE and NOTICE.md |
|---|---|
| Retro or heritage direction | `references/heritage.md` |
| Apple-style HTML/CSS screen | `references/web-build.md`, `references/tokens.md`, `assets/apple-style.css`, `scripts/contrast.mjs` |
| Brazilian Portuguese UI copy | `references/pt-br-copy.md`; add the web materials when also building a screen |

Retain relative paths, source URLs and the read date with the project. These selected authored materials carry their own MIT notice. Retrieve current Apple HIG/framework articles separately through `apple-guidance.py` for the actual platform, component and claim. Keep a material author's suggestion, a historical rule and a current Apple rule identified by their source.

## Build a heritage direction

Read `heritage.md` for the requested era's actual visual principles and superseded advice. Name the era and choose its distinguishing relationship: monochrome geometry, Platinum's restrained relief, Aqua's highlight/material treatment, or the selected historical type and icon vocabulary.

Apply that character to the task's real content and one memorable element. Keep current navigation, direct manipulation, visible commands, text scaling and accessible control behavior. Use current HIG articles to settle an operational decision. A vintage file browser still needs a usable selection, an editing path, Undo, keyboard operation and a reachable action on a short phone.

Render the chosen era at desktop and narrow sizes with the complete object and its correction. Inspect both its distinctive first frame and ordinary active state. Preserve the source edition named by the material in the design note.

## Build an Apple-style web screen

Read `web-build.md`, `tokens.md` and the selected current component articles before styling. Use `assets/apple-style.css` as selected material: preserve semantic roles, adapt the needed rules into the project's component scope, and keep the source copy intact with its notice.

Give the actual content an ordinary readable surface. Reserve translucent treatment for a functional control/navigation layer where it helps orientation. Choose wide/compact navigation from the task and available width. Preserve existing routing and controls when they already serve the product.

Keep type in relative units and use scalable line heights when adapting the stylesheet's fixed values. Use system font access and the project's licensed icons/assets. Carry the semantic roles through light/dark, active editing, failure/recovery and the completed result.

Use the retained contrast tool for the roles it implements:

~~~sh
node .tools/apple-design/scripts/contrast.mjs path/to/adapted.css
node .tools/apple-design/scripts/contrast.mjs --fg "#ffffff" --bg "#0071ec"
~~~

The stylesheet operation expects the material's semantic token names and its supported light/dark selectors. Use the pair operation for an actual added pair, compositing translucent layers over their real background first. Check meaningful text, destructive actions, placeholder text and content beneath glass in the rendered surface. Run the project's task accessibility pass, then operate keyboard focus, narrow/short layouts, both text-enlargement modes and reduced motion.

Deliver the working HTML/CSS or framework page, its relevant source citations, adapted token decisions and observed checks. Use a self-contained file when the requested artifact needs it; keep the normal project asset structure for an application.

## Write Brazilian Portuguese interface copy

Read `pt-br-copy.md` and the current HIG writing/button guidance for the affected controls. Build a small vocabulary from this product's actual actions, objects and outcomes. Apply sentence case consistently in Brazilian Portuguese, choose one term per recurring action, and keep a visible field label when a hint helps entry.

Write the actual empty, pending, error, retry and completed copy where those branches exist. Make the action name and resulting state agree. Distinguish navigating back, closing, saving and finishing through their real behavior.

Apply the copy to the screen and operate the flow. Inspect accents, wrapping, plural/amount/date formatting and screen-reader names with product-shaped content. Identify the selected Portuguese wording as project copy or the upstream author's suggestions in the work note; record an actual platform-localization observation when matching an existing system string is part of the task.

The result is the requested copy in place, plus the compact vocabulary needed to keep adjacent screens consistent.
