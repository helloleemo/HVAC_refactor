import { menuService } from "@/api/services/menuServiece";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box, Card, CardContent, Grid, Stack, Typography } from "@mui/material";
import { useEffect } from "react";



const OverviewPage = () => {



  return (
    <SectionLayout>
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 1
      }}>
        <TitleText title="Overview111" />


      </Box>
    </SectionLayout>
  );
};

export default OverviewPage;
