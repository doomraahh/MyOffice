import test from "node:test";
import assert from "node:assert/strict";
import {
  adjustBookingTime,
  availableStarts,
  isTimeAvailable,
  seatIsBusy,
} from "../src/utils/bookingTime.js";
import { validateBooking } from "../src/utils/bookingValidation.js";

const now = new Date("2026-12-18T08:00:00");
const booking = {
  spaceId: "central",
  type: "desk",
  date: "2026-12-19",
  start: 10,
  duration: 2,
  seatId: 1,
  name: "Иван",
  phone: "79000000000",
};

test("С 10 до 12 занято первое место, второе можно выбрать", () => {
  const request = { ...booking, start: 11 };
  assert.equal(seatIsBusy(request, booking), true);
  assert.equal(seatIsBusy({ ...request, seatId: 2 }, booking), false);
  assert.ok(validateBooking(request, [booking], now));
  assert.equal(validateBooking({ ...request, seatId: 2 }, [booking], now), "");
});

test("Брони могут идти подряд", () => {
  assert.equal(seatIsBusy({ ...booking, start: 12 }, booking), false);
  assert.equal(seatIsBusy({ ...booking, start: 9, duration: 1 }, booking), false);
});

test("Кабинет бронируется целиком, соседний зал остаётся свободным", () => {
  const office = { ...booking, type: "office" };
  assert.equal(isTimeAvailable(office, [office], now), false);
  assert.equal(isTimeAvailable(booking, [office], now), true);
});

test("В 20 часов до закрытия остаётся один час", () => {
  const form = adjustBookingTime({ ...booking, start: "20" }, [], now);
  assert.equal(form.duration, "1");
});

test("Для прошедшей даты нет доступного времени", () => {
  const request = { ...booking, date: "2026-12-17" };
  assert.deepEqual(availableStarts(request, [], now), []);
});

test("Старая бронь без номера места занимает весь зал", () => {
  const old = { ...booking, seatId: null };
  assert.equal(isTimeAvailable(booking, [old], now), false);
});

test("Если кабинет занят, форма выбирает первое доступное время", () => {
  const office = { ...booking, type: "office" };
  const form = adjustBookingTime(office, [office], now);
  assert.equal(form.start, "9");
  assert.equal(form.duration, "1");
});
