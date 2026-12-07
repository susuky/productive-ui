# External harness faults and preserved protocol deviation
These are separate from product findings and do not change frozen scores.
- An early functions-level byte-count expression used TextEncoder, unavailable in that runtime. No product action ran; a code-point UTF-8 counter replaced it.
- A queued read_process response had no next_cursor; assigning undefined to the serializable functions store failed. Reading the same process and guarding the queued result resolved it.
- Process reads requested 262144 bytes and were rejected with INVALID_ARGUMENT. The same existing processes were then read in 32768-byte chunks.
- A 128635-character transcript argument was rejected with INVALID_ARGUMENT. It was written in bounded chunks. The original durable process was never restarted to recover output.
- A statistics-only command assumed conversationId on every document and returned KeyError for the unlinked document. Native whole-object comparison had already included missing and present keys correctly. The statistics command was corrected without product mutation.
- One early packet, still-doc-create, measured 3968 UTF-8 bytes including id and newline, exceeding the 3950-byte guard by 18 bytes. Full packet echo, executed code, DONE result, document object and screenshots remain in warm-process-output.txt and operations.jsonl. This is a harness-protocol deviation. Later packets used explicit UTF-8 byte checks.
- A plain EXIT line produced JSONDecodeError in the cold driver; a JSON packet with code EXIT then completed normally with exit code 0. The browser had already been fully closed and all nine owned process IDs were gone.
- Accessible-name mismatches, initial dialog assumption, menu-state assumption, Python local scope error, and the first text-scaler attempt are in harness-and-attempt-errors.log and both full process transcripts.
- The initial photography image capture preceded decode. The original capture and corrected settled capture are retained; no semantic-image defect is scored.

- A packaging command searched the warm driver for the comparison function, which had been defined later in its live session. StopIteration occurred before writes or cleanup. The retained cold driver contains the exact function; packaging used that version.
