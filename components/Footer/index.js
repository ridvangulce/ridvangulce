import React from "react";
import data from "../../data/portfolio.json";

const Footer = () => {
  return (
    <footer className="wrap footer">
      <span>
        © {new Date().getFullYear()} {data.resume_name}
      </span>
      <span>No cookies. This site only counts anonymous visits.</span>
      <span className="mono">{data.location || "Istanbul"}</span>
    </footer>
  );
};

export default Footer;
