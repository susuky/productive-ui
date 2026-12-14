const sample = {
  "asOf": "2026-12-14",
  "assets": [
    { "id": "T-001", "name": "Cordless drill" },
    { "id": "T-002", "name": "Cordless drill" },
    { "id": "T-003", "name": "Cordless drill" },
    { "id": "T-004", "name": "Corded drill" },
    { "id": "T-005", "name": "Detail sander" },
    { "id": "T-006", "name": "Detail sander" },
    { "id": "T-007", "name": "Random orbit sander" },
    { "id": "T-008", "name": "Stud finder" },
    { "id": "T-009", "name": "Spirit level, 60 cm" },
    { "id": "T-010", "name": "Spirit level, 90 cm" },
    { "id": "T-011", "name": "Claw hammer" },
    { "id": "T-012", "name": "Rubber mallet" },
    { "id": "T-013", "name": "Socket set" },
    { "id": "T-014", "name": "Adjustable wrench" },
    { "id": "T-015", "name": "Pipe wrench" },
    { "id": "T-016", "name": "Garden fork" },
    { "id": "T-017", "name": "Garden fork" },
    { "id": "T-018", "name": "Leaf rake" },
    { "id": "T-019", "name": "Spade" },
    { "id": "T-020", "name": "Wheelbarrow" },
    { "id": "T-021", "name": "Step ladder" },
    { "id": "T-022", "name": "Step ladder" },
    { "id": "T-023", "name": "Folding workbench" },
    { "id": "T-024", "name": "Cable reel" }
  ],
  "members": [
    { "id": "M-001", "name": "Jamie Park" },
    { "id": "M-002", "name": "Morgan Vale" },
    { "id": "M-003", "name": "Lin Mei" },
    { "id": "M-004", "name": "Riley Tran" },
    { "id": "M-005", "name": "Jules Peña" },
    { "id": "M-006", "name": "Noor Malik" },
    { "id": "M-007", "name": "Jamie Park" },
    { "id": "M-008", "name": "陳雨安" },
    { "id": "M-009", "name": "Ellis Bell" },
    { "id": "M-010", "name": "Camille Roy" },
    { "id": "M-011", "name": "Amir Gray" },
    { "id": "M-012", "name": "Lin May" }
  ],
  "loans": [
    {
      "id": "L-008",
      "memberId": "M-008",
      "borrowedOn": "2026-12-13",
      "dueOn": "2026-12-20",
      "note": "花園整地，週日歸還。",
      "items": [
        { "assetId": "T-016", "returnedOn": null },
        { "assetId": "T-020", "returnedOn": null }
      ]
    },
    {
      "id": "L-007",
      "memberId": "M-002",
      "borrowedOn": "2026-12-11",
      "dueOn": "2026-12-18",
      "note": "",
      "items": [
        { "assetId": "T-021", "returnedOn": null }
      ]
    },
    {
      "id": "L-006",
      "memberId": "M-007",
      "borrowedOn": "2026-12-10",
      "dueOn": "2026-12-14",
      "note": "Case, charger and two batteries.",
      "items": [
        { "assetId": "T-001", "returnedOn": null },
        { "assetId": "T-008", "returnedOn": "2026-12-12" }
      ]
    },
    {
      "id": "L-005",
      "memberId": "M-005",
      "borrowedOn": "2026-12-08",
      "dueOn": "2026-12-13",
      "note": "Fit the blue dust bag.\nReturn it with the sander.",
      "items": [
        { "assetId": "T-006", "returnedOn": null }
      ]
    },
    {
      "id": "L-004",
      "memberId": "M-001",
      "borrowedOn": "2026-12-07",
      "dueOn": "2026-12-15",
      "note": "",
      "items": [
        { "assetId": "T-010", "returnedOn": null }
      ]
    },
    {
      "id": "L-003",
      "memberId": "M-009",
      "borrowedOn": "2026-12-04",
      "dueOn": "2026-12-11",
      "note": "Raised beds by the east gate.",
      "items": [
        { "assetId": "T-017", "returnedOn": null }
      ]
    },
    {
      "id": "L-002",
      "memberId": "M-004",
      "borrowedOn": "2026-11-30",
      "dueOn": "2026-12-07",
      "note": "Red case marked \"B\".",
      "items": [
        { "assetId": "T-002", "returnedOn": "2026-12-06" },
        { "assetId": "T-013", "returnedOn": "2026-12-07" }
      ]
    },
    {
      "id": "L-001",
      "memberId": "M-012",
      "borrowedOn": "2026-11-26",
      "dueOn": "2026-12-03",
      "note": "",
      "items": [
        { "assetId": "T-022", "returnedOn": "2026-12-02" }
      ]
    }
  ],
  "history": []
}
