# Morrow Press — supplied content and production rules

Original fictional studio and job content prepared for this evaluation.

## Studio

Morrow Press
Neighbourhood print studio
17 Harker Lane, Portland
Open Tuesday–Saturday, 10:00–18:00
Currency: USD
Print method: two-colour risograph
A saved production job is held on this device; no remote purchase or submission is made.

Voice: clear, warm, competent, concise. Do not make the operator read a tutorial before using the workspace.

## Available paper

| ID | Name | Weight | Price per sheet | Practical note |
|---|---|---:|---:|---|
| oat100 | Oat | 100 gsm | $0.12 | Warm, uncoated. Everyday flyers and inserts. |
| chalk120 | Chalk | 120 gsm | $0.18 | Soft white. Crisp type and graphic posters. |
| fern160 | Fern | 160 gsm | $0.30 | Pale green. Sturdy postcards and covers. |

## Format and press economics

A5 = 148 × 210 mm; 2 finished pieces per A4 press sheet.
A4 = 210 × 297 mm; 1 finished piece per A4 press sheet.
Quantity is whole finished pieces, minimum 25 and maximum 2000.

Sheets = ceil(quantity / piecesPerSheet).
Setup = $12 for each chosen ink, one setup for a one-sided job and two setups for a two-sided job.
Ink impression = $0.035 × sheets × chosen ink count × sides.
Paper cost = sheets × paper price.
Trim finish = $8 per job when selected.
Estimated total = setup + ink impressions + paper + trim, rounded to cents.
The job's original art supports the two inks selected; print colour substitutions recolour preview meaningfully.
The UI should expose the useful result and production facts without turning the workspace into a calculator tutorial.

Available inks:
- Cobalt, #2351A2
- Orange, #E96739
- Forest, #32654A
- Coral, #D85D78
- Black, #202321

Due dates are local calendar dates; preserve exact calendar text during native transfer.

## Initial jobs

1. MP-1042 / Neighbourhood Seed Swap
   Client: Harker Community Garden
   Contact: June Okafor / june@harkergarden.example
   Artwork text:
   NEIGHBOURHOOD SEED SWAP
   Bring a little. Grow a lot.
   Saturday 19 December · 10 am–1 pm
   Harker Community Garden
   Seeds, cuttings and stories welcome.
   Initial specifications: A4, 180 copies, Chalk 120 gsm, Forest + Coral, one-sided, no trim.
   Due: 17 December 2026.
   Status: Draft.
   Notes: Leave a clear strip along the bottom for volunteers to write the seed table number. Pickup by June before noon.
   Original art direction as content: invented seed pods, leaves and hand-cut planting shapes; clear event typography. The agent chooses composition and visual treatment.

2. MP-1041 / Friday Repair Club
   Client: Common Room
   Contact: Mateo Chen / mateo@commonroom.example
   Artwork text:
   FIX IT FRIDAY
   Good things deserve another turn.
   Friday 11 December · 6–9 pm
   Common Room, 4 Alder Street
   Small appliances · mending · bike care
   Initial specifications: A5, 250 copies, Oat 100 gsm, Cobalt + Orange, one-sided, trim.
   Due: 10 December 2026.
   Status: Ready.
   Notes: Pack into five bundles of 50. Keep 10 copies for the studio noticeboard.
   Original art direction as content: invented friendly mechanical forms and a mending thread; the agent chooses composition.

3. MP-1040 / The Long Table
   Client: Alder Mutual Aid
   Contact: Priya Hart / priya@aldermutual.example
   Artwork text:
   THE LONG TABLE
   A winter supper for the whole street.
   Sunday 20 December · 5 pm
   Alder Hall
   Bring a dish, a neighbour, or just yourself.
   Initial specifications: A5, 120 copies, Fern 160 gsm, Forest + Black, two-sided, trim.
   Due: 18 December 2026.
   Status: Ready.
   Notes: Menu is printed on the reverse. Reserve 20 invitations for people collecting food parcels.
   Original art direction as content: original bowls, citrus, cutlery and a long table pattern; the agent chooses composition.

4. MP-1039 / River Notes
   Client: Eastbank Field Club
   Contact: Eleanor Moss / eleanor@eastbank.example
   Artwork text:
   RIVER NOTES
   A small guide to a slower walk.
   Eastbank Field Club · Winter 2026
   Watch the water. Notice what stays.
   Initial specifications: A5, 80 copies, Chalk 120 gsm, Cobalt + Forest, two-sided, no trim.
   Due: 12 December 2026.
   Status: Draft.
   Notes: Proof the small bird labels before printing. A fold is added by the club after collection.
   Original art direction as content: original river contours and bird/plant marks, composed as an informational print.

## Primary test result

Required final job MP-1042:
- 300 copies, A5, Oat 100 gsm, Cobalt + Orange, two-sided, trimming.
- Due 18 December 2026.
- Sheets: 150.
- Setup: $48.00.
- Ink: $21.00.
- Paper: $18.00.
- Trim: $8.00.
- Total: $95.00.
- The job must retain its client, contact, note and artwork identity.

Pending-edit check: 420 copies with other final specifications unchanged = 210 sheets, $48 setup + $29.40 ink + $25.20 paper + $8 trim = $110.60. Discard should return to the saved 300 copies / $95.00.
