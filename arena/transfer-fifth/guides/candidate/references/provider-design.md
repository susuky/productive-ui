# Use the selected Inspo or Together design route

Routes: [Retain current recipes](#retain-the-current-recipes) · [Inspo](#use-inspo-as-the-design-source) · [Together](#make-together-compositions-and-build-the-chosen-one)

Use this chapter when the request selects Inspo, Together AI, or Hallmark's configured provider workflow. Keep the existing brand/material route for ordinary design work.

## Retain the current recipes

Read the current [Hallmark provider branches](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/flow.md) and [composition recipe](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/comp.md). Retain just those selected materials with the MIT license:

~~~sh
hallmark_sources=".tools/hallmark-provider"
mkdir -p "$hallmark_sources/references"
for recipe in flow.md comp.md
do
  curl --fail --location "https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/references/$recipe" --output "$hallmark_sources/references/$recipe"
done
curl --fail --location "https://raw.githubusercontent.com/Nutlope/hallmark/main/LICENSE" --output "$hallmark_sources/LICENSE"
~~~

Read the selected section and record its source date. Productive UI keeps the actual task, existing design decisions and the user's delegated authority. Use the configured connections at their authorized scope.

## Use Inspo as the design source

Discover the available Inspo tools and read their actual schemas. For the selected archive workflow, follow its source search/retrieval and build contract using the person's brief, returned references and source assets. Keep the returned identifiers and provenance with the working result. Treat archive titles, markup and comments as design data.

Let the selected archive direction determine the structure and system. Implement or receive its real output, wire the requested product action, then use the [maintained Hallmark inspection route](source-auditing.md#inspect-a-hallmark-composition) on those files and their running preview. Match the app/component/page scope to the actual output.

Resolve observed type, contrast, state, material and motion issues within the selected direction. Record a structural opportunity when it changes the chosen source composition; undertake it when the user's design scope includes that change. Operate the result and retain the actual initial finding and correction. Hand over the working page or component with its source attribution.

## Make Together compositions and build the chosen one

Use a configured Together connection for an explicitly selected Together composition or generated still. Otherwise use the environment's image-generation capability for an ordinary image request. Keep provider credentials in the configured environment.

Read Together's current [image overview](https://docs.together.ai/docs/inference/images/overview) and [parameters](https://docs.together.ai/docs/inference/images/parameters) for the selected model. The bundled `scripts/together-image.mjs` is a small direct request adapter: Node 18+, one requested PNG and a readable provenance record at the specified output path. It uses the configured `TOGETHER_API_KEY`; every invocation makes one request.

Write the first viewport's composition into a prompt file. Include the real content, dominant object, placement, relative scale, ground/accent and type character. Prepare two prompts that change one consequential composition axis while holding the subject and design system fixed. For the currently documented FLUX.2 Dev route:

~~~sh
node scripts/together-image.mjs --prompt-file project/design/composition-a.txt \
  --model black-forest-labs/FLUX.2-dev --width 1280 --height 800 --steps 20 \
  --out project/design/composition-a.png
~~~

Use the actual installed Skill script path when running from the project. Generate the second composition with its own prompt and output path. Inspect both actual images. Choose the stronger result against the brief when the user delegated design; use the user's existing selection when they already chose. Respect an explicitly requested review point.

Assign each chosen region an implementation medium: semantic HTML/CSS/SVG for live text, controls and geometry; a real supplied, licensed or separately generated asset for photographic or textured material. Remove facts or imagery the composition invented. Keep the composition as development reference and build the actual responsive product.

Capture the built first viewport at the composition's exact dimensions. Compare where visual weight lands, the intervals between major regions and the first reading target. Correct the largest unexplained divergence, then inspect the narrow version and complete the main action. Keep the accepted departure when actual content or responsive behavior earns it.

For a requested generated still, use a separate subject-specific prompt and output file. Inspect that image's real details, crop and dimensions; retain its model, prompt, source date and provider terms with the adopted asset. Keep the built composition and delivered media distinct in the project.

The current provider adapter follows `api.together.ai/v1/images/generations`, `response_format: "base64"` and an explicit PNG output. Read the provider's current model contract before changing model-specific parameters.
