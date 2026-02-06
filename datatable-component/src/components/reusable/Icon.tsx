import React, { type CSSProperties, type ReactNode, isValidElement } from 'react';
import styles from './Icon.module.css';

interface IconProps {
  /**
   * Source URL for an image icon.
   * If provided, renders an <img> tag.
   */
  src?: string;
  
  /**
   * React Component (e.g., Lucide Icon) or Element to render.
   * If `src` is provided, this is ignored.
   */
  icon?: React.ElementType | ReactNode;
  
  /**
   * Alt text for image icons.
   */
  alt?: string;
  
  /**
   * Size of the icon (width and height).
   * Can be number (px) or string (e.g., "1.5rem").
   * Default: 24
   */
  size?: number | string;
  
  className?: string;
  style?: CSSProperties;
  onClick?: (e: React.MouseEvent) => void;
}

export function Icon({
  src,
  icon,
  alt = 'icon',
  size = 24,
  className = '',
  style,
  onClick,
}: IconProps) {
  
  const containerStyle: CSSProperties = {
    width: size,
    height: size,
    fontSize: typeof size === 'number' ? size : undefined, // For font-icon based libraries
    ...style,
  };

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick(e);
    }
  };

  const renderContent = () => {
    if (src) {
      return (
        <img 
          src={src} 
          alt={alt} 
          className={styles.image}
        />
      );
    }

    if (isValidElement(icon)) {
      // If it's already an element (<FaUser />), clone it to ensure it might inherit props if strictly needed,
      // but usually just rendering it is enough if we control container size.
      // We can cast to any to avoid strict cloneElement type issues if the element type isn't generic enough,
      // but simple return is safer for arbitrary nodes.
      return icon;
    }

    if (icon) {
      // If it's a component function (FaUser), render it.
      const IconComp = icon as React.ElementType;
      return <IconComp size="100%" />; // Try to pass size if it accepts it, or just let CSS handle it.
    }

    return null;
  };

  return (
    <div 
      className={`${styles.container} ${className} ${onClick ? styles.clickable : ''}`} 
      style={containerStyle}
      onClick={handleClick}
    >
      {renderContent()}
    </div>
  );
}
