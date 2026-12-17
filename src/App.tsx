import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Index from "./index";
import { theme } from "./theme";

const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <Index />
  </ThemeProvider>
);

export default App;
