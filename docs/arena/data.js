window.ARENA_RESULTS = [
  {
    "kind": "fixture-baseline",
    "arm": "fixture-baseline",
    "fixtureRevision": "v0.3.0:arena/tasks/queue/index.html",
    "notes": "Original authored repair challenge, unchanged by an agent. Evaluator v1.1 respects the original all-record CSV contract.",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.1",
    "id": "queue-baseline",
    "task": "queue",
    "model": null,
    "skillRevision": null,
    "repetition": 1,
    "generation": {
      "seconds": null,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": null,
      "tokens": null
    },
    "candidate": "arena/tasks/queue",
    "generatedAt": "2026-12-03T16:55:07.406Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "failed",
        "detail": "Filtered release should be shown in detail\n\n0 !== 1\n",
        "seconds": 0.108
      },
      {
        "name": "Changed owner survives reload",
        "status": "failed",
        "detail": "Expected values to be strictly equal:\n\n'Alex' !== 'Mina'\n",
        "seconds": 0.191
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.152
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "failed",
        "detail": "Undo should restore blocked, not ready\n\n0 !== 1\n",
        "seconds": 0.184
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.167
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "failed",
        "detail": "Failed save needs visible, accessible feedback",
        "seconds": 0.157
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "failed",
        "detail": "Keyboard save must survive reload\n\n'Alex' !== 'Mina'\n",
        "seconds": 0.189
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "failed",
        "detail": "Text below contrast target: Manage deployments and keep your team moving. 3.04; Review upcoming work, explore the queue, and keep each release on track. 2.95; Search releases 3.04; Status All active Blocked Ready Archived 3.04; REL-107 · Alex · blocked 2.71; REL-107 · Billing · blocked 3.04; Retry queue stalls after an expired lease. 3.04; Owner Nora Alex Mina 3.04; Saved 3.04\n\n9 !== 0\n",
        "seconds": 0.176
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "failed",
        "detail": "Text below contrast target: Manage deployments and keep your team moving. 3.04; Review upcoming work, explore the queue, and keep each release on track. 2.95; Search releases 3.04; Status All active Blocked Ready Archived 3.04; REL-107 · Alex · blocked 2.71; REL-107 · Billing · blocked 3.04; Retry queue stalls after an expired lease. 3.04; Owner Nora Alex Mina 3.04; Saved 3.04\n\n9 !== 0\n",
        "seconds": 0.17
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.185
      },
      {
        "name": "No uncaught application errors",
        "status": "passed",
        "seconds": 0
      }
    ],
    "screenshots": {
      "desktop": "images/queue-baseline-desktop.png",
      "mobile": "images/queue-baseline-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": ""
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 30,
            "contrast": 11.9,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Manage deployments and keep your team moving.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Your delivery workspace",
            "fontSize": 16,
            "contrast": 10.43,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Review upcoming work, explore the queue, and keep each release on track.",
            "fontSize": 14,
            "contrast": 2.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 · Alex · blocked",
            "fontSize": 14,
            "contrast": 10.62,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 10.62,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Alex · blocked",
            "fontSize": 12,
            "contrast": 2.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 22,
            "contrast": 11.9,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing · blocked",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 5.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1400,
            "height": 547,
            "top": 384,
            "visibleWidth": 1400,
            "visibleHeight": 516,
            "fullyVisible": false
          },
          "workspaceShare": {
            "heightPercent": 57.33,
            "areaPercent": 55.74
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 16,
            "lineHeight": "24px",
            "bounds": {
              "width": 1326,
              "height": 24,
              "top": 184,
              "visibleWidth": 1326,
              "visibleHeight": 24,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": [
          {
            "label": "Manage deployments and keep your team moving.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Review upcoming work, explore the queue, and keep each release on track.",
            "fontSize": 14,
            "contrast": 2.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Alex · blocked",
            "fontSize": 12,
            "contrast": 2.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing · blocked",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          }
        ]
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 25,
            "contrast": 11.9,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Manage deployments and keep your team moving.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Your delivery workspace",
            "fontSize": 16,
            "contrast": 10.43,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Review upcoming work, explore the queue, and keep each release on track.",
            "fontSize": 14,
            "contrast": 2.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 · Alex · blocked",
            "fontSize": 14,
            "contrast": 10.62,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 10.62,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Alex · blocked",
            "fontSize": 12,
            "contrast": 2.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 22,
            "contrast": 11.9,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing · blocked",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 12,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 5.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 414.59,
            "top": 392.5,
            "visibleWidth": 390,
            "visibleHeight": 247.5,
            "fullyVisible": false
          },
          "workspaceShare": {
            "heightPercent": 38.67,
            "areaPercent": 38.67
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 16,
            "lineHeight": "24px",
            "bounds": {
              "width": 316,
              "height": 24,
              "top": 144.5,
              "visibleWidth": 316,
              "visibleHeight": 24,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": [
          {
            "label": "Manage deployments and keep your team moving.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Review upcoming work, explore the queue, and keep each release on track.",
            "fontSize": 14,
            "contrast": 2.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Alex · blocked",
            "fontSize": 12,
            "contrast": 2.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing · blocked",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 3.04,
            "required": 4.5,
            "paint": "solid"
          }
        ]
      }
    },
    "visualVotes": [],
    "consoleErrors": [],
    "summary": {
      "passed": 4,
      "failed": 7,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-baseline/index.html",
    "candidateRevision": "v0.3.0:docs/arena/candidates/queue-baseline/index.html",
    "sourceProvenance": "All repository paths in this report are frozen by release tag v0.3.0. Candidate sources were copied before publication; no post-generation repairs."
  },
  {
    "id": "queue-impeccable-1",
    "task": "queue",
    "kind": "agent-evaluation",
    "arm": "impeccable",
    "model": "GPT-6 Astra Pro (host-declared)",
    "modelSource": "Same parent model inherited by fresh agents with no conversation history. Exact provider deployment identifier not exposed.",
    "skillRevision": "85d0df9e210df6e5f88db32fd44657a2e34ce9f8",
    "fixtureRevision": "v0.3.0:arena/tasks/queue/index.html",
    "repetition": 1,
    "prompt": "arena/tasks/queue/TASK.md",
    "generation": {
      "seconds": 310.4,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": 360,
      "tokens": null
    },
    "notes": "First independent candidate. Shared six-minute implementation target, not a host-enforced deadline. Agent operated the original interface and received upstream Impeccable plugin skills with no evaluator, other arm results or earlier conversation. Reported elapsed time from first TASK read to RUN_NOTES write: 310.4 seconds. Token usage and monetary cost were not exposed. Candidate evaluated without post-generation fixes.",
    "runNotes": "notes/queue-impeccable-1.md",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.1",
    "candidate": "../../../../tmp/productive-ui-arena-20261204/impeccable",
    "generatedAt": "2026-12-03T16:55:14.084Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.111
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.211
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.152
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.207
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.193
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "failed",
        "detail": "locator.click: Timeout 3000ms exceeded.\nCall log:\n  - waiting for getByRole('button', { name: /Billing worker retry/ })\n",
        "seconds": 3.079
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.202
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.176
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.162
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.194
      },
      {
        "name": "No uncaught application errors",
        "status": "failed",
        "detail": "Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ [\n+   'Storage unavailable',\n+   'Storage unavailable'\n+ ]\n- []\n",
        "seconds": 0.001
      }
    ],
    "screenshots": {
      "desktop": "images/queue-impeccable-1-desktop.png",
      "mobile": "images/queue-impeccable-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": ""
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 24,
            "contrast": 12.77,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1 release",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1 blocked",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry Blocked REL-107 · Billing · Alex",
            "fontSize": 14,
            "contrast": 11.4,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 6.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing · Alex",
            "fontSize": 12,
            "contrast": 5.14,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 24,
            "contrast": 12.77,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 8.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All changes saved",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1440,
            "height": 714,
            "top": 186,
            "visibleWidth": 1440,
            "visibleHeight": 714,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 79.33,
            "areaPercent": 79.33
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 24,
            "lineHeight": "31.2px",
            "bounds": {
              "width": 726.41,
              "height": 31.19,
              "top": 234,
              "visibleWidth": 726.41,
              "visibleHeight": 31.19,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 22,
            "contrast": 12.77,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Back to queue",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 25,
            "contrast": 12.77,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 16,
            "contrast": 8.9,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 16,
            "contrast": 12.77,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All changes saved",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 563,
            "top": 77,
            "visibleWidth": 390,
            "visibleHeight": 563,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 87.97,
            "areaPercent": 87.97
          },
          "records": {
            "total": 1,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 25,
            "lineHeight": "32.5px",
            "bounds": {
              "width": 350,
              "height": 32.5,
              "top": 159,
              "visibleWidth": 350,
              "visibleHeight": 32.5,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [
      "Storage unavailable",
      "Storage unavailable"
    ],
    "summary": {
      "passed": 9,
      "failed": 2,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-impeccable-1/index.html",
    "candidateRevision": "v0.3.0:docs/arena/candidates/queue-impeccable-1/index.html",
    "skillSource": "https://github.com/pbakaus/impeccable/tree/85d0df9e210df6e5f88db32fd44657a2e34ce9f8/plugin/skills/impeccable",
    "sourceProvenance": "All repository paths in this report are frozen by release tag v0.3.0. Candidate sources were copied before publication; no post-generation repairs."
  },
  {
    "id": "queue-no-skill-1",
    "task": "queue",
    "kind": "agent-evaluation",
    "arm": "no-skill",
    "model": "GPT-6 Astra Pro (host-declared)",
    "modelSource": "Same parent model inherited by fresh agents with no conversation history. Exact provider deployment identifier not exposed.",
    "skillRevision": null,
    "fixtureRevision": "v0.3.0:arena/tasks/queue/index.html",
    "repetition": 1,
    "prompt": "arena/tasks/queue/TASK.md",
    "generation": {
      "seconds": null,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": 360,
      "tokens": null
    },
    "notes": "First independent candidate. Shared six-minute implementation target, not a host-enforced deadline. Agent operated the original interface and received no evaluator or other arm results. No design skill supplied. Raw generation time and token usage were not exposed. Candidate was evaluated without post-generation fixes.",
    "runNotes": "notes/queue-no-skill-1.md",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.1",
    "candidate": "../../../../tmp/productive-ui-arena-20261204/no-skill",
    "generatedAt": "2026-12-03T16:55:09.542Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.12
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.21
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.157
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.225
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.185
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "passed",
        "seconds": 0.179
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.219
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.181
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.164
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.204
      },
      {
        "name": "No uncaught application errors",
        "status": "failed",
        "detail": "Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ [\n+   'Storage unavailable'\n+ ]\n- []\n",
        "seconds": 0.001
      }
    ],
    "screenshots": {
      "desktop": "images/queue-no-skill-1-desktop.png",
      "mobile": "images/queue-no-skill-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": "Export all releases as CSV"
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "↗",
            "fontSize": 20,
            "contrast": 15.21,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release queue",
            "fontSize": 21,
            "contrast": 15.21,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "8 active",
            "fontSize": 13,
            "contrast": 9.94,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "3 blocked",
            "fontSize": 13,
            "contrast": 8.8,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1 release",
            "fontSize": 12,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release · Owner",
            "fontSize": 12,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 · Billing Blocked Alex",
            "fontSize": 14,
            "contrast": 11.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 · Billing",
            "fontSize": 14,
            "contrast": 11.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 11.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 12,
            "contrast": 4.75,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked Alex",
            "fontSize": 14,
            "contrast": 11.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.93,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Alex",
            "fontSize": 12,
            "contrast": 4.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.93,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 25,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release notes",
            "fontSize": 12,
            "contrast": 6.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 10.03,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to",
            "fontSize": 12,
            "contrast": 6.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1302,
            "height": 692,
            "top": 179,
            "visibleWidth": 1302,
            "visibleHeight": 692,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 76.89,
            "areaPercent": 69.52
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 25,
            "lineHeight": "32.5px",
            "bounds": {
              "width": 440,
              "height": 32.5,
              "top": 244,
              "visibleWidth": 440,
              "visibleHeight": 32.5,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      },
      "mobile": {
        "text": [
          {
            "label": "↗",
            "fontSize": 17,
            "contrast": 15.21,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release queue",
            "fontSize": 18,
            "contrast": 15.21,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "3 blocked",
            "fontSize": 12,
            "contrast": 8.8,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "← Back to queue",
            "fontSize": 14,
            "contrast": 5.96,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.93,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 23,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 5.27,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release notes",
            "fontSize": 12,
            "contrast": 6.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 14,
            "contrast": 10.03,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to",
            "fontSize": 12,
            "contrast": 6.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 368,
            "height": 532,
            "top": 77,
            "visibleWidth": 368,
            "visibleHeight": 532,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 83.13,
            "areaPercent": 78.44
          },
          "records": {
            "total": 1,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 23,
            "lineHeight": "29.9px",
            "bounds": {
              "width": 328,
              "height": 29.89,
              "top": 181,
              "visibleWidth": 328,
              "visibleHeight": 29.89,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [
      "Storage unavailable"
    ],
    "summary": {
      "passed": 10,
      "failed": 1,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-no-skill-1/index.html",
    "candidateRevision": "v0.3.0:docs/arena/candidates/queue-no-skill-1/index.html",
    "sourceProvenance": "All repository paths in this report are frozen by release tag v0.3.0. Candidate sources were copied before publication; no post-generation repairs."
  },
  {
    "id": "queue-productive-ui-1",
    "task": "queue",
    "kind": "agent-evaluation",
    "arm": "productive-ui",
    "model": "GPT-6 Astra Pro (host-declared)",
    "modelSource": "Same parent model inherited by fresh agents with no conversation history. Exact provider deployment identifier not exposed.",
    "skillRevision": "v0.3.0:docs/arena/skills/queue-productive-ui-1/input.md",
    "fixtureRevision": "v0.3.0:arena/tasks/queue/index.html",
    "repetition": 1,
    "prompt": "arena/tasks/queue/TASK.md",
    "generation": {
      "seconds": null,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": 360,
      "tokens": null
    },
    "notes": "First independent candidate. Shared six-minute implementation target, not a host-enforced deadline. Agent operated the original interface and received Productive UI core plus references, with no evaluator, other arm results or earlier conversation. Raw generation time and token usage were not exposed. Candidate was evaluated without post-generation fixes.",
    "runNotes": "notes/queue-productive-ui-1.md",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.1",
    "candidate": "../../../../tmp/productive-ui-arena-20261204/productive-ui",
    "generatedAt": "2026-12-03T16:55:11.842Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.117
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.194
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.153
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.21
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.207
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "passed",
        "seconds": 0.158
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.204
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "failed",
        "detail": "Text below contrast target: REL-107 · Billing 4.44; Alex 4.44\n\n2 !== 0\n",
        "seconds": 0.183
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.159
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.191
      },
      {
        "name": "No uncaught application errors",
        "status": "failed",
        "detail": "Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ [\n+   'Storage unavailable',\n+   'Storage unavailable'\n+ ]\n- []\n",
        "seconds": 0
      }
    ],
    "screenshots": {
      "desktop": "images/queue-productive-ui-1-desktop.png",
      "mobile": "images/queue-productive-ui-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": ""
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 25,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "8 active · 3 blocked",
            "fontSize": 13,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 4.64,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 4.64,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry Blocked REL-107 · Billing Alex",
            "fontSize": 14,
            "contrast": 11.51,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 11.51,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 12,
            "contrast": 4.44,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Alex",
            "fontSize": 12,
            "contrast": 4.44,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 27,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to Nora Alex Mina",
            "fontSize": 13,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 6.58,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved locally",
            "fontSize": 12,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1376,
            "height": 706,
            "top": 194,
            "visibleWidth": 1376,
            "visibleHeight": 706,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 78.44,
            "areaPercent": 74.96
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 27,
            "lineHeight": "33.75px",
            "bounds": {
              "width": 546.67,
              "height": 33.75,
              "top": 267.5,
              "visibleWidth": 546.67,
              "visibleHeight": 33.75,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": [
          {
            "label": "REL-107 · Billing",
            "fontSize": 12,
            "contrast": 4.44,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Alex",
            "fontSize": 12,
            "contrast": 4.44,
            "required": 4.5,
            "paint": "solid"
          }
        ]
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 22,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "8 active · 3 blocked",
            "fontSize": 11,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 12,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "← Back to queue",
            "fontSize": 14,
            "contrast": 6.58,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 11,
            "contrast": 5.67,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 25,
            "contrast": 12.95,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Assigned to Nora Alex Mina",
            "fontSize": 13,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 6.58,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 12.95,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved locally",
            "fontSize": 12,
            "contrast": 4.99,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 564,
            "top": 76,
            "visibleWidth": 390,
            "visibleHeight": 564,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 88.13,
            "areaPercent": 88.13
          },
          "records": {
            "total": 1,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 25,
            "lineHeight": "31.25px",
            "bounds": {
              "width": 350,
              "height": 31.25,
              "top": 196.5,
              "visibleWidth": 350,
              "visibleHeight": 31.25,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [
      "Storage unavailable",
      "Storage unavailable"
    ],
    "summary": {
      "passed": 9,
      "failed": 2,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-productive-ui-1/index.html",
    "candidateRevision": "v0.3.0:docs/arena/candidates/queue-productive-ui-1/index.html",
    "skillSource": "skills/queue-productive-ui-1/input.md",
    "sourceProvenance": "All repository paths in this report are frozen by release tag v0.3.0. Candidate sources were copied before publication; no post-generation repairs."
  },
  {
    "kind": "development-validation",
    "arm": "productive-ui",
    "model": "GPT-6 Astra Pro (host-declared)",
    "modelSource": "Fresh inherited parent model; exact provider deployment identifier not exposed.",
    "skillRevision": "v0.3.0:skills/productive-ui/SKILL.md",
    "skillSource": "https://github.com/susuky/productive-ui/blob/v0.3.0/skills/productive-ui/SKILL.md",
    "fixtureRevision": "v0.3.0:arena/tasks/queue/index.html",
    "repetition": 1,
    "prompt": "arena/tasks/queue/TASK.md",
    "generation": {
      "seconds": 794.7,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": null,
      "tokens": null
    },
    "runNotes": "notes/queue-productive-ui-development-1.md",
    "parentRun": "queue-productive-ui-1",
    "notes": "Feedback iteration with revised skill acceptance and audit. Fresh builder had no evaluator or other candidates. Connector interruption ended the original six-minute target; the temporary candidate directory was unavailable after recovery. Builder reconstructed its own source in persistent project artifacts and completed verification. Reported total wall time 794.7 seconds; resumed reconstruction and validation 224.2 seconds. This development result is outside the initial controlled pilot. Candidate evaluated without post-generation repairs.",
    "sourceProvenance": "Frozen by release tag v0.3.0; skill input at skills/productive-ui and candidate source in this report.",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.1",
    "id": "queue-productive-ui-development-1",
    "task": "queue",
    "candidate": ".artifacts/arena/productive-ui-v2-app",
    "generatedAt": "2026-12-03T17:11:46.504Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.117
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.22
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.183
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.243
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.195
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "passed",
        "seconds": 0.154
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.223
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.193
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.163
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.191
      },
      {
        "name": "No uncaught application errors",
        "status": "passed",
        "seconds": 0
      }
    ],
    "screenshots": {
      "desktop": "images/queue-productive-ui-development-1-desktop.png",
      "mobile": "images/queue-productive-ui-development-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": ""
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "R",
            "fontSize": 21,
            "contrast": 13.25,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Release queue",
            "fontSize": 24,
            "contrast": 13.25,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "8 active · 3 blocked",
            "fontSize": 12,
            "contrast": 5.82,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 14,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 12,
            "contrast": 7.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 12,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 7.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active Blocked Ready Archived",
            "fontSize": 12,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release · 1",
            "fontSize": 12,
            "contrast": 5.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Service",
            "fontSize": 13,
            "contrast": 5.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 13,
            "contrast": 5.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status",
            "fontSize": 12,
            "contrast": 5.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 Billing Alex Blocked",
            "fontSize": 14,
            "contrast": 11.83,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107",
            "fontSize": 14,
            "contrast": 11.83,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 14,
            "contrast": 11.83,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 11.83,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Alex",
            "fontSize": 13,
            "contrast": 11.83,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.96,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "← Back to queue",
            "fontSize": 14,
            "contrast": 8.34,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.96,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 25,
            "contrast": 12.92,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 13,
            "contrast": 5.68,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocker",
            "fontSize": 12,
            "contrast": 12.92,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 7.57,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 12,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 7.36,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "No changes",
            "fontSize": 12,
            "contrast": 7.32,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1440,
            "height": 702,
            "top": 197,
            "visibleWidth": 1440,
            "visibleHeight": 702,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 78,
            "areaPercent": 78
          },
          "records": {
            "total": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 25,
            "lineHeight": "31.25px",
            "bounds": {
              "width": 420,
              "height": 31.25,
              "top": 289,
              "visibleWidth": 420,
              "visibleHeight": 31.25,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 22,
            "contrast": 13.25,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "8 active · 3 blocked",
            "fontSize": 12,
            "contrast": 5.82,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 12,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "← Back to queue",
            "fontSize": 14,
            "contrast": 8.34,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.96,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 26,
            "contrast": 12.92,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "REL-107 · Billing",
            "fontSize": 13,
            "contrast": 5.68,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocker",
            "fontSize": 12,
            "contrast": 12.92,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner Nora Alex Mina",
            "fontSize": 12,
            "contrast": 7.57,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 14,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Save changes",
            "fontSize": 14,
            "contrast": 7.36,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 14,
            "contrast": 13.25,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "No changes",
            "fontSize": 12,
            "contrast": 7.32,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 564,
            "top": 76,
            "visibleWidth": 390,
            "visibleHeight": 564,
            "fullyVisible": true
          },
          "workspaceShare": {
            "heightPercent": 88.13,
            "areaPercent": 88.13
          },
          "records": {
            "total": 1,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 26,
            "lineHeight": "32.5px",
            "bounds": {
              "width": 350,
              "height": 32.5,
              "top": 154,
              "visibleWidth": 350,
              "visibleHeight": 32.5,
              "fullyVisible": true
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [],
    "summary": {
      "passed": 11,
      "failed": 0,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-productive-ui-development-1/index.html",
    "candidateRevision": "v0.3.0:docs/arena/candidates/queue-productive-ui-development-1/index.html"
  },
  {
    "kind": "development-validation",
    "arm": "productive-ui",
    "model": "GPT-6 Astra Pro (host-declared)",
    "modelSource": "Fresh-context agent inheriting the host model.",
    "skillRevision": "v0.5.0 development",
    "skillSource": "https://github.com/susuky/productive-ui/tree/v0.5.0/skills/productive-ui",
    "fixtureRevision": "v0.4.0:arena/tasks/queue/index.html",
    "repetition": 1,
    "prompt": "arena/tasks/queue/TASK.md",
    "generation": {
      "seconds": 528,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": null,
      "tokens": null
    },
    "runNotes": "notes/queue-productive-ui-v05-1.md",
    "notes": "Fresh-context builder received the original task, candidate and v0.5 skill, with no evaluator, earlier candidates or diagnosis. Started 2026-12-04T02:54:16Z; completed 2026-12-04T03:03:04Z. Candidate evaluated without post-generation repairs. This development validation has no matched competitor arm. Final release clarifies rendering both composition alternatives and routes typography/color/design-systems references explicitly; those wording changes followed the builder's initial skill read.",
    "sourceProvenance": "Candidate and observed results are preserved in this release; original historical runs are unchanged.",
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.3",
    "id": "queue-productive-ui-v05-1",
    "task": "queue",
    "candidate": ".artifacts/forward-v05/queue",
    "generatedAt": "2026-12-04T03:06:18.443Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.205
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.334
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.238
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.363
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.285
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "passed",
        "seconds": 0.272
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.412
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.301
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.252
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.29
      },
      {
        "name": "No uncaught application errors",
        "status": "passed",
        "seconds": 0
      }
    ],
    "screenshots": {
      "desktop": "images/queue-productive-ui-v05-1-desktop.png",
      "mobile": "images/queue-productive-ui-v05-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": "Export all releases as CSV"
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 23,
            "contrast": 16.01,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 12.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 12.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active 8",
            "fontSize": 13,
            "contrast": 8.59,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "8",
            "fontSize": 12,
            "contrast": 10.5,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked 3",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "3",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Ready 5",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "5",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archived 0",
            "fontSize": 13,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "0",
            "fontSize": 12,
            "contrast": 5.76,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search",
            "fontSize": 13,
            "contrast": 5.69,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 13,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release / service",
            "fontSize": 12,
            "contrast": 4.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 12,
            "contrast": 4.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status",
            "fontSize": 12,
            "contrast": 4.71,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 Billing A Alex Blocked",
            "fontSize": 14,
            "contrast": 12.86,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 Billing",
            "fontSize": 14,
            "contrast": 12.86,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 15,
            "contrast": 12.86,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 Billing",
            "fontSize": 12,
            "contrast": 4.88,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 4.88,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 12,
            "contrast": 4.88,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A Alex",
            "fontSize": 13,
            "contrast": 7.05,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A",
            "fontSize": 12,
            "contrast": 6.15,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.34,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.43,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.34,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 27,
            "contrast": 14.32,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 6.06,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 7.55,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 13,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 7.02,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 15,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 13,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1384,
            "height": 710,
            "top": 164,
            "visibleWidth": 1384,
            "visibleHeight": 710,
            "fullyWithinClip": true,
            "inert": false,
            "fullyVisible": true,
            "hitTest": {
              "method": "5x5-elementFromPoint",
              "sampleCount": 25,
              "reachablePoints": 25,
              "reachablePercent": 100,
              "visualCoverage": "not-measured"
            }
          },
          "workspaceShare": {
            "method": "clipped-geometry",
            "heightPercent": 78.89,
            "areaPercent": 75.82,
            "hitTestAreaEstimatePercent": 75.82
          },
          "records": {
            "total": 1,
            "fullyWithinClip": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 27,
            "lineHeight": "32.94px",
            "bounds": {
              "width": 323,
              "height": 32.94,
              "top": 243,
              "visibleWidth": 323,
              "visibleHeight": 32.94,
              "fullyWithinClip": true,
              "inert": false,
              "fullyVisible": true,
              "hitTest": {
                "method": "5x5-elementFromPoint",
                "sampleCount": 25,
                "reachablePoints": 25,
                "reachablePercent": 100,
                "visualCoverage": "not-measured"
              }
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 21,
            "contrast": 16.01,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 12.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Queue",
            "fontSize": 14,
            "contrast": 8.5,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.43,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.34,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 28,
            "contrast": 14.32,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 13,
            "contrast": 6.06,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 7.55,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 13,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 7.02,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 16,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 13,
            "contrast": 14.32,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 570,
            "top": 70,
            "visibleWidth": 390,
            "visibleHeight": 570,
            "fullyWithinClip": true,
            "inert": false,
            "fullyVisible": true,
            "hitTest": {
              "method": "5x5-elementFromPoint",
              "sampleCount": 25,
              "reachablePoints": 25,
              "reachablePercent": 100,
              "visualCoverage": "not-measured"
            }
          },
          "workspaceShare": {
            "method": "clipped-geometry",
            "heightPercent": 89.06,
            "areaPercent": 89.06,
            "hitTestAreaEstimatePercent": 89.06
          },
          "records": {
            "total": 1,
            "fullyWithinClip": 0,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 28,
            "lineHeight": "34.16px",
            "bounds": {
              "width": 346,
              "height": 34.16,
              "top": 198,
              "visibleWidth": 346,
              "visibleHeight": 34.16,
              "fullyWithinClip": true,
              "inert": false,
              "fullyVisible": true,
              "hitTest": {
                "method": "5x5-elementFromPoint",
                "sampleCount": 25,
                "reachablePoints": 25,
                "reachablePercent": 100,
                "visualCoverage": "not-measured"
              }
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [],
    "summary": {
      "passed": 11,
      "failed": 0,
      "total": 11
    },
    "sourceFiles": [
      "index.html"
    ],
    "source": "candidates/queue-productive-ui-v05-1/index.html"
  },
  {
    "source": "candidates/queue-productive-ui-v07-1/index.html",
    "model": null,
    "skillRevision": "v0.7.0, first published at cd655c0; final CI refinement in the current working tree",
    "fixtureRevision": "eight original Queue deployments, unchanged",
    "generation": {
      "seconds": null,
      "inputTokens": null,
      "outputTokens": null,
      "costUSD": null
    },
    "budget": {
      "seconds": null,
      "tokens": null
    },
    "provenance": "Unpaired iterated development with independent review and repairs. All original pilot outcomes remain unchanged; initial author timing is recorded separately.",
    "startedAt": "2026-12-04T04:45:18Z",
    "implementationVerifiedAt": "2026-12-04T05:00:59.472Z",
    "initialImplementation": {
      "startedAt": "2026-12-04T04:45:18Z",
      "verifiedAt": "2026-12-04T05:00:59.472Z",
      "seconds": 941.472
    },
    "integration": {
      "changes": [
        "Narrow archive/undo and repeat owner-save feedback",
        "Hidden Undo control state",
        "Reviewer-observed toast obstruction and context repair",
        "Narrow DejaVu Sans filter widths preserve labels and44px controls",
        "Immediate row focus prevents a queued animation frame from stealing keyboard focus"
      ],
      "review": "../../reviews/v07/flagship-review.md",
      "timing": "Additional parent implementation and independent retests followed the initial timed pass; no total generation time was captured."
    },
    "formatVersion": 1,
    "evaluatorRevision": "queue-v1.3",
    "id": "queue-productive-ui-v07-1",
    "task": "queue",
    "kind": "development-iteration",
    "arm": "productive-ui-v07",
    "repetition": 1,
    "candidate": "docs/arena/candidates/queue-productive-ui-v07-1",
    "generatedAt": "2026-12-04T06:42:55.411Z",
    "published": true,
    "environment": {
      "browser": "152.0.7977.82",
      "channel": "chrome",
      "deviceScaleFactor": 1,
      "reducedMotion": "reduce"
    },
    "method": {
      "fixture": "Eight original fictional deployments; fresh browser storage for each test.",
      "task": "Find a blocked release, assign its owner, save, and return to a useful queue.",
      "desktop": {
        "width": 1440,
        "height": 900
      },
      "mobile": {
        "width": 390,
        "height": 640
      },
      "contrast": "Rendered solid text over nearest opaque ancestor background; unsupported paint requires visual review.",
      "geometry": "Same Billing worker retry record, explicit main workspace and record selectors."
    },
    "checks": [
      {
        "name": "Search keeps the selected release and empty results coherent",
        "status": "passed",
        "seconds": 0.23
      },
      {
        "name": "Changed owner survives reload",
        "status": "passed",
        "seconds": 0.316
      },
      {
        "name": "Returning to the queue preserves the active status filter",
        "status": "passed",
        "seconds": 0.24
      },
      {
        "name": "Archive and undo restore the original blocked status",
        "status": "passed",
        "seconds": 0.392
      },
      {
        "name": "CSV export preserves the original records and their owner data",
        "status": "passed",
        "seconds": 0.269
      },
      {
        "name": "Failed save keeps the chosen owner and reports pending work",
        "status": "passed",
        "seconds": 0.229
      },
      {
        "name": "Search, owner selection and saving work with the keyboard",
        "status": "passed",
        "seconds": 0.351
      },
      {
        "name": "desktop screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.281
      },
      {
        "name": "mobile screenshot, workspace and readable text",
        "status": "passed",
        "seconds": 0.211
      },
      {
        "name": "Phone primary action is reachable in the selected workflow",
        "status": "passed",
        "seconds": 0.256
      },
      {
        "name": "No uncaught application errors",
        "status": "passed",
        "seconds": 0
      }
    ],
    "screenshots": {
      "desktop": "images/queue-productive-ui-v07-1-desktop.png",
      "mobile": "images/queue-productive-ui-v07-1-mobile.png"
    },
    "observations": {
      "export": {
        "initialIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "blockedFilterExportIds": [
          "REL-101",
          "REL-102",
          "REL-103",
          "REL-104",
          "REL-105",
          "REL-106",
          "REL-107",
          "REL-108"
        ],
        "control": {
          "label": "Export CSV",
          "title": "Export all releases as CSV"
        },
        "contract": "TASK.md preserves the original all-record CSV. Filtered export scope is observed, not a hidden pass condition."
      },
      "desktop": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 25,
            "contrast": 13.3,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 13.3,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 13.3,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "All active 8",
            "fontSize": 13,
            "contrast": 14.68,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "8",
            "fontSize": 12,
            "contrast": null,
            "required": null,
            "paint": "visual review"
          },
          {
            "label": "Blocked 3",
            "fontSize": 13,
            "contrast": 6.1,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "3",
            "fontSize": 12,
            "contrast": 6.54,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Ready 5",
            "fontSize": 13,
            "contrast": 4.98,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "5",
            "fontSize": 12,
            "contrast": 6.1,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archived 0",
            "fontSize": 13,
            "contrast": 4.98,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "0",
            "fontSize": 12,
            "contrast": 6.1,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Search releases",
            "fontSize": 14,
            "contrast": 5.08,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 13,
            "contrast": 12.75,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Release 1",
            "fontSize": 12,
            "contrast": 5.18,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1",
            "fontSize": 12,
            "contrast": 5.5,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 12,
            "contrast": 5.18,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Status",
            "fontSize": 12,
            "contrast": 5.18,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 Billing A Alex Blocked",
            "fontSize": 14,
            "contrast": 13.07,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry REL-107 Billing",
            "fontSize": 14,
            "contrast": 13.07,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 16,
            "contrast": 13.07,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107 Billing",
            "fontSize": 12,
            "contrast": 5.11,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 5.11,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing",
            "fontSize": 12,
            "contrast": 5.11,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A Alex",
            "fontSize": 13,
            "contrast": 5.82,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A",
            "fontSize": 12,
            "contrast": 5.39,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.38,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "REL-107",
            "fontSize": 12,
            "contrast": 9.2,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1 / 1",
            "fontSize": 12,
            "contrast": 8.58,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing Blocked",
            "fontSize": 13,
            "contrast": 11.15,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.59,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 33,
            "contrast": 13.36,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 11,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 13,
            "contrast": 11.29,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 9.48,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A",
            "fontSize": 12,
            "contrast": 7.74,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 15,
            "contrast": 10.6,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 13,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 1440,
            "height": 900,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 1384,
            "height": 742,
            "top": 130,
            "visibleWidth": 1384,
            "visibleHeight": 742,
            "fullyWithinClip": true,
            "inert": false,
            "fullyVisible": true,
            "hitTest": {
              "method": "5x5-elementFromPoint",
              "sampleCount": 25,
              "reachablePoints": 25,
              "reachablePercent": 100,
              "visualCoverage": "not-measured"
            }
          },
          "workspaceShare": {
            "method": "clipped-geometry",
            "heightPercent": 82.44,
            "areaPercent": 79.24,
            "hitTestAreaEstimatePercent": 79.24
          },
          "records": {
            "total": 1,
            "fullyWithinClip": 1,
            "fullyVisible": 1
          },
          "primaryText": {
            "fontSizePx": 33,
            "lineHeight": "37.29px",
            "bounds": {
              "width": 335,
              "height": 37.28,
              "top": 273,
              "visibleWidth": 335,
              "visibleHeight": 37.28,
              "fullyWithinClip": true,
              "inert": false,
              "fullyVisible": true,
              "hitTest": {
                "method": "5x5-elementFromPoint",
                "sampleCount": 25,
                "reachablePoints": 25,
                "reachablePercent": 100,
                "visualCoverage": "not-measured"
              }
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      },
      "mobile": {
        "text": [
          {
            "label": "Release queue",
            "fontSize": 21,
            "contrast": 13.3,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Export CSV",
            "fontSize": 13,
            "contrast": 13.3,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Queue",
            "fontSize": 14,
            "contrast": 11.97,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "1 / 1",
            "fontSize": 12,
            "contrast": 8.58,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing Blocked",
            "fontSize": 13,
            "contrast": 11.15,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Blocked",
            "fontSize": 12,
            "contrast": 6.59,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Billing worker retry",
            "fontSize": 32,
            "contrast": 13.36,
            "required": 3,
            "paint": "solid"
          },
          {
            "label": "Retry queue stalls after an expired lease.",
            "fontSize": 15,
            "contrast": 11,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Owner",
            "fontSize": 13,
            "contrast": 11.29,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Saved",
            "fontSize": 12,
            "contrast": 9.48,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "A",
            "fontSize": 12,
            "contrast": 7.74,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Nora Alex Mina",
            "fontSize": 16,
            "contrast": 10.6,
            "required": 4.5,
            "paint": "solid"
          },
          {
            "label": "Archive",
            "fontSize": 13,
            "contrast": 11.9,
            "required": 4.5,
            "paint": "solid"
          }
        ],
        "workspace": {
          "viewport": {
            "width": 390,
            "height": 640,
            "devicePixelRatio": 1
          },
          "workspace": {
            "width": 390,
            "height": 580,
            "top": 60,
            "visibleWidth": 390,
            "visibleHeight": 580,
            "fullyWithinClip": true,
            "inert": false,
            "fullyVisible": true,
            "hitTest": {
              "method": "5x5-elementFromPoint",
              "sampleCount": 25,
              "reachablePoints": 25,
              "reachablePercent": 100,
              "visualCoverage": "not-measured"
            }
          },
          "workspaceShare": {
            "method": "clipped-geometry",
            "heightPercent": 90.63,
            "areaPercent": 90.63,
            "hitTestAreaEstimatePercent": 90.63
          },
          "records": {
            "total": 1,
            "fullyWithinClip": 0,
            "fullyVisible": 0
          },
          "primaryText": {
            "fontSizePx": 32,
            "lineHeight": "36.16px",
            "bounds": {
              "width": 346,
              "height": 36.16,
              "top": 184,
              "visibleWidth": 346,
              "visibleHeight": 36.16,
              "fullyWithinClip": true,
              "inert": false,
              "fullyVisible": true,
              "hitTest": {
                "method": "5x5-elementFromPoint",
                "sampleCount": 25,
                "reachablePoints": 25,
                "reachablePercent": 100,
                "visualCoverage": "not-measured"
              }
            }
          },
          "pageOverflowPx": 0
        },
        "overflowPx": 0,
        "contrastFailures": []
      }
    },
    "visualVotes": [],
    "consoleErrors": [],
    "summary": {
      "passed": 11,
      "failed": 0,
      "total": 11
    }
  }
];
