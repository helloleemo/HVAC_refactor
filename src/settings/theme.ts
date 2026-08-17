import { createTheme, type ThemeOptions } from "@mui/material/styles";

const stateTokens = {
    light: {
        hover: "rgba(220, 220, 220, 0.5)",
        selected: "#F0FAFE",
        selectedText: "#0087DC",
        disabledText: "#CCCCCC",
        disabledBg: "#EFEEEE",
        border: "#EFEEEE",
        gridBackground: "#FFFFFF",
        dialogPaper: "#FFFFFF",
        dialogBackdrop: "rgba(249, 249, 249, 0.5)",
    },
    dark: {
        hover: "rgba(102, 102, 102, 0.5)",
        selected: "#0087DC",
        selectedText: "#FFFFFF",
        disabledText: "#666666",
        disabledBg: "#515151",
        border: "#515151",
        gridBackground: "#262626",
        dialogPaper: "#262626",
        dialogBackdrop: "rgba(51, 51, 51, 0.5)",
    },
} as const;

const semanticPaletteTokens = {
    light: {
        borderSubtle: "#EFEEEE",
        surfaceSubtle: "#F9F9F9",
        headerSubtle: "#F5F5F5",
        textMuted: "#CCCCCC",
        brandAdaptive: "#0087DC",
        errorAdaptive: "#EA6259",
    },
    dark: {
        borderSubtle: "#515151",
        surfaceSubtle: "#333333",
        headerSubtle: "#454545",
        textMuted: "#515151",
        brandAdaptive: "#FFFFFF",
        errorAdaptive: "#FF8A80",
    },
} as const;

const getComponentOverrides = (mode: "light" | "dark"): ThemeOptions["components"] => {
    const token = stateTokens[mode];

    return {
        MuiDataGrid: {
            styleOverrides: {
                root: {
                    border: "none",
                    boxShadow: "none",
                    backgroundColor: token.gridBackground,
                    "--DataGrid-rowBorderColor": token.border,
                    "& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeaders .MuiDataGrid-scrollbarFiller": {
                        backgroundColor: `${semanticPaletteTokens[mode].headerSubtle} !important`,
                        borderBottomColor: token.border,
                    },
                    "& .MuiDataGrid-main, & .MuiDataGrid-mainContent, & .MuiDataGrid-virtualScroller, & .MuiDataGrid-virtualScrollerContent, & .MuiDataGrid-virtualScrollerRenderZone, & .MuiDataGrid-row, & .MuiDataGrid-contentFiller, & .MuiDataGrid-filler, & .MuiDataGrid-filler--pinnedLeft, & .MuiDataGrid-filler--pinnedRight, & .MuiDataGrid-overlayWrapper, & .MuiDataGrid-overlayWrapperInner, & .MuiDataGrid-noRowsOverlay, & .MuiDataGrid-footerContainer": {
                        backgroundColor: token.gridBackground,
                    },
                    "& .MuiDataGrid-cell": {
                        backgroundColor: token.gridBackground,
                        borderBottomColor: token.border,
                        fontSize: 14,
                    },
                    "& .MuiDataGrid-row:hover": {
                        backgroundColor: token.hover,
                    },
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: token.dialogPaper,
                    border: `1px solid ${token.border}`,
                },
            },
        },
    };
};

const commonTheme: ThemeOptions = {
    typography: {
        fontFamily: '"Noto Sans SC", "Noto Sans TC", "Inter", "Helvetica", "Arial", sans-serif',
        h1: { fontSize: "2rem", fontWeight: 700 },
        h4: { fontSize: "1.5rem", fontWeight: 600 },
        h6: { fontWeight: 600 },
    },
};

const lightTheme = createTheme({
    ...commonTheme,
    components: getComponentOverrides("light"),
    palette: {
        mode: "light",
        primary: { main: "#0087DC", light: "#53BDFF", dark: "#005995" },
        secondary: { main: "#64D7D7", light: "#A5E2FA", dark: "#4C96C7" },
        success: { main: "#0D964D" },
        warning: { main: "#F0C020" },
        error: { main: "#EA6259" },
        info: { main: "#00BEA5" },
        background: { default: "#EEF2F6", paper: "#FFFFFF" },
        text: { primary: "#262626", secondary: "#979797" },
        divider: "#EFEEEE",
        action: {
            active: "#262626",
            hover: "rgba(220, 220, 220, 0.5)",
            selected: "#F0FAFE",
            disabled: "#CCCCCC",
            disabledBackground: "#EFEEEE",
        },
        semantic: semanticPaletteTokens.light,
    },
});

const darkTheme = createTheme({
    ...commonTheme,
    components: getComponentOverrides("dark"),
    palette: {
        mode: "dark",
        primary: { main: "#0087DC", light: "#53BDFF", dark: "#005995" },
        secondary: { main: "#64D7D7", light: "#A5E2FA", dark: "#4C96C7" },
        success: { main: "#0D964D" },
        warning: { main: "#F0C020" },
        error: { main: "#EA6259" },
        info: { main: "#00BEA5" },
        background: { default: "#000000", paper: "#262626" },
        text: { primary: "#FFFFFF", secondary: "#979797" },
        divider: "#3a3a3a",
        action: {
            active: "#FFFFFF",
            hover: "rgba(102, 102, 102, 0.5)",
            selected: "#0087DC",
            disabled: "#666666",
            disabledBackground: "#515151",
        },
        semantic: semanticPaletteTokens.dark,
    },
});

export { lightTheme, darkTheme };
