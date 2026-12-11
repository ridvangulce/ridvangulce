import React from "react";
import { useContent } from "../../lib/i18n";

const Footer = () => {
  const { data, t } = useContent();
  return (
    <footer className="wrap footer">
      <span>
        © {new Date().getFullYear()} {data.resume_name}
      </span>
      <span>{t.footer.privacy}</span>
      <span className="mono">{data.location || "Istanbul"}</span>
    </footer>
  );
};

export default Footer;
