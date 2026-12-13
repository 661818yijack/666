# H01 matched audit experiment

Use the progress branch Gemma model and the same 44 readings. Compare the original matrix with an identical task minus semantic guidance (matrix control), then a narrower audit prompt (matrix guided on candidate commit). Keep seed, token budget, order, data and grader fixed. A valid call means a parseable verdict only.

The candidate separates checking an existing interpretation from proposing new options. Prefer it for further evaluation only if it reduces false alarms versus original without increasing misses, beats unaided review on correct decisions, and does not worsen prompt-only accuracy. Count malformed replies as errors. Record citation-sensitive changes. These development cases cannot establish generalization or the Step 02 generation gate. Preserve the existing generation and historical score commands.
