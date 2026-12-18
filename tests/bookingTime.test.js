import test from "node:test";
import assert from "node:assert/strict";
import { getFreeSeats, getSchedule } from "../src/utils/bookingTime.js";

// Фиксированная дата позволяет повторить пример в любой день.
const now = new Date("2026-12-18T08:00:00");
const booking = {
  spaceId: "central",
  type: "desk",
  date: "2026-12-19",
  start: 10,
  duration: 2,
  seatId: 1,
};

test("С 10 до 12 занято только первое место", () => {
  const request = { ...booking, start: 11 };
  const free = getFreeSeats(request, [booking], now);
  assert.equal(free.includes(1), false);
  assert.equal(free.includes(2), true);
});

test("Брони могут идти подряд", () => {
  const request = { ...booking, start: 12 };
  assert.ok(getFreeSeats(request, [booking], now).includes(1));
});

test("Кабинет бронируется целиком, соседний зал остаётся свободным", () => {
  const office = { ...booking, type: "office" };
  assert.deepEqual(getFreeSeats(office, [office], now), []);
  assert.equal(getFreeSeats(booking, [office], now).length, 12);
});

test("В 20 часов до закрытия остаётся один час", () => {
  const schedule = getSchedule({ ...booking, start: 20 }, [], now);
  assert.deepEqual(schedule.durationOptions, [1]);
  assert.equal(schedule.duration, 1);
});

test("Для прошедшей даты нет доступного времени", () => {
  const schedule = getSchedule({ ...booking, date: "2026-12-17" }, [], now);
  assert.deepEqual(schedule.starts, []);
  assert.deepEqual(schedule.freeSeats, []);
});
