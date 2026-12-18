import { findSpace } from "../database/spaces.js";
import { findOffer, getSeatCount } from "./spaceTypes.js";
import { formatHour, isValidDate } from "./format.js";

export const startHours = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
export const durations = [1, 2, 3, 4, 5, 6, 7, 8];

export function isWithinHours(start, duration) {
  return (
    startHours.includes(start) &&
    durations.includes(duration) &&
    start + duration <= 21
  );
}

export function bookingStart(booking) {
  return new Date(`${booking.date}T${formatHour(booking.start)}:00`);
}

export function isCompleted(booking, now = new Date()) {
  const end = bookingStart(booking);
  end.setHours(booking.start + booking.duration);
  return end <= now;
}

export function sortBookings(bookings, now = new Date()) {
  return [...bookings].sort((a, b) => {
    const aDone = isCompleted(a, now);
    const bDone = isCompleted(b, now);
    if (aDone !== bDone) return aDone ? 1 : -1;
    const order = bookingStart(a) - bookingStart(b);
    return aDone ? -order : order;
  });
}

export function getFreeSeats(input, bookings, now = new Date()) {
  const { spaceId, type, date, start, duration } = input;
  const offer = findOffer(findSpace(spaceId), type);
  if (
    !offer ||
    !isValidDate(date) ||
    !isWithinHours(start, duration) ||
    bookingStart(input) <= now
  ) {
    return [];
  }

  const end = start + duration;
  const busySeats = new Set();
  for (const booking of bookings) {
    if (booking.spaceId !== spaceId || booking.type !== type || booking.date !== date) {
      continue;
    }

    // Если первая бронь заканчивается в 12, следующая может начаться в 12.
    const bookingEnd = booking.start + booking.duration;
    if (end <= booking.start || start >= bookingEnd) continue;

    // В старых записях без номера места бронировали весь зал.
    if (booking.seatId == null) return [];
    busySeats.add(booking.seatId);
  }

  const free = [];
  for (let seat = 1; seat <= getSeatCount(offer); seat++) {
    if (!busySeats.has(seat)) free.push(seat);
  }
  return free;
}

export function getSchedule(form, bookings, now = new Date()) {
  // Для начала достаточно одного свободного часа.
  const starts = startHours.filter((hour) => {
    const interval = { ...form, start: hour, duration: 1 };
    return getFreeSeats(interval, bookings, now).length > 0;
  });
  const start = starts.includes(form.start) ? form.start : starts[0];

  // Место должно быть свободно на весь выбранный срок.
  const durationOptions = durations.filter((hours) => {
    const interval = { ...form, start, duration: hours };
    return getFreeSeats(interval, bookings, now).length > 0;
  });
  const duration = durationOptions.includes(form.duration)
    ? form.duration
    : durationOptions.at(-1);

  const freeSeats = getFreeSeats({ ...form, start, duration }, bookings, now);
  return { starts, start, durationOptions, duration, freeSeats };
}
