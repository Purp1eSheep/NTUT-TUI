---
name: scrape-endpoint
description: Guide for agents on how to fetch and parse a new NTUT portal endpoint using UA-Bypass.
---

# Scraping a New NTUT Endpoint

This skill dictates how to interact with the NTUT portal to fetch and parse new data.

## Core Constraint: `UA-Bypass`
The NTUT web portal is protected by a CAPTCHA. We bypass this by making HTTP requests with a Mobile App User-Agent. **Never** attempt to parse or solve CAPTCHAs. Always ensure your requests use the `UA-Bypass` headers established in `src/api/client.rs`.

## Development Gotcha: `scratch/` Dumping
Because you (the agent) cannot log in with the user's credentials to see the live HTML structure, you must follow this workflow when writing new goquery selectors:

1. **Dump HTML**: In `client.rs`, after fetching the target URL, write the raw `resp.Body` to a file in the `scratch/` directory (e.g., `scratch/new_feature.html`).
2. **Ask User to Fetch**: Ask the user to run the app and press `u` to trigger the fetch.
3. **Analyze**: Once the user confirms, read the dumped HTML file from `scratch/` to determine the correct DOM structure.
4. **Write Selectors**: Implement the `goquery` parsing logic based on the dumped file.
5. **Clean up**: Remove the dumping code once the parser works.

## Completion Criteria
- The parser must compile.
- The parser must correctly extract the target string or data structure from the provided HTML dump, discarding unnecessary DOM elements.
