import "../styles/globals.css";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { useLocalePreference } from "../lib/i18n";

const App = ({ Component, pageProps }) => {
  useLocalePreference();
  return (
    <ThemeProvider>
      <Component {...pageProps} />
      {/* Cookieless, anonymous visit counts. Only reports once deployed on Vercel. */}
      <Analytics />
    </ThemeProvider>
  );
};

export default App;
