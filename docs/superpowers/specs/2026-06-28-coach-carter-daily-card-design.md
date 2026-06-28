# Coach Carter Daily Card Design

## Goal

Build a single-file mobile HTML app that the user can open on a phone every day, fill out a training and nutrition log, and keep a persistent history in the phone browser.

The interface language is English. The visual identity is anime manga sports energy mixed with a FIFA-like player card system.

## Product Shape

The deliverable is one `index.html` file in the project root. It must work without a build step or server. It should be usable from a phone browser and suitable for adding to the home screen.

Data is stored in `localStorage` under a versioned app key. The app includes JSON export and import so the user can back up or move history to another phone.

## Visual Direction

The first screen should feel like a manga sports training card:

- A large FIFA-like player card with global rating, form, athlete name, and attributes.
- Anime/manga styling: inked borders, speed-line texture, sharp panel framing, bold contrast, and a coach feedback panel.
- The coach remains a recognizable anime/manga presence, but the interface stays practical and fast.
- The color system combines dark ink, warm card gold, off-white manga paper, red-orange coach accent, and clear success/warning colors.

The design should avoid a generic dashboard feel. The signature element is the daily battle card: the user's stats become a collectible athlete card that changes as logs accumulate.

## Core Screens

### Today

The default screen. It contains:

- Date header and athlete card.
- Coach feedback panel.
- Quick daily form for steps, protein, water, snack bar outcome, post-meal walks, sleep, alcohol, training type, and notes.
- Strength-session fields when the training type is strength.
- A clear `Save Today` action.

Saving today's log updates the stored entry for that date, recalculates ratings, updates the coach verdict, and refreshes progress views.

### History

A real history screen, not only summary stats. It contains:

- Reverse chronological list of saved days.
- Each day shows date, daily score, key stats, and a short status.
- Tapping a day loads that date into the Today form for review/editing.
- Empty state directs the user to save the first day.

### Progress

Progress shows trends and streaks from local history:

- Latest player rating and attribute trends.
- Weight trend if weigh-ins are logged.
- Last 14 days of steps.
- Streaks for snack-bar clean days, protein hits, and days logged.

### Plan

Plan holds reference content:

- Non-negotiables.
- Daily targets.
- Strength sessions.
- Data tools: export JSON, import JSON, and clear-data action with confirmation.

## Data Model

Use a single versioned object in `localStorage`, for example:

```json
{
  "version": 1,
  "profile": {
    "name": "ATHLETE"
  },
  "days": {
    "2026-06-28": {
      "date": "2026-06-28",
      "steps": 8200,
      "proteinG": 171,
      "waterL": 3,
      "snackBar": "yes",
      "walks": 2,
      "sleepH": 7.5,
      "drinks": 0,
      "training": "A",
      "notes": "",
      "score": 78
    }
  },
  "weighIns": {
    "2026-06-28": {
      "date": "2026-06-28",
      "kg": 97.4
    }
  }
}
```

The app should tolerate missing or older fields so future edits do not break existing logs.

## Rating Logic

Ratings are derived from recent logs:

- `FUEL`: protein, hydration, snack-bar outcome.
- `ENGINE`: steps and post-meal walks.
- `POWER`: strength sessions and training consistency.
- `RECOV`: alcohol, slip recovery, and training intensity.
- `SLEEP`: sleep average.
- `DISC`: consistency across non-negotiables.

The global rating is a weighted blend of these attributes. If there are fewer than three logged days, the UI should label the rating as early-form data.

## Error Handling

- Invalid numeric fields are clamped or rejected with clear inline feedback.
- Import validates JSON shape before replacing local data.
- Export copies JSON to clipboard when available and falls back to displaying selectable text.
- Clear data requires an explicit confirmation.
- If `localStorage` is unavailable, the app shows a storage warning and keeps data only for the session.

## Accessibility And Mobile Constraints

- Large tap targets for phone use.
- No hover-only controls.
- Visible focus styles.
- Respects reduced motion.
- Text must fit inside controls on narrow mobile screens.
- Bottom navigation must not cover form actions.

## Verification

Before delivery:

- Open `index.html` locally.
- Save a day and confirm it appears in History.
- Edit a previous day and confirm it updates instead of duplicating.
- Export data and confirm valid JSON.
- Import the exported data and confirm history is restored.
- Check mobile and desktop viewport screenshots for layout issues.

