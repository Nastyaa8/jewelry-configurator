import { useState, useEffect, useRef, useCallback } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { ALL_NEW_COLLECTION_PRODUCTS } from './data/newCollection.js';

import Catalog from './pages/Catalog';
import Login from './pages/Login';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Checkout from './pages/Checkout.jsx';
import Configurator from './pages/Configurator.jsx';
import NewCollection from './pages/NewCollection.jsx';
import AtelierStory from './components/AtelierStory.jsx';
import { useFavorites } from './context/FavoritesContext.jsx';
import { useApp } from './context/AppContext.jsx';
import { useCart } from './context/CartContext.jsx';

import LuxurySnowfall from './components/LuxurySnowfall';
import LogoGiftPeek from './components/LogoGiftPeek.jsx';

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

const NEW_COLLECTION_MENU_ITEMS = [
  { slug: 'moving-diamond', title: 'Подвижный бриллиант' },
  { slug: 'winter-solstice', title: 'Winter Solstice' },
  { slug: 'midnight-frost', title: 'Midnight Frost' },
  { slug: 'gilded-eve', title: 'Gilded Eve' },
  { slug: 'crystal-bell', title: 'Crystal Bell' },
];

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { favoriteIds } = useFavorites();
  const { user, logout } = useApp();
  const {
    items: cart,
    removeItem,
    itemCount,
    total: cartTotal,
    isOpen: isCartOpen,
    setIsOpen: setIsCartOpen,
  } = useCart();

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isPausedHero, setIsPausedHero] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNewCollectionsOpen, setIsNewCollectionsOpen] = useState(false);

  const touchStartX = useRef(null);
  const giftsRef = useRef(null);
  const aboutRef = useRef(null);

  const revealReachedNodes = useCallback(() => {
    const nodes = document.querySelectorAll('[data-reveal]');
    const vh = window.innerHeight || document.documentElement.clientHeight;
    nodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.9) {
        el.classList.add('is-revealed');
      }
    });
  }, []);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!nodes.length) return undefined;

    revealReachedNodes();

    if (!('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.92) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    nodes.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        observer.observe(el);
      }
    });

    const handleReturnNavigation = () => {
      requestAnimationFrame(() => {
        revealReachedNodes();
        setTimeout(revealReachedNodes, 80);
      });
    };

    window.addEventListener('popstate', handleReturnNavigation);
    window.addEventListener('pageshow', handleReturnNavigation);

    return () => {
      observer.disconnect();
      window.removeEventListener('popstate', handleReturnNavigation);
      window.removeEventListener('pageshow', handleReturnNavigation);
    };
  }, [location.pathname, revealReachedNodes]);

  const heroSlides = [
    {
      eyebrow: 'Новая коллекция · Подвижный бриллиант',
      title: <>Сияние, которое<br />оживает в движении</>,
      description: 'Украшения с бриллиантом на микроштифтах — мягкий свет при каждом жесте.',
      image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=85',
      alt: 'Золотые ювелирные изделия в мягком солнечном свете',
      background: '#e5efeb',
      cta: 'Смотреть коллекцию',
      to: '/new-collection?collection=moving-diamond',
    },
    {
      eyebrow: 'Новое · коллекция Éclat',
      title: <>Новая грань<br />вечной классики</>,
      description: 'Современные силуэты и безупречное мастерство — драгоценность на каждый день.',
      image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1500&q=85',
      alt: 'Минималистичные украшения на светлом фоне',
      background: '#f1ede5',
      cta: 'В новые коллекции',
      to: '/new-collection',
    },
    {
      eyebrow: 'Кольца и помолвочные пары',
      title: <>История любви<br />в каждой детали</>,
      description: 'Обручальные кольца и украшения с точным подбором размера для особых моментов.',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1500&q=85',
      alt: 'Ювелирные украшения в светлой эстетике',
      background: '#e9efed',
      cta: 'Выбрать кольцо',
      to: '/catalog?category=rings',
    },
    {
      eyebrow: 'Индивидуальный 3D-дизайн',
      title: <>Создайте свой<br />уникальный дизайн</>,
      description: 'Подберите благородный сплав, камень и размер в интерактивном 3D-редакторе.',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1500&q=85',
      alt: 'Кольцо с драгоценным камнем в светлой эстетике',
      background: '#faf8f5',
      cta: 'Создать свой дизайн',
      to: '/configurator',
    },
  ];

  useEffect(() => {
    if (isPausedHero) return undefined;
    const timer = window.setInterval(
      () => setActiveHeroSlide(index => (index + 1) % heroSlides.length),
      7000
    );
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isPausedHero]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (isMenuOpen) setIsMenuOpen(false);
        if (isCartOpen) setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, isCartOpen, setIsCartOpen]);

  const handleLogout = () => logout();

  return (
    <div className="site-shell">
      <style>{`
        .tiffany-burger-btn {
          position: relative;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 5px;
          width: 28px;
          height: 28px;
          padding: 2px;
          border: 0;
          background: transparent;
          z-index: 1201;
        }

        .tiffany-burger-line {
          height: 2px;
          border-radius: 0;
          transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), width 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease, background-color 0.25s ease;
          transform-origin: center;
        }

        .tiffany-burger-btn:hover .tiffany-burger-line-mid { width: 100%; }
        .tiffany-burger-btn.is-open .tiffany-burger-line-top { transform: translateY(7px) rotate(45deg); background-color: #235E58; }
        .tiffany-burger-btn.is-open .tiffany-burger-line-mid { opacity: 0; transform: scaleX(0); }
        .tiffany-burger-btn.is-open .tiffany-burger-line-bot { transform: translateY(-7px) rotate(-45deg); background-color: #235E58; }

        .tiffany-menu-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(16, 22, 21, 0.42);
          backdrop-filter: blur(4px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 1190;
        }

        .tiffany-menu-backdrop.is-open { opacity: 1; pointer-events: auto; }

        .tiffany-menu-drawer {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: min(370px, 88vw);
          background: #FAF8F5;
          border-right: 1px solid #CBE4E1;
          padding: 92px 34px 36px;
          box-shadow: 24px 0 60px rgba(16, 22, 21, 0.14);
          transform: translateX(-100%);
          transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 1200;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow-y: auto;
        }

        .tiffany-menu-drawer.is-open { transform: translateX(0); }

        .tiffany-menu-section {
          opacity: 0;
          transform: translateX(-16px);
          transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tiffany-menu-drawer.is-open .tiffany-menu-section-1 { opacity: 1; transform: translateX(0); transition-delay: 0.12s; }
        .tiffany-menu-drawer.is-open .tiffany-menu-section-2 { opacity: 1; transform: translateX(0); transition-delay: 0.22s; }
        .tiffany-menu-drawer.is-open .tiffany-menu-footer { opacity: 1; transform: translateX(0); transition-delay: 0.3s; }

        .tiffany-menu-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 12px;
          margin: 0 -12px;
          color: #141918;
          text-decoration: none;
          font-size: 14px;
          letter-spacing: 0.4px;
          border-left: 2px solid transparent;
          transition: background-color 0.24s ease, color 0.24s ease, border-color 0.24s ease, padding-left 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .tiffany-menu-link:hover { background: #EEF7F6; color: #235E58; border-left-color: #5CA9A1; padding-left: 18px; }
        .tiffany-menu-link .menu-arrow { opacity: 0; transform: translateX(-6px); color: #5CA9A1; transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1); }
        .tiffany-menu-link:hover .menu-arrow { opacity: 1; transform: translateX(0); }

        /* Выпадающий список новых коллекций при наведении в бургер-меню */
        .menu-new-col-wrap { position: relative; }
        .menu-new-col-row { display: flex; align-items: center; justify-content: space-between; width: 100%; }
        .menu-new-col-toggle {
          background: transparent;
          border: 0;
          color: #5CA9A1;
          font-size: 14px;
          cursor: pointer;
          padding: 2px 6px;
          transition: transform 0.25s ease;
        }
        .menu-new-col-wrap.is-expanded .menu-new-col-toggle { transform: rotate(90deg); }
        .menu-new-col-dropdown {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition: grid-template-rows 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
        }
        .menu-new-col-wrap:hover .menu-new-col-dropdown,
        .menu-new-col-wrap:focus-within .menu-new-col-dropdown,
        .menu-new-col-wrap.is-expanded .menu-new-col-dropdown {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .menu-new-col-dropdown__inner {
          overflow: hidden;
          padding-left: 16px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .menu-new-col-sublink {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 7px 10px;
          font-size: 13px;
          color: #465452;
          text-decoration: none;
          border-left: 1px solid #CBE4E1;
          transition: color 0.2s ease, border-color 0.2s ease, transform 0.22s ease;
        }
        .menu-new-col-sublink:hover {
          color: #235E58;
          border-left-color: #5CA9A1;
          transform: translateX(4px);
        }

        /* Выезд блоков при скролле вниз */
        [data-reveal] {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }
        [data-reveal].is-revealed {
          opacity: 1;
          transform: translateY(0);
        }

        /* Анимация кнопок с рамкой поверх слайдов */
        .home-hero .hero-slide__cta {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border-radius: 0;
          transition: color 0.3s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease !important;
        }
        .home-hero .hero-slide__cta::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 80%;
          height: 100%;
          background: linear-gradient(115deg, transparent 15%, rgba(255, 255, 255, 0.52) 50%, transparent 85%);
          transform: skewX(-18deg);
          transition: left 0.58s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .home-hero .hero-slide__cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(20, 25, 24, 0.14);
        }
        .home-hero .hero-slide__cta:hover::before { left: 140%; }
        .home-hero .hero-slide__cta:active { transform: translateY(0) scale(0.98); }
        .hero-cta-arrow { display: inline-block; transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1); }
        .home-hero .hero-slide__cta:hover .hero-cta-arrow { transform: translateX(4px); }

        /* Смена 1-го фото на 2-е при наведении без грубого зума */
        .adamas-swap-media {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .adamas-swap-media img.swap-primary,
        .adamas-swap-media img.swap-secondary {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transform: none !important;
          transition: opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .adamas-swap-media img.swap-secondary {
          position: absolute;
          inset: 0;
          margin: auto;
          opacity: 0;
        }
        .adamas-swap-card:hover .adamas-swap-media.has-second img.swap-secondary { opacity: 1; }
        .adamas-swap-card:hover .adamas-swap-media.has-second img.swap-primary { opacity: 0; }

        /* Карусель с полосой прогресса */
        .adamas-showcase-band {
          padding: 52px clamp(20px, 6vw, 96px);
          background: #FFFFFF;
          border-bottom: 1px solid #ECEAE4;
        }
        .adamas-showcase-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 26px;
        }
        .adamas-showcase-head h2 {
          margin: 6px 0 0;
          font-size: clamp(24px, 3vw, 34px);
          font-weight: 500;
          color: #141918;
        }
        .adamas-link-anim {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #141918;
          text-decoration: none;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          padding-bottom: 4px;
        }
        .adamas-link-anim::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: 1.5px;
          background: #5CA9A1;
          transform: scaleX(0.32);
          transform-origin: left center;
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .adamas-link-anim:hover::after { transform: scaleX(1); }

        .adamas-carousel-track {
          display: grid;
          grid-auto-flow: column;
          grid-auto-columns: calc((100% - 60px) / 4);
          gap: 20px;
          overflow-x: auto;
          scroll-behavior: smooth;
          scrollbar-width: none;
        }
        .adamas-carousel-track::-webkit-scrollbar { display: none; }
        @media (max-width: 1100px) { .adamas-carousel-track { grid-auto-columns: calc((100% - 40px) / 3); } }
        @media (max-width: 720px) { .adamas-carousel-track { grid-auto-columns: calc((100% - 16px) / 1.35); gap: 16px; } }

        .adamas-product-tile {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          color: #141918;
          background: #FAF8F5;
          border: 1px solid #EFECE6;
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.34s ease;
        }
        .adamas-product-tile:hover {
          transform: translateY(-4px);
          border-color: #CBE4E1;
          box-shadow: 0 14px 28px rgba(20, 25, 24, 0.07);
        }
        .adamas-product-tile__img { aspect-ratio: 1 / 1; background: #F4F1EC; padding: 20px; }
        .adamas-product-tile__body { padding: 14px 16px 18px; display: flex; flex-direction: column; gap: 4px; }
        .adamas-product-tile__meta { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #5CA9A1; font-weight: 600; }
        .adamas-product-tile__title { font-size: 14px; font-weight: 500; line-height: 1.35; }
        .adamas-product-tile__price { margin-top: 4px; font-size: 13px; font-weight: 600; color: #235E58; }

        .adamas-carousel-bar { margin-top: 22px; display: flex; align-items: center; gap: 16px; }
        .adamas-carousel-btn {
          width: 34px;
          height: 34px;
          border: 1px solid #D5DDD9;
          background: #FFFFFF;
          color: #141918;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        }
        .adamas-carousel-btn:hover { background: #235E58; color: #FFFFFF; border-color: #235E58; }
        .adamas-progress-rail { flex: 1; height: 2px; background: #E5E9E7; position: relative; overflow: hidden; }
        .adamas-progress-thumb { position: absolute; top: 0; left: 0; height: 100%; background: #5CA9A1; transition: width 0.3s ease; }

        /* Чередующиеся split-баннеры 50/50 */
        .adamas-split-section {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          min-height: 400px;
          background: #FFFFFF;
          border-bottom: 1px solid #ECEAE4;
        }
        .adamas-split-media { overflow: hidden; background: #EEF5F4; min-height: 320px; }
        .adamas-split-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .adamas-split-copy {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          padding: clamp(32px, 6vw, 84px);
          background: #FAF8F5;
        }
        .adamas-split-copy h3 {
          margin: 8px 0 14px;
          font-size: clamp(26px, 3vw, 38px);
          font-weight: 500;
          color: #141918;
          line-height: 1.15;
        }
        .adamas-split-copy p {
          margin: 0 0 24px;
          max-width: 44ch;
          color: #4D5957;
          line-height: 1.6;
          font-size: 15px;
        }
        .adamas-split-section.is-reversed .adamas-split-media { order: 2; }
        .adamas-split-section.is-reversed .adamas-split-copy { order: 1; }
        @media (max-width: 900px) {
          .adamas-split-section { grid-template-columns: 1fr; }
          .adamas-split-section.is-reversed .adamas-split-media,
          .adamas-split-section.is-reversed .adamas-split-copy { order: initial; }
        }

        /* Карточки категорий */
        .adamas-cat-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-top: 18px;
        }
        @media (max-width: 900px) { .adamas-cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        .adamas-cat-tile {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px;
          background: #FAF8F5;
          border: 1px solid #E6E2DA;
          text-decoration: none;
          color: #141918;
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.34s ease;
        }
        .adamas-cat-tile:hover {
          transform: translateY(-4px);
          border-color: #5CA9A1;
          box-shadow: 0 12px 26px rgba(20, 25, 24, 0.07);
        }
        .adamas-cat-tile__img { height: 130px; margin-bottom: 14px; }
        .adamas-cat-tile__foot { display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 500; }
        .adamas-cat-tile__arrow { color: #5CA9A1; transition: transform 0.26s ease; }
        .adamas-cat-tile:hover .adamas-cat-tile__arrow { transform: translate(3px, -3px); }

        /* Блок подарков вместо оставшихся Историй */
        .adamas-gift-section {
          padding: clamp(64px, 8vw, 112px) clamp(20px, 6vw, 88px);
          background: #FAF8F5;
          border-top: 1px solid #E5E5DF;
        }
        .adamas-gift-head { max-width: 680px; margin: 0 auto 44px; text-align: center; }
        .adamas-gift-head h2 {
          margin: 8px 0 12px;
          font-family: 'Playfair Display', serif;
          font-size: clamp(30px, 4vw, 46px);
          font-weight: 400;
          color: #141918;
        }
        .adamas-gift-head p { margin: 0; font-size: 13px; line-height: 1.8; color: #596862; }
        .adamas-gift-grid {
          max-width: 1240px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }
        @media (max-width: 900px) { .adamas-gift-grid { grid-template-columns: 1fr; } }
        .adamas-gift-card {
          display: flex;
          flex-direction: column;
          background: #FFFFFF;
          border: 1px solid #E5E5DF;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.3s ease;
        }
        .adamas-gift-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 36px rgba(32, 46, 41, 0.08);
          border-color: #CBE4E1;
        }
        .adamas-gift-card__media {
          aspect-ratio: 4 / 3;
          background: #F1F1ED;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow: hidden;
        }
        .adamas-gift-card__media img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .adamas-gift-card__body {
          padding: 22px 24px 26px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          flex: 1;
        }
        .adamas-gift-card__tag {
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #5CA9A1;
        }
        .adamas-gift-card__body h3 {
          margin: 8px 0 10px;
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 400;
          line-height: 1.25;
          color: #141918;
        }
        .adamas-gift-card__body p {
          margin: 0 0 20px;
          font-size: 13px;
          line-height: 1.7;
          color: #596862;
          flex: 1;
        }
        .adamas-gift-strip {
          max-width: 1240px;
          margin: 36px auto 0;
          padding-top: 22px;
          border-top: 1px solid #E5E5DF;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #596862;
        }
        .adamas-gift-strip span::before { content: '◆ '; color: #5CA9A1; font-size: 9px; }
        @media (max-width: 820px) { .adamas-gift-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

        /* КОРЗИНА */
        .tiffany-cart-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(16, 22, 21, 0.42);
          backdrop-filter: blur(4px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 1300;
        }
        .tiffany-cart-backdrop.is-open { opacity: 1; pointer-events: auto; }
        .tiffany-cart-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: min(360px, 86vw);
          background: #FAF8F5;
          border-left: 1px solid #CBE4E1;
          padding: 92px 34px 36px;
          box-shadow: -24px 0 60px rgba(16, 22, 21, 0.14);
          transform: translateX(100%);
          transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1);
          z-index: 1301;
          display: flex;
          flex-direction: column;
        }
        .tiffany-cart-drawer.is-open { transform: translateX(0); }
        .tiffany-cart-content {
          opacity: 0;
          transform: translateX(16px);
          transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .tiffany-cart-drawer.is-open .tiffany-cart-content { opacity: 1; transform: translateX(0); transition-delay: 0.12s; }

        .hide-on-desktop { display: none !important; }
        @media (max-width: 960px) {
          .hide-on-mobile { display: none !important; }
          .hide-on-desktop { display: block !important; }
          .nav-cart-text { display: none !important; }
          .site-nav { padding: 12px 20px !important; }
          .site-brand { font-size: 22px !important; }
        }

        .hero-track {
          position: absolute;
          top: 76px;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        @media (max-width: 960px) { .hero-track { top: 60px; } }

        .hero-slide {
          flex: 0 0 100%;
          width: 100%;
          height: 100%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(300px, 48%);
          align-items: stretch;
          padding-left: clamp(28px, 10vw, 150px);
          background: var(--hero-bg, #e9f1ee);
          position: relative !important;
          inset: auto !important;
          opacity: 1 !important;
        }
        .hero-slide[aria-hidden="true"] { pointer-events: none !important; }

        @media (max-width: 960px) {
          .hero-slide { display: block !important; padding: 0 !important; }
          .hero-slide__image {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            max-height: none !important;
            object-fit: cover !important;
            object-position: center !important;
            z-index: 1 !important;
          }
          .hero-slide__copy {
            position: absolute !important;
            inset: 0 !important;
            z-index: 2 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-end !important;
            align-items: center !important;
            text-align: center !important;
            padding: 40px 24px 80px !important;
            background: linear-gradient(to top, rgba(20, 25, 24, 0.65) 0%, rgba(20, 25, 24, 0) 70%) !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .hero-slide__eyebrow { color: rgba(255, 255, 255, 0.85) !important; }
          .hero-slide h2 { font-size: 32px !important; color: #ffffff !important; margin-bottom: 12px !important; line-height: 1.1 !important; }
          .hero-slide p { color: rgba(255, 255, 255, 0.9) !important; font-size: 13px !important; margin-bottom: 10px !important; }
          .hero-slide__cta {
            color: #ffffff !important;
            border-color: #ffffff !important;
            background: rgba(255, 255, 255, 0.15) !important;
            position: relative !important;
            z-index: 20 !important;
            cursor: pointer !important;
            pointer-events: auto !important;
          }
          .hero-controls { display: none !important; }
          .hero-dots {
            left: 50% !important;
            transform: translateX(-50%) !important;
            bottom: 30px !important;
            z-index: 10 !important;
          }
          .hero-dots button { background: rgba(255, 255, 255, 0.4) !important; }
          .hero-dots button[aria-current="true"] { background: #ffffff !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          [data-reveal],
          [data-reveal].is-revealed,
          .hero-track,
          .home-hero .hero-slide__cta,
          .home-hero .hero-slide__cta::before,
          .hero-cta-arrow,
          .adamas-swap-media img,
          .adamas-product-tile,
          .adamas-cat-tile,
          .adamas-gift-card,
          .adamas-link-anim::after,
          .menu-new-col-dropdown,
          .tiffany-menu-drawer,
          .tiffany-cart-drawer {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      {/* НАВИГАЦИЯ */}
      <nav className="site-nav" aria-label="Главная навигация">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button
            type="button"
            className={`tiffany-burger-btn${isMenuOpen ? ' is-open' : ''}`}
            aria-label={isMenuOpen ? 'Закрыть меню категорий' : 'Открыть меню категорий'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="tiffany-burger-line tiffany-burger-line-top" style={{ background: '#5CA9A1', width: '100%' }} />
            <div className="tiffany-burger-line tiffany-burger-line-mid" style={{ background: '#235E58', width: '72%' }} />
            <div className="tiffany-burger-line tiffany-burger-line-bot" style={{ background: '#5CA9A1', width: '100%' }} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Link to="/" className="site-brand" onClick={() => setIsMenuOpen(false)}>Adamas</Link>
            <LogoGiftPeek onClick={() => setIsMenuOpen(false)} />
          </div>
        </div>

        <div className="site-nav__links">
          <Link className="hide-on-mobile" to="/">Главная</Link>
          <Link className="hide-on-mobile" to="/catalog">Каталог</Link>
          <Link className="hide-on-mobile" to="/favorites" aria-label="Избранное">
            <span aria-hidden="true">♡</span><span>Избранное</span>
            {favoriteIds.length > 0 && <span className="nav-count">{favoriteIds.length}</span>}
          </Link>

          {user.role ? (
            <div className="hide-on-mobile" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <Link to="/profile">{user.email}</Link>
              <button type="button" className="nav-logout" onClick={handleLogout}>Выйти</button>
            </div>
          ) : (
            <Link className="hide-on-mobile" to="/login">Вход</Link>
          )}

          <button type="button" className="nav-cart" onClick={() => setIsCartOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="nav-cart-text">Корзина</span>
            <svg className="hide-on-desktop" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            {itemCount > 0 && <span className="nav-count">{itemCount}</span>}
          </button>
        </div>
      </nav>

      {/* ЗАТЕМНЕНИЕ ФОНА ПРИ ОТКРЫТОМ МЕНЮ */}
      <div
        className={`tiffany-menu-backdrop${isMenuOpen ? ' is-open' : ''}`}
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />

      {/* АНИМИРОВАННОЕ БУРГЕР-МЕНЮ */}
      <aside
        className={`tiffany-menu-drawer${isMenuOpen ? ' is-open' : ''}`}
        aria-label="Меню разделов"
        aria-hidden={!isMenuOpen}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1' }}>Меню</span>
            <button type="button" className="icon-close-btn" aria-label="Закрыть меню" onClick={() => setIsMenuOpen(false)}><CloseIcon /></button>
          </div>

          <div className="tiffany-menu-section tiffany-menu-section-1" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1', fontWeight: 700, marginBottom: '14px' }}>
              Каталог и подбор
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li className={`menu-new-col-wrap${isNewCollectionsOpen ? ' is-expanded' : ''}`}>
                <div className="menu-new-col-row">
                  <Link
                    className="tiffany-menu-link"
                    style={{ flex: 1 }}
                    to="/new-collection"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◆</span>Новая коллекция</span>
                    <span className="menu-arrow">→</span>
                  </Link>
                  <button
                    type="button"
                    className="menu-new-col-toggle"
                    aria-label="Показать все новые коллекции"
                    aria-expanded={isNewCollectionsOpen}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsNewCollectionsOpen(prev => !prev);
                    }}
                  >
                    ▸
                  </button>
                </div>

                <div className="menu-new-col-dropdown">
                  <div className="menu-new-col-dropdown__inner">
                    {NEW_COLLECTION_MENU_ITEMS.map((col) => (
                      <Link
                        key={col.slug}
                        className="menu-new-col-sublink"
                        to={`/new-collection?collection=${encodeURIComponent(col.slug)}`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <span>{col.title}</span>
                        <span>→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </li>

              <li>
                <Link className="tiffany-menu-link" to="/catalog" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◇</span>Все украшения</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
              <li>
                <Link className="tiffany-menu-link" to="/catalog?category=rings" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◇</span>Кольца и обручальные пары</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
              <li>
                <Link className="tiffany-menu-link" to="/catalog?category=earrings" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◇</span>Серьги</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
              <li>
                <Link className="tiffany-menu-link" to="/catalog?category=necklaces" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◇</span>Колье и подвески</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
              <li>
                <Link className="tiffany-menu-link" to="/favorites" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>♡</span>Избранное {favoriteIds.length > 0 && `(${favoriteIds.length})`}</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="tiffany-menu-section tiffany-menu-section-2" style={{ paddingTop: '24px', borderTop: '1px solid #E3DFD7' }}>
            <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1', fontWeight: 700, marginBottom: '14px' }}>
              Индивидуальный заказ
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>
                <Link className="tiffany-menu-link" to="/configurator" onClick={() => setIsMenuOpen(false)} style={{ fontWeight: 600, color: '#235E58' }}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>▪</span>Создать свой дизайн в 3D</span>
                  <span className="menu-arrow">→</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="tiffany-menu-section tiffany-menu-section-2 hide-on-desktop" style={{ paddingTop: '24px', borderTop: '1px solid #E3DFD7', marginTop: '24px' }}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {user.role ? (
                <>
                  <li>
                    <Link className="tiffany-menu-link" to="/profile" onClick={() => setIsMenuOpen(false)}>
                      <span>👤 Мой профиль ({user.email})</span>
                    </Link>
                  </li>
                  <li>
                    <button className="tiffany-menu-link" onClick={() => { handleLogout(); setIsMenuOpen(false); }} style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}>
                      <span style={{ color: '#7E8A88' }}>Выйти</span>
                    </button>
                  </li>
                </>
              ) : (
                <li>
                  <Link className="tiffany-menu-link" to="/login" onClick={() => setIsMenuOpen(false)}>
                    <span>👤 Войти в аккаунт</span>
                    <span className="menu-arrow">→</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="tiffany-menu-section tiffany-menu-footer" style={{ paddingTop: '18px', borderTop: '1px solid #E3DFD7', fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#7E8A88' }}>
          Adamas Atelier · С 1993 года
        </div>
      </aside>
{/* СНЕГ ТОЛЬКО НА ГЛАВНОЙ СТРАНИЦЕ */}
      {location.pathname === '/' && <LuxurySnowfall count={55} />}
      {/* МАРШРУТЫ */}
      <Routes>
        <Route path="/" element={
          <div className="home-page-root">
            <header
              className="home-hero"
              aria-label="Главные коллекции"
              onMouseEnter={() => setIsPausedHero(true)}
              onMouseLeave={() => setIsPausedHero(false)}
              onFocus={() => setIsPausedHero(true)}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setIsPausedHero(false);
              }}
              onTouchStart={(e) => {
                touchStartX.current = e.targetTouches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (!touchStartX.current) return;
                const touchEndX = e.changedTouches[0].clientX;
                const distance = touchStartX.current - touchEndX;

                if (distance > 50) {
                  setActiveHeroSlide(index => (index + 1) % heroSlides.length);
                } else if (distance < -50) {
                  setActiveHeroSlide(index => (index - 1 + heroSlides.length) % heroSlides.length);
                }

                touchStartX.current = null;
              }}
            >
              <div
                className="hero-track"
                style={{ transform: `translateX(-${activeHeroSlide * 100}%)` }}
              >
                {heroSlides.map((slide, index) => (
                  <article
                    key={slide.eyebrow}
                    className="hero-slide"
                    style={{ '--hero-bg': slide.background }}
                    aria-hidden={activeHeroSlide !== index}
                    inert={activeHeroSlide !== index ? "true" : undefined}
                  >
                    <div className="hero-slide__copy">
                      <span className="hero-slide__eyebrow">{slide.eyebrow}</span>
                      <h2>{slide.title}</h2>
                      <p>{slide.description}</p>
                      <div className="hero-slide__actions">
  <Link
    className="hero-slide__cta"
    to={slide.to}
    onTouchStart={(e) => e.stopPropagation()}
    onTouchEnd={(e) => e.stopPropagation()}
    onClick={(e) => e.stopPropagation()}
  >
    <span>{slide.cta}</span>
    <span className="hero-cta-arrow" aria-hidden="true">→</span>
  </Link>
</div>
                    </div>
                    <img className="hero-slide__image" src={slide.image} alt={slide.alt} />
                  </article>
                ))}
              </div>

              <div className="hero-dots" aria-label="Выбрать слайд">
                {heroSlides.map((slide, index) => (
                  <button
                    key={slide.eyebrow}
                    type="button"
                    aria-label={`Слайд ${index + 1}: ${slide.eyebrow}`}
                    aria-current={activeHeroSlide === index}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveHeroSlide(index);
                    }}
                  />
                ))}
              </div>

              <div className="hero-controls">
                <span className="hero-controls__count">
                  {String(activeHeroSlide + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="hero-controls__arrow"
                  aria-label="Предыдущий слайд"
                  onClick={() => setActiveHeroSlide(index => (index - 1 + heroSlides.length) % heroSlides.length)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="hero-controls__arrow"
                  aria-label="Следующий слайд"
                  onClick={() => setActiveHeroSlide(index => (index + 1) % heroSlides.length)}
                >
                  ›
                </button>
              </div>
            </header>

            <HomeCollectionShowcase
              onOpenCollection={slug => navigate(`/new-collection?collection=${encodeURIComponent(slug)}`)}
            />
            <div ref={giftsRef} data-reveal>
              <GiftRitualShowcase />
            </div>
            <div ref={aboutRef} data-reveal>
              <AtelierStory />
            </div>
          </div>
        } />

        <Route path="/new-collection" element={<NewCollection />} />
        <Route path="/login" element={<Login />} />
        <Route path="/catalog/:id" element={<ProductDetail />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={user.role === 'admin' ? <AdminDashboard /> : <Login />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/configurator" element={<Configurator />} />
      </Routes>

      {/* ФУТЕР */}
      <footer className="site-footer">
        <span>© 2026 Adamas Jewelry</span>
      </footer>

      {/* КОРЗИНА: ФОН */}
      <div
        className={`tiffany-cart-backdrop ${isCartOpen ? 'is-open' : ''}`}
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      {/* КОРЗИНА: ПАНЕЛЬ */}
      <aside
        className={`tiffany-cart-drawer ${isCartOpen ? 'is-open' : ''}`}
        aria-label="Корзина"
        aria-hidden={!isCartOpen}
      >
        <div className="tiffany-cart-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h2 style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1', margin: 0 }}>
              Ваш заказ
            </h2>
            <button type="button" className="icon-close-btn" aria-label="Закрыть корзину" onClick={() => setIsCartOpen(false)}><CloseIcon /></button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', margin: '0 -12px', padding: '0 12px' }}>
            {cart.length === 0 ? (
              <p style={{ color: '#7E8A88', textAlign: 'center', marginTop: '50px', fontSize: '14px' }}>Корзина пуста</p>
            ) : (
              cart.map(item => (
                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #E3DFD7' }}>
                  <div style={{ flex: 1, paddingRight: '15px' }}>
                    <button type="button" className="cart-drawer-item-title" onClick={() => { setIsCartOpen(false); navigate(`/catalog/${item.productId}`); }}>{item.title}</button>
                    <div style={{ fontSize: '14px', color: '#235E58', fontWeight: 600 }}>{(item.price * item.quantity).toLocaleString('ru-RU')} ₽</div>
                  </div>
                  <button type="button" className="icon-close-btn" aria-label={`Удалить ${item.title} из корзины`} onClick={() => removeItem(item.key)}><CloseIcon /></button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div style={{ paddingTop: '24px', borderTop: '1px solid #E3DFD7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', fontSize: '14px', color: '#141918' }}>
                <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Итого:</span>
                <span style={{ fontWeight: 700, color: '#235E58' }}>{cartTotal.toLocaleString('ru-RU')} ₽</span>
              </div>
              <button
                onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
                style={{ width: '100%', padding: '16px', background: '#5CA9A1', color: '#FFF', border: 'none', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', cursor: 'pointer' }}
              >
                Оформить заказ
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function HomeCollectionShowcase({ onOpenCollection }) {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0.25);

  const collections = [
    { slug: 'winter-solstice', title: 'Winter Solstice', description: 'Чистый свет зимних бриллиантов.' },
    { slug: 'midnight-frost', title: 'Midnight Frost', description: 'Глубокие оттенки сапфира и льда.' },
    { slug: 'gilded-eve', title: 'Gilded Eve', description: 'Тёплое золото для особенных вечеров.' },
    { slug: 'crystal-bell', title: 'Crystal Bell', description: 'Лёгкость кристальных акцентов.' },
  ];

  const showcaseProducts = ALL_NEW_COLLECTION_PRODUCTS.slice(0, 8);
  const dancingProducts = ALL_NEW_COLLECTION_PRODUCTS.filter(product => product.isDancing).slice(0, 4);

  const collectionImages = {
    'winter-solstice': '/images/catalog/ring.jpg',
    'midnight-frost': '/images/catalog/ring-02-1.jpg',
    'gilded-eve': '/images/catalog/ring-03-1.jpg',
    'crystal-bell': '/images/catalog/ring-04-1.jpg',
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max <= 0 ? 1 : 0.25 + (el.scrollLeft / max) * 0.75);
  };

  const slideBy = (dir) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const renderSwapImage = (images, alt) => {
    const first = images?.[0];
    const second = images?.[1];
    const hasSecond = Boolean(second && second !== first);

    return (
      <span className={`adamas-swap-media${hasSecond ? ' has-second' : ''}`}>
        <img className="swap-primary" src={first} alt={alt} loading="lazy" />
        {hasSecond && <img className="swap-secondary" src={second} alt="" aria-hidden="true" loading="lazy" />}
      </span>
    );
  };

  return (
    <section className="home-collections" aria-labelledby="home-collections-title">
      {/* Карусель с полосой прогресса и сменой фото при наведении */}
      <div className="adamas-showcase-band" data-reveal>
        <div className="adamas-showcase-head">
          <div>
            <span className="catalog-eyebrow">Избранные модели</span>
            <h2>Украшения из новых коллекций</h2>
          </div>
          <Link to="/new-collection" className="adamas-link-anim">
            Смотреть все →
          </Link>
        </div>

        <div ref={trackRef} className="adamas-carousel-track" onScroll={handleScroll}>
          {showcaseProducts.map((product) => (
            <Link
              key={product._id || product.id || product.slug}
              to={`/catalog/${encodeURIComponent(product._id || product.id || product.slug)}`}
              state={{ product }}
              className="adamas-product-tile adamas-swap-card"
            >
              <div className="adamas-product-tile__img">
                {renderSwapImage(product.images, product.title)}
              </div>
              <div className="adamas-product-tile__body">
                <span className="adamas-product-tile__meta">{product.collectionName || 'Adamas'}</span>
                <span className="adamas-product-tile__title">{product.title}</span>
                <span className="adamas-product-tile__price">{Number(product.price).toLocaleString('ru-RU')} ₽</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="adamas-carousel-bar">
          <button type="button" className="adamas-carousel-btn" aria-label="Назад" onClick={() => slideBy(-1)}>‹</button>
          <div className="adamas-progress-rail">
            <div className="adamas-progress-thumb" style={{ width: `${Math.min(100, Math.max(20, progress * 100))}%` }} />
          </div>
          <button type="button" className="adamas-carousel-btn" aria-label="Вперёд" onClick={() => slideBy(1)}>›</button>
        </div>
      </div>

      {/* Split-баннер 1: Подвижный бриллиант */}
      <div className="adamas-split-section" data-reveal>
        <div className="adamas-split-media">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1400&q=85"
            alt="Украшения с подвижным бриллиантом Adamas"
            loading="lazy"
          />
        </div>
        <div className="adamas-split-copy">
          <span className="catalog-eyebrow">Свет в движении</span>
          <h3>Подвижный бриллиант</h3>
          <p>Камень на микроштифтах мягко откликается на каждый шаг и жест, наполняя образ живым сиянием.</p>
          <button
            type="button"
            className="adamas-link-anim"
            style={{ background: 'none', border: 0, cursor: 'pointer' }}
            onClick={() => onOpenCollection('moving-diamond')}
          >
            Открыть коллекцию →
          </button>
        </div>
      </div>

      {/* Виды коллекций */}
      <div className="home-collections__heading" data-reveal>
        
        <h2 id="home-collections-title">Виды коллекций</h2>
        <p>Украшения, объединённые настроением, драгоценными камнями и мастерством Adamas.</p>
      </div>
      <div className="home-collection-grid" data-reveal>
        {collections.map(collection => (
          <button
            key={collection.slug}
            type="button"
            className="home-collection-tile"
            onClick={() => onOpenCollection(collection.slug)}
          >
            <img src={collectionImages[collection.slug]} alt="" loading="lazy" />
            <span className="home-collection-tile__copy">
              <strong>{collection.title}</strong>
              <small>{collection.description}</small>
            </span>
            <span className="home-collection-tile__arrow" aria-hidden="true">↗</span>
          </button>
        ))}
      </div>

      {/* Подборка колец и подвижных камней */}
      <section className="home-dancing" aria-labelledby="home-dancing-title" data-reveal>
        <div className="home-dancing__intro">
          <span className="catalog-eyebrow">Кольца и подвижный свет</span>
          <h2 id="home-dancing-title">Подвижный бриллиант</h2>
          <p>Изделия с подвижным камнем и изящные кольца для особых моментов и повседневных образов.</p>
          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="catalog-minimal-btn" onClick={() => onOpenCollection('moving-diamond')}>
              В коллекцию →
            </button>
            
          </div>
          <div className="home-dancing__benefits">
            <span>Золото 585 пробы</span>
            <span>Природные бриллианты</span>
            <span>Подарочная упаковка</span>
          </div>
        </div>
        <div className="home-dancing__products">
          {dancingProducts.map(product => (
            <Link
              key={product._id || product.id || product.slug}
              to={`/catalog/${encodeURIComponent(product._id || product.id || product.slug)}`}
              state={{ product }}
              className="home-dancing-product adamas-swap-card"
            >
              <span className="home-dancing-product__image">
                {renderSwapImage(product.images, product.title)}
              </span>
              <span className="home-dancing-product__title">{product.title}</span>
              <span className="home-dancing-product__price">{Number(product.price).toLocaleString('ru-RU')} ₽</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Split-баннер 2: Индивидуальный 3D-дизайн */}
      <div className="adamas-split-section is-reversed" data-reveal>
        <div className="adamas-split-media">
          <img
            src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1400&q=85"
            alt="Индивидуальный дизайн кольца в конфигураторе Adamas"
            loading="lazy"
          />
        </div>
        <div className="adamas-split-copy">
          <span className="catalog-eyebrow">Ателье Adamas</span>
          <h3>Создайте своё кольцо</h3>
          <p>Выберите благородный металл, вставку и точный размер в 3D-конфигураторе — с бережной подарочной упаковкой.</p>
          <Link to="/configurator" className="adamas-link-anim">
            Перейти в конфигуратор →
          </Link>
        </div>
      </div>

      {/* Карточки категорий */}
     {/* Карточки категорий */}
      <section className="adamas-categories-v2" aria-label="Популярные категории" data-reveal>
        <style>{`
          .adamas-categories-v2 {
            max-width: 1240px;
            margin: 0 auto;
            padding: 44px 0 8px;
            border-top: 1px solid #e5e5df;
          }

          .adamas-categories-v2__grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 20px;
            margin-top: 22px;
          }

          @media (max-width: 900px) {
            .adamas-categories-v2__grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          .adamas-cat-v2-card {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 24px 22px 18px;
            background: #ffffff;
            border: 1px solid #e6e3dc;
            text-decoration: none;
            color: #141918;
            overflow: hidden;
            transition:
              transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.36s cubic-bezier(0.22, 1, 0.36, 1),
              border-color 0.3s ease;
          }

          .adamas-cat-v2-card::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 3px;
            background: #5ca9a1;
            transform: scaleX(0);
            transform-origin: left center;
            transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .adamas-cat-v2-card:hover {
            transform: translateY(-6px);
            border-color: #cbe4e1;
            box-shadow: 0 16px 32px rgba(32, 46, 41, 0.08);
          }

          .adamas-cat-v2-card:hover::after {
            transform: scaleX(1);
          }

          .adamas-cat-v2-card__media {
            width: 100%;
            height: 155px;
            margin-bottom: 16px;
            background: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .adamas-cat-v2-card__media img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
            transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .adamas-cat-v2-card:hover .adamas-cat-v2-card__media img {
            transform: translateY(-8px);
          }

          .adamas-cat-v2-card__footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 14px;
            border-top: 1px solid #f0eee9;
            font-family: 'Playfair Display', serif;
            font-size: 20px;
            font-weight: 400;
            color: #141918;
            transition: color 0.25s ease;
          }

          .adamas-cat-v2-card:hover .adamas-cat-v2-card__footer {
            color: #235e58;
          }

          .adamas-cat-v2-card__arrow {
            font-family: 'DM Sans', sans-serif;
            font-size: 16px;
            color: #5ca9a1;
            transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .adamas-cat-v2-card:hover .adamas-cat-v2-card__arrow {
            transform: translate(4px, -4px);
          }
        `}</style>

        <span className="catalog-eyebrow">Коллекция Adamas</span>
        <div className="adamas-categories-v2__grid">
          {[
            ['Кольца', 'rings', '/images/catalog/ring-1.1.jpg'],
            ['Серьги', 'earrings', '/images/catalog/earrings-01-1.webp'],
            ['Колье', 'necklaces', '/images/catalog/necklace-01-1.jpg'],
            ['Браслеты', 'bracelets', '/images/catalog/bracelet-01-1.jpg'],
          ].map(([label, category, img]) => (
            <Link key={category} to={`/catalog?category=${category}`} className="adamas-cat-v2-card">
              <div className="adamas-cat-v2-card__media">
                <img src={img} alt={label} loading="lazy" />
              </div>
              <div className="adamas-cat-v2-card__footer">
                <span>{label}</span>
                <span className="adamas-cat-v2-card__arrow" aria-hidden="true">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </section>
    
  );

}
function GiftRitualShowcase() {
  const moments = [
    {
      tag: 'Особый повод',
      title: 'Для самого важного признания',
      text: 'Кольца с точным подбором размера и украшения с подвижным бриллиантом, которые сохранят эмоцию надолго.',
      cta: 'Смотреть кольца',
      to: '/catalog?category=rings',
      image: '/images/catalog/ring-1.1.jpg',
    },
    {
      tag: 'Свет каждый день',
      title: 'Украшения, которые оживают в движении',
      text: 'Лёгкие формы, благородные сплавы и сияние камней, раскрывающееся при каждом жесте.',
      cta: 'Новая коллекция',
      to: '/new-collection?collection=moving-diamond',
      image: '/images/catalog/necklace-01-1.jpg',
    },
    {
      tag: 'Индивидуально',
      title: 'Соберите украшение под свой стиль',
      text: 'Выберите металл, камень и детали в 3D-редакторе и оформите заказ в фирменной подарочной коробке.',
      cta: 'Открыть 3D-студию',
      to: '/configurator',
      image: '/images/catalog/bracelet-01-1.jpg',
    },
  ];

  return (
    <section className="adamas-gift-section" aria-labelledby="adamas-gift-title">
      <style>{`
        .adamas-gift-section {
          padding: clamp(64px, 8vw, 112px) clamp(20px, 6vw, 88px);
          background: #faf8f5;
          border-top: 1px solid #e5e5df;
        }

        .adamas-gift-head {
          max-width: 680px;
          margin: 0 auto 44px;
          text-align: center;
        }

        .adamas-gift-head h2 {
          margin: 8px 0 12px;
          font-family: 'Playfair Display', serif;
          font-size: clamp(30px, 4vw, 46px);
          font-weight: 400;
          color: #141918;
        }

        .adamas-gift-head p {
          margin: 0;
          font-size: 13px;
          line-height: 1.8;
          color: #596862;
        }

        .adamas-gift-grid {
          max-width: 1240px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }

        @media (max-width: 900px) {
          .adamas-gift-grid {
            grid-template-columns: 1fr;
          }
        }

        .adamas-gift-card {
          position: relative;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          border: 1px solid #e5e5df;
          overflow: hidden;
          transition:
            transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.36s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.3s ease;
        }

        .adamas-gift-card::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 2.5px;
          background: #5ca9a1;
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .adamas-gift-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 16px 36px rgba(32, 46, 41, 0.08);
          border-color: #cbe4e1;
        }

        .adamas-gift-card:hover::after {
          transform: scaleX(1);
        }

        .adamas-gift-card__media {
          aspect-ratio: 4 / 3;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow: hidden;
        }

        .adamas-gift-card__media img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .adamas-gift-card:hover .adamas-gift-card__media img {
          transform: translateY(-7px);
        }

        .adamas-gift-card__body {
          padding: 22px 24px 26px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          flex: 1;
        }

        .adamas-gift-card__tag {
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #5ca9a1;
        }

        .adamas-gift-card__body h3 {
          margin: 8px 0 10px;
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 400;
          line-height: 1.25;
          color: #141918;
        }

        .adamas-gift-card__body p {
          margin: 0 0 20px;
          font-size: 13px;
          line-height: 1.7;
          color: #596862;
          flex: 1;
        }

        .adamas-gift-strip {
          max-width: 1240px;
          margin: 36px auto 0;
          padding-top: 22px;
          border-top: 1px solid #e5e5df;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #596862;
        }

        .adamas-gift-strip span::before {
          content: '◆ ';
          color: #5ca9a1;
          font-size: 9px;
        }

        @media (max-width: 820px) {
          .adamas-gift-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .adamas-gift-card,
          .adamas-gift-card::after,
          .adamas-gift-card__media img {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>



      <div className="adamas-gift-head">
        <span className="catalog-eyebrow">Искусство подарка Adamas</span>
        <h2 id="adamas-gift-title">Моменты, которые хочется дарить</h2>
        <p>Каждое украшение создаётся с вниманием к деталям и упаковывается в фирменную коробку дома Adamas.</p>
      </div>

      <div className="adamas-gift-grid">
        {moments.map((item) => (
          <article key={item.title} className="adamas-gift-card">
            <div className="adamas-gift-card__media">
              <img src={item.image} alt={item.title} loading="lazy" />
            </div>
            <div className="adamas-gift-card__body">
              <span className="adamas-gift-card__tag">{item.tag}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Link to={item.to} className="adamas-link-anim">
                {item.cta} →
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="adamas-gift-strip">
        <span>Фирменная подарочная упаковка</span>
        <span>Золото 585 пробы и серебро 925</span>
        <span>Пересчёт размера для колец</span>
        <span>Бережная доставка</span>
      </div>
    </section>
  );
}