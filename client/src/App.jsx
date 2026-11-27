import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';

import Catalog from './pages/Catalog';
import Login from './pages/Login';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Checkout from './pages/Checkout.jsx';
import Configurator from './pages/Configurator.jsx';
import Lookbook from './components/Lookbook.jsx';
import NewCollection from './pages/NewCollection.jsx';
import AtelierStory from './components/AtelierStory.jsx';
import { useFavorites } from './context/FavoritesContext.jsx';
import { useApp } from './context/AppContext.jsx';
import { useCart } from './context/CartContext.jsx';

export default function App() {
  const navigate = useNavigate();
  const { favoriteIds } = useFavorites();
 // Берём юзера из AppContext
  const { user, logout } = useApp(); 
  
  // А всю корзину берём из CartContext!
  const { items: cart, removeItem, itemCount, total: cartTotal, isOpen: isCartOpen, setIsOpen: setIsCartOpen } = useCart();

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isPausedHero, setIsPausedHero] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);


 
  // Координата начала свайпа (useRef не вызывает перерисовку экрана и не ломает клики)
  const touchStartX = useRef(null);

  const collectionsRef = useRef(null);
  const aboutRef = useRef(null);

  const heroSlides = [
    {
      eyebrow: 'Весенняя коллекция · до 20%',
      title: <>Сияние, созданное<br />для вас</>,
      description: 'Откройте украшения, в которых чистота линий встречается с редкими драгоценными камнями.',
      image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=85',
      alt: 'Золотые ювелирные изделия в мягком солнечном свете',
      background: '#e5efeb',
      cta: 'Новая коллекция',
      to: '/new-collection',
    },
    {
      eyebrow: 'Новое · коллекция Éclat',
      title: <>Новая грань<br />вечной классики</>,
      description: 'Современные силуэты и безупречное мастерство — драгоценность на каждый день.',
      image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1500&q=85',
      alt: 'Минималистичные украшения на светлом фоне',
      background: '#f1ede5',
      cta: 'Смотреть новую коллекцию',
      to: '/new-collection',
    },
    {
      eyebrow: 'Свадебная коллекция',
      title: <>История любви<br />в каждой детали</>,
      description: 'Обручальные кольца и украшения для моментов, которые останутся с вами навсегда.',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1500&q=85',
      alt: 'Свадебные ювелирные украшения',
      background: '#e9efed',
      cta: 'В новую коллекцию',
      to: '/new-collection',
    },
    {
      eyebrow: 'Индивидуальный 3D-дизайн',
      title: <>Создайте свой<br />уникальный дизайн</>,
      description: 'Подберите благородный сплав, камень и размер в интерактивном 3D-редакторе под свой стиль.',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1500&q=85',
      alt: 'Кольцо с драгоценным камнем в светлой эстетике',
      background: '#faf8f5',
      cta: 'Создать свой дизайн',
      to: '/configurator',
    },
  ];

  useEffect(() => {
    if (isPausedHero) return undefined;
    const timer = window.setInterval(() => setActiveHeroSlide(index => (index + 1) % heroSlides.length), 7000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isPausedHero]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isMenuOpen) setIsMenuOpen(false);
      if (event.key === 'Escape' && isCartOpen) setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, isCartOpen]);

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
          width: min(360px, 86vw);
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

        /* ИДЕАЛЬНАЯ КОРЗИНА (Новые классы) */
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
          .hide-on-mobile {
            display: none !important;
          }
          .hide-on-desktop { display: block !important; }
          .nav-cart-text {
            display: none !important;
          }
          .site-nav {
            padding: 12px 20px !important;
          }
          .site-brand {
            font-size: 22px !important;
          }
        }

        /* ДОБАВЛЯЕМ ДЛИННУЮ "ДОРОЖКУ" ДЛЯ СЛАЙДОВ */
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
        
        @media (max-width: 960px) {
          .hero-track { top: 60px; } /* Учитываем более тонкую мобильную шапку */
        }

        /* ОБНОВЛЕННЫЙ СЛАЙД ДЛЯ ПК */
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

        .hero-slide[aria-hidden="true"] {
          pointer-events: none !important;
        }

        /* МОБИЛЬНЫЙ АДАПТИВ (ТЕКСТ ПОВЕРХ КАРТИНКИ) */
        @media (max-width: 960px) {
          .hero-slide {
            display: block !important; /* Убираем сетку и флекс */
            padding: 0 !important;
          }
          
          /* Картинка на весь экран как фон */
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
          
          /* Текст поверх картинки */
          .hero-slide__copy {
            position: absolute !important;
            inset: 0 !important;
            z-index: 2 !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-end !important; /* Опускаем текст в нижнюю часть */
            align-items: center !important;
            text-align: center !important;
            padding: 40px 24px 80px !important; /* Отступ снизу для точек */
            background: linear-gradient(to top, rgba(20, 25, 24, 0.65) 0%, rgba(20, 25, 24, 0) 70%) !important; /* Плавное затемнение для читаемости */
            width: 100% !important;
            box-sizing: border-box !important;
          }
          
          /* Делаем все тексты и кнопку белыми */
          .hero-slide__eyebrow {
            color: rgba(255, 255, 255, 0.85) !important;
          }
          .hero-slide h2 {
            font-size: 32px !important;
            color: #ffffff !important;
            margin-bottom: 12px !important;
            line-height: 1.1 !important;
          }
          .hero-slide p {
            color: rgba(255, 255, 255, 0.9) !important;
            font-size: 13px !important;
            margin-bottom: 10px !important;
          }
          .hero-slide__cta {
            color: #ffffff !important;
            border-color: #ffffff !important;
            background: rgba(255, 255, 255, 0.15) !important;
            /* Выносим кнопку на передний план, чтобы она точно ловила клики */
            position: relative !important;
            z-index: 20 !important;
            cursor: pointer !important;
            pointer-events: auto !important;
          }
          
          /* Точки и стрелки */
          .hero-controls {
            display: none !important; /* Стрелки прячем */
          }
          .hero-dots {
            left: 50% !important;
            transform: translateX(-50%) !important;
            bottom: 30px !important;
            z-index: 10 !important;
          }
          .hero-dots button {
            background: rgba(255, 255, 255, 0.4) !important;
          }
          .hero-dots button[aria-current="true"] {
            background: #ffffff !important;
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

          <Link to="/" className="site-brand" onClick={() => setIsMenuOpen(false)}>Adamas</Link>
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
          {/* КРЕСТИК И ЗАГОЛОВОК */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1' }}>Меню</span>
            <button type="button" onClick={() => setIsMenuOpen(false)} style={{ background: 'none', border: 'none', fontSize: '36px', cursor: 'pointer', color: '#235E58', padding: '0', lineHeight: 0.8 }}>&times;</button>
          </div>

          <div className="tiffany-menu-section tiffany-menu-section-1" style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2.2px', color: '#5CA9A1', fontWeight: 700, marginBottom: '14px' }}>
              Каталог и подбор
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>
                <Link className="tiffany-menu-link" to="/new-collection" onClick={() => setIsMenuOpen(false)}>
                  <span><span style={{ color: '#5CA9A1', marginRight: '8px' }}>◆</span>Новая коллекция</span>
                  <span className="menu-arrow">→</span>
                </Link>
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

          {/* ПРОФИЛЬ / ВХОД ДЛЯ МОБИЛОК */}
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

      {/* МАРШРУТЫ */}
      <Routes>
        <Route path="/" element={
          <>
            <header
              className="home-hero"
              aria-label="Главные коллекции"
              onMouseEnter={() => setIsPausedHero(true)}
              onMouseLeave={() => setIsPausedHero(false)}
              onFocus={() => setIsPausedHero(true)}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setIsPausedHero(false);
              }}
              
              // ФИЗИКА СВАЙПА ПАЛЬЦЕМ (ИСПРАВЛЕННАЯ)
              onTouchStart={(e) => {
                touchStartX.current = e.targetTouches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (!touchStartX.current) return;
                const touchEndX = e.changedTouches[0].clientX; // Берем точку, где палец оторвался от экрана
                const distance = touchStartX.current - touchEndX;
                
                if (distance > 50) {
                  // Свайп влево
                  setActiveHeroSlide(index => (index + 1) % heroSlides.length);
                } else if (distance < -50) {
                  // Свайп вправо
                  setActiveHeroSlide(index => (index - 1 + heroSlides.length) % heroSlides.length);
                }
                
                touchStartX.current = null;
              }}
            >
              {/* ПОДВИЖНАЯ ДОРОЖКА (ДВИГАЕТСЯ ЧЕРЕЗ TRANSLATE) */}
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
                     {/* ЗАМЕНИ СВОЙ LINK НА ЭТОТ: */}
                      <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '24px', marginBottom: '34px', justifyContent: 'center' }}>
                        <Link 
                          className="hero-slide__cta" 
                          to={slide.to}
                          onTouchStart={(e) => e.stopPropagation()} // Запрещаем слайдеру перехватывать касание
                          onTouchEnd={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {slide.cta}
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
                    onTouchStart={(e) => e.stopPropagation()} // Защищаем точки от свайпа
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

            <div ref={collectionsRef}><Lookbook /></div>
            <div ref={aboutRef}><AtelierStory /></div>
          </>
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
            <button type="button" onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', color: '#235E58', padding: '0', lineHeight: 1 }}>&times;</button>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', margin: '0 -12px', padding: '0 12px' }}>
            {cart.length === 0 ? (
              <p style={{ color: '#7E8A88', textAlign: 'center', marginTop: '50px', fontSize: '14px' }}>Корзина пуста</p>
            ) : (
              cart.map(item => (
                <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #E3DFD7' }}>
                  <div style={{ flex: 1, paddingRight: '15px' }}>
                    <div style={{ fontSize: '14px', color: '#141918', marginBottom: '6px' }}>{item.title}</div>
                    <div style={{ fontSize: '14px', color: '#235E58', fontWeight: 600 }}>{(item.price * item.quantity).toLocaleString('ru-RU')} ₽</div>
                  </div>
                  <button onClick={() => removeItem(item.key)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#7E8A88', padding: '0 5px' }}>×</button>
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