import React from "react";
import { Link } from "react-router-dom";
import { formatDate, formatTimeRange, money } from "../utils/format.js";
import { typeLabel } from "../utils/spaceTypes.js";

export default function BookingConfirmation({
  booking,
  space,
  city,
  onAnother,
}) {
  return (
    <section
      className="booking-confirmation"
      aria-labelledby="confirmation-title"
      aria-live="polite"
    >
      <h1 id="confirmation-title">Бронирование подтверждено</h1>
      <p className="lead">
        {space.name} · {city.name}
      </p>
      <dl className="reservation-facts">
        <div>
          <dt>Место</dt>
          <dd>
            {typeLabel(booking.type)} · № {booking.seatId}
          </dd>
        </div>
        <div>
          <dt>Дата</dt>
          <dd>{formatDate(booking.date)}</dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd>{formatTimeRange(booking.start, booking.duration)}</dd>
        </div>
        <div>
          <dt>Стоимость</dt>
          <dd>{money(booking.total)}</dd>
        </div>
      </dl>
      <div className="confirmation-actions">
        <Link className="button" to="/bookings">
          Мои записи
        </Link>
        <button
          type="button"
          className="button button--outline"
          onClick={onAnother}
        >
          Забронировать ещё
        </button>
      </div>
    </section>
  );
}
