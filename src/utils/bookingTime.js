import { findSpace } from "../database/spaces.js";
import { findOffer, getSeatCount } from "./spaceTypes.js";
import { formatHour, isValidDate } from "./format.js";

// Начать можно в любой полный час с 9 до 20. В 21 зал закрывается.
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
  return new Date(`${booking.date}T${formatHour(Number(booking.start))}:00`);
}

function bookingEnd(booking) {
  const end = bookingStart(booking);
  end.setHours(end.getHours() + Number(booking.duration));
  return end;
}

export function isCompleted(booking, now = new Date()) {
  return bookingEnd(booking) <= now;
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

export function seatIsBusy(input, booking) {
  if (booking.spaceId !== input.spaceId) return false;
  if (booking.type !== input.type) return false;
  if (booking.date !== input.date) return false;

  // В старых записях без номера места бронировали весь зал.
  if (input.seatId != null && booking.seatId != null && input.seatId !== booking.seatId) {
    return false;
  }

  // Две брони могут идти подряд, например с 10 до 12 и с 12 до 13.
  const start = Number(input.start);
  const end = start + Number(input.duration);
  const bookedStart = Number(booking.start);
  const bookedEnd = bookedStart + Number(booking.duration);
  return start < bookedEnd && end > bookedStart;
}

export function isTimeAvailable(input, bookings, now = new Date()) {
  const start = Number(input.start);
  const duration = Number(input.duration);
  if (
    !isValidDate(input.date) ||
    !isWithinHours(start, duration) ||
    bookingStart(input) <= now
  )
    return false;
  const offer = findOffer(findSpace(input.spaceId), input.type);
  if (!offer) return false;
  // Достаточно найти хотя бы одно свободное место.
  for (let seatId = 1; seatId <= getSeatCount(offer); seatId++) {
    const request = { ...input, seatId };
    const busy = bookings.some((booking) => seatIsBusy(request, booking));
    if (!busy) return true;
  }
  return false;
}

export function availableStarts(input, bookings, now = new Date()) {
  return startHours.filter((start) =>
    isTimeAvailable({ ...input, start, duration: 1 }, bookings, now),
  );
}

export function availableDurations(input, bookings, now = new Date()) {
  return durations.filter((duration) =>
    isTimeAvailable({ ...input, duration }, bookings, now),
  );
}

export function adjustBookingTime(input, bookings, now = new Date()) {
  const starts = availableStarts(input, bookings, now);
  const start = starts.includes(Number(input.start))
    ? Number(input.start)
    : starts[0];
  if (start == null) return { ...input, start: "", duration: "", seatId: null };
  const options = availableDurations({ ...input, start }, bookings, now);
  // Если выбранный срок слишком длинный, оставляем ближайший доступный.
  let duration = options[0];
  for (const hours of options) {
    if (hours <= Number(input.duration)) duration = hours;
  }
  return { ...input, start: String(start), duration: String(duration) };
}
