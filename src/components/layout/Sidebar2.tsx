import { useEffect, useState } from "react";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import {
    Box,
    Collapse,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { menuService } from "@/api/services/menuServiece";
import type { MenuList } from "@/api/types";
import { sidebarMenuMock } from "../../mock/sidebar";
import SidebarMenuIcon from "./SidebarMenuIcon";

const FIRST_COLLAPSED_WIDTH = 76;
const FIRST_EXPANDED_WIDTH = 250;
const SECOND_WIDTH = 250;
const HEADER_HEIGHT = 70;

const toCamelCase = (value: string): string =>
    value.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());

const sortMenus = (menus: MenuList[]): MenuList[] => {
    return [...menus]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((menu) => ({
            ...menu,
            children: sortMenus(menu.children ?? []),
        }));
};

const joinRoute = (parentRoute?: string, childRoute?: string) => {
    if (!parentRoute && !childRoute) return "";

    const parent = (parentRoute ?? "").replace(/^\/+|\/+$/g, "");
    const child = (childRoute ?? "").replace(/^\/+|\/+$/g, "");

    if (!parent) return child ? `/${child}` : "";
    if (!child) return `/${parent}`;

    return `/${parent}/${child}`;
};

const getFirstLeafRoute = (menu: MenuList, parentRoute?: string): string => {
    const currentRoute = joinRoute(parentRoute, menu.route);

    if (!menu.children?.length) {
        return currentRoute;
    }

    return getFirstLeafRoute(menu.children[0], currentRoute);
};

const Sidebar2 = () => {
    const navigate = useNavigate();
    const { orgId } = useParams<{ orgId?: string }>();
    const { t } = useTranslation("sidebar");

    // Keep the currently selected 方案 (org/scheme) id in the URL when
    // navigating between sidebar items, e.g. /:orgId/basic-settings/...
    const withOrgScope = (route: string) => (orgId ? `/${orgId}${route}` : route);

    const translateMenuLabel = (menu: MenuList, topLevelRoute: string): string => {
        const ns = toCamelCase(topLevelRoute);
        const key = toCamelCase(menu.route);
        return t(`${ns}.${key}`, { defaultValue: menu.displayName });
    };

    const [menus, setMenus] = useState<MenuList[]>([]);
    const [activeFirstLevelKey, setActiveFirstLevelKey] = useState<string | null>(null);
    const [activeFirstLevelItem, setActiveFirstLevelItem] = useState<MenuList | null>(null);
    const [activeSecondLevelKey, setActiveSecondLevelKey] = useState<string | null>(null);
    const [activeThirdLevelKey, setActiveThirdLevelKey] = useState<string | null>(null);
    const [openSecondGroups, setOpenSecondGroups] = useState<Record<string, boolean>>({});
    const [isFirstLevelHovered, setIsFirstLevelHovered] = useState(false);
    const [isSecondLevelCollapsed, setIsSecondLevelCollapsed] = useState(false);

    useEffect(() => {
        const loadMenus = async () => {
            try {
                const data = await menuService.getList();
                const sortedMenus = sortMenus(data ?? []);
                const fallbackMenus = sortMenus(sidebarMenuMock);
                const nextMenus = sortedMenus.length ? sortedMenus : fallbackMenus;

                setMenus(nextMenus);

                const firstMenu = nextMenus[0] ?? null;
                const firstSecondMenu = firstMenu?.children?.[0] ?? null;
                const firstThirdMenu = firstSecondMenu?.children?.[0] ?? null;

                setActiveFirstLevelKey(firstMenu?.id ?? null);
                setActiveFirstLevelItem(firstMenu);
                setActiveSecondLevelKey(firstSecondMenu?.id ?? null);
                setActiveThirdLevelKey(firstThirdMenu?.id ?? null);
                setOpenSecondGroups(firstSecondMenu?.children?.length ? { [firstSecondMenu.id]: true } : {});

            } catch {
                const fallbackMenus = sortMenus(sidebarMenuMock);
                setMenus(fallbackMenus);

                const firstMenu = fallbackMenus[0] ?? null;
                const firstSecondMenu = firstMenu?.children?.[0] ?? null;
                const firstThirdMenu = firstSecondMenu?.children?.[0] ?? null;

                setActiveFirstLevelKey(firstMenu?.id ?? null);
                setActiveFirstLevelItem(firstMenu);
                setActiveSecondLevelKey(firstSecondMenu?.id ?? null);
                setActiveThirdLevelKey(firstThirdMenu?.id ?? null);
                setOpenSecondGroups(firstSecondMenu?.children?.length ? { [firstSecondMenu.id]: true } : {});
            }
        };

        loadMenus();
    }, []);

    const secondMenus = activeFirstLevelItem?.children ?? [];
    const activeFirstLevelLabel = activeFirstLevelItem?.displayName ?? "";
    const hasSecondLevelMenu = Boolean(activeFirstLevelItem?.children?.length);
    const firstDrawerWidth = isFirstLevelHovered ? FIRST_EXPANDED_WIDTH : FIRST_COLLAPSED_WIDTH;
    const secondDrawerWidth = hasSecondLevelMenu && !isSecondLevelCollapsed ? SECOND_WIDTH : 0;
    const secondDrawerLeft = FIRST_COLLAPSED_WIDTH;
    const firstDrawerRightEdge = firstDrawerWidth;
    const secondDrawerRightEdge = secondDrawerLeft + secondDrawerWidth;
    const toggleButtonLeft = Math.max(firstDrawerRightEdge, secondDrawerRightEdge) - 20;
    const sidebarOccupiedWidth = FIRST_COLLAPSED_WIDTH + secondDrawerWidth;

    const handleFirstLevelClick = (activeItem: MenuList) => {
        // console.log("Clicked first level menu:", activeItem);
        const firstSecondMenu = activeItem.children?.[0] ?? null;
        const firstThirdMenu = firstSecondMenu?.children?.[0] ?? null;

        setActiveFirstLevelKey(activeItem.id);
        setActiveFirstLevelItem(activeItem);
        setActiveSecondLevelKey(firstSecondMenu?.id ?? null);
        setActiveThirdLevelKey(firstThirdMenu?.id ?? null);
        setIsSecondLevelCollapsed(false);
        setIsFirstLevelHovered(false);
        setOpenSecondGroups(firstSecondMenu?.children?.length ? { [firstSecondMenu.id]: true } : {});

        if (firstSecondMenu) {
            const targetRoute = getFirstLeafRoute(firstSecondMenu, activeItem.route);
            if (targetRoute) {
                navigate(withOrgScope(targetRoute));
            }
        }
    };

    const handleSecondGroupToggle = (key: string) => {
        setOpenSecondGroups((prev) => ({
            ...prev,
            [key]: !(prev[key] ?? false),
        }));
    };

    const handleSecondLevelClick = (parentMenu: MenuList, menu: MenuList) => {
        console.log("Clicked second level menu:", menu);
        setActiveSecondLevelKey(menu.id);
        setActiveThirdLevelKey(null);
        const targetRoute = joinRoute(parentMenu.route, menu.route);
        if (targetRoute) navigate(withOrgScope(targetRoute));
    };

    const handleThirdLevelClick = (firstLevelMenu: MenuList, menu: MenuList, child: MenuList) => {
        setActiveSecondLevelKey(menu.id);
        setActiveThirdLevelKey(child.id);
        const secondLevelRoute = joinRoute(firstLevelMenu.route, menu.route);
        const targetRoute = joinRoute(secondLevelRoute, child.route);
        if (targetRoute) navigate(withOrgScope(targetRoute));
    };

    const handleSecondLevelCollapseToggle = () => {
        setIsSecondLevelCollapsed((prev) => !prev);
    };

    return (
        <Box
            sx={{
                display: "flex",
                height: "100%",
                overflow: "hidden",
                width: sidebarOccupiedWidth,
                minWidth: sidebarOccupiedWidth,
                flexShrink: 0,
                position: "relative",
                transition: "width 180ms ease",
            }}
        >
            <Box
                sx={{
                    position: "relative",
                    minWidth: firstDrawerWidth,
                    flexShrink: 0,
                    transition: "width 180ms ease",
                }}
            >
                {/* First Level Drawer */}
                <Drawer
                    variant="permanent"
                    sx={{
                        minWidth: firstDrawerWidth,
                        flexShrink: 0,
                        scrollbarWidth: "none",
                        "& .MuiDrawer-paper": {
                            minWidth: firstDrawerWidth,
                            height: `calc(100vh - ${HEADER_HEIGHT}px)`,
                            boxSizing: "border-box",
                            borderRight: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.paper",
                            p: 1,
                            top: `${HEADER_HEIGHT}px`,
                            position: "fixed",
                            transition: "width 180ms ease",
                            zIndex: 2,
                            overflow: "hidden",
                            scrollbarWidth: "none",
                        },
                    }}
                >
                    <List sx={{ p: 0 }}>
                        {menus.map((item) => (
                            <ListItemButton
                                onMouseEnter={() => setIsFirstLevelHovered(true)}
                                onMouseLeave={() => setIsFirstLevelHovered(false)}
                                key={item.id}
                                selected={item.id === activeFirstLevelKey}
                                onClick={() => handleFirstLevelClick(item)}
                                sx={{
                                    borderRadius: 1,
                                    mb: 0.5,
                                    justifyContent: isFirstLevelHovered ? "flex-start" : "center",
                                    minHeight: 48,
                                    overflow: "hidden",
                                    transition: "justify-content 180ms ease",
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        minWidth: isFirstLevelHovered ? 36 : 0,
                                        mr: isFirstLevelHovered ? 1 : 0,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        transition: "all 180ms ease",
                                    }}
                                >
                                    <SidebarMenuIcon menu={item} level={1} selected={item.id === activeFirstLevelKey} />
                                </ListItemIcon>
                                <ListItemText
                                    sx={{
                                        flex: 1,
                                        minWidth: 0,
                                        opacity: isFirstLevelHovered ? 1 : 0,
                                        width: isFirstLevelHovered ? "auto" : 0,
                                        maxWidth: isFirstLevelHovered ? "none" : 0,
                                        overflow: "hidden",
                                        whiteSpace: isFirstLevelHovered ? "normal" : "nowrap",
                                        transition: "opacity 180ms ease, width 180ms ease, max-width 180ms ease",
                                    }}
                                    primary={<Typography sx={{ fontSize: 14, lineHeight: 1.25 }}>{translateMenuLabel(item, item.route)}</Typography>}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                </Drawer>
            </Box>

            {/* Second Level Drawer */}

            {hasSecondLevelMenu ? (
                <>
                    <Drawer
                        variant="permanent"
                        sx={{
                            width: secondDrawerWidth,
                            flexShrink: 0,
                            transition: "width 180ms ease",
                            "& .MuiDrawer-paper": {
                                width: secondDrawerWidth,
                                height: `calc(100vh - ${HEADER_HEIGHT}px)`,
                                boxSizing: "border-box",
                                borderRight: "1px solid",
                                borderColor: "divider",
                                bgcolor: "background.paper",
                                p: 0,
                                top: `${HEADER_HEIGHT}px`,
                                left: secondDrawerLeft,
                                position: "fixed",
                                transition: "width 180ms ease",
                                overflowX: "hidden",
                                overflowY: "hidden",
                                zIndex: 1,
                            },
                        }}
                    >
                        <Box sx={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            position: "relative",
                            overflowX: "hidden",
                        }}>
                            <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
                                <Typography sx={{ fontSize: 15, fontWeight: 700 }}>
                                    {activeFirstLevelItem ? translateMenuLabel(activeFirstLevelItem, activeFirstLevelItem.route) : activeFirstLevelLabel}
                                </Typography>
                            </Box>

                            <Box sx={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
                                <List disablePadding sx={{ pt: 1 }}>
                                    {secondMenus.map((menu) => {
                                        const hasChildren = Boolean(menu.children?.length);
                                        const isGroupOpen = openSecondGroups[menu.id] ?? false;

                                        if (!hasChildren) {
                                            return (
                                                <ListItemButton
                                                    key={menu.id}
                                                    selected={menu.id === activeSecondLevelKey}
                                                    onClick={() => activeFirstLevelItem && handleSecondLevelClick(activeFirstLevelItem, menu)}
                                                    sx={{ mb: 0.5 }}
                                                >
                                                    <ListItemIcon sx={{ minWidth: 32, color: "text.secondary" }}>
                                                        <SidebarMenuIcon menu={menu} level={2} selected={menu.id === activeSecondLevelKey} />
                                                    </ListItemIcon>
                                                    <ListItemText primary={<Typography sx={{ fontSize: 14 }}>{activeFirstLevelItem ? translateMenuLabel(menu, activeFirstLevelItem.route) : menu.displayName}</Typography>} />
                                                </ListItemButton>
                                            );
                                        }

                                        return (
                                            <Box
                                                key={menu.id}
                                            >
                                                <ListItemButton
                                                    selected={menu.id === activeSecondLevelKey}
                                                    onClick={() => handleSecondGroupToggle(menu.id)}
                                                    sx={{ mb: 0.5 }}
                                                >
                                                    <ListItemIcon sx={{ width: 16, color: "text.secondary" }}>
                                                        <SidebarMenuIcon menu={menu} level={2} selected={menu.id === activeSecondLevelKey} />
                                                    </ListItemIcon>
                                                    <ListItemText primary={<Typography sx={{ fontSize: 14 }}>{activeFirstLevelItem ? translateMenuLabel(menu, activeFirstLevelItem.route) : menu.displayName}</Typography>} />
                                                    {isGroupOpen ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
                                                </ListItemButton>

                                                <Collapse in={isGroupOpen} timeout="auto" unmountOnExit>
                                                    <Box>
                                                        {menu.children?.map((child) => (
                                                            <ListItemButton
                                                                key={child.id}
                                                                selected={child.id === activeThirdLevelKey}
                                                                onClick={() => activeFirstLevelItem && handleThirdLevelClick(activeFirstLevelItem, menu, child)}
                                                                sx={{ mb: 0.5 }}
                                                            >
                                                                <ListItemIcon sx={{ minWidth: 30, color: "text.secondary" }}>
                                                                    <SidebarMenuIcon menu={child} level={3} selected={child.id === activeThirdLevelKey} />
                                                                </ListItemIcon>
                                                                <ListItemText primary={<Typography sx={{ fontSize: 13 }}>{activeFirstLevelItem ? translateMenuLabel(child, activeFirstLevelItem.route) : child.displayName}</Typography>} />
                                                            </ListItemButton>
                                                        ))}
                                                    </Box>
                                                </Collapse>
                                            </Box>
                                        );
                                    })}
                                </List>
                            </Box>
                        </Box>
                    </Drawer>

                    <Box
                        sx={{
                            position: "fixed",
                            left: toggleButtonLeft,
                            bottom: 12,
                            zIndex: 10,
                            bgcolor: "background.paper",
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: "50%",
                            boxShadow: 1,
                            transition: "left 180ms ease",
                        }}
                    >
                        <IconButton size="small" onClick={handleSecondLevelCollapseToggle}>
                            {isSecondLevelCollapsed ? <ChevronRightRoundedIcon fontSize="small" /> : <ChevronLeftRoundedIcon fontSize="small" />}
                        </IconButton>
                    </Box>
                </>
            ) : null}
        </Box>
    );
};

export default Sidebar2;
