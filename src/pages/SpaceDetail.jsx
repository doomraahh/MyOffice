import React, { useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { findSpace } from "../database/spaces.js";
import { getCity } from "../database/cities.js";
import {
  money,
  localDate,
  formatDate,
  formatHour,
  isValidDate,
  formatTimeRange,
} from "../utils/format.js";
import {
  findOffer,
  getSeatCount,
  typeLabel,
  seatsLabel,
} from "../utils/spaceTypes.js";
import Interior from "../components/Interior.jsx";
import SeatPlan from "../components/SeatPlan.jsx";
import BookingConfirmation from "../components/BookingConfirmation.jsx";
import { useNow } from "../hooks/useNow.js";
import { startHours, durations, getFreeSeats, getSchedule } from "../utils/bookingTime.js";

export default function SpaceDetail({ bookings, addBooking, user, storageReady }) {
  const { id } = useParams();
  const location = useLocation();
  const now = useNow();
  const space = findSpace(id);
  const [form, setForm] = useState(() => {
    if (!space) return null;

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const draft =
      location.state?.draft?.spaceId === id ? location.state.draft : null;
    const requestedType =
      draft?.type ?? new URLSearchParams(location.search).get("type");
    return {
      spaceId: id,
      type: findOffer(space, requestedType)?.type ?? "desk",
      date: isValidDate(draft?.date) ? draft.date : localDate(tomorrow),
      start: Number(draft?.start) || 9,
      duration: Number(draft?.duration) || 2,
      name: user?.firstName || user?.name?.split(" ")[0] || "",
      phone: "",
      seatId: draft?.seatId ?? null,
    };
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  if (!space)
    return (
      <div className="empty-state">
        <h1>Коворкинг не найден</h1>
        <Link to="/">В каталог</Link>
      </div>
    );
  const city = getCity(space.cityId);
  const offer = findOffer(space, form.type);
  const isDesk = offer.type === "desk";
  const offerLabel = typeLabel(offer.type);
  const seatCount = getSeatCount(offer);
  const { starts, start, durationOptions, duration, freeSeats } =
    getSchedule(form, bookings, now);
  const total = offer.price * duration;
  const validInterval = freeSeats.length > 0;
  const selected =
    storageReady &&
    form.start === start &&
    form.duration === duration &&
    freeSeats.includes(form.seatId);

  function changeInterval(event) {
    const { name, value } = event.target;
    const numeric = name === "start" || name === "duration";
    setForm({
      ...form,
      start: start ?? form.start,
      duration: duration ?? form.duration,
      [name]: numeric ? Number(value) : value,
      seatId: null,
    });
    setError("");
  }

  function changeContact(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setError("");
  }
  function submit(e) {
    e.preventDefault();
    if (!user) {
      setError("Войдите в аккаунт для бронирования");
      return;
    }
    if (!selected || !getFreeSeats(form, bookings).includes(form.seatId)) {
      setError("Выберите свободное место и время");
      return;
    }
    if (!form.name.trim()) {
      setError("Укажите имя");
      return;
    }
    const digits = form.phone.replace(/\D/g, "");
    if (
      !/^[0-9+()\s-]+$/.test(form.phone) ||
      digits.length < 10 ||
      digits.length > 15
    ) {
      setError("Укажите телефон из 10–15 цифр");
      return;
    }
    const booking = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      userId: user.id,
      id: crypto.randomUUID(),
      total,
    };
    if (addBooking(booking)) {
      setSuccess(booking);
      setError("");
      window.scrollTo(0, 0);
    }
  }
  if (success) {
    return (
      <BookingConfirmation
        booking={success}
        space={space}
        city={city}
        onAnother={() => {
          setSuccess(null);
          setForm({ ...form, start, duration, seatId: null });
        }}
      />
    );
  }
  return (
    <>
      <Link className="back-link" to="/">
        В каталог
      </Link>
      <div className="page-heading">
        <h1>{isDesk ? "Выберите рабочее место" : "Выберите пространство"}</h1>
        <p className="lead">
          {space.name} · {city.name}
        </p>
      </div>
      <form className="reservation-layout" onSubmit={submit}>
        <section
          className="reservation-map-panel"
          aria-label="Выбор места и времени"
        >
          <div className="reservation-controls">
            <label className="form__field">
              Пространство
              <select
                className="form__control"
                name="type"
                value={form.type}
                onChange={changeInterval}
              >
                {space.offers.map((item) => (
                  <option key={item.type} value={item.type}>
                    {typeLabel(item.type)}
                  </option>
                ))}
              </select>
            </label>
            <label className="form__field">
              Дата
              <input
                className="form__control"
                type="date"
                name="date"
                required
                min={localDate(now)}
                value={form.date}
                onChange={changeInterval}
              />
            </label>
            <label className="form__field">
              Начало
              <select
                className="form__control"
                name="start"
                value={start ?? ""}
                onChange={changeInterval}
              >
                <option value="" disabled>
                  {starts.length ? "Выберите время" : "Нет времени"}
                </option>
                {startHours.map((h) => (
                  <option key={h} value={h} disabled={!starts.includes(h)}>
                    {formatHour(h)}
                  </option>
                ))}
              </select>
            </label>
            <label className="form__field">
              Длительность
              <select
                className="form__control"
                name="duration"
                value={duration ?? ""}
                onChange={changeInterval}
              >
                <option value="" disabled>
                  {durationOptions.length
                    ? "Выберите длительность"
                    : "Нет вариантов"}
                </option>
                {durations.map((h) => (
                  <option
                    key={h}
                    value={h}
                    disabled={!durationOptions.includes(h)}
                  >
                    {h} ч
                  </option>
                ))}
              </select>
            </label>
          </div>
          <h2 className="reservation-map-title">
            {isDesk
              ? "Выберите место на схеме"
              : `${offerLabel} · ${seatsLabel(offer.capacity)}`}
          </h2>
          <div className="seat-legend">
            <span>
              <i />
              Свободно
            </span>
            <span>
              <i className="seat-legend__busy" />
              Занято
            </span>
            <span>
              <i className="seat-legend__selected" />
              Выбрано
            </span>
          </div>
          {!validInterval && (
            <p role="alert" className="alert">
              На выбранное время свободных мест нет. Выберите другое время или
              дату
            </p>
          )}
          <SeatPlan
            count={seatCount}
            label={isDesk ? "Место" : offerLabel}
            isDesk={isDesk}
            freeSeats={freeSeats}
            selectedSeat={selected ? form.seatId : null}
            disabled={!storageReady || !validInterval}
            onSelect={(seatId) => {
              setForm({ ...form, start, duration, seatId });
              setError("");
            }}
          />
          <section className="reservation-about" aria-label="О пространстве">
            <p>{space.description}</p>
            <p>{space.amenities.join(" · ")}</p>
            <p>09:00–21:00 · От 1 до 8 часов</p>
          </section>
        </section>
        <aside className="reservation-summary" aria-label="Сводка бронирования">
          <Interior space={space} />
          <h2>{space.name}</h2>
          <p className="meta">
            {space.address} · {city.name}
          </p>
          <dl className="reservation-facts">
            <div>
              <dt>Дата</dt>
              <dd>
                {isValidDate(form.date) ? formatDate(form.date) : "Не выбрана"}
              </dd>
            </div>
            <div>
              <dt>Время</dt>
              <dd>
                {validInterval
                  ? formatTimeRange(start, duration)
                  : "Не выбрано"}
              </dd>
            </div>
            <div>
              <dt>{offerLabel}</dt>
              <dd>{selected ? `№ ${form.seatId}` : "Не выбрано"}</dd>
            </div>
            <div>
              <dt>Тариф</dt>
              <dd>{money(offer.price)} / час</dd>
            </div>
          </dl>
          <div className="booking-total">
            <span>
              {validInterval ? `Итого за ${duration} ч` : "Итого"}
            </span>
            <strong className="booking-total__value">
              {validInterval ? money(total) : "—"}
            </strong>
          </div>
          {user ? (
            <>
              <div className="reservation-contact">
                <label className="form__field">
                  Имя
                  <input
                    required
                    className="form__control"
                    name="name"
                    autoComplete="given-name"
                    maxLength={80}
                    value={form.name}
                    onChange={changeContact}
                  />
                </label>
                <label className="form__field">
                  Телефон
                  <input
                    required
                    type="tel"
                    className="form__control"
                    name="phone"
                    autoComplete="tel"
                    maxLength={24}
                    value={form.phone}
                    onChange={changeContact}
                    placeholder="+7 900 000-00-00"
                  />
                </label>
              </div>
              {error && (
                <p className="alert" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button reservation-confirm"
                type="submit"
                disabled={!selected}
              >
                Подтвердить бронирование
              </button>
            </>
          ) : (
            <div className="reservation-login">
              <Link
                className="button"
                to="/login"
                state={{
                  draft: {
                    spaceId: space.id,
                    type: form.type,
                    date: form.date,
                    start,
                    duration,
                    seatId: selected ? form.seatId : null,
                  },
                }}
              >
                Войти и забронировать
              </Link>
            </div>
          )}
        </aside>
      </form>
    </>
  );
}
