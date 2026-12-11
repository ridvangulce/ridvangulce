import "../styles/globals.css";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";

const App = ({ Component, pageProps }) => {
  return (
    <ThemeProvider>
      <Component {...pageProps} />
      {/* Cookieless, anonymous visit counts. Only reports once deployed on Vercel. */}
      <Analytics />
    </ThemeProvider>
  );
};

export default App;
