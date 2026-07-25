'use client';

import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  color?: string;
  variant?: 'linear' | 'twotone' | 'bold';
}

export const IconsaxCamera: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M9 17C11.7614 17 14 14.7614 14 12C14 9.23858 11.7614 7 9 7C6.23858 7 4 9.23858 4 12C4 14.7614 6.23858 17 9 17Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.6 : 1}
    />
    <path
      d="M17.5 10C17.22 10 17 9.78 17 9.5C17 9.22 17.22 9 17.5 9C17.78 9 18 9.22 18 9.5C18 9.78 17.78 10 17.5 10Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13 2H11C9 2 8 3 8 5V6H16V5C16 3 15 2 13 2Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.5 6H17.5C20.5 6 21.5 7.5 21.5 10.5V17.5C21.5 20.5 20.5 22 17.5 22H6.5C3.5 22 2.5 20.5 2.5 17.5V10.5C2.5 7.5 3.5 6 6.5 6Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconsaxGamepad: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M7 10V14M5 12H9"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.5 11.5H15.51M17.5 13.5H17.51"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.6 : 1}
    />
    <path
      d="M9 22H15C19 22 20 20 20 16V13C20 9 19 7 15 7H9C5 7 4 9 4 13V16C4 20 5 22 9 22Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 7V2.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.5 : 1}
    />
  </svg>
);

export const IconsaxDisc: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5" />
    <circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.5" opacity={variant === 'twotone' ? 0.6 : 1} />
    <path d="M12 6V3M18 12H21" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity={0.4} />
  </svg>
);

export const IconsaxMusic: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <circle cx="6" cy="18" r="3" stroke={color} strokeWidth="1.5" />
    <circle cx="18" cy="16" r="3" stroke={color} strokeWidth="1.5" opacity={variant === 'twotone' ? 0.6 : 1} />
    <path d="M9 18V5L21 2V16" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 9L21 6" stroke={color} strokeWidth="1.5" opacity={0.5} />
  </svg>
);

export const IconsaxBag: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M7.5 7.67V6.7C7.5 4.45 9.31 2.24 11.56 2.03C14.24 1.77 16.5 3.88 16.5 6.51V7.89"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 11V13M15 11V13"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.6 : 1}
    />
    <path
      d="M8.81 22H15.19C19.69 22 20.49 20.2 20.73 17.99L21.48 11.99C21.79 9.17 20.99 6.88 16 6.88H8C3.01 6.88 2.21 9.17 2.52 11.99L3.27 17.99C3.51 20.2 4.31 22 8.81 22Z"
      stroke={color}
      strokeWidth="1.5"
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconsaxSync: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.6 : 1}
    />
    <path
      d="M17 14L22 12L20 7"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 10L2 12L4 17"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconsaxSparkles: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M12 2L14.2 8.6L21 11L14.2 13.4L12 20L9.8 13.4L3 11L9.8 8.6L12 2Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19 2L19.8 4.2L22 5L19.8 5.8L19 8L18.2 5.8L16 5L18.2 4.2L19 2Z"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.6 : 1}
    />
  </svg>
);

export const IconsaxShieldCheck: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  variant = 'twotone',
  className = '',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block align-middle transition-all ${className}`}
    {...props}
  >
    <path
      d="M10.49 2.23 4.88 4.1C3.59 4.53 2.54 5.92 2.54 7.28v6.78c0 4.14 2.94 7.99 6.89 9.07l1.73.47c.46.13.97.13 1.43 0l1.73-.47c3.95-1.08 6.89-4.93 6.89-9.07V7.28c0-1.36-1.05-2.75-2.34-3.18l-5.61-1.87c-.82-.27-2.17-.27-2.99 0Z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m9.75 11.75 1.5 1.5 3.5-3.5"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={variant === 'twotone' ? 0.7 : 1}
    />
  </svg>
);
