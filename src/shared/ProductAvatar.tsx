import React from 'react';
import { isImageUrl } from './format';

interface ProductAvatarProps {
  image: string;
  name: string;
  size?: number;
}

export const ProductAvatar: React.FC<ProductAvatarProps> = ({
  image,
  name,
  size = 56,
}) => {
  if (isImageUrl(image)) {
    return (
      <img
        src={image}
        alt={name}
        style={{
          width: size,
          height: size,
          borderRadius: 14,
          objectFit: 'cover',
          flexShrink: 0,
          border: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
        }}
      />
    );
  }

  return (
    <div
      aria-label={name}
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        backgroundColor: '#f0fdf4',
        border: '1px solid #bbf7d0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.62),
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {image || '🥬'}
    </div>
  );
};
