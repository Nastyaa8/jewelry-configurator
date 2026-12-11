import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF } from '@react-three/drei';
import { useCart } from '../context/CartContext.jsx';
import { API_URL } from '../api.js';

const MODEL_PATHS = {
  goldRingWithDiamond: '/models/gold_ring_with_diamond.glb',
  blackDiamond: '/models/black_diamond_ring.glb',
  diamondEngagement: '/models/diamond_engagement_ring.glb',
  ringGoldVariant: '/models/ring_gold_with_diamond.glb',
  earrings_studs: '/models/earrings_no._1.glb',
  earrings_drop: '/models/au-60629_earring_v2.glb',
  earrings_hoops: '/models/diamond_crossover_hoop_earrings.glb',
  pendant_drop:'/models/932_-_pendant.glb',
  pendant_flower:'/models/snowflake_necklace.glb'
  
};

const CATEGORY_CONFIGS = {
  ring: {
    name: 'Кольцо',
    hasSize: true,
    sizeLabel: 'Размер кольца',
    sizes: ['16', '17', '18', '19', '20'],
    defaultSize: '17',
    baseWeight: 4.2,
    sizeStep: 0.035,
    models: {
      ring_gold_diamond: {
        name: 'Классика с бриллиантом',
        weightFactor: 1.0,
        surcharge: 0,
        modelUrl: MODEL_PATHS.goldRingWithDiamond,
        isLegacyRing: true,
        targetSize: 3.6,
        rotation: [0, 0, 0],
        gemTransmission: 0.72,
        gemOpacity: 1,
        gemDarknessFactor: 1,
        metalDarknessFactor: 1
      },
      ring_black_diamond: {
        name: 'На фигурных крапанах',
        weightFactor: 1.2,
        surcharge: 3200,
        modelUrl: MODEL_PATHS.blackDiamond,
        isLegacyRing: false,
        targetSize: 3.6,
        rotation: [0, 0, 0],
        gemTransmission: 0.99,
        gemOpacity: 0.79,
        gemDarknessFactor: 0.55,
        gemThickness: 0.4,
        gemEnvMapIntensity: 0.55,
        metalDarknessFactor: 0.86,
        forceCleanMetalColor: true
      },
      ring_engagement: {
        name: 'Помолвочное на шинке',
        weightFactor: 1.35,
        surcharge: 4800,
        modelUrl: MODEL_PATHS.diamondEngagement,
        isLegacyRing: false,
        targetSize: 3.6,
        rotation: [0, 0, 0],
        gemTransmission: 0.82,
        gemOpacity: 0.88,
        gemDarknessFactor: 0.4,
        metalDarknessFactor: 1
      },
      ring_gold_variant: {
        name: 'Тонкая золотая шинка',
        weightFactor: 1.1,
        surcharge: 2200,
        modelUrl: MODEL_PATHS.ringGoldVariant,
        isLegacyRing: false,
        targetSize: 3.6,
        rotation: [-1, 0, 0],
        gemTransmission: 0.68,
        gemOpacity: 1,
        gemDarknessFactor: 1,
        metalDarknessFactor: 1
      }
    }
  },
  earrings: {
    name: 'Серьги',
    hasSize: false,
    sizeLabel: '',
    sizes: [],
    defaultSize: '',
    baseWeight: 3.4,
    sizeStep: 0,
    models: {
      earrings_studs: {
        name: 'Пусеты',
        weightFactor: 1.0,
        surcharge: 2000,
        modelUrl: MODEL_PATHS.earrings_studs,
        targetSize: 3.6,
        rotation: [0, Math.PI / 2, 0],
        gemTransmission: 0.68
      },
      earrings_drop: {
        name: 'Подвесные',
        weightFactor: 1.45,
        surcharge: 4500,
        modelUrl: MODEL_PATHS.earrings_drop,
        targetSize: 3.6,
        gemTransmission: 0.82,
        gemOpacity: 0.88,
        gemDarknessFactor: 0.4
      },
    earrings_hoops: {
  name: 'Конго',
  weightFactor: 1.5,
  surcharge: 3800,
  modelUrl: MODEL_PATHS.earrings_hoops,
  targetSize: 3.6,
  gemTransmission: 0.85,
  gemOpacity: 0.92,
  gemDarknessFactor: 0.75,
  metalDarknessFactor: 0.95,
  disableFallbackGem: true,
  gemNameHints: ['gem', 'diamond', 'stone', 'pave', 'pavé', 'crystal', 'jewel', 'brilliant','33'],
  metalNameHints: ['clasp', 'lock', 'hinge', 'post', 'catch', 'hoop', 'band', 'metal', 'gold', 'silver', 'none']
}
    }
  },
  pendant: {
    name: 'Подвеска',
    hasSize: false,
    sizeLabel: '',
    sizes: [],
    defaultSize: '',
    baseWeight: 2.5,
    sizeStep: 0,
    models: {
      pendant_drop: {
        name: 'Капля',
        weightFactor: 1.0,
        surcharge: 1800,
        modelUrl: MODEL_PATHS.pendant_drop,
        targetSize: 3.6,
        gemTransmission: 0.82,
        gemOpacity: 0.88,
        gemDarknessFactor: 0.4
      },
      pendant_flower: {
        name: 'Цветок',
        weightFactor: 1.4,
        surcharge: 3500,
        modelUrl: MODEL_PATHS.pendant_flower,
        targetSize: 3.6,
        rotation: [0, Math.PI / 2, 0],
        gemTransmission: 0.68
      }
    }
  },
 
    
  
};

const METAL_CONFIGS = {
  white: { name: 'Белое золото 585°', color: '#E8E9EB', surcharge: 25000 },
  yellow: { name: 'Желтое золото 585°', color: '#E5C158', surcharge: 15000 },
  yellow_18k: { name: 'Желтое золото 18K', color: '#D4A82F', surcharge: 24000 },
  rose: { name: 'Розовое золото 18K', color: '#E4A090', surcharge: 18000 },
  platinum: { name: 'Платина 950°', color: '#CBD5E1', surcharge: 32000 },
  silver: { name: 'Серебро 925°', color: '#D8DEE9', surcharge: 5000 }
};

const GEM_CONFIGS = {
  diamond: { name: 'Бриллиант', color: '#CFD8E3', basePrice: 160000 },
  sapphire: { name: 'Сапфир', color: '#122B52', basePrice: 120000 },
  ruby: { name: 'Рубин', color: '#61131E', basePrice: 130000 },
  emerald: { name: 'Изумруд', color: '#0F3D27', basePrice: 145000 },
  topaz: { name: 'Топаз', color: '#478AA8', basePrice: 45000 }
};

function createMetalMaterial(metalColor) {
  return (
    <meshStandardMaterial
      color={metalColor}
      metalness={1}
      roughness={0.1}
      envMapIntensity={1.8}
    />
  );
}

function createGemMaterial(gemColor, transmission = 0.72, opacity = 1) {
  return (
    <meshPhysicalMaterial
      color={gemColor}
      transmission={transmission}
      transparent={true}
      opacity={opacity}
      metalness={0.04}
      roughness={0.08}
      ior={2.15}
      thickness={1.1}
      clearcoat={0.7}
      clearcoatRoughness={0.08}
      envMapIntensity={0.9}
    />
  );
}

function detectGemMesh(child, origMat) {
  const meshName = (child.name || '').toLowerCase();
  const matName = (origMat?.name || '').toLowerCase();

  const byName =
    meshName.includes('gem') ||
    meshName.includes('diamond') ||
    meshName.includes('stone') ||
    meshName.includes('crystal') ||
    meshName.includes('ruby') ||
    meshName.includes('sapphire') ||
    meshName.includes('emerald') ||
    meshName.includes('topaz') ||
    matName.includes('gem') ||
    matName.includes('diamond') ||
    matName.includes('stone') ||
    matName.includes('crystal') ||
    matName.includes('glass');

  if (byName) return true;

  const byMaterialProps =
    Boolean(origMat) &&
    ((typeof origMat.transmission === 'number' && origMat.transmission > 0.05) ||
      Boolean(origMat.transparent) ||
      (typeof origMat.opacity === 'number' && origMat.opacity < 0.99) ||
      (typeof origMat.ior === 'number' && origMat.ior > 1.6));

  return byMaterialProps;
}

function GoldRingWithDiamondModel({
  metalColor,
  gemColor,
  targetSize = 3.6,
  rotation = [0, 0, 0],
  gemTransmission = 0.72,
  gemOpacity = 1
}) {
  const { nodes } = useGLTF(MODEL_PATHS.goldRingWithDiamond);
  const metalMaterial = createMetalMaterial(metalColor);
  const gemMaterial = createGemMaterial(gemColor, gemTransmission, gemOpacity);

  const normalizedGroup = useMemo(() => {
    const tempGroup = new THREE.Group();
    const metalMatThree = new THREE.MeshStandardMaterial({
      color: metalColor,
      metalness: 1,
      roughness: 0.1,
      envMapIntensity: 1.8
    });
    const gemMatThree = new THREE.MeshPhysicalMaterial({
      color: gemColor,
      transmission: gemTransmission,
      transparent: true,
      opacity: gemOpacity,
      metalness: 0.04,
      roughness: 0.08,
      ior: 2.15,
      thickness: 1.1,
      clearcoat: 0.7,
      clearcoatRoughness: 0.08,
      envMapIntensity: 0.9
    });

    const metalKeys = [
      'Object_4', 'Object_6', 'Object_8', 'Object_10', 'Object_12',
      'Object_14', 'Object_16', 'Object_18', 'Object_20', 'Object_22',
      'Object_24', 'Object_26', 'Object_28', 'Object_30', 'Object_32',
      'Object_34', 'Object_38'
    ];

    metalKeys.forEach((key) => {
      if (nodes[key]?.geometry) {
        const m = new THREE.Mesh(nodes[key].geometry, metalMatThree);
        m.castShadow = true;
        m.receiveShadow = true;
        tempGroup.add(m);
      }
    });

    if (nodes.Object_36?.geometry) {
      const gemMesh = new THREE.Mesh(nodes.Object_36.geometry, gemMatThree);
      gemMesh.castShadow = true;
      gemMesh.receiveShadow = true;
      tempGroup.add(gemMesh);
    }

    const box = new THREE.Box3().setFromObject(tempGroup);
    const sizeVec = new THREE.Vector3();
    const centerVec = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(centerVec);

    const maxAxis = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
    const scaleFactor = targetSize / maxAxis;

    return {
      scaleFactor,
      centerOffset: [
        -centerVec.x * scaleFactor,
        -centerVec.y * scaleFactor,
        -centerVec.z * scaleFactor
      ]
    };
  }, [nodes, metalColor, gemColor, targetSize, gemTransmission, gemOpacity]);

  return (
    <group
      dispose={null}
      rotation={rotation}
      scale={normalizedGroup.scaleFactor}
      position={normalizedGroup.centerOffset}
    >
      {[
        'Object_4', 'Object_6', 'Object_8', 'Object_10', 'Object_12',
        'Object_14', 'Object_16', 'Object_18', 'Object_20', 'Object_22',
        'Object_24', 'Object_26', 'Object_28', 'Object_30', 'Object_32',
        'Object_34', 'Object_38'
      ].map((key) =>
        nodes[key]?.geometry ? (
          <mesh key={key} geometry={nodes[key].geometry} castShadow receiveShadow>
            {metalMaterial}
          </mesh>
        ) : null
      )}
      {nodes.Object_36?.geometry && (
        <mesh geometry={nodes.Object_36.geometry} castShadow receiveShadow>
          {gemMaterial}
        </mesh>
      )}
    </group>
  );
}

function GenericJewelryModel({
  modelUrl,
  metalColor,
  gemColor,
  targetSize = 3.6,
  rotation = [0, 0, 0],
  gemTransmission = 0.72,
  gemOpacity = 1,
  gemDarknessFactor = 1,
  gemThickness = 1.1,
  gemEnvMapIntensity = 0.85,
  metalDarknessFactor = 1,
  forceCleanMetalColor = false,
  disableFallbackGem = false,
  gemNameHints = [],
  metalNameHints = []
}) {
  const { scene } = useGLTF(modelUrl);

  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);

    const meshes = [];
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        meshes.push(child);
      }
    });

    let fallbackGemMesh = null;
    if (!disableFallbackGem && meshes.length > 1) {
      let bestScore = Infinity;
      meshes.forEach((m) => {
        const mBox = new THREE.Box3().setFromObject(m);
        const mSize = new THREE.Vector3();
        const mCenter = new THREE.Vector3();
        mBox.getSize(mSize);
        mBox.getCenter(mCenter);
        const vol = mSize.x * mSize.y * mSize.z;
        const score = vol * (mCenter.y >= 0 ? 0.5 : 2);
        if (score < bestScore) {
          bestScore = score;
          fallbackGemMesh = m;
        }
      });
    }

const isMetalByHint = (child, mat) => {
  const meshName = (child.name || '').toLowerCase();
  const matName = (mat?.name || '').toLowerCase();
  return metalNameHints.some((h) => meshName.includes(h) || matName.includes(h));
};

const isGemByHintOrMaterial = (child, mat) => {
  if (isMetalByHint(child, mat)) return false;
  const meshName = (child.name || '').toLowerCase();
  const matName = (mat?.name || '').toLowerCase();
  const matchesGemHint = gemNameHints.some(
    (h) => meshName.includes(h) || matName.includes(h)
  );
  return matchesGemHint || detectGemMesh(child, mat);
};

    let anyGemFoundByExplicitRule = false;
    meshes.forEach((child) => {
      const origMat = Array.isArray(child.material) ? child.material[0] : child.material;
      if (isGemByHintOrMaterial(child, origMat)) {
        anyGemFoundByExplicitRule = true;
      }
    });

    const darkenedGemColor = new THREE.Color(gemColor).multiplyScalar(gemDarknessFactor);
    const adjustedMetalColor = new THREE.Color(metalColor).multiplyScalar(metalDarknessFactor);

    meshes.forEach((child) => {
      const applyToMat = (mat) => {
        if (!mat) return mat;
       const isGem =
  !isMetalByHint(child, mat) &&
  (isGemByHintOrMaterial(child, mat) ||
    (!disableFallbackGem && !anyGemFoundByExplicitRule && child === fallbackGemMesh));
        if (isGem) {
          const cloned = mat.clone();
          cloned.color.copy(darkenedGemColor);
          if ('metalness' in cloned) cloned.metalness = 0.04;
          if ('roughness' in cloned) cloned.roughness = 0.08;
          if ('transmission' in cloned) cloned.transmission = gemTransmission;
          if ('thickness' in cloned) cloned.thickness = gemThickness;
          if ('transparent' in cloned) cloned.transparent = true;
          if ('opacity' in cloned) cloned.opacity = gemOpacity;
          if ('ior' in cloned) cloned.ior = 2.15;
          if ('clearcoat' in cloned) cloned.clearcoat = 0.7;
          if ('envMapIntensity' in cloned) cloned.envMapIntensity = gemEnvMapIntensity;
          cloned.needsUpdate = true;
          return cloned;
        }

        if (forceCleanMetalColor) {
          return new THREE.MeshStandardMaterial({
            color: adjustedMetalColor,
            metalness: 1,
            roughness: 0.08,
            envMapIntensity: 2.15
          });
        }

        const cloned = mat.clone();
        cloned.color.copy(adjustedMetalColor);
        if ('map' in cloned && cloned.map) cloned.map = null;
        if ('vertexColors' in cloned) cloned.vertexColors = false;
        if ('metalness' in cloned) cloned.metalness = 1;
        if ('roughness' in cloned) cloned.roughness = 0.1;
        if ('transmission' in cloned) cloned.transmission = 0;
        if ('transparent' in cloned) cloned.transparent = false;
        if ('opacity' in cloned) cloned.opacity = 1;
        if ('envMapIntensity' in cloned) cloned.envMapIntensity = 1.8;
        cloned.needsUpdate = true;
        return cloned;
      };

      child.material = Array.isArray(child.material)
        ? child.material.map(applyToMat)
        : applyToMat(child.material);
    });

    const box = new THREE.Box3().setFromObject(clone);
    const sizeVec = new THREE.Vector3();
    const centerVec = new THREE.Vector3();
    box.getSize(sizeVec);
    box.getCenter(centerVec);

    const maxAxis = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
    const scaleFactor = targetSize / maxAxis;

    clone.scale.setScalar(scaleFactor);
    clone.position.set(
      -centerVec.x * scaleFactor,
      -centerVec.y * scaleFactor,
      -centerVec.z * scaleFactor
    );

    return clone;
  }, [
    scene,
    metalColor,
    gemColor,
    targetSize,
    gemTransmission,
    gemOpacity,
    gemDarknessFactor,
    gemThickness,
    gemEnvMapIntensity,
    metalDarknessFactor,
    forceCleanMetalColor,
    disableFallbackGem,
    gemNameHints,
    metalNameHints
  ]);

  return (
    <group rotation={rotation}>
      <primitive object={normalizedScene} />
    </group>
  );
}

function ActiveModelRenderer({ modelConfig, metalColor, gemColor }) {
  if (modelConfig.isLegacyRing) {
    return (
      <GoldRingWithDiamondModel
        metalColor={metalColor}
        gemColor={gemColor}
        targetSize={modelConfig.targetSize || 3.6}
        rotation={modelConfig.rotation || [0, 0, 0]}
        gemTransmission={modelConfig.gemTransmission ?? 0.72}
        gemOpacity={modelConfig.gemOpacity ?? 1}
      />
    );
  }

  return (
    <GenericJewelryModel
      modelUrl={modelConfig.modelUrl}
      metalColor={metalColor}
      gemColor={gemColor}
      targetSize={modelConfig.targetSize || 3.6}
      rotation={modelConfig.rotation || [0, 0, 0]}
      gemTransmission={modelConfig.gemTransmission ?? 0.72}
      gemOpacity={modelConfig.gemOpacity ?? 1}
      gemDarknessFactor={modelConfig.gemDarknessFactor ?? 1}
      gemThickness={modelConfig.gemThickness ?? 1.1}
      gemEnvMapIntensity={modelConfig.gemEnvMapIntensity ?? 0.85}
      metalDarknessFactor={modelConfig.metalDarknessFactor ?? 1}
      forceCleanMetalColor={Boolean(modelConfig.forceCleanMetalColor)}
      disableFallbackGem={Boolean(modelConfig.disableFallbackGem)}
      gemNameHints={modelConfig.gemNameHints || []}
      metalNameHints={modelConfig.metalNameHints || []}
    />
  );
}

Object.values(MODEL_PATHS).forEach((path) => useGLTF.preload(path));

export default function Configurator() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const initialCategory = CATEGORY_CONFIGS[searchParams.get('category')] ? searchParams.get('category') : 'ring';
  const initialCategoryConfig = CATEGORY_CONFIGS[initialCategory];
  const initialModels = Object.keys(initialCategoryConfig.models);
  const initialModel = initialCategoryConfig.models[searchParams.get('model')] ? searchParams.get('model') : initialModels[0];

  const [category, setCategory] = useState(initialCategory);
  const [model, setModel] = useState(initialModel);
  const [metal, setMetal] = useState(METAL_CONFIGS[searchParams.get('metal')] ? searchParams.get('metal') : 'white');
  const [gem, setGem] = useState(GEM_CONFIGS[searchParams.get('gem')] ? searchParams.get('gem') : 'diamond');
  const [size, setSize] = useState(searchParams.get('size') || initialCategoryConfig.defaultSize || '');

  const [calculatedPrice, setCalculatedPrice] = useState(185000);
  const [breakdown, setBreakdown] = useState(null);
  const [calculating, setCalculating] = useState(false);

  const activeCategory = CATEGORY_CONFIGS[category] || CATEGORY_CONFIGS.ring;
  const activeModels = activeCategory.models;
  const activeModel = activeModels[model] || Object.values(activeModels)[0];
  const activeMetal = METAL_CONFIGS[metal] || METAL_CONFIGS.white;
  const activeGem = GEM_CONFIGS[gem] || GEM_CONFIGS.diamond;

  const handleCategoryChange = (nextCategoryKey) => {
    const nextCat = CATEGORY_CONFIGS[nextCategoryKey];
    if (!nextCat) return;
    const firstModelKey = Object.keys(nextCat.models)[0];
    setCategory(nextCategoryKey);
    setModel(firstModelKey);
    setSize(nextCat.hasSize ? nextCat.defaultSize : '');
  };

  useEffect(() => {
    const params = { category, model, metal, gem };
    if (activeCategory.hasSize && size) {
      params.size = size;
    }
    setSearchParams(params, { replace: true });
  }, [category, model, metal, gem, size, activeCategory.hasSize, setSearchParams]);

  const estimatedWeight = useMemo(() => {
    const baseSizeNum = Number(activeCategory.defaultSize || 17);
    const currentSizeNum = Number(size || baseSizeNum);
    const sizeFactor = activeCategory.hasSize
      ? Math.max(0.75, 1 + (currentSizeNum - baseSizeNum) * activeCategory.sizeStep)
      : 1;
    return Number((activeCategory.baseWeight * activeModel.weightFactor * sizeFactor).toFixed(2));
  }, [activeCategory, activeModel, size]);

  useEffect(() => {
    let active = true;
    const gemCount = category === 'earrings' ? 2 : 1;
    const fallbackPrice = Math.round(
      activeGem.basePrice * gemCount + activeMetal.surcharge + activeModel.surcharge
    );

    const fetchCalculatedPrice = async () => {
      setCalculating(true);
      try {
        const payload = {
          category,
          model: activeModel ? Object.keys(activeModels).find((k) => activeModels[k] === activeModel) : model,
          part: model,
          metal,
          gem,
          weight: estimatedWeight
        };
        if (activeCategory.hasSize && size) {
          payload.size = Number(size);
        }

        const { data } = await axios.post(`${API_URL}/api/pricing/calculate`, payload);
        const serverPrice = data?.price ?? data?.totalPrice ?? data?.data?.price ?? data?.data?.totalPrice;
        if (active) {
          setCalculatedPrice(
            Number.isFinite(Number(serverPrice)) && Number(serverPrice) > 0
              ? Number(serverPrice)
              : fallbackPrice
          );
          setBreakdown(data?.breakdown || null);
        }
      } catch {
        if (active) {
          setCalculatedPrice(fallbackPrice);
          setBreakdown(null);
        }
      } finally {
        if (active) setCalculating(false);
      }
    };

    fetchCalculatedPrice();
    return () => { active = false; };
  }, [category, model, metal, gem, size, estimatedWeight, activeCategory.hasSize, activeGem.basePrice, activeMetal.surcharge, activeModel, activeModels]);

  const handleSaveAndAddToCart = () => {
    const sizePart = activeCategory.hasSize && size ? `, размер ${size}` : '';
    addItem(
      {
        _id: `custom-${category}`,
        productId: 'custom-ring',
        title: `${activeCategory.name} «${activeModel.name}» (${activeMetal.name}, ${activeGem.name}${sizePart})`,
        price: calculatedPrice,
        metal: activeMetal.name,
        gem: activeGem.name,
        images: [],
        isCustom: true
      },
      {
        category,
        model,
        size: activeCategory.hasSize ? size : '',
        metalCode: metal,
        gemCode: gem,
        weight: estimatedWeight
      }
    );
  };

  return (
    <>
      <style>{`
        .config-layout {
          display: flex;
          height: 100vh;
          background: #FAFAFA;
          padding-top: 76px;
          box-sizing: border-box;
          overflow: hidden;
          flex-direction: row;
        }
        .config-canvas-area {
          flex: 7;
          position: relative;
          height: 100%;
        }
        .config-sidebar {
          flex: 3;
          background: #FFFFFF;
          border-left: 1px solid #EAEAEA;
          padding: 32px 36px;
          overflow-y: auto;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .config-pill {
          padding: 9px 12px;
          border-radius: 4px;
          cursor: pointer;
          background: #FAF8F5;
          color: #222;
          border: 1px solid #E5DED5;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          transition: all 0.15s ease;
        }
        .config-pill.active {
          background: #E5DED5;
          border-color: #B8AC99;
          font-weight: 600;
        }

        @media (max-width: 960px) {
          .config-layout {
            flex-direction: column;
          }
          .config-canvas-area {
            flex: 0 0 42vh;
            height: 42vh;
            border-bottom: 1px solid #EAEAEA;
          }
          .config-sidebar {
            flex: 1;
            border-left: none;
            padding: 20px;
            height: 58vh;
          }
        }
      `}</style>

      <div className="config-layout">
        <div className="config-canvas-area">
          <Canvas shadows camera={{ position: [0, 1.5, 6.5], fov: 45 }}>
            <ambientLight intensity={0.65} />
            <Environment preset="studio" />

            <Suspense fallback={null}>
              <ActiveModelRenderer
                modelConfig={activeModel}
                metalColor={activeMetal.color}
                gemColor={activeGem.color}
              />
            </Suspense>

            <ContactShadows position={[0, -2.2, 0]} opacity={0.3} scale={10} blur={2.8} far={4} />
            <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} enableZoom={true} />
          </Canvas>

          <button
            onClick={() => navigate('/catalog')}
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              padding: '10px 20px',
              background: '#fff',
              border: '1px solid #EAEAEA',
              cursor: 'pointer',
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: '#222',
              zIndex: 10
            }}
          >
            ← Назад
          </button>

          <div
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '20px',
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid #EAEAEA',
              padding: '6px 12px',
              fontSize: '11px',
              color: '#555',
              zIndex: 10
            }}
          >
            {activeCategory.name} · {activeModel.name} · ~{estimatedWeight} г
          </div>
        </div>

        <div className="config-sidebar">
          <div>
            <span style={{ fontSize: '11px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>
              Интерактивный редактор
            </span>
            <h2 style={{ fontSize: '24px', fontWeight: 300, letterSpacing: '2px', textTransform: 'uppercase', margin: '8px 0 24px 0' }}>
              Конфигуратор
            </h2>

            {/* 1. Тип изделия */}
            <div style={{ marginBottom: '22px' }}>
              <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                1. Тип изделия: <span style={{ color: '#333', fontWeight: 'bold' }}>{activeCategory.name}</span>
              </h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {Object.keys(CATEGORY_CONFIGS).map((catKey) => (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => handleCategoryChange(catKey)}
                    className={`config-pill ${category === catKey ? 'active' : ''}`}
                  >
                    {CATEGORY_CONFIGS[catKey].name}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Модель / фасон */}
            <div style={{ marginBottom: '22px' }}>
              <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                2. Модель: <span style={{ color: '#333', fontWeight: 'bold' }}>{activeModel.name}</span>
              </h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {Object.keys(activeModels).map((modelKey) => (
                  <button
                    key={modelKey}
                    type="button"
                    onClick={() => setModel(modelKey)}
                    className={`config-pill ${model === modelKey ? 'active' : ''}`}
                  >
                    {activeModels[modelKey].name}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Сплав металла */}
            <div style={{ marginBottom: '22px' }}>
              <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                3. Сплав металла: <span style={{ color: '#333', fontWeight: 'bold' }}>{activeMetal.name}</span>
              </h4>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {Object.keys(METAL_CONFIGS).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMetal(m)}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      background: METAL_CONFIGS[m].color,
                      border: metal === m ? '2px solid #333' : '2px solid transparent',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                      transition: 'transform 0.2s'
                    }}
                    title={METAL_CONFIGS[m].name}
                  />
                ))}
              </div>
            </div>

            {/* 4. Вставка камня */}
            <div style={{ marginBottom: '22px' }}>
              <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                4. Вставка камня: <span style={{ color: '#333', fontWeight: 'bold' }}>{activeGem.name}</span>
              </h4>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {Object.keys(GEM_CONFIGS).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGem(g)}
                    className={`config-pill ${gem === g ? 'active' : ''}`}
                  >
                    {GEM_CONFIGS[g].name}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Размер (если поддерживается категорией) */}
            {activeCategory.hasSize && (
              <div style={{ marginBottom: '22px' }}>
                <h4 style={{ fontSize: '11px', color: '#777', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>
                  5. {activeCategory.sizeLabel}
                </h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {activeCategory.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      style={{
                        width: '38px',
                        height: '36px',
                        background: size === s ? '#E5DED5' : '#FAF8F5',
                        color: '#222',
                        border: `1px solid ${size === s ? '#B8AC99' : '#E5DED5'}`,
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: size === s ? 'bold' : 'normal'
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {breakdown && (
              <div style={{ fontSize: '11px', color: '#666', background: '#FAFAFA', padding: '10px 12px', borderRadius: '4px', border: '1px solid #EFEFEF' }}>
                <div>Вес: <b>{breakdown.weight}</b> · Металл: <b>{Number(breakdown.metalCost || 0).toLocaleString('ru-RU')} ₽</b></div>
                <div>Вставка: <b>{Number(breakdown.gemPrice || 0).toLocaleString('ru-RU')} ₽</b> · Работа: <b>{Number(breakdown.workCost || 0).toLocaleString('ru-RU')} ₽</b></div>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #EAEAEA', paddingTop: '18px', marginTop: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', alignItems: 'center' }}>
              <span style={{ color: '#777', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Стоимость</span>
              <span style={{ fontSize: '20px', fontWeight: 'bold' }}>
                {calculating ? 'Расчёт…' : `${calculatedPrice.toLocaleString('ru-RU')} ₽`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSaveAndAddToCart}
              style={{
                width: '100%',
                padding: '16px',
                background: '#235E58',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              В корзину
            </button>
          </div>
        </div>
      </div>
    </>
  );
}