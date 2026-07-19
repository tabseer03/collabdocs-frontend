import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        primary: {
            main: "#2563eb",
        },
        secondary: {
            main: "#7c3aed",
        },
        background: {
            default: "#f5f5f5",
        },
    },

    typography: {
        fontFamily: "Inter, Roboto, sans-serif",
    },

    shape: {
        borderRadius: 10,
    },
});

export default theme;