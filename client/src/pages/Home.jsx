import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, PresentationControls, useGLTF } from '@react-three/drei';
import { useCart } from '../context/CartContext.jsx';

const HERO_SLIDES = [
  { tag: 'Новая коллекция · Осень–Зима', title: 'СВЕТЛАЯ ЭСТЕТИКА COURBET & TIFFANY', subtitle: 'Лаконичные формы из переработанного золота 18К и лабораторных бриллиантов безупречной чистоты.', cta: 'Смотреть коллекцию', link: '/catalog', accent: '#EBF5F3' },
  { tag: 'Индивидуальный 3D-дизайн', title: 'СОЗДАЙТЕ СВОЕ КОЛЬЦО В 3D', subtitle: 'Выберите благородный сплав, огранку камня и размер в нашем интерактивном конфигураторе.', cta: 'Открыть 3D-конфигуратор', link: '/configurator', accent: '#FAF8F5' },
  { tag: 'Привилегии сезона · -15%', title: 'СВАДЕБНЫЕ И ПОМОЛВОЧНЫЕ СЕТЫ', subtitle: 'Специальные условия на парные кольца и подарочная упаковка ручной работы к каждому заказу.', cta: 'Выбрать украшение', link: '/catalog?category=rings', accent: '#F7F3EE' }
];

const SHOWCASE_RINGS = [
  { id: 'showcase-celeste', title: 'Кольцо Céleste Blanc', metalName: 'Белое золото 18K', gemName: 'Бриллиант', metalCode: 'white', gemCode: 'diamond', metalColor: '#E8E9EB', gemColor: '#FFFFFF', price: 185000 },
  { id: 'showcase-soleil', title: 'Кольцо Soleil Doré', metalName: 'Желтое золото 18K', gemName: 'Изумруд', metalCode: 'yellow', gemCode: 'emerald', metalColor: '#E5C158', gemColor: '#045F20', price: 170000 },
  { id: 'showcase-aurora', title: 'Кольцо Aurora Rose', metalName: 'Розовое золото 18K', gemName: 'Рубин', metalCode: 'rose', gemCode: 'ruby', metalColor: '#E4A090', gemColor: '#9B111E', price: 155000 }
];

const LOOKBOOK_TILES = [
  {
    id: 'tile-1',
    eyebrow: 'Вечерний выход',
    title: 'Сияние золота',
    image: '/lookbook/lookbook-1.webp',
    hotspots: [
      {
        id: 'hs-1',
        top: '38%',
        left: '52%',
        eyebrow: 'Кольцо',
        name: 'Céleste Blanc',
        description: 'Белое золото 18K, бриллиант круглой огранки',
        price: '185 000 ₽',
        link: '/catalog?category=rings',
      },
    ],
  },
  {
    id: 'tile-2',
    eyebrow: 'Повседневный люкс',
    title: 'Тёплый акцент',
    image: '/lookbook/lookbook-2.webp',
    hotspots: [
      {
        id: 'hs-2',
        top: '54%',
        left: '46%',
        eyebrow: 'Серьги',
        name: 'Soleil Doré',
        description: 'Жёлтое золото 18K, изумрудный акцент',
        price: '170 000 ₽',
        link: '/catalog?category=earrings',
      },
    ],
  },
  {
    id: 'tile-3',
    eyebrow: 'Коллекция',
    title: 'Глубина цвета',
    image: '/lookbook/lookbook-3.webp',
    hotspots: [
      {
        id: 'hs-3',
        top: '44%',
        left: '58%',
        eyebrow: 'Колье',
        name: 'Aurora Rose',
        description: 'Розовое золото 18K, рубиновый оттенок',
        price: '155 000 ₽',
        link: '/catalog?category=necklaces',
      },
    ],
  },
];

function ShowcaseRingModel({ metalColor, gemColor }) {
  const groupRef = useRef();
  const { nodes } = useGLTF('/gold_ring_with_diamond.glb');

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.6;
  });

  const metalMaterial = <meshStandardMaterial color={metalColor} metalness={1} roughness={0.08} envMapIntensity={2.5} />;
  const gemMaterial = <meshPhysicalMaterial color={gemColor} transmission={0.98} opacity={1} metalness={0.1} roughness={0} ior={2.4} thickness={1.5} clearcoat={1} clearcoatRoughness={0} envMapIntensity={3} />;

  return (
    <group ref={groupRef} rotation={[0.35, 0, 0]} scale={1.25} position={[0, -0.6, 0]} dispose={null}>
      <mesh geometry={nodes.Object_4.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_6.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_8.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_10.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_12.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_14.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_16.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_18.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_20.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_22.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_24.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_26.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_28.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_30.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_32.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_34.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_38.geometry}>{metalMaterial}</mesh>
      <mesh geometry={nodes.Object_36.geometry}>{gemMaterial}</mesh>
    </group>
  );
}
useGLTF.preload('/gold_ring_with_diamond.glb');

function LookbookSection() {
  const [activeHotspot, setActiveHotspot] = useState(null);

  return (
    <section className="lookbook-section">
      <div className="lookbook-heading">
        <p className="lookbook-eyebrow">Украшения в фокусе</p>
        <h2>Детали, которые притягивают взгляд</h2>
        <p>Нажмите на кружочек на изображении, чтобы открыть информацию об украшении.</p>
      </div>

      <div className="lookbook-grid">
        {LOOKBOOK_TILES.map((tile, idx) => (
          <div
            key={tile.id}
            className="lookbook-tile"
            style={{ aspectRatio: idx === 0 ? '4 / 5' : '1 / 1' }}
          >
            <img src={tile.image} alt={tile.title} />
            <div className="lookbook-tile__shade" />
            <div className="lookbook-tile__caption">
              <span>{tile.eyebrow}</span>
              <h3>{tile.title}</h3>
            </div>

            {tile.hotspots.map((spot) => {
              const isOpen = activeHotspot === spot.id;
              return (
                <div
                  key={spot.id}
                  className="lookbook-hotspot"
                  style={{ top: spot.top, left: spot.left }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Подробнее: ${spot.name}`}
                    className={`lookbook-hotspot__button ${isOpen ? 'is-active' : ''}`}
                    onClick={() => setActiveHotspot((prev) => (prev === spot.id ? null : spot.id))}
                  >
                    <span />
                  </button>

                  {isOpen && (
                    <div className="lookbook-product-card">
                      <button
                        type="button"
                        aria-label="Закрыть"
                        className="lookbook-product-card__close"
                        onClick={() => setActiveHotspot(null)}
                      >
                        ×
                      </button>
                      <span className="lookbook-product-card__eyebrow">{spot.eyebrow}</span>
                      <strong>{spot.name}</strong>
                      <span className="lookbook-product-card__description">{spot.description}</span>
                      <span className="lookbook-product-card__price">{spot.price}</span>
                      <Link to={spot.link} className="lookbook-product-card__link">
                        Смотреть в каталоге
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <div style={{ background: '#FFFFFF', minHeight: '100vh', color: '#222', paddingTop: '73px' }}>
      
      <section style={{
        position: 'relative', background: slide.accent, transition: 'background 0.6s ease',
        padding: '90px 8%', borderBottom: '1px solid #EAEAEA', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: '420px', boxSizing: 'border-box'
      }}>
        <button
          type="button"
          onClick={() => setCurrentSlide(prev => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1))}
          style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#FAF8F5', border: '1px solid #D1C7B7', cursor: 'pointer', fontSize: '16px' }}
        >
          ←
        </button>

        <div style={{ maxWidth: '680px', textAlign: 'center', margin: '0 auto', padding: '0 20px' }}>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '3px', color: '#666', display: 'block', marginBottom: '16px' }}>
            {slide.tag}
          </span>
          <h1 style={{ fontSize: '42px', fontWeight: 300, letterSpacing: '3px', margin: '0 0 20px 0', lineHeight: 1.25, color: '#111' }}>
            {slide.title}
          </h1>
          <p style={{ fontSize: '15px', color: '#555', lineHeight: 1.8, marginBottom: '34px' }}>
            {slide.subtitle}
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate(slide.link)}
              style={{ padding: '15px 30px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', cursor: 'pointer' }}
            >
              {slide.cta}
            </button>
            <button
              type="button"
              onClick={() => navigate('/configurator')}
              style={{ padding: '15px 30px', background: '#FFFFFF', color: '#222', border: '1px solid #222', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', cursor: 'pointer' }}
            >
              Создать свой дизайн
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '32px' }}>
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                style={{ width: idx === currentSlide ? '28px' : '8px', height: '8px', borderRadius: '4px', border: 'none', background: idx === currentSlide ? '#222' : '#D1C7B7', cursor: 'pointer', transition: 'all 0.3s' }}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCurrentSlide(prev => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1))}
          style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#FAF8F5', border: '1px solid #D1C7B7', cursor: 'pointer', fontSize: '16px' }}
        >
          →
        </button>
      </section>

      <section style={{ maxWidth: '1240px', margin: '0 auto', padding: '80px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', flexWrap: 'wrap', gap: '20px', marginBottom: '44px' }}>
          <div>
            <span style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '2px' }}>Интерактивная 3D-коллекция</span>
            <h2 style={{ fontSize: '32px', fontWeight: 300, letterSpacing: '2px', textTransform: 'uppercase', margin: '8px 0 0 0' }}>
              Фирменные кольца в 3D
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/configurator')}
            style={{ padding: '14px 26px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1.8px', cursor: 'pointer' }}
          >
            Перейти в 3D-конфигуратор →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          {SHOWCASE_RINGS.map(ring => (
            <div key={ring.id} style={{ border: '1px solid #EAEAEA', background: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ height: '300px', background: '#FAFAFA', position: 'relative' }}>
                <Canvas shadows camera={{ position: [0, 0.8, 5.5], fov: 42 }}>
                  <ambientLight intensity={0.8} />
                  <spotLight position={[8, 10, 8]} angle={0.2} penumbra={1} intensity={1.5} />
                  <PresentationControls global zoom={0.9} polar={[-Math.PI / 4, Math.PI / 4]}>
                    <React.Suspense fallback={null}>
                      <ShowcaseRingModel metalColor={ring.metalColor} gemColor={ring.gemColor} />
                    </React.Suspense>
                  </PresentationControls>
                  <ContactShadows position={[0, -1.8, 0]} opacity={0.35} scale={8} blur={2} far={4} />
                  <Environment preset="city" />
                </Canvas>
              </div>

              <div style={{ padding: '24px' }}>
                <div style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '6px' }}>
                  {ring.metalName} · {ring.gemName}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 400, margin: '0 0 18px 0', color: '#111' }}>{ring.title}</h3>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F0F0F0', paddingTop: '16px', gap: '10px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '17px' }}>{ring.price.toLocaleString('ru-RU')} ₽</strong>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/configurator?metal=${ring.metalCode}&gem=${ring.gemCode}&size=17`)}
                      style={{ padding: '10px 14px', background: '#FFFFFF', color: '#333', border: '1px solid #EAEAEA', borderRadius: '4px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', cursor: 'pointer' }}
                    >
                      В 3D-редактор
                    </button>
                    <button
                      type="button"
                      onClick={() => addItem({
                        _id: 'custom-ring',
                        productId: 'custom-ring',
                        title: ring.title,
                        price: ring.price,
                        metal: ring.metalName,
                        gem: ring.gemName,
                        isCustom: true
                      }, { size: '17', metalCode: ring.metalCode, gemCode: ring.gemCode })}
                      style={{ padding: '10px 16px', background: '#FAF8F5', color: '#222', border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', cursor: 'pointer' }}
                    >
                      Купить
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <LookbookSection />

    </div>
  );
}