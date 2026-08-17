import { Box, styled } from "@mui/material";
import type { PropsWithChildren } from "react";

const SectionLayoutRoot = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    borderRadius: 8,
    padding: 24,
    margin: 16,
}));

const SectionLayout = ({ children }: PropsWithChildren) => {
    return (
        <SectionLayoutRoot>
            <Box sx={{
            }}>
                {children}
            </Box>
        </SectionLayoutRoot>
    );
};

export default SectionLayout;