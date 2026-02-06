import React, { useState, useRef, useEffect } from 'react';
import styles from './Dropdown.module.css';

interface DropdownProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
  isOpen?: boolean;
  onClose?: () => void; // Optional callback when closed externally or via click outside
  isDarkMode?: boolean;
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  content,
  align = 'right',
  className = '',
  isOpen: controlledIsOpen,
  onClose,
  isDarkMode
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isControlled = controlledIsOpen !== undefined;
  const show = isControlled ? controlledIsOpen : internalIsOpen;

  const toggle = () => {
    if (isControlled) {
      if (show && onClose) onClose();
      // If controlled, parent handles "open" usually, but for a toggle trigger we might need an onOpen callback. 
      // For this simple refactor, we assume the parent handles the click on the trigger if it's controlled, 
      // OR we just assume this component manages the click on the trigger container.
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        if (isControlled && onClose) {
          onClose();
        } else if (!isControlled) {
          setInternalIsOpen(false);
        }
      }
    };

    if (show) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [show, isControlled, onClose]);

  return (
    <div className={`${styles.container} ${className}`} ref={containerRef}>
      <div className={styles.trigger} onClick={toggle}>
        {trigger}
      </div>
      {show && (
        <div className={`${styles.menu} ${align === 'left' ? styles.alignLeft : ''} ${isDarkMode ? styles.dark : ''}`}>
          {content}
        </div>
      )}
    </div>
  );
};
