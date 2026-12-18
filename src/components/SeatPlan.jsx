import React from "react";

export default function SeatPlan({
  count,
  label,
  isDesk,
  freeSeats,
  selectedSeat,
  disabled,
  onSelect,
}) {
  const buttons = [];
  for (let seat = 1; seat <= count; seat++) {
    const active = selectedSeat === seat;
    const free = freeSeats.includes(seat);
    let status = free ? "Свободно" : "Занято";
    if (disabled) status = "Недоступно";
    if (active) status = "Выбрано";

    buttons.push(
      <button
        key={seat}
        type="button"
        className={active ? "seat seat--selected" : "seat"}
        disabled={disabled || !free}
        aria-pressed={active}
        aria-label={`${label} ${seat}: ${status.toLowerCase()}`}
        onClick={() => onSelect(seat)}
      >
        <strong>
          {isDesk ? String(seat).padStart(2, "0") : `${label} 01`}
        </strong>
        <span>{status}</span>
      </button>,
    );
  }

  return (
    <div className="seat-plan">
      <p className="seat-plan__windows">Окна</p>
      <div
        className={isDesk ? "seat-grid" : "seat-grid seat-grid--room"}
        role="group"
        aria-label="Схема мест"
      >
        {buttons}
      </div>
      <p className="seat-plan__entrance">Вход · Зона отдыха</p>
    </div>
  );
}
