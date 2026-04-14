import React from "react";

/**
 * Custom Icon component using Material Symbols.
 * Ensure that the Material Symbols link is included in your index.html:
 * <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
 */
const Icon = ({ name, className = "" }) => (
  <span 
    className={`material-symbols-outlined ${className}`} 
    style={{ fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}
  >
    {name}
  </span>
);

export default Icon;
