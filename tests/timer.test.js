// Tests unitaires des règles de temps et des seuils de couleur du minuteur.
import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, getDuration, getTimerColor } from "../src/features/timer/timer.js";

test("formate les durées en heures, minutes et secondes", () => {
  assert.equal(formatTime(0), "00:00:00");
  assert.equal(formatTime(65_000), "00:01:05");
  assert.equal(formatTime(3_661_000), "01:01:01");
  assert.equal(formatTime(1), "00:00:01");
});

test("les couleurs changent aux seuils de temps restant", () => {
  assert.equal(getTimerColor(1), "green");
  assert.equal(getTimerColor(0.75), "green");
  assert.equal(getTimerColor(0.749), "yellow");
  assert.equal(getTimerColor(0.5), "yellow");
  assert.equal(getTimerColor(0.499), "orange");
  assert.equal(getTimerColor(0.25), "orange");
  assert.equal(getTimerColor(0.249), "red");
  assert.equal(getTimerColor(0), "red");
});

test("convertit les réglages en durée et refuse les valeurs négatives", () => {
  assert.equal(getDuration({ hours: 1, minutes: 2, seconds: 3 }), 3_723_000);
  assert.equal(getDuration({ hours: 0, minutes: 0, seconds: 0 }), 0);
  assert.equal(getDuration({ minutes: -1 }), 0);
  assert.equal(getDuration({ seconds: 1.5 }), 0);
});
