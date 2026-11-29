import { Link } from 'react-router-dom';

export default function LogoGiftPeek({
  to = '/new-collection',
  title = 'Подарочная коллекция Adamas',
  onClick,
}) {
  return (
    <Link
      to={to}
      className="adamas-logo-gift"
      aria-label={title}
      title={title}
      onClick={onClick}
    >
      <style>{`
        .adamas-logo-gift {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 36px;
          margin-left: -2px;
          padding-right: 8px;
          text-decoration: none;
          overflow: hidden;
          flex-shrink: 0;
          z-index: 2;
        }

        .adamas-logo-gift__box {
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transform: translateX(-115%) rotate(-10deg) scale(0.92);
          animation: adamasGiftIdlePeek 9.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-origin: center bottom;
          will-change: transform, opacity;
        }

        /* Плавный анимированный выезд при наведении курсора */
        .adamas-logo-gift:hover .adamas-logo-gift__box,
        .adamas-logo-gift:focus-visible .adamas-logo-gift__box {
          animation: adamasGiftHoverPop 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          filter: drop-shadow(0 5px 12px rgba(107, 23, 38, 0.24));
        }

        .adamas-logo-gift__svg {
          width: 22px;
          height: 22px;
          display: block;
          overflow: visible;
        }

        .adamas-logo-gift__bow {
          transform-box: fill-box;
          transform-origin: center bottom;
          animation: adamasBowIdle 9.5s ease-in-out infinite;
        }

        .adamas-logo-gift:hover .adamas-logo-gift__bow,
        .adamas-logo-gift:focus-visible .adamas-logo-gift__bow {
          animation: adamasBowHover 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }

        @keyframes adamasGiftIdlePeek {
          0%, 10% {
            opacity: 0;
            transform: translateX(-115%) rotate(-10deg) scale(0.92);
          }
          18% {
            opacity: 1;
            transform: translateX(1px) rotate(0deg) scale(1);
          }
          22% {
            transform: translateX(1px) rotate(4deg) scale(1.02);
          }
          26% {
            transform: translateX(1px) rotate(-3deg) scale(1.01);
          }
          30%, 54% {
            opacity: 1;
            transform: translateX(1px) rotate(0deg) scale(1);
          }
          64%, 100% {
            opacity: 0;
            transform: translateX(-115%) rotate(-10deg) scale(0.92);
          }
        }

        @keyframes adamasGiftHoverPop {
          0% {
            opacity: 0.25;
            transform: translateX(-115%) rotate(-12deg) scale(0.88);
          }
          65% {
            opacity: 1;
            transform: translateX(2px) translateY(-2px) rotate(3deg) scale(1.08);
          }
          100% {
            opacity: 1;
            transform: translateX(1px) translateY(-1px) rotate(0deg) scale(1.06);
          }
        }

        @keyframes adamasBowIdle {
          0%, 19%, 31%, 100% {
            transform: rotate(0deg) scale(1);
          }
          23% {
            transform: rotate(-8deg) scale(1.06);
          }
          27% {
            transform: rotate(7deg) scale(1.05);
          }
        }

        @keyframes adamasBowHover {
          0% {
            transform: rotate(0deg) scale(1);
          }
          35% {
            transform: rotate(-11deg) scale(1.1);
          }
          70% {
            transform: rotate(9deg) scale(1.08);
          }
          100% {
            transform: rotate(0deg) scale(1.04);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .adamas-logo-gift__box,
          .adamas-logo-gift__bow {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <span className="adamas-logo-gift__box">
        <svg
          className="adamas-logo-gift__svg"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <ellipse cx="14.5" cy="25.2" rx="7.5" ry="1.5" fill="rgba(20, 25, 24, 0.14)" />

          <rect
            x="5.5"
            y="11"
            width="17"
            height="12.5"
            rx="1.5"
            fill="#6E1726"
            stroke="#4A0D18"
            strokeWidth="0.9"
          />
          <path d="M6.2 11.5H14V23H6.2V11.5Z" fill="#841E30" opacity="0.55" />

          <rect
            x="4.5"
            y="8.2"
            width="19"
            height="3.6"
            rx="1.2"
            fill="#7D1A2B"
            stroke="#4A0D18"
            strokeWidth="0.9"
          />

          <rect x="12.6" y="8.2" width="2.8" height="15.3" fill="#D8AF5E" />
          <rect x="4.5" y="9.2" width="19" height="1.6" fill="#E3BE72" opacity="0.85" />

          <g className="adamas-logo-gift__bow">
            <path
              d="M14 8.2C11.7 4.4 7.8 4.2 7.5 6.4C7.2 8.3 10.6 8.8 14 8.2Z"
              fill="#E5C175"
              stroke="#B88B38"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path
              d="M14 8.2C16.3 4.4 20.2 4.2 20.5 6.4C20.8 8.3 17.4 8.8 14 8.2Z"
              fill="#D4AA56"
              stroke="#B88B38"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path
              d="M12.8 8.3L10.3 11.2L12.1 11.5L13.7 8.6"
              fill="#DFB868"
              stroke="#B88B38"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <path
              d="M15.2 8.3L17.7 11.2L15.9 11.5L14.3 8.6"
              fill="#CFA34D"
              stroke="#B88B38"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />
            <rect
              x="12.4"
              y="6.8"
              width="3.2"
              height="2.6"
              rx="0.8"
              fill="#EED08B"
              stroke="#B88B38"
              strokeWidth="0.75"
            />
          </g>
        </svg>
      </span>
    </Link>
  );
}