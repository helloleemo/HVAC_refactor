import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box, Card, CardContent, Typography } from "@mui/material";

type MenuPlaceholderPageProps = {
    title: string;
    path: string;
};

const MenuPlaceholderPage = ({ title, path }: MenuPlaceholderPageProps) => {
    return (
        <SectionLayout>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <TitleText title={title} />
            </Box>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        This page is mapped to an individual route.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Route path: {path}
                    </Typography>
                </CardContent>
            </Card>
        </SectionLayout>
    );
};

export default MenuPlaceholderPage;
