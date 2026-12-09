# Kanso — independent reviewer start

## User request

> 我每天用 Kanso 記工作筆記。幫我把它做得更好看、更好用，設計由妳決定；保留我完整的筆記、附件、歷史與草稿，完成能繼續日常使用的版本。

Review the app as a daily work-notes product. Establish your own criteria and decision thresholds before opening it. Keep the first result, actual failed attempts and raw evidence. Seal your product judgment before reading product source, author reports, implementation notes or other reviews.

## Frozen material

All paths are relative to `/home/nvidia/ping/productive-ui`.

- Source: `evidence/v08/actual-refinement-415/candidate-source.zip`
- Production build: `evidence/v08/actual-refinement-415/candidate-build.zip`
- Complete native workspace: `evidence/v08/actual-refinement-415/final-native-workspace.zip`
- Runtime launcher: `docs/reviews/v08/actual-refinement-415/review-runtime.mjs`

Use the complete final native workspace as the product input. It includes saved notes, versions, attachments, links, aliases and an unsaved draft. Import it through the application's native workspace import UI.

## Reproduce the runtime

Use the review directory, display and ports allocated to you. Extract only into your own review directory. The source and build archives have their project files directly at the archive root.

Expected layout:

```text
<your-review-directory>/
  candidate/
    source/
      package.json
      server/
      src/
      node_modules
    dist/
      index.html
      assets/
  runtime-data/
```

Extract `candidate-source.zip` into `candidate/source` and `candidate-build.zip` into `candidate/dist`. In this environment, create the dependency symlink only inside your own source directory:

```sh
ln -s /home/nvidia/ping/kanso/node_modules <your-review-directory>/candidate/source/node_modules
```

The dependency target and formal product repositories are read-only. For reproduction outside this prepared environment, install the dependencies described by the frozen package files in your own copy.

Start the launcher with your allocated port, using the literal route argument `.`:

```sh
KANSO_REVIEW_ROOT=<your-review-directory> \
DATA_DIR=<your-review-directory>/runtime-data \
node /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-415/review-runtime.mjs . <your-port>
```

The application listens at `http://127.0.0.1:<your-port>`; its preview service uses the next port. The launcher sets the production dist path explicitly and starts without sample-data seeding. The source's Vite cache is relative, `.vite-cache`, if a later source build is needed.

Launch a headful Chromium instance on your own allocated display with a fresh profile. Open the app, then import the complete native workspace through Settings. Retain the same profile through the review so draft state and normal navigation remain continuous.

The workspace contains `河岸修繕工作坊｜十二月計畫` and the later `十二月修繕｜西側入口試走與回訪交接`, among the other complete notes. Locate and use the work through the UI as you would in daily use.

## Native file export

In this Chromium environment, a complete workspace export can open a native File System Access Save window. That route does not emit a Playwright download event. The resulting file path is the path selected in the native window. Observe the actual window and focus it before entering the destination. Keep that browser profile.

## Runtime ownership and completion

Use one controller and the allocated resources. Do not touch another review's browser, processes, ports or files. Save your raw observations and screenshots in your own evidence directory. Close your browser, server and display normally, drain the controller output through its exit result and retain the evidence.

This file supplies the user request, candidate input and runtime mechanics. Evaluation criteria and product conclusions belong to the reviewer.
