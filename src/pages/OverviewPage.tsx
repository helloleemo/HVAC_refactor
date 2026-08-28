
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box } from "@mui/material";



const OverviewPage = () => {



  return (
    <SectionLayout>
      <Box sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 1
      }}>
        <TitleText title="Overview" />


      </Box>
    </SectionLayout>
  );
};

export default OverviewPage;
