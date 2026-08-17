import { CssBaseline, ThemeProvider } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import type { PaletteMode } from "@mui/material";
import { RouterProvider } from "react-router-dom";
import { lightTheme, darkTheme } from "./settings/theme";
import { ThemeModeProvider } from "./settings/themeMode";
import { AuthProvider } from "./contexts/AuthContext";
import { router } from "./routes/routes";

function App() {
  const [mode, setMode] = useState<PaletteMode>("light");

  useEffect(() => {
    const storedMode = localStorage.getItem("hvac-theme-mode") as PaletteMode | null;
    if (storedMode === "light" || storedMode === "dark") {
      setMode(storedMode);
      return;
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setMode(prefersDark ? "dark" : "light");
  }, []);

  useEffect(() => {
    localStorage.setItem("hvac-theme-mode", mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  const theme = useMemo(() => (mode === "dark" ? darkTheme : lightTheme), [mode]);

  return (
    <ThemeModeProvider mode={mode} setMode={setMode} toggleTheme={toggleTheme}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ThemeProvider>
    </ThemeModeProvider>
  );
}

export default App;
