import {
    alpha,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Typography,
    useTheme,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { N36x36Account, N36x36Password } from "../../components/icons";
import type { LoginRequest } from "@/api/types/auth";
import { authService } from "@/api/services/authService";
import useAuth from "@/hooks/useAuth";
import PATHS from "@/routes/paths";


const Tabs = ["Account", "Enterprise AD"];


export const LoginPage = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { login: setSession } = useAuth();
    const [loginTab, setLoginTab] = useState("account");
    const [showPassword, setShowPassword] = useState(false);
    const [credentials, setCredentials] = useState<LoginRequest>();
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [rememberMe, setRememberMe] = useState(true);



    const handleSubmit = () => {
        if (!credentials?.username || !credentials?.password) {
            setError("Please enter your username and password.");
            return;
        }
        login(credentials);
    };

    const login = async (credentials: LoginRequest) => {
        setIsSubmitting(true);
        setError(null);
        try {
            const data = await authService.login(credentials);
            setSession(data);
            navigate(PATHS.root, { replace: true });
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Login failed. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }



    return (
        <Box
            sx={{
                position: "relative",
                width: "100vw",
                height: "100vh",
                overflow: "hidden",
                background: "linear-gradient(120deg, rgba(10, 42, 67, 0.88), rgba(4, 20, 36, 0.96))",
            }}
        >
            <img
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.45,
                    filter: "brightness(0.7) saturate(0.8)",
                }}
                src="./187c80b0-ed97-4de7-8d70-bb7dcaf3b1a3.png"
                alt="bg"
            />

            <Box
                sx={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    justifyContent: { xs: "center", lg: "space-between" },
                    alignItems: "center",
                    px: { xs: 2, sm: 4, lg: 10 },
                    gap: { xs: 0, lg: 4 },
                }}
            >
                <Box
                    sx={{
                        flex: 1,
                        display: { xs: "none", lg: "block" },
                        pl: { lg: 4 },
                    }}
                >
                    <Typography
                        sx={{
                            color: "#fff",
                            fontSize: "3.4rem",
                            fontWeight: 700,
                            lineHeight: 1.15,
                            textShadow: "0 10px 30px rgba(0,0,0,0.35)",
                        }}
                    >
                        Welcome to HVAC Energy
                        <br />
                        Management System
                    </Typography>
                </Box>

                <Box
                    sx={{
                        width: "100%",
                        display: "flex",
                        justifyContent: { xs: "center", lg: "flex-end" },
                        alignItems: "center",
                    }}
                >
                    <Stack
                        boxShadow={8}
                        sx={{
                            width: "500px",
                            minHeight: "550px",
                            borderRadius: "16px",
                            p: { xs: 2.5, sm: 3.5 },
                            background: "rgba(15, 23, 42, 0.72)",
                            border: `1px solid ${alpha(theme.palette.common.white, 0.3)}`,
                            boxShadow: "0 24px 60px rgba(2, 6, 23, 0.65)",
                            backdropFilter: "blur(16px)",
                            WebkitBackdropFilter: "blur(16px)",
                            zIndex: 1,
                        }}
                    >
                        <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}>
                            <img src="./DeltaLogo.svg" alt="logo" style={{ width: "110px", marginBottom: "18px" }} />
                            <Typography
                                variant="h5"
                                sx={{
                                    mb: 2,
                                    fontWeight: 700,
                                    color: theme.palette.common.white,
                                    textAlign: "center",
                                }}
                            >
                                Login
                            </Typography>

                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 1,
                                    borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.14)}`,
                                    width: "100%",
                                    mb: 2,
                                }}
                            >{
                                    Tabs.map((tab) => (
                                        <Button
                                            key={tab}
                                            onClick={() => setLoginTab(tab.toLowerCase())}
                                            sx={{
                                                flex: 1,
                                                minWidth: 0,
                                                pb: 1.25,
                                                borderBottom: loginTab === tab.toLowerCase() ? "2px solid" : "none",
                                                borderColor: "primary.main",
                                                color: loginTab === tab.toLowerCase() ? "primary.main" : "text.secondary",
                                                fontWeight: loginTab === tab.toLowerCase() ? 700 : 500,
                                                textTransform: "none",
                                            }}
                                        >
                                            {tab}
                                        </Button>
                                    ))
                                }
                            </Box>

                            {loginTab === "account" ? (
                                <Stack spacing={2.5} sx={{ mt: 1, width: "100%" }}>
                                    <TextField

                                        fullWidth
                                        value={credentials?.username || ""}
                                        onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value } as LoginRequest))}
                                        placeholder="Email"
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                backgroundColor: "transparent",
                                                color: theme.palette.common.white,
                                                "& fieldset": {
                                                    borderColor: theme.palette.text.secondary,
                                                    borderWidth: "1.5px",
                                                },
                                                "&:hover fieldset": {
                                                    borderColor: theme.palette.grey[100],
                                                },
                                                "&.Mui-focused fieldset": {
                                                    borderColor: theme.palette.primary.light,
                                                },
                                            },
                                            "& .MuiInputLabel-root": {
                                                color: "rgba(255,255,255,0.8)",
                                            },
                                            "& .MuiInputBase-input": {
                                                color: theme.palette.common.white,
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                                caretColor: theme.palette.common.white,
                                                transition: "background-color 9999s ease-in-out 0s",
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill:hover": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill:focus": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                            },
                                        }}
                                        slotProps={{
                                            input: {
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <N36x36Account
                                                            width={32}
                                                            height={32}
                                                            forceMode="dark"
                                                        />
                                                    </InputAdornment>
                                                ),
                                            },
                                        }}
                                    />

                                    <TextField
                                        fullWidth
                                        type={showPassword ? "text" : "password"}
                                        value={credentials?.password || ""}
                                        onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value } as LoginRequest))}
                                        placeholder="Password"
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                backgroundColor: "transparent",
                                                color: theme.palette.common.white,
                                                "& fieldset": {
                                                    borderColor: theme.palette.text.secondary,
                                                    borderWidth: "1.5px",
                                                },
                                                "&:hover fieldset": {
                                                    borderColor: theme.palette.grey[100],
                                                },
                                                "&.Mui-focused fieldset": {
                                                    borderColor: theme.palette.primary.light,
                                                },
                                            },
                                            "& .MuiInputLabel-root": {
                                                color: "rgba(255,255,255,0.8)",
                                            },
                                            "& .MuiInputBase-input": {
                                                color: theme.palette.common.white,
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                                caretColor: theme.palette.common.white,
                                                transition: "background-color 9999s ease-in-out 0s",
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill:hover": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                            },
                                            "& .MuiInputBase-input:-webkit-autofill:focus": {
                                                WebkitBoxShadow: "0 0 0 100px transparent inset",
                                                WebkitTextFillColor: theme.palette.common.white,
                                            },
                                        }}
                                        slotProps={{
                                            input: {
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <N36x36Password
                                                            width={32}
                                                            height={32}
                                                            forceMode="dark"
                                                        />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            aria-label="toggle password visibility"
                                                            onClick={() => setShowPassword((prev) => !prev)}
                                                            sx={{
                                                                color: theme.palette.grey[600],
                                                            }}
                                                        >
                                                            {showPassword ? <Visibility /> : <VisibilityOff />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            },
                                        }}
                                    />

                                    {error && (
                                        <Typography
                                            sx={{
                                                color: theme.palette.error.light,
                                                fontSize: "0.875rem",
                                            }}
                                        >
                                            {error}
                                        </Typography>
                                    )}

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        sx={{
                                            py: 1.4,
                                            fontWeight: 700,
                                            textTransform: "none",
                                            boxShadow: "none",
                                        }}
                                    >
                                        Account Login
                                    </Button>

                                    <FormControlLabel
                                        sx={{
                                            m: 0,
                                            color: "rgba(255,255,255,0.8)",
                                            "& .MuiCheckbox-root": {
                                                color: "rgba(255,255,255,0.7)",
                                            },
                                        }}
                                        control={
                                            <Checkbox
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                sx={{
                                                    color: "rgba(255,255,255,0.7)",
                                                    "&.Mui-checked": {
                                                        color: "primary.main",
                                                    },
                                                }}
                                            />
                                        }
                                        label="Agree to Terms of Use & Privacy Policy"
                                    />
                                </Stack>
                            ) : (
                                <Stack spacing={2.5} sx={{ mt: 1, width: "100%" }}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={handleSubmit}
                                        sx={{
                                            py: 1.5,
                                            fontWeight: 700,
                                            textTransform: "none",
                                            // background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                                            boxShadow: "none",
                                        }}
                                    >
                                        Enterprise Login
                                    </Button>
                                    <FormControlLabel
                                        sx={{
                                            m: 0,
                                            color: "rgba(255,255,255,0.8)",
                                            "& .MuiCheckbox-root": {
                                                color: "rgba(255,255,255,0.7)",
                                            },
                                        }}
                                        control={
                                            <Checkbox
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                sx={{
                                                    color: "rgba(255,255,255,0.7)",
                                                    "&.Mui-checked": {
                                                        color: "primary.main",
                                                    },
                                                }}
                                            />
                                        }
                                        label="Agree to Terms of Use & Privacy Policy"
                                    />
                                </Stack>
                            )}
                        </Box>
                    </Stack>
                </Box>
            </Box >
        </Box >
    );
};

