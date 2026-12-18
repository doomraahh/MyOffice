import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { cities } from "../database/cities.js";
export default function SiteHeader({ user, city, changeCity }) {
  const navigate = useNavigate();
  return (
    <header className="site-header">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Перейти к содержимому
      </a>
      <div className="site-header__inner">
        <Link to="/" className="brand">
          myoffice
        </Link>
        <label className="site-header__city">
          <img src="/icons/map-pin.svg" alt="" width="15" height="20" />
          <select
            aria-label="Выберите город"
            value={city.id}
            onChange={(e) => {
              changeCity(e.target.value);
              navigate("/");
            }}
          >
            {cities.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <nav className="navigation" aria-label="Основная навигация">
          <NavLink to="/" end className="navigation__link">
            Каталог
          </NavLink>
          <NavLink to="/bookings" className="navigation__link">
            Мои записи
          </NavLink>
          {user?.role === "admin" && (
            <NavLink to="/admin" className="navigation__link">
              Админ-панель
            </NavLink>
          )}
          {user ? (
            <NavLink to="/profile" className="navigation__link">
              Профиль
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              className="navigation__link navigation__link--login"
            >
              Войти
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
