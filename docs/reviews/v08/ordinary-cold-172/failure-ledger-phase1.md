# Preserved failures and input-method differences

Every failed driver command is retained verbatim in the JSONL logs. The following ledger records its resolution. Product deductions are separately fixed in scores-phase1.json.

| Driver command | Classification and resolution |
|---|---|
| 7 | UI context changed after native Link document; inspected the document editor and used native Conversation return before replying. |
| 13 | Second New conversation dialog uses labeled fields rather than the initial empty-screen placeholders; inspected the rendered controls and continued with their accessible labels. |
| 16 | Closing the book editor dismissed the management modal; reopened native 書目管理 before choosing 資料與移轉. Pending text survived. |
| 25 | Reviewer helper attempted unavailable require in the persistent evaluator. It failed before a new browser launch. Used the existing global fetch for the server-down observation. |
| 32 | Comparison helper requested the download object path property instead of file. All actual downloads had completed. Compared those existing downloaded files using file; no export action was repeated. |
| 35 | Exact text matched both the document list title and editor textarea. Used the observed native button role to choose the document. |
| 36 | A delayed attempt to click the transient Photography import-Undo control occurred after it disappeared. A later immediate native import/Undo sequence restored the prior keyboard-edited name, then native reimport restored the exported inquiry. |
| 38 | Media comparison helper used the high-level observed-media summary rather than the already-created full per-product manifests. Compared the existing raw assets and full manifests. |

## Other observed differences

- An absolute cwd argument was rejected by the transport before browser work; the remote task default cwd was the required repository.
- Initial complete input used field fill; subsequent edits and Undo/Redo used actual click and native keyboard input. No original long value was shortened.
- A rapid Photography Tab trace captured an intermediate scroll state. The actual native sequence repeated with 450ms settling kept focused controls visible; both traces are preserved.
- Native Analytics Table switching recreated DOM controls, removing some per-element enlarged-text test styles. The immediate frame is preserved. The scored Table frame was prepared from baseline, then every rendered text node was measured at actual2x with root16px/zoom1.
- Queued transport observations were followed on their same durable jobs/processes. No unknown mutation was restarted.

## Verbatim driver errors

### Command 7

    locator.fill: Timeout 30000ms exceeded.
    Call log:
    [2m  - waiting for locator('#reply-text')[22m
    
        at eval (<anonymous>:3:214)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 13

    locator.click: Timeout 30000ms exceeded.
    Call log:
    [2m  - waiting for getByPlaceholder('Full name')[22m
    
        at eval (<anonymous>:3:388)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 16

    locator.click: Timeout 30000ms exceeded.
    Call log:
    [2m  - waiting for getByRole('button', { name: '資料與移轉', exact: true })[22m
    
        at eval (<anonymous>:3:704)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 25

    ReferenceError: require is not defined
        at eval (eval at <anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:338), <anonymous>:3:29)
        at eval (eval at <anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:338), <anonymous>:3:1134)
        at Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:385)
        at process.processTicksAndRejections (node:internal/process/task_queues:104:5)

### Command 32

    TypeError [ERR_INVALID_ARG_TYPE]: The "path" argument must be of type string or an instance of Buffer or URL. Received undefined
        at Object.readFileSync (node:fs:439:14)
        at eval (eval at <anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:338), <anonymous>:3:1037)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 35

    locator.click: Error: strict mode violation: getByText('River listening exhibition — editorial and access plan', { exact: true }) resolved to 2 elements:
        1) <strong>River listening exhibition — editorial and access…</strong> aka getByRole('button', { name: 'River listening exhibition —' })
        2) <textarea rows="1" id="note-title" class="document-title" placeholder="Untitled">River listening exhibition — editorial and access…</textarea> aka getByRole('textbox', { name: 'Document title' })
    
    Call log:
    [2m  - waiting for getByText('River listening exhibition — editorial and access plan', { exact: true })[22m
    
        at eval (<anonymous>:3:195)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 36

    locator.click: Timeout 30000ms exceeded.
    Call log:
    [2m  - waiting for getByRole('button', { name: '復原匯入', exact: true })[22m
    
        at eval (<anonymous>:3:1840)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

### Command 38

    TypeError: Cannot read properties of undefined (reading 'map')
        at eval (eval at <anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:338), <anonymous>:3:589)
        at async Server.<anonymous> (/home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-172/driver.cjs:14:332)

