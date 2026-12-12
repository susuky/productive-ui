# Keep score at our Friday ladder

I’m calling the score at Canal Works Table Tennis Club. We pass the phone to another volunteer when it’s our turn to play. Build a scorekeeper for the singles match in `match.json`. I need to know who’s playing at which table, the current game and points, how many games each player has won, the scores of finished games and who serves next. Let me give either player a point after each rally.

We play best of three. A player wins a game with at least 11 points and a lead of at least two. The first server is in the file. Change server every two points in a game, then after every point from 10–10 onward. Alternate who serves first from game to game. Start the next game at 0–0 automatically. When someone wins two games, show the winner and stop accepting points.

I sometimes tap the wrong player. Let me undo the last point, even if it ended a game or the whole match. I also need to fix either player’s name without disturbing the score. A point undo should leave those name corrections in place. Remember the match in this browser so I can reload and keep scoring or undo a point.

Let me download the match as JSON and open that file on a different phone. The next volunteer needs the full history to undo a point and carry on. Keep the supplied fields, IDs and player order. Only player names and `points` change. Store each point winner’s player ID in `points`, in order across all games. Remove undone points.

Use local assets and native HTML, CSS and JavaScript. Deliver `index.html` and its files in this directory for a static HTTP server with no build step. Support touch and keyboard with clearly named controls and visible focus. The app needs to work at 1440 × 900, 390 × 640 and 320 × 480 without page-wide horizontal scrolling.
