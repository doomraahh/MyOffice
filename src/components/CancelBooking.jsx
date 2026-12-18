import React, { useState } from "react";

export default function CancelBooking({ onCancel }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        className="button button--text booking-card__action"
        onClick={() => setConfirming(true)}
      >
        Отменить
      </button>
    );
  }

  return (
    <div className="cancel-confirmation">
      <span className="cancel-confirmation__question">
        Отменить бронирование?
      </span>
      <button
        type="button"
        className="button button--outline booking-card__action"
        onClick={onCancel}
      >
        Да, отменить
      </button>
      <button
        type="button"
        className="button button--text booking-card__action"
        onClick={() => setConfirming(false)}
      >
        Оставить
      </button>
    </div>
  );
}
