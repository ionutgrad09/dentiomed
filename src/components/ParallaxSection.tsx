import React, { useState, useEffect, useRef } from 'react';
import { Box } from '@mui/material';

interface ParallaxSectionProps {
  imageUrl: string;
  height?: string;
  children?: React.ReactNode;
}

const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  imageUrl,
  height = '400px',
  children
}) => {
  const [offset, setOffset] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const scrolled = window.pageYOffset;
        const rate = scrolled * 0.5;
        setOffset(rate);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <Box
      ref={sectionRef}
      sx={{
        position: 'relative',
        height: height,
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          transform: `translateY(${offset * 0.5}px)`,
          willChange: 'transform',
        }}
      />
      {children && (
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            height: '100%',
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  );
};

export default ParallaxSection;
