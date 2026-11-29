import React, { useState } from 'react';

const ATELIER_STAGES = [
  {
    step: '01',
    title: '3D-моделирование и пропорции',
    subtitle: 'От идеи к точной геометрии',
    text: 'Каждый проект начинается с выверки посадки, толщины шинки и баланса камня. Вы можете примерить ключевые решения заранее в нашем 3D-конфигураторе.',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1100&q=85',
    alt: 'Работа ювелира над формой и деталями украшения в мастерской'
  },
  {
    step: '02',
    title: 'Благородные сплавы и литьё',
    subtitle: 'Чистота металла и плотность структуры',
    text: 'Мы работаем с белым, жёлтым и розовым золотом высших проб. Контроль температуры и чистоты сплава убирает микропоры и делает металл прочным в повседневной носке.',
    image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1100&q=85',
    alt: 'Ювелирные изделия и инструменты на рабочем столе мастера'
  },
  {
    step: '03',
    title: 'Закрепка камней под микроскопом',
    subtitle: 'Надёжность каждой грани',
    text: 'Камни фиксируются так, чтобы крапаны оставались изящными, не цеплялись за одежду и пропускали максимум света для естественного блеска.',
    image: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=1100&q=85',
    alt: 'Детальная работа с драгоценными камнями и оправой'
  },
  {
    step: '04',
    title: 'Ручная полировка и финальный осмотр',
    subtitle: 'Зеркальный блеск и контроль качества',
    text: 'Перед тем как попасть в фирменную шкатулку, каждое украшение проходит многоступенчатую полировку и проверку геометрии, замков и посадки.',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1100&q=85',
    alt: 'Готовые ювелирные украшения в мягком студийном свете'
  }
];

export default function AtelierStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStage = ATELIER_STAGES[activeIndex];

  return (
    <section
      aria-label="История бренда и мастерская"
      className="scroll-reveal"
      style={{
        background: '#FAF8F5',
        borderTop: '1px solid #EAE5DC',
        borderBottom: '1px solid #EAE5DC',
        padding: '88px 24px'
      }}
    >
      <style>{`
        .atelier-layout {
          max-width: 1260px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 44px;
          align-items: center;
        }

        .atelier-stage-btn {
          width: 100%;
          text-align: left;
          padding: 16px 18px;
          border-radius: 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 14px;
          transition: background-color 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
        }

        .atelier-stage-btn:hover {
          transform: translateX(4px);
        }

        @media (max-width: 960px) {
          .atelier-layout {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }
      `}</style>

      <div className="atelier-layout">
        {/* Левая колонка: история дома и этапы мастерской */}
        <div>
          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2.5px', color: '#5CA9A1', fontWeight: 700 }}>
            Наследие с 1993 года · Наше ателье
          </span>
          <h2 style={{ fontSize: '34px', fontWeight: 300, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#141918', margin: '10px 0 14px 0', lineHeight: 1.15 }}>
            Как создаются украшения Adamas
          </h2>
          <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#52605E', margin: '0 0 28px 0' }}>
            Мы соединяем ювелирную школу, ручную работу мастеров и точный цифровой расчёт. От первого наброска до финальной полировки каждое изделие проходит четыре этапа контроля.
          </p>

          {/* Переключатель этапов */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            {ATELIER_STAGES.map((stage, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="atelier-stage-btn"
                  style={{
                    background: isSelected ? '#EEF7F6' : '#FFFFFF',
                    border: `1px solid ${isSelected ? '#5CA9A1' : '#E3DFD7'}`,
                    color: '#141918'
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '1px',
                      color: isSelected ? '#235E58' : '#8C9694'
                    }}
                  >
                    {stage.step}
                  </span>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: isSelected ? 600 : 500, color: '#141918' }}>
                      {stage.title}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6E7B79', marginTop: '2px' }}>
                      {stage.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Описание выбранного этапа */}
          <div
            style={{
              background: '#FFFFFF',
              borderLeft: '3px solid #5CA9A1',
              borderTop: '1px solid #EAE5DC',
              borderRight: '1px solid #EAE5DC',
              borderBottom: '1px solid #EAE5DC',
              padding: '18px 20px'
            }}
          >
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#235E58', fontWeight: 700, marginBottom: '6px' }}>
              Этап {currentStage.step} · {currentStage.title}
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.65, color: '#384442', margin: 0 }}>
              {currentStage.text}
            </p>
          </div>
        </div>

        {/* Правая колонка: фото мастерской с острыми углами и меткой этапа */}
        <div
          style={{
            position: 'relative',
            background: '#EAE5DC',
            borderRadius: 0,
            overflow: 'hidden',
            height: '540px',
            boxShadow: '0 20px 44px rgba(17, 24, 23, 0.08)'
          }}
        >
          <img
            src={currentStage.image}
            alt={currentStage.alt}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              borderRadius: 0
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: '24px',
              right: '24px',
              bottom: '24px',
              background: 'rgba(20, 25, 24, 0.84)',
              backdropFilter: 'blur(6px)',
              color: '#FFFFFF',
              padding: '18px 20px',
              border: '1px solid rgba(203, 228, 225, 0.25)',
              borderRadius: 0
            }}
          >
            <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2px', color: '#CBE4E1', marginBottom: '4px' }}>
              Ателье Adamas · Шаг {currentStage.step} из 04
            </div>
            <div style={{ fontSize: '18px', fontWeight: 400 }}>
              {currentStage.title}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
