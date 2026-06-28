import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("defines detailed coach-grade strength prescriptions", () => {
  assert.match(html, /const WORKOUTS\s*=/);
  for (const token of [
    "Leg press",
    "DB Romanian deadlift",
    "Incline DB / machine press",
    "Cable row",
    "Hack / goblet squat",
    "Seated leg curl",
    "Lat pulldown",
    "Face pull",
    "sets: 3",
    'reps: "8-12"',
    'rest: "2-3 min"',
    'tempo: "3-1-1"',
    'rpe: "7-8"',
    "incrementKg",
    "cue:"
  ]) {
    assert.ok(html.includes(token), `missing ${token}`);
  }
});

test("renders a workout logger when a strength session is selected", () => {
  for (const token of [
    "workoutHost",
    "renderWorkoutLogger",
    "readWorkoutLog",
    "data-exercise-id",
    "Set ${n} kg",
    "Set ${n} reps",
    "RPE",
    'data-workout-field="kg"',
    'data-workout-field="reps"',
    'data-workout-field="rpe"',
    "Last time",
    "Next session"
  ]) {
    assert.ok(html.includes(token), `missing ${token}`);
  }
});

test("stores workout logs and computes next-session advice", () => {
  for (const token of [
    "workout:",
    "findLastExerciseLog",
    "nextLoadAdvice",
    "top of the rep range",
    "form stayed clean",
    "repeat the load",
    "add"
  ]) {
    assert.ok(html.includes(token), `missing ${token}`);
  }
});
