import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF } from '@react-three/drei';
import { useCart } from '../context/CartContext.jsx';
import { API_URL } from '../api.js';
function CustomRingModel({ metalColor, gemColor, ...props }) {
  const { nodes } = useGLTF('/models/gold_ring_with_diamond.glb');

  // Улучшенные материалы (блеск металла и дисперсия камня)
  const metalMaterial = <meshStandardMaterial color={metalColor} metalness={1} roughness={0.08} envMapIntensity={2.5} />;
  const gemMaterial = <meshPhysicalMaterial color={gemColor} transmission={0.98} opacity={1} metalness={0.1} roughness={0} ior={2.4} thickness={1.5} clearcoat={1} clearcoatRoughness={0} envMapIntensity={3} />;

  return (
    <group {...props} dispose={null} scale={1.5} position={[0, -0.5, 0]}>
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
useGLTF.preload('/models/gold_ring_with_diamond.glb');

export default function Configurator() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  const [metal, setMetal] = useState(searchParams.get('metal') || 'white');
  const [gem, setGem] = useState(searchParams.get('gem') || 'diamond');
  const [size, setSize] = useState(searchParams.get('size') || '17');

  const [calculatedPrice, setCalculatedPrice] = useState(185000);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    setSearchParams({ metal, gem, size });
  }, [metal, gem, size, setSearchParams]);

  // Обновленные благородные оттенки
  const metalConfigs = {
    white: { name: 'Белое золото / Платина', color: '#E8E9EB', surcharge: 25000 },
    yellow: { name: 'Желтое золото 18K', color: '#E5C158', surcharge: 15000 },
    rose: { name: 'Розовое золото 18K', color: '#E4A090', surcharge: 18000 } // Нежный персиково-розовый
  };

  const gemConfigs = {
    diamond: { name: 'Бриллиант', color: '#FFFFFF', basePrice: 160000 },
    sapphire: { name: 'Сапфир', color: '#0A2351', basePrice: 120000 }, // Глубокий синий
    ruby: { name: 'Рубин', color: '#9B111E', basePrice: 130000 }, // Цвет "голубиная кровь"
    emerald: { name: 'Изумруд', color: '#045F20', basePrice: 145000 } // Насыщенный зеленый
  };

  useEffect(() => {
    let active = true;
    const sizeMultiplier = 1 + (Number(size) - 17) * 0.03;
    const fallbackPrice = Math.round(
      ((gemConfigs[gem]?.basePrice || 140000) + (metalConfigs[metal]?.surcharge || 15000)) * sizeMultiplier
    );

    const fetchCalculatedPrice = async () => {
      setCalculating(true);
      try {
        const { data } = await axios.post(`${API_URL}/api/pricing/calculate`, {
          metal, gem, size: Number(size), weight: Number((4.2 * sizeMultiplier).toFixed(2))
        });
        const serverPrice = data?.price ?? data?.totalPrice ?? data?.data?.price ?? data?.data?.totalPrice;
        if (active) setCalculatedPrice(Number.isFinite(Number(serverPrice)) && Number(serverPrice) > 0 ? Number(serverPrice) : fallbackPrice);
      } catch {
        if (active) setCalculatedPrice(fallbackPrice);
      } finally {
        if (active) setCalculating(false);
      }
    };
    fetchCalculatedPrice();
    return () => { active = false; };
  }, [metal, gem, size]);

  const handleSaveAndAddToCart = () => {
    addItem({
      _id: 'custom-ring',
      productId: 'custom-ring',
      title: `Кастомное кольцо (${metalConfigs[metal].name}, ${gemConfigs[gem].name})`,
      price: calculatedPrice,
      metal: metalConfigs[metal].name,
      gem: gemConfigs[gem].name,
      images: [],
      isCustom: true
    }, { size, metalCode: metal, gemCode: gem });
  };
  
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#FAFAFA', paddingTop: '73px', boxSizing: 'border-box', overflow: 'hidden' }}>
      <div style={{ flex: 7, position: 'relative', height: '100%' }}>
        <Canvas shadows camera={{ position: [0, 2, 8], fov: 45 }}>
          <ambientLight intensity={0.8} />
          <Environment preset="studio" />
          
          <CustomRingModel metalColor={metalConfigs[metal].color} gemColor={gemConfigs[gem].color} />

          <ContactShadows position={[0, -2.5, 0]} opacity={0.3} scale={12} blur={3} far={4} />
          <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} enableZoom={true} />
        </Canvas>

        <button 
          onClick={() => navigate('/catalog')}
          style={{ position: 'absolute', top: '20px', left: '20px', padding: '10px 20px', background: '#fff', border: '1px solid #EAEAEA', cursor: 'pointer', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#222' }}
        >
          ← Назад
        </button>
      </div>

      <div style={{ flex: 3, background: '#FFFFFF', borderLeft: '1px solid #EAEAEA', padding: '40px', overflowY: 'auto', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '11px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>Интерактивный редактор</span>
          <h2 style={{ fontSize: '24px', fontWeight: 300, letterSpacing: '2px', textTransform: 'uppercase', margin: '10px 0 35px 0' }}>Конфигуратор</h2>
          
          <div style={{ marginBottom: '35px' }}>
            <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>
              1. Сплав металла: <span style={{ color: '#333', fontWeight: 'bold' }}>{metalConfigs[metal].name}</span>
            </h4>
            <div style={{ display: 'flex', gap: '15px' }}>
              {Object.keys(metalConfigs).map(m => (
                <button 
                  key={m}
                  onClick={() => setMetal(m)}
                  style={{
                    width: '42px', height: '42px', borderRadius: '50%', cursor: 'pointer',
                    background: metalConfigs[m].color,
                    border: metal === m ? '2px solid #333' : '2px solid transparent',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                    transition: 'transform 0.2s'
                  }}
                  title={metalConfigs[m].name}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '35px' }}>
            <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>
              2. Вставка камня: <span style={{ color: '#333', fontWeight: 'bold' }}>{gemConfigs[gem].name}</span>
            </h4>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {Object.keys(gemConfigs).map(g => (
                <button 
                  key={g}
                  onClick={() => setGem(g)}
                  style={{
                    padding: '10px 16px', borderRadius: '4px', cursor: 'pointer',
                    background: gem === g ? '#E5DED5' : '#FAF8F5',
                    color: '#222',
                    border: gem === g ? '1px solid #B8AC99' : '1px solid #E5DED5',
                    fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px'
                  }}
                >
                  {gemConfigs[g].name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '40px' }}>
            <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>3. Размер</h4>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['16', '17', '18', '19', '20'].map(s => (
                <button 
                  key={s}
                  onClick={() => setSize(s)}
                  style={{
                    width: '36px', height: '36px',
                    background: size === s ? '#E5DED5' : '#FAF8F5',
                    color: '#222',
                    border: `1px solid ${size === s ? '#B8AC99' : '#E5DED5'}`,
                    borderRadius: '4px', fontSize: '12px', cursor: 'pointer',
                    fontWeight: size === s ? 'bold' : 'normal'
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #EAEAEA', paddingTop: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
            <span style={{ color: '#777', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>Стоимость изделия</span>
            <span style={{ fontSize: '22px', fontWeight: 'bold' }}>
              {calculating ? 'Расчёт…' : `${calculatedPrice.toLocaleString('ru-RU')} ₽`}
            </span>
          </div>
          <button 
            onClick={handleSaveAndAddToCart}
            style={{ 
              width: '100%', padding: '16px', background: '#FAF8F5', color: '#222', 
              border: '1px solid #D1C7B7', borderRadius: '4px', fontSize: '11px', 
              fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', 
              cursor: 'pointer'
            }}
          >
            Сохранить дизайн и в корзину
          </button>
        </div>

      </div>
    </div>
  );
}