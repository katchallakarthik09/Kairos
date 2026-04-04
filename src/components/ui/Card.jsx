import React from 'react';
import { motion } from 'framer-motion';
import { cn } from './Button';

export const Card = ({ className, children, glow = false, interactive = false, ...props }) => {
  const Wrapper = interactive ? motion.div : 'div';
  const interactionProps = interactive ? {
    whileHover: { y: -5, transition: { duration: 0.2 } },
  } : {};

  return (
    <Wrapper
      className={cn(
        "glass-card p-6 relative overflow-hidden group",
        glow && "hover:border-accent/40 transition-colors duration-300",
        className
      )}
      {...interactionProps}
      {...props}
    >
      {glow && (
        <div className="absolute -inset-0.5 bg-gradient-to-br from-accent/0 to-accent/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-xl rounded-2xl" />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </Wrapper>
  );
};
