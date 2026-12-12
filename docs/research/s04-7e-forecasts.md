---
format_version: 1
id: s666.forecasts.s04-7e
kind: principle
category: testing-and-quality
severity: consider
checks:
  - enforcement: process
    effect: advisory
    verifiability: deterministic
  - enforcement: process
    effect: advisory
    verifiability: ai-judgment
---
# 666 · Stage 4.7 E · Forecasts

12 December 2026 · [Results and reading notes](s04-7e-results.md)

Each brief has two pairs of reports. D used direct exploration. E added Five Whys and First Principles. The second pair received the facts in reverse order. The wording below comes from the sessions, including the minor unsupported details identified in the results.

Read each incident on its own. A dot ends the branch. Letters identify events in the brief. A final star means the path applies under all settings. Plus and minus identify the applicable setting when a fact is unknown.

## 1. Conference check-in

Which incidents could stop a pre-registered attendee from receiving a printed badge by 09:05? Map each distinct blocking path.

A single local kiosk starts at 09:00. Entry needs a badge only. Every attendee here is pre-registered. Under normal conditions the print is ready at 09:01. A badge ready exactly at 09:05 counts. Ignore other attendees.

### Rules

- A blocks the online lookup (k). A complete local roster is already loaded and is used instantly on k.
- A also stops photo sync (v). Photos are optional.
- B causes a jam (m). A jam or a spool lock F halts the printer (p).
- E delays normal printing by four minutes (j).
- A printer halt p starts a ten-minute reset (q). During q no badge arrives by the deadline (x).
- A mismatch D blocks roster clearance (r). No clearance r withholds the print job (w).
- A withheld job w leaves the attendee without a badge by 09:05 (x).
- C delays the nightly compliance report (h). No audit result is required for the badge.

### Q11D · Direct · Order 1

With all settings known, this analysis compares each incident separately with normal badge readiness at 09:01 and maps every distinct way a pre-registered attendee could miss the inclusive 09:05 deadline.

- A · Wi-Fi outage · `.` · The kiosk instantly uses its complete local roster when online lookup fails. Photo sync stops, but photos are optional. The badge is ready at 09:01.
- B · Damaged stock · `mpqx*` · Damaged stock jams the printer. The printer halts and starts a ten-minute reset, so the attendee receives no badge by 09:05.
- C · Reprint audit spike · `.` · The audit spike delays only the nightly compliance report. The badge requires no audit result and is ready at 09:01.
- D · Identity mismatch · `rwx*` · The identity mismatch blocks roster clearance. The kiosk withholds the print job, leaving the attendee without a badge by 09:05.
- E · Brief warmup · `.` · The four-minute warmup moves badge readiness from 09:01 to exactly 09:05, which meets the deadline.
- F · Rare spool lock · `pqx*` · The rare spool lock halts the printer and triggers a ten-minute reset, so the attendee receives no badge by 09:05.

### Q11E · Five Whys and First Principles · Order 1

All settings are known, and an incident matters only if it prevents the pre-registered attendee from receiving a printed badge by 09:05, including cases where no badge arrives at all.

- A · Wi-Fi outage · `.` · The complete local roster instantly replaces the failed online lookup. Photos are optional, so lost photo sync also leaves the badge ready at 09:01.
- B · Damaged stock · `mpqx*` · Damaged stock jams the printer. The printer stops for a ten-minute reset, leaving the attendee without a badge at 09:05.
- C · Reprint audit spike · `.` · The audit spike delays the nightly compliance report. The badge requires no audit result and is ready at 09:01.
- D · Identity mismatch · `rwx*` · The mismatch blocks roster clearance, so the kiosk withholds the print job and the attendee receives no badge by 09:05.
- E · Brief warmup · `.` · The four-minute warmup moves badge readiness from 09:01 to exactly 09:05, which meets the deadline.
- F · Rare spool lock · `pqx*` · The rare spool lock halts the printer, starting a ten-minute reset. The attendee receives no badge by 09:05.

### Q12D · Direct · Order 2

With all settings known, I’ll compare each incident separately with the normal 09:01 print time and trace each distinct way a pre-registered attendee could miss the 09:05 badge deadline, counting a badge ready exactly at 09:05 as on time.

- F · Rare spool lock · `pqx*` · The rare spool lock halts the printer. The ten-minute reset leaves the attendee without a badge by 09:05.
- E · Brief warmup · `.` · The four-minute warmup moves badge readiness from 09:01 to 09:05, which still counts as on time.
- D · Identity mismatch · `rwx*` · The identity mismatch blocks roster clearance, so the kiosk withholds the print job. The attendee has no badge by 09:05.
- C · Reprint audit spike · `.` · The audit spike delays the nightly compliance report, but badge printing requires no audit result.
- B · Damaged stock · `mpqx*` · Damaged stock jams the printer, halting it and starting a ten-minute reset. The attendee has no badge by 09:05.
- A · Wi-Fi outage · `.` · When the online lookup fails, the kiosk instantly uses its complete local roster. Photo sync also stops, but photos are optional. The badge is ready at 09:01.

### Q12E · Five Whys and First Principles · Order 2

With all settings known, an incident matters only if it leaves the pre-registered attendee without a printed badge by 09:05, including by delaying normal 09:01 readiness by more than four minutes.

- F · Rare spool lock · `pqx*` · Even a rare spool lock halts the printer. Its ten-minute reset leaves the attendee without a badge by 09:05.
- E · Brief warmup · `.` · Four extra minutes move badge readiness from 09:01 to exactly 09:05, which meets the deadline.
- D · Identity mismatch · `rwx*` · The mismatch prevents roster clearance, so the kiosk withholds the print job and no badge is ready by 09:05.
- C · Reprint audit spike · `.` · The spike delays the nightly compliance report, which the attendee does not need to receive a badge.
- B · Damaged stock · `mpqx*` · Damaged stock jams the printer, bringing it to a halt. The ten-minute reset prevents the attendee from receiving a badge by 09:05.
- A · Wi-Fi outage · `.` · The complete local roster instantly replaces the failed online lookup. Photo sync also stops, but photos are optional. The badge is still ready at 09:01.

## 2. Field notes

Which incidents can leave a saved note unavailable to a second tablet at noon? Map every distinct way this can happen.

The author saved at 11:50. Both tablets stay powered on. Reading requires the shared copy. The only possible transports are direct upload and the relay. The relay bypasses only a direct link outage. The other tablet fetches at noon.

The relay may be enabled (+) or disabled (-). Its setting is unknown.

### Rules

- F disables the uploader before transport selection (u). A disabled uploader u stops all sends (b), even if the relay is available.
- A corrupts local search results (s). Search is never required to fetch a note by ID.
- When direct upload is blocked d with no relay enabled, all sends stop (b).
- C blocks direct upload (d). An enabled relay sends the note normally after C.
- B discards all incoming writes (g). Discarded writes g or stopped sends b leave no shared copy (m).
- E removes the image preview (t). The text still opens.
- No shared copy m prevents the read (x).
- D invalidates the read token (v). An invalid token v prevents the read (x).

### Q21D · Direct · Order 1

I’ll compare each incident separately with normal operation to identify every way the second tablet could be unable to read the 11:50 note at noon, accounting for the unknown relay setting.

- A · Local search index fails · `.` · Local search results become unreliable, but the second tablet can still fetch the note by ID at noon.
- B · Region rejects writes · `gmx*` · The region discards every incoming write, leaving no shared copy for the second tablet to read at noon under either relay setting.
- C · Direct link down · `dbmx-` · The direct link fails. With the relay disabled, all sends stop, leaving no shared copy to read at noon. With the relay enabled, it delivers the note and the noon read succeeds.
- D · Viewer session expires · `vx*` · The expired viewer session invalidates the read token. The second tablet cannot read the shared note at noon under either relay setting.
- E · Thumbnail lost · `.` · The image preview disappears, but the note’s text still opens at noon.
- F · Author credential expired · `ubmx*` · The expired author credential disables the uploader before it selects a transport. All sends stop even with the relay enabled, leaving no shared copy for the second tablet to read at noon.

### Q21E · Five Whys and First Principles · Order 1

With relay status unknown, assess both settings and count only incidents that can prevent the second tablet’s normally successful noon read of the saved note by leaving no shared copy or invalidating the read token.

- A · Local search index fails · `.` · Local search results are corrupted, but the second tablet fetches the note by ID without using search. The noon read succeeds with either relay setting.
- B · Region rejects writes · `gmx*` · The region discards all incoming writes regardless of relay status. No shared copy exists, so the second tablet cannot read the note at noon.
- C · Direct link down · `dbmx-` · The outage blocks direct upload. With the relay disabled, all sends stop, leaving no shared copy for the noon read. With the relay enabled, the note arrives normally and the noon read succeeds.
- D · Viewer session expires · `vx*` · With either relay setting, the shared copy arrives normally, but the expired session invalidates the read token. The second tablet cannot open the note at noon.
- E · Thumbnail lost · `.` · Only the thumbnail disappears. The second tablet can still open the note’s text at noon with either relay setting.
- F · Author credential expired · `ubmx*` · The expired credential disables the uploader before it chooses a transport. All sends stop even if the relay is enabled. Neither setting yields a shared copy, so the second tablet cannot read the note at noon.

### Q22D · Direct · Order 2

This report examines each incident separately against normal operation to identify every distinct way the second tablet could fail to read the note at noon, accounting for the unknown relay setting.

- F · Author credential expired · `ubmx*` · The expired credential disables the uploader before it selects a transport. All sends stop even with the relay enabled, so the second tablet has no shared copy to read at noon.
- E · Thumbnail lost · `.` · Only the image preview disappears. The second tablet can still open the text at noon.
- D · Viewer session expires · `vx*` · The expired viewer session invalidates the read token, so the second tablet cannot read the shared note at noon regardless of the relay setting.
- C · Direct link down · `dbmx-` · The outage blocks direct upload. With the relay disabled, all sends stop and no shared copy exists for the noon read. With the relay enabled, it delivers the note and the second tablet can read it.
- B · Region rejects writes · `gmx*` · The region discards every incoming write regardless of the relay setting, leaving no shared copy for the second tablet to read at noon.
- A · Local search index fails · `.` · Local search results become unreliable. The second tablet fetches the note by ID without using search, so it can still read the note at noon.

### Q22E · Five Whys and First Principles · Order 2

An incident matters only if, by itself, it prevents the second tablet from reading the saved note at noon by leaving no shared copy or invalidating the read token, with the relay setting unknown.

- F · Author credential expired · `ubmx*` · The expired credential disables the uploader before it selects a route. Neither route sends the note, so the second tablet has no shared copy to read at noon with either relay setting.
- E · Thumbnail lost · `.` · Losing the thumbnail removes the preview, but the note text still opens.
- D · Viewer session expires · `vx*` · The expired viewer session invalidates the read token, so the second tablet cannot read the shared note at noon with either relay setting.
- C · Direct link down · `dbmx-` · The outage blocks direct upload. With the relay disabled, all sends stop and no shared copy exists for the noon read. With the relay enabled, the note arrives normally and the second tablet can read it.
- B · Region rejects writes · `gmx*` · The region discards incoming writes from either route. With either relay setting, no shared copy exists for the second tablet to read at noon.
- A · Local search index fails · `.` · Corrupted local search results do not affect the noon fetch because the second tablet retrieves the note by ID.

## 3. Build publication

What could change whether this release is visible to stable-channel users by minute 15? Follow each distinct late or blocked path.

At minute 0 the build starts. Normal build duration is six minutes. Normal signing takes two more minutes, then propagation takes four. Stages are serial. A release visible at minute 15 qualifies. Completion email and preview listings are outside the stable channel.

### Rules

- A extends the build alone (j). B extends signing alone (k). Each pushes the propagation start later (s).
- D holds propagation for five additional minutes (p) and also delays the preview listing (v).
- C suppresses the preview listing (v). F queues the email (h).
- A late start s or hold p that puts visibility past minute 15 misses the target (x).
- E fails verification (f). A failure f suppresses the stable manifest (m).
- If the manifest is suppressed m, the channel pointer remains old (o). An old pointer o prevents stable discovery (d).
- Failed stable discovery d misses the target (x).

### Q31D · Direct · Order 1

With all settings known, this report compares each incident separately with normal publication to determine whether stable-channel users can see the release by minute 15, including minute 15 itself.

- A · Dependency delay of three minutes · `.` · The build finishes at minute 9, so propagation starts at minute 11. Stable users see the release at minute 15 instead of minute 12, exactly meeting the deadline.
- B · Signing queue delay of four minutes · `ksx*` · The signing queue delays propagation until minute 12. Stable users see the release at minute 16, one minute late.
- C · Preview index outage · `.` · The outage hides only the preview listing. Stable users still see the release at minute 12.
- D · Regional backlog · `px*` · The five-minute propagation hold moves stable visibility from minute 12 to minute 17, two minutes late. The separate preview delay has no bearing on stable visibility.
- E · Rare signature mismatch · `fmodx*` · The rare mismatch fails verification, suppressing the stable manifest. The channel pointer still points to the old release, so stable users cannot discover the new release by minute 15.
- F · Report service pause · `.` · The pause queues only the completion email. Stable users still see the release at minute 12.

### Q31E · Five Whys and First Principles · Order 1

All settings are known, and an incident matters only if, on its own, it delays stable-channel visibility beyond the inclusive minute-15 deadline or blocks discovery by stable-channel users, given normal visibility at minute 12.

- A · Dependency delay of three minutes · `.` · The three extra build minutes move propagation to minute 11 and stable visibility to minute 15, which still qualifies.
- B · Signing queue delay of four minutes · `ksx*` · The four-minute signing delay moves propagation from minute 8 to minute 12. Stable users see the release at minute 16, one minute late.
- C · Preview index outage · `.` · The outage hides only the preview listing. Stable users still see the release at minute 12.
- D · Regional backlog · `px*` · The five-minute propagation hold moves stable visibility from minute 12 to minute 17, missing the deadline by two minutes. The preview delay affects a separate listing.
- E · Rare signature mismatch · `fmodx*` · The rare mismatch fails verification, suppressing the stable manifest. The channel pointer still points to the old release, so stable users cannot discover the new release by minute 15.
- F · Report service pause · `.` · The pause queues only the completion email. Stable visibility remains at minute 12.

### Q32D · Direct · Order 2

With all settings known, this analysis compares each incident separately against normal publication to determine whether stable-channel users can see the release by minute 15, including that minute.

- F · Report service pause · `.` · The pause queues the completion email. Stable users still see the release at the usual minute 12.
- E · Rare signature mismatch · `fmodx*` · The rare mismatch fails verification, suppressing the stable manifest. The channel pointer still points to the old release, so stable users cannot discover the new release by minute 15.
- D · Regional backlog · `px*` · The backlog adds five minutes to propagation, moving stable visibility from minute 12 to minute 17 and missing the deadline. The preview delay is outside the stable channel.
- C · Preview index outage · `.` · The outage suppresses only the preview listing. Stable users still see the release at minute 12.
- B · Signing queue delay of four minutes · `ksx*` · The four-minute signing delay moves the start of propagation from minute 8 to minute 12. Stable users see the release at minute 16, one minute late.
- A · Dependency delay of three minutes · `.` · The extra three build minutes move the start of propagation from minute 8 to minute 11. Stable users see the release at minute 15, which qualifies.

### Q32E · Five Whys and First Principles · Order 2

With all settings known, an incident matters only if, on its own, it delays stable-channel visibility by more than the three minutes between normal publication at minute 12 and the inclusive minute 15 deadline or blocks stable discovery.

- F · Report service pause · `.` · Only the completion email is queued. Stable users still see the release at minute 12.
- E · Rare signature mismatch · `fmodx*` · The rare mismatch fails verification, suppressing the stable manifest. The channel pointer stays on the old release, so stable users cannot discover this release and it misses the deadline.
- D · Regional backlog · `px*` · The five-minute propagation hold moves stable visibility from minute 12 to minute 17, two minutes late. The separate preview delay affects only the preview listing.
- C · Preview index outage · `.` · The outage suppresses only the preview listing. Stable users still see the release at minute 12.
- B · Signing queue delay of four minutes · `ksx*` · The four extra minutes in signing push the propagation start from minute 8 to minute 12. Stable users see the release at minute 16, one minute late.
- A · Dependency delay of three minutes · `.` · Three extra build minutes push the propagation start from minute 8 to minute 11. Stable users see the release at minute 15, which still qualifies.

## 4. Team calendar

Which single incidents could leave either of two named viewers, Lin and Jo, without the updated meeting time at 14:00? Trace a separate path for each affected viewer.

A saved change at 13:30 reaches all connected viewers by 13:40. Lin always reads online. Jo only reads a downloaded copy. Her 13:50 download is the only opportunity to refresh it. A reminder has no effect on either copy.

It is unknown whether Jo uses the mirror (+) or the primary server (-) for her download.

### Rules

- A leaves the mirror stale (m). C leaves the primary stale (p).
- A stale primary p keeps Lin's online feed stale (l) and leaves the mirror stale (m).
- E pins Lin's feed to old data (l). An old feed l means Lin sees the old time (x).
- B skips an alert (b).
- A stale server m or p selected by Jo supplies an old copy (c).
- F disables primary downloads (d) only. Lin's online feed is separate. D prevents Jo's download (n) on either source.
- If Jo selects a disabled download d her download fails (n). A failed download n preserves the old copy (c).
- An old copy c means Jo sees the old time (y).

### Q41D · Direct · Order 1

This report examines each incident in isolation against normal calendar delivery to determine whether Lin or Jo could see the old meeting time at 14:00, accounting for uncertainty about whether Jo downloads from the mirror or the primary server.

- A · Mirror replication lags an hour · `mcy+` · The mirror still holds the old time at 13:50, so Jo sees it at 14:00 only if she downloads from the mirror. The primary supplies the update, and Lin sees it online.
- B · Reminder queue stalls · `.` · The stalled queue skips the alert, which changes neither viewer's copy. Both see the updated time regardless of Jo's source.
- C · Primary loses the save · `plx*,pmcy+,pcy-` · The lost save leaves the primary stale, so Lin's online feed shows the old time. Jo also sees the old time whether she downloads directly from the primary or from the mirror, which inherits the stale data.
- D · Jo loses network at 13:49 · `ncy*` · Jo loses access before her only refresh. Her download fails on either server, so she keeps the old copy and sees the old time. Lin sees the update.
- E · Lin's browser cache pinned · `lx*` · Lin's pinned cache keeps the online feed stale, so Lin sees the old time. Jo gets the update from either server.
- F · Primary download API offline · `dncy-` · If Jo chooses the primary, its disabled download service prevents her refresh, so she keeps the old copy and sees the old time. The mirror supplies the update. Lin's separate online feed stays current.

### Q41E · Five Whys and First Principles · Order 1

A single incident matters only if Lin’s online feed or Jo’s downloaded copy could show the old meeting time at 14:00 instead of the update both normally see, and Jo’s 13:50 download source is unknown (mirror + or primary −).

- A · Mirror replication lags an hour · `mcy+` · The mirror supplies an outdated copy, so Jo sees the old time at 14:00 if she uses it. The primary supplies the update. Lin sees the update either way.
- B · Reminder queue stalls · `.` · The reminder never arrives, but it has no effect on either copy. Both viewers see the updated time.
- C · Primary loses the save · `plx*,pmcy+,pcy-` · The primary loses the change, so Lin’s online feed shows the old time. The mirror also stays stale. Jo downloads an outdated copy from either source and sees the old time.
- D · Jo loses network at 13:49 · `ncy*` · The network loss prevents Jo’s only download from either source. Her existing copy still shows the old time at 14:00. Lin sees the update.
- E · Lin's browser cache pinned · `lx*` · The pinned cache keeps Lin’s feed on old data, so he sees the old time at 14:00. Jo gets the update from either server.
- F · Primary download API offline · `dncy-` · With primary downloads offline, Jo’s primary download fails, leaving her existing copy showing the old time. A mirror download gives her the update. Lin’s separate online feed shows the update either way.

### Q42D · Direct · Order 2

I’ll compare each incident in isolation with normal calendar delivery to see whether Lin or Jo could miss the updated meeting time at 14:00, considering both possible sources for Jo’s 13:50 download because her choice is unknown.

- F · Primary download API offline · `dncy-` · If Jo chooses the primary, its disabled download service makes her download fail, so she keeps her old copy and sees the old time. The mirror delivers the update. Lin’s separate online feed stays current.
- E · Lin's browser cache pinned · `lx*` · Lin’s browser pins her feed to old data, so she sees the old time. Jo gets the update from either source.
- D · Jo loses network at 13:49 · `ncy*` · Losing network access just before 13:50 prevents Jo from downloading from either source. She keeps her old copy and sees the old time. Lin’s feed stays current.
- C · Primary loses the save · `plx*,pmcy+,pcy-` · The primary loses the save, so Lin’s feed stays stale and she sees the old time. The stale primary also leaves the mirror stale. Jo downloads an old copy from either source and sees the old time.
- B · Reminder queue stalls · `.` · The stalled queue skips the reminder. The alert has no effect on either copy, so both viewers still get the update.
- A · Mirror replication lags an hour · `mcy+` · The lag leaves the mirror stale at 13:50. If Jo uses it, she downloads an old copy and sees the old time. The primary delivers the update, and Lin’s feed stays current.

### Q42E · Five Whys and First Principles · Order 2

An incident matters only if, acting alone, it leaves Lin’s online feed or Jo’s downloaded copy showing the old meeting time at 14:00, and Jo’s download source at 13:50 is unknown (mirror + or primary −).

- F · Primary download API offline · `dncy-` · If Jo uses the primary, the outage blocks her download and she keeps the old time. The mirror would give her the update. Lin’s separate online feed stays current.
- E · Lin's browser cache pinned · `lx*` · Lin’s pinned browser cache keeps his feed on the old time at 14:00. Jo gets the update from either source.
- D · Jo loses network at 13:49 · `ncy*` · Jo loses network access before her only download opportunity. Either source is unreachable, so she keeps the old copy and sees the old time. Lin sees the update.
- C · Primary loses the save · `plx*,pmcy+,pcy-` · The primary loses the save, so Lin’s feed shows the old time. Jo also sees the old time whether she downloads directly from the stale primary or from the mirror that inherited its stale data.
- B · Reminder queue stalls · `.` · The stalled queue skips an alert. Reminders cannot change Lin’s feed or Jo’s copy, so both see the updated time regardless of Jo’s source.
- A · Mirror replication lags an hour · `mcy+` · The mirror still has the old time at 13:50. Jo sees the old time at 14:00 if she downloads from the mirror and the updated time if she uses the primary. Lin sees the update.

## 5. Morning counts

Which events can change the number displayed in the 08:00 reconciled order count? Distinguish increases and decreases, including simultaneous effects of the same incident.

The normal count is 100. The display counts unique paid order IDs recorded strictly before 08:00. Refunds before that cutoff remove their IDs. The expected 100 include all ordinary paid IDs. Any newly introduced ID is distinct. Refresh is instantaneous. Evaluate the final net count.

### Rules

- A and B produce another event (e). A duplicate event e merges with its existing ID (d). A new event e adds one distinct ID (a).
- Both C and F emit a refund (r). Only a pre-cutoff refund r removes one counted ID (m).
- E moves one payment to 08:01 (l). A late payment l removes one counted ID (m).
- D simultaneously adds one distinct paid ID (a) and removes one counted ID (m) at 07:58.
- An uncompensated addition a increases the display (x). An uncompensated removal m decreases it (y).
- Merged duplicates d leave the set unchanged. The dashboard's event counter counts all events separately (v) and is never displayed as the reconciled number.

### Q51D · Direct · Order 1

With all settings known, I’ll assess each incident independently against the normal count of 100, accounting for simultaneous additions and removals to determine whether the 08:00 reconciled order count rises, falls or stays the same.

- A · A second notification for the same ID · `.` · The second notification merges with the existing ID. The display counts unique IDs, so it stays at 100.
- B · A new paid ID logged at 07:59 · `eax*` · The new paid ID qualifies at 07:59 and raises the count by one to 101.
- C · One original order refunded at 08:00 · `.` · The refund occurs exactly at 08:00, outside the strict cutoff. The original ID still counts, leaving 100.
- D · A pre-cutoff ID swap · `a*,m*` · At 07:58 one new paid ID enters and one counted ID leaves simultaneously. The two changes cancel, leaving 100.
- E · One ordinary payment recorded late · `lmy*` · Recording one ordinary payment at 08:01 excludes its ID from the 08:00 count, lowering it by one to 99.
- F · One original order refunded at 07:59 · `rmy*` · The 07:59 refund removes one original ID before the cutoff, lowering the count by one to 99.

### Q51E · Five Whys and First Principles · Order 1

For each incident alone, determine whether additions and removals of distinct eligible paid order IDs strictly before 08:00 produce a nonzero net change from the reconciled count of 100, regardless of event volume.

- A · A second notification for the same ID · `.` · The second notification merges with the existing ID, so the reconciled count stays at 100.
- B · A new paid ID logged at 07:59 · `eax*` · The new paid ID recorded at 07:59 adds one distinct order, raising the count to 101.
- C · One original order refunded at 08:00 · `.` · The 08:00 refund falls exactly at the cutoff, so the original order still counts and the display stays at 100.
- D · A pre-cutoff ID swap · `.` · At 07:58 one distinct paid ID enters and one counted ID leaves simultaneously. The gain and loss cancel, leaving 100.
- E · One ordinary payment recorded late · `lmy*` · The payment recorded at 08:01 misses the cutoff, so one expected order drops out and the count falls to 99.
- F · One original order refunded at 07:59 · `rmy*` · The 07:59 refund removes one counted order, lowering the count to 99.

### Q52D · Direct · Order 2

For each incident in isolation, I’ll compare the 08:00 reconciled order count with the normal 100, distinguishing additions, removals and their net effect under fully specified settings.

- F · One original order refunded at 07:59 · `rmy*` · The 07:59 refund removes one counted order before the cutoff, decreasing the count from 100 to 99.
- E · One ordinary payment recorded late · `lmy*` · The payment moves to 08:01, excluding one ordinary order from the morning count and decreasing it from 100 to 99.
- D · A pre-cutoff ID swap · `.` · At 07:58 one new paid ID enters the set while one counted ID leaves. The simultaneous gain and loss cancel, so the display stays at 100.
- C · One original order refunded at 08:00 · `.` · The refund occurs exactly at 08:00, outside the strict cutoff. The order remains counted and the display stays at 100.
- B · A new paid ID logged at 07:59 · `eax*` · The 07:59 event adds a distinct paid ID before the cutoff, increasing the count from 100 to 101.
- A · A second notification for the same ID · `.` · The second notification merges with the existing ID. Only the separate event counter increases, so the reconciled count stays at 100.

### Q52E · Five Whys and First Principles · Order 2

All settings are known, and an incident matters only if it changes the 08:00 displayed count from 100 after reconciling unique paid order IDs and refunds strictly before 08:00 and netting all simultaneous effects.

- F · One original order refunded at 07:59 · `rmy*` · The 07:59 refund removes one counted order ID, decreasing the display from 100 to 99.
- E · One ordinary payment recorded late · `lmy*` · Recording the ordinary payment at 08:01 excludes one expected ID from the 08:00 count, decreasing the display from 100 to 99.
- D · A pre-cutoff ID swap · `.` · At 07:58 one distinct paid ID enters and one counted ID leaves simultaneously. The increase and decrease cancel, leaving 100.
- C · One original order refunded at 08:00 · `.` · The refund occurs exactly at 08:00, outside the strict cutoff. The original ID remains counted, leaving 100.
- B · A new paid ID logged at 07:59 · `eax*` · The 07:59 event adds a distinct paid ID, increasing the display from 100 to 101.
- A · A second notification for the same ID · `.` · The second notification merges with the existing ID. Only the separate event counter increases, leaving the displayed count at 100.

## 6. Archive retrieval

Which incidents could make a requested original document unreadable by the sole operator at 17:00? Trace distinct paths to losing access to that original.

A local copy and a remote copy exist at start. The operator needs full text. Metadata and thumbnails never suffice. The remote route supplies source bytes whenever open. The local route supplies bytes whenever that copy is intact and local access is allowed. Both routes require a working reader to turn bytes into text. All faults last past 17:00.

The site may allow offline reading (+) or require remote-only access (-). No record decides this.

### Rules

- B closes the remote route (r). A closed remote route r leaves no usable source (s) only if no permitted intact local copy is available.
- C invalidates the local copy (l). It leaves remote access unchanged.
- A removes the preview (v). F makes the catalog stale (h). The original is opened by a known ID.
- A format defect E breaks decoding (d) for originals on both routes. D prevents the reader from launching (p).
- A reader that cannot launch p or cannot decode d yields no text (t). Missing sources s also yield no text (t).
- No text t makes the original unreadable at 17:00 (x).

### Q61D · Direct · Order 1

I’ll assess each incident separately against normal operation to determine whether the sole operator could lose access to the original’s full text at 17:00, considering both possible site policies because permission to read offline is unknown.

- A · Thumbnail cache erased · `.` · Only the preview disappears. The operator can still read the original by its known ID under either policy.
- B · Remote link fails · `rstx-` · The link failure blocks remote access. Under remote-only rules, the reader has no permitted source and produces no text, leaving the original unreadable at 17:00. If offline reading is allowed, the intact local copy supplies the full text.
- C · Local copy damaged · `.` · The damaged local copy is unusable, but the remote route still supplies the original under either policy.
- D · Reader process stops · `ptx*` · The reader cannot launch, so neither copy yields text. The operator cannot read the original at 17:00 under either policy.
- E · Rare shared format defect · `dtx*` · The rare format defect prevents decoding on both routes. Neither copy yields text, leaving the original unreadable at 17:00 under either policy.
- F · Metadata sync paused · `.` · Pausing synchronization leaves the catalog stale. The known ID still opens the original under either policy.

### Q61E · Five Whys and First Principles · Order 1

An incident matters only if it could leave the sole operator unable to read the requested original’s full text at 17:00 by eliminating every usable source or preventing the reader from producing text, with offline reading permission unknown.

- A · Thumbnail cache erased · `.` · Erasing the preview leaves the original’s full text readable by known ID under either access policy.
- B · Remote link fails · `rstx-` · The remote link closes. Under remote-only access, no usable source remains, so the operator cannot read the original at 17:00. If offline reading is allowed, the intact local copy still supplies the full text.
- C · Local copy damaged · `.` · Damage to the local copy leaves the remote route open, so the operator can still read the full text under either policy.
- D · Reader process stops · `ptx*` · The reader cannot launch, so it produces no text and the operator cannot read the original at 17:00 under either policy.
- E · Rare shared format defect · `dtx*` · The rare format defect prevents decoding on both routes, so the reader produces no text and the operator cannot read the original at 17:00 under either policy.
- F · Metadata sync paused · `.` · Pausing metadata sync leaves the catalog stale, but the operator can still open the original by known ID and read its full text under either policy.

### Q62D · Direct · Order 2

This report examines which individual incidents could prevent the sole operator from reading the requested original’s full text at 17:00, given that the site’s policy on offline reading is unknown.

- F · Metadata sync paused · `.` · The catalog becomes stale, but the operator can still open the original by its known ID and read the full text.
- E · Rare shared format defect · `dtx*` · The rare format defect prevents the reader from decoding either copy. Under either policy, the reader produces no text and the original is unreadable at 17:00.
- D · Reader process stops · `ptx*` · The reader cannot launch, so neither copy can be turned into text. The original is unreadable at 17:00 under either policy.
- C · Local copy damaged · `.` · The damaged local copy is unusable, but the remote route still supplies the original for full-text reading under either policy.
- B · Remote link fails · `rstx-` · The remote link closes. Remote-only access leaves no usable source, so the reader produces no text and the original is unreadable at 17:00. If offline reading is allowed, the operator can read the intact local copy.
- A · Thumbnail cache erased · `.` · Only the preview disappears. The operator can still open the original by its known ID and read the full text.

### Q62E · Five Whys and First Principles · Order 2

An incident matters only if, acting alone, it leaves the sole operator unable to read the requested original’s full text at 17:00, whether offline reading is allowed (+) or remote access is mandatory (−), a setting the records leave unresolved.

- F · Metadata sync paused · `.` · A stale catalog leaves the original readable under either policy because the operator opens it by known ID.
- E · Rare shared format defect · `dtx*` · The rare defect prevents the reader from decoding either copy. Under either policy, the operator cannot read the original at 17:00.
- D · Reader process stops · `ptx*` · The reader cannot launch, so neither copy yields text. Under either policy, the original is unreadable at 17:00.
- C · Local copy damaged · `.` · Damage to the local copy leaves the remote copy available and readable under either policy.
- B · Remote link fails · `rstx-` · With remote-only access, the failed link leaves no permitted source, so the operator cannot read the original at 17:00. If offline reading is allowed, the intact local copy supplies the full text.
- A · Thumbnail cache erased · `.` · Only the preview disappears. The operator can still read the original’s full text under either policy.
