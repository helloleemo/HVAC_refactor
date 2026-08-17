import { menuService } from "@/api/services/menuServiece";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box, Card, CardContent, Grid, Stack, Typography } from "@mui/material";
import { useEffect } from "react";



const OverviewPage = () => {

  // const getMenu = async () => {
  //   try {
  //     const data = await menuService.getList();
  //     console.log("Menu data:", data);

  //   } catch (error) {
  //     console.error("Error fetching menu:", error);
  //   }
  // }

  // useEffect(() => {
  //   getMenu();
  // }, []);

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
