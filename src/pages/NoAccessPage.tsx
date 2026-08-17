import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const NoAccessPage = () => {
    return (
        <Box
            sx={{
                width: "100%",
                height: "100%",
                minHeight: "60vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                textAlign: "center",
            }}
        >
            <Typography variant="h6" sx={{ color: "text.secondary" }}>
                您目前沒有可存取的方案
            </Typography>
            <Typography variant="body2" sx={{ color: "text.disabled" }}>
                請聯絡系統管理員以取得存取權限
            </Typography>
        </Box>
    );
};

export default NoAccessPage;
