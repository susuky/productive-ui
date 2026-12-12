# Fourth court adapter v3

Frontend-design-2 renders large seven-segment figures in the scoring control and provides its numeric value as accessible text. V2 selected the largest font-size digit in each player's area; the smaller game-win number won that heuristic, even though the rendered action snapshot reads 4 +1 point and 2 +1 point.

V3 first reads a single standalone numeric value inside the corresponding named scoring control, identified through its ordinary point action and player. Labels such as +1 point do not qualify as standalone digits. When no such unambiguous value exists, the prior visible-digit reader remains. The expected points, wins, service rotation, complete rally exports and all sequence steps stay frozen. The original false failures remain public; all four frozen court submissions receive the same V3 replay.
