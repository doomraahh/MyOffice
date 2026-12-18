import React from "react";
import { Link } from "react-router-dom";
export default function SiteFooter({ city }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div>
          <Link to="/" className="brand">
            myoffice
          </Link>
          <p className="site-footer__description">
            Пространства для работы и встреч
            <br />
            {city.name}
          </p>
        </div>
        <nav className="site-footer__nav" aria-label="Навигация в футере">
          <Link to="/">Каталог</Link>
          <Link to="/bookings">Мои записи</Link>
          <Link to="/profile">Личный кабинет</Link>
        </nav>
      </div>
    </footer>
  );
}
