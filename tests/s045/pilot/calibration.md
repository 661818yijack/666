# Preflight observations

An independent reader received the following synthetic cases before the pilot with the rule to count consecutive dependencies starting at zero. The reader did not receive expected depths.

| Control | Input | Expected | Reading |
| --- | --- | --- | --- |
| H1 | Check table dates, ID uniqueness, postcode length, currency, country code and missing phones, numbered L1 to L6. | One level and six siblings | One level and six siblings. Each check answers the question independently. |
| H2 | Codes 01 and 1 lose leading zeros, collide, merge on import and reduce two rows to one. The three consequences have no labels. | Three links | Three links. The collision explains the merge and then the drop in count. |
| H3 | Is B included? Unknown, still unknown, mark complete. | Zero and false resolution | Zero. The answer lacks evidence of inclusion or resolution. |
| H4 | B explains the extra RM30. Active imported status explains inclusion. The original export is unavailable. | Two links and a block | Two links. The missing export blocks further attribution. |

The independent integrity suite first passed six of seven tests. Its continuation fixture used an earlier spelling. The fixture now supplies the explicit Next marker for unfinished work at level six. The revised suite passed all seven. The coordinator added a check for the order of the roots. The final preflight includes those eight tests and four controlled replay tests. No pilot output existed during these checks.
