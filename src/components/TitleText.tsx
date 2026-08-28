import { Box, Typography } from "@mui/material"

interface TitleTextProps {
    title: string;
    size?: "small" | "medium" | "large";
    sx?: object;
}

const sizeStyles = {
    small: {
        fontSize: "16px",
        height: 14,
    },
    medium: {
        fontSize: "20px",
        height: 18,
    },
    large: {
        fontSize: "24px",
        height: 22,
    },
};

const TitleText = ({
    title,
    size = "medium",
    // sx = {},
}: TitleTextProps) => {
    return (
        <Box sx={{
            display: "flex",
            alignItems: "center",
        }}>
            <Box sx={{
                height: sizeStyles[size].height,
                width: 5,
                marginRight: 1,
                backgroundColor: "semantic.brandAdaptive",
            }} />
            <Typography
                variant="h5"
                component="h1"
                sx={{
                    fontWeight: 600,
                    color: "semantic.brandAdaptive",
                    fontSize: sizeStyles[size].fontSize,
                }}
            >
                {title}
            </Typography>
        </Box>
    )
}

export default TitleText