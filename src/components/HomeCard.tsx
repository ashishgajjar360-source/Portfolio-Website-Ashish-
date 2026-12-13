import React from "react";
import { Link } from "react-router-dom";

export interface HomeCardProps {
  eyebrow?: string;
  title?: string;
  intro?: string[];
  tagline?: string[];
  href?: string;
}

export const HomeCard: React.FC<HomeCardProps> = ({
  eyebrow = "Home",
  title = "Space",
  intro = ["Hello,", "I am Ashish Gajjar,", "& this is my web"],
  tagline = ["Living archive of ideas,", "pursuit of Better Design."],
  href,
}) => {
  return (
    <article className={href === "/work" ? "card card--work" : "card"}>
      {href && (
        <Link
          to={href}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            borderRadius: "inherit",
            textDecoration: "none",
            color: "inherit",
          }}
          aria-label={`Go to ${eyebrow}`}
        />
      )}
      <h4 className="frame__nav">{eyebrow}</h4>
      <p className="card__intro">
        {intro.map((line, index) => (
          <React.Fragment key={index}>
            {line}
            {index < intro.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
      <p className="card__title">{title}</p>
      <p className="card__tagline">
        {tagline.map((line, index) => (
          <React.Fragment key={index}>
            {line}
            {index < tagline.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    </article>
  );
};
