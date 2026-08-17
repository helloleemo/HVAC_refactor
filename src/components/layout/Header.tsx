import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import DateNow from "./DateNow";
import HierarchyOptions from "./HierarchyOptions";
import InformationDialog from "@/components/InformationDialog";
import {
    N36x36Notification,
    N36x36Information,
    N36x36Account,
    N36x36Language,
    N36x36Currency,
} from "@/components/icons";
import useMenuToggle from "@/hooks/useMenuToggle";
import useAuth from "@/hooks/useAuth";
import { currency } from "@/settings/currency";
import { languages } from "@/settings/languages";
import { notifications } from "@/mock/notifications";
import { profile } from "@/settings/profile";
import { useThemeMode } from "@/settings/themeMode";
import SharedIconButton from "../sharedIconButton";
import { useNavigate } from "react-router-dom";
import PATHS from "@/routes/paths";
import { useTranslation } from "react-i18next";

function Header() {
    const { anchorEl, open, handleClick, handleClose, handleOpen } = useMenuToggle();
    const { toggleTheme } = useThemeMode();
    const { logout } = useAuth();
    const navigate = useNavigate();
    const { i18n } = useTranslation();

    const handleLogout = async () => {
        handleClose("user");
        await logout();
        navigate(PATHS.login, { replace: true });
    };

    const handleLanguageChange = (value: string) => {
        i18n.changeLanguage(value);
        localStorage.setItem("language", value);
        handleClose("languages");
    };

    return (
        <>
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    bgcolor: "background.paper",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    zIndex: (theme) => theme.zIndex.drawer + 2,
                    color: "text.primary",
                }}
            >
                <Container maxWidth={false} disableGutters>
                    <Toolbar sx={{ minHeight: 68, px: 2, display: "flex", alignItems: "center" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            <img src="/DeltaLogo.svg" alt="Logo" style={{
                                width: "100px",
                                height: "40px"
                            }} />
                            <Box sx={{
                                width: "1px",
                                height: "30px",
                                mx: 1,
                                backgroundColor: "semantic.borderSubtle"
                            }} />
                            <Typography
                                sx={{
                                    color: "semantic.brandAdaptive",
                                    fontSize: "1.2rem",
                                    fontWeight: 600,
                                    display: { xs: "none", md: "block" }
                                }}
                            >
                                HVAC Platform
                            </Typography>
                        </Box>
                        {/* Hierachy menu */}
                        <HierarchyOptions />

                        <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1 }}>
                            <Typography sx={{
                                color: "text.secondary",

                                display: {
                                    xs: "none",
                                    sm: "none",
                                    md: "none",
                                    lg: "block",
                                    xl: "block",
                                }
                            }}>
                                <DateNow />
                            </Typography>

                            {/* Currency */}
                            <SharedIconButton
                                onClick={(e) => handleClick(e, "currency")}
                                icon={<N36x36Currency width={32} height={32} />}
                                ariaLabel="Open notifications menu"
                                sx={{
                                    p: 0.5,
                                }}
                            />
                            <Menu id="currency-menu" anchorEl={anchorEl} open={open["currency"] ?? false} onClose={() => handleClose("currency")}>
                                {currency.map((item) => (
                                    <MenuItem key={item.label} onClick={() => handleClose("currency")}>
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </Menu>

                            {/*  Language */}
                            <SharedIconButton
                                onClick={(e) => handleClick(e, "languages")}
                                icon={<N36x36Language width={32} height={32} />}
                                ariaLabel="Open languages menu"
                                sx={{
                                    p: 0.5,
                                }}
                            />
                            <Menu id="language-menu" anchorEl={anchorEl} open={open["languages"] ?? false} onClose={() => handleClose("languages")}>
                                {languages.map((item) => (
                                    <MenuItem
                                        key={item.value}
                                        selected={item.value === i18n.language}
                                        onClick={() => handleLanguageChange(item.value)}
                                    >
                                        {item.label}
                                    </MenuItem>
                                ))}
                            </Menu>

                            {/* Notifications */}
                            <SharedIconButton
                                onClick={(e) => handleClick(e, "notifications")}
                                icon={<N36x36Notification width={32} height={32} />}
                                ariaLabel="Open notifications menu"
                                sx={{
                                    p: 0.5,
                                }}
                            />
                            <Menu id="notification-menu" anchorEl={anchorEl} open={open["notifications"] ?? false} onClose={() => handleClose("notifications")}>
                                {notifications.map((item) => (
                                    <MenuItem key={item.label} onClick={() => handleClose("notifications")} sx={{ width: 320 }}>
                                        <Box sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                                            <Typography sx={{ whiteSpace: "normal", overflowWrap: "anywhere", wordBreak: "break-word" }}>
                                                {item.label}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                                {item.value}
                                            </Typography>
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Menu>

                            {/* Help & Support */}
                            <SharedIconButton
                                onClick={(e) => handleClick(e, "helpAndSupport")}
                                icon={<N36x36Information width={32} height={32} />}
                                ariaLabel="Open help & support menu"
                                sx={{ p: 0.5 }}
                            />


                            {/* User */}
                            <SharedIconButton
                                onClick={(e) => handleClick(e, "user")}
                                icon={<N36x36Account width={32} height={32} />}
                                ariaLabel="Open user menu"
                                sx={{ p: 0.5 }}
                            />
                            <Menu id="user-menu" anchorEl={anchorEl} open={open["user"] ?? false} onClose={() => handleClose("user")}>
                                {profile.map((item) => {
                                    const ItemIcon = item.icon;

                                    if (item.value === "theme") {
                                        return (
                                            <MenuItem
                                                key={item.label}
                                                onClick={() => {
                                                    handleClose("user");
                                                    toggleTheme();
                                                }}
                                                sx={{ gap: 1 }}
                                            >
                                                <ItemIcon width={18} height={18} />
                                                {item.label}
                                            </MenuItem>
                                        );
                                    }

                                    if (item.value === "about") {
                                        return (
                                            <MenuItem
                                                key={item.label}
                                                onClick={() => {
                                                    handleClose("user");
                                                    handleOpen("aboutApplication");
                                                }}
                                                sx={{ gap: 1 }}
                                            >
                                                <ItemIcon width={18} height={18} />
                                                {item.label}
                                            </MenuItem>
                                        );
                                    }

                                    if (item.value === "logout") {
                                        return (
                                            <MenuItem key={item.label} onClick={handleLogout} sx={{ gap: 1 }}>
                                                <ItemIcon width={18} height={18} />
                                                {item.label}
                                            </MenuItem>
                                        );
                                    }

                                    return (
                                        <MenuItem key={item.label} onClick={() => handleClose("user")} sx={{ gap: 1 }}>
                                            <ItemIcon width={18} height={18} />
                                            {item.label}
                                        </MenuItem>
                                    );
                                })}
                            </Menu>
                        </Box>
                    </Toolbar>
                </Container>
                <Box
                    component="img"
                    src="/progressionBar.svg"
                    alt="Header Background"
                    sx={{
                        display: "block",
                        width: "100%",
                        height: "5px",
                        objectFit: "cover",
                    }}
                />
            </AppBar>

            {/* Dialogs */}
            {/* help and  support */}
            <InformationDialog
                open={open["helpAndSupport"] ?? false}
                onClose={() => handleClose("helpAndSupport")}
                title="Help & Support"
                contentText="Please visit the user manual or contact the system administrator for support and guidance."
                buttonText="Close"
            />

            {/* About Application */}
            <InformationDialog
                open={open["aboutApplication"] ?? false}
                onClose={() => handleClose("aboutApplication")}
                title="About Application"
                contentText="This application is designed for HVAC monitoring, equipment diagnostics, and energy operations analysis."
                buttonText="Close"
            />
        </>
    );
}

export default Header;
