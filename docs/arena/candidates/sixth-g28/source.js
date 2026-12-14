// Supplied meet.json and entries.csv, parsed without changing the source fields.
const source = {
  "meet": {
    "name": "Riverside Club Meet",
    "date": "2027-03-20",
    "lanes": 6,
    "lane_priority": [
      3,
      4,
      2,
      5,
      1,
      6
    ],
    "events": [
      {
        "id": "E50",
        "name": "50 m Freestyle"
      },
      {
        "id": "E100",
        "name": "100 m Freestyle"
      }
    ],
    "sample": "Fictional club-meet entries."
  },
  "entries": [
    {
      "entry_id": "E50-S001",
      "event_id": "E50",
      "swimmer_id": "S001",
      "name": "Ava Chen",
      "team": "North",
      "seed_time": "00:32.40",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S002",
      "event_id": "E50",
      "swimmer_id": "S002",
      "name": "Noah Lin",
      "team": "North, Masters",
      "seed_time": "00:31.85",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S003",
      "event_id": "E50",
      "swimmer_id": "S003",
      "name": "Mila Wong",
      "team": "East",
      "seed_time": "00:34.20",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S004",
      "event_id": "E50",
      "swimmer_id": "S004",
      "name": "Liam Wu",
      "team": "East",
      "seed_time": "00:30.90",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S005",
      "event_id": "E50",
      "swimmer_id": "S005",
      "name": "Emma Chen",
      "team": "West",
      "seed_time": "00:33.05",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S006",
      "event_id": "E50",
      "swimmer_id": "S006",
      "name": "Ethan Lee",
      "team": "West",
      "seed_time": "00:35.60",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S007",
      "event_id": "E50",
      "swimmer_id": "S007",
      "name": "Ava Chen",
      "team": "South",
      "seed_time": "00:36.15",
      "status": "entered",
      "note": "Keep records by swimmer ID; two people share Ava Chen."
    },
    {
      "entry_id": "E50-S008",
      "event_id": "E50",
      "swimmer_id": "S008",
      "name": "Oliver Tsai",
      "team": "South",
      "seed_time": "00:32.95",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S009",
      "event_id": "E50",
      "swimmer_id": "S009",
      "name": "Chloe Huang",
      "team": "North",
      "seed_time": "00:31.20",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S010",
      "event_id": "E50",
      "swimmer_id": "S010",
      "name": "Lucas Kao",
      "team": "East",
      "seed_time": "00:37.00",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S011",
      "event_id": "E50",
      "swimmer_id": "S011",
      "name": "Zoe Wang",
      "team": "West",
      "seed_time": "00:34.75",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E50-S012",
      "event_id": "E50",
      "swimmer_id": "S012",
      "name": "Leo Yang",
      "team": "South",
      "seed_time": "",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S001",
      "event_id": "E100",
      "swimmer_id": "S001",
      "name": "Ava Chen",
      "team": "North",
      "seed_time": "01:12.30",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S002",
      "event_id": "E100",
      "swimmer_id": "S002",
      "name": "Noah Lin",
      "team": "North, Masters",
      "seed_time": "01:10.50",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S003",
      "event_id": "E100",
      "swimmer_id": "S003",
      "name": "Mila Wong",
      "team": "East",
      "seed_time": "01:18.90",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S004",
      "event_id": "E100",
      "swimmer_id": "S004",
      "name": "Liam Wu",
      "team": "East",
      "seed_time": "01:09.80",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S005",
      "event_id": "E100",
      "swimmer_id": "S005",
      "name": "Emma Chen",
      "team": "West",
      "seed_time": "01:14.20",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S006",
      "event_id": "E100",
      "swimmer_id": "S006",
      "name": "Ethan Lee",
      "team": "West",
      "seed_time": "01:20.00",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S013",
      "event_id": "E100",
      "swimmer_id": "S013",
      "name": "Iris Chen",
      "team": "North",
      "seed_time": "01:16.80",
      "status": "entered",
      "note": ""
    },
    {
      "entry_id": "E100-S014",
      "event_id": "E100",
      "swimmer_id": "S014",
      "name": "Mason Wu",
      "team": "South",
      "seed_time": "",
      "status": "entered",
      "note": ""
    }
  ]
};
