import React from 'react';
import type { Color, PieceSymbol } from 'chess.js';
import type { CountryCode } from '../types/chess';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  className?: string;
}

export const ChessPieceSvg: React.FC<ChessPieceProps> = ({ type, color, className = 'w-full h-full' }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? '#FBF7EE' : '#232429';
  const stroke = isWhite ? '#2A251D' : '#E5C687';
  const detailStroke = isWhite ? '#8A7652' : '#9C8355';

  switch (type) {
    case 'p':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <path
            d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14.5 36.5h16" stroke={detailStroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'r':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M11 14h23" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          </g>
        </svg>
      );
    case 'n':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
            <circle cx="15" cy="15.5" r="0.8" fill={stroke} />
            <path d="M12.5 36.5h22" stroke={detailStroke} strokeWidth="1.2" />
          </g>
        </svg>
      );
    case 'b':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.2" />
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={detailStroke} strokeWidth="1.3" />
          </g>
        </svg>
      );
    case 'q':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.2" />
            <circle cx="14" cy="9" r="2.2" />
            <circle cx="22.5" cy="8" r="2.2" />
            <circle cx="31" cy="9" r="2.2" />
            <circle cx="39" cy="12" r="2.2" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          </g>
        </svg>
      );
    case 'k':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
          <g fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M20 8h5" fill="none" stroke={stroke} strokeWidth="1.8" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke={detailStroke} strokeWidth="1.2" />
          </g>
        </svg>
      );
  }
};

export const MiniPieceIcon: React.FC<{ type: PieceSymbol; className?: string }> = ({
  type,
  className = 'w-3.5 h-3.5',
}) => {
  switch (type) {
    case 'p':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 4a3 3 0 0 0-3 3c0 1.1.6 2.1 1.5 2.6L9 15h6l-1.5-5.4A3 3 0 0 0 15 7a3 3 0 0 0-3-3zm-5 13h10v3H7v-3z" />
        </svg>
      );
    case 'n':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 22H5v-2h14v2M13 2c-1.25 0-2.42.62-3.11 1.66L7 8l2 2 2.06-1.37L12 10l-4 5v3h9v-3l-2.5-3.5 1.5-2.5L18 10l1-2-2.89-4.34C15.42 2.62 14.25 2 13 2z" />
        </svg>
      );
    case 'b':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a2 2 0 0 0-2 2c0 .7.4 1.4 1 1.7L8 15h8l-3-9.3c.6-.3 1-1 1-1.7a2 2 0 0 0-2-2zm-5 15h10v3H7v-3z" />
        </svg>
      );
    case 'r':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 19h14v2H5v-2zm1.5-2h11l-1-7h-9l-1 7zM6 5h2v2h2V5h4v2h2V5h2v4H6V5z" />
        </svg>
      );
    case 'q':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 18h14v2H5v-2zm1-2l-2-8 4 3 4-6 4 6 4-3-2 8H6z" />
        </svg>
      );
    case 'k':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11 4h2v3h3v2h-3v2.5c2.2.4 4 2.2 4 4.5v3H7v-3c0-2.3 1.8-4.1 4-4.5V9H8V7h3V4z" />
        </svg>
      );
  }
};

export const CountryFlag: React.FC<{ country: CountryCode; className?: string }> = ({
  country,
  className = 'w-4 h-3 rounded-sm shrink-0',
}) => {
  switch (country) {
    case 'UA':
      return (
        <svg className={className} viewBox="0 0 16 12" aria-label="Ukraine">
          <rect width="16" height="6" fill="#0057B7" />
          <rect y="6" width="16" height="6" fill="#FFD700" />
        </svg>
      );
    case 'US':
      return (
        <svg className={className} viewBox="0 0 16 12" aria-label="United States">
          <rect width="16" height="12" fill="#B22234" />
          <rect y="2" width="16" height="2" fill="#FFFFFF" />
          <rect y="6" width="16" height="2" fill="#FFFFFF" />
          <rect y="10" width="16" height="2" fill="#FFFFFF" />
          <rect width="7" height="7" fill="#3C3B6E" />
        </svg>
      );
    case 'JP':
      return (
        <svg className={className} viewBox="0 0 16 12" aria-label="Japan">
          <rect width="16" height="12" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="3.4" fill="#BC002D" />
        </svg>
      );
    case 'NO':
      return (
        <svg className={className} viewBox="0 0 16 12" aria-label="Norway">
          <rect width="16" height="12" fill="#BA0C2F" />
          <rect x="4" width="4" height="12" fill="#FFFFFF" />
          <rect y="4" width="16" height="4" fill="#FFFFFF" />
          <rect x="5" width="2" height="12" fill="#00205B" />
          <rect y="5" width="16" height="2" fill="#00205B" />
        </svg>
      );
    case 'DE':
      return (
        <svg className={className} viewBox="0 0 16 12" aria-label="Germany">
          <rect width="16" height="4" fill="#18181B" />
          <rect y="4" width="16" height="4" fill="#DD0000" />
          <rect y="8" width="16" height="4" fill="#FFCE00" />
        </svg>
      );
  }
};
