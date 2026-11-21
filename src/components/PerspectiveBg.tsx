import React from "react";

export const PerspectiveBg: React.FC = () => {
  return (
    <div className="perspective-bg" aria-hidden="true">
      <div className="perspective-grid--top"></div>
      <div className="perspective-grid--bottom"></div>
    </div>
  );
};
