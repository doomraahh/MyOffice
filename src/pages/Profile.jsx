import React from "react";
import { Link } from "react-router-dom";
export default function Profile({ user, logout, theme, setTheme }) {
  const isDark = theme === "dark";

  return (
    <section className="auth-panel">
      <h1>Профиль</h1>
      <dl className="profile-details">
        <div>
          <dt>Имя</dt>
          <dd>{user.firstName || user.name}</dd>
        </div>
        <div>
          <dt>Фамилия</dt>
          <dd>{user.lastName || "Не указана"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </div>
      </dl>
      <div className="profile-theme">
        <button
          type="button"
          className="button button--outline profile-theme__toggle"
          aria-pressed={isDark}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        >
          <svg
            width="40"
            height="20"
            viewBox="0 0 40 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <g className="profile-theme__sun">
              <circle cx="10" cy="10" r="3.5" />
              <path d="M10 2v2m0 12v2M2 10h2m12 0h2M4.3 4.3l1.4 1.4m8.6 8.6 1.4 1.4m0-11.4-1.4 1.4m-8.6 8.6-1.4 1.4" />
            </g>
            <path
              className="profile-theme__moon"
              d="M30 3a7 7 0 1 0 7 7 5.5 5.5 0 0 1-7-7Z"
            />
          </svg>
          Тёмная тема
        </button>
      </div>
      <div className="profile-actions">
        <Link className="button" to="/bookings">
          Мои записи
        </Link>
        <button
          type="button"
          className="button button--outline"
          onClick={logout}
        >
          Выйти из аккаунта
        </button>
      </div>
    </section>
  );
}
