import { Box, styled } from "@mui/material";
import type { PropsWithChildren } from "react";

const SectionLayoutRoot = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    borderRadius: 8,
    padding: 24,
    margin: 16,
    height: "calc(100% - 32px)",
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
}));


const SectionLayout = ({ children }: PropsWithChildren) => {
    return (
        <SectionLayoutRoot>
            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                {children}
            </Box>
        </SectionLayoutRoot>
    );
};

export default SectionLayout;