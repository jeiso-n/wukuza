import React from 'react';

export type ButtonVariant = 'primary' | 'ghost';
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  const variantClass = variant === 'ghost' ? 'kz-btn kz-btn-ghost' : 'kz-btn';
  const sizeClass = size === 'sm' ? 'kz-btn-sm' : '';
  return <button type={props.type ?? 'button'} className={`${variantClass} ${sizeClass} ${className}`} {...props} />;
}

export function IconButton({ className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={props.type ?? 'button'} className={`kz-icon-btn ${className}`} {...props} />;
}
