import Box from "@mui/material/Box";
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useNavigate } from "react-router-dom";
import useMenuToggle from "@/hooks/useMenuToggle";
import { orgLevelService } from "@/api/services/orgLevelService";
import type { OrgLevelItem } from "@/api/types/orgLevel";
import PATHS from "@/routes/paths";

type OptionItem = {
    value: string;
    label: string;
};

const toOptions = (items: OrgLevelItem[]): OptionItem[] =>
    items.map((item) => ({ value: item.id, label: item.displayName }));

// depth: 1=公司, 2=區域, 3=廠區, 4=方案
const MAX_DEPTH = 4;
const LEVEL_TITLES: Record<number, string> = {
    1: "公司",
    2: "區域",
    3: "廠區",
    4: "方案",
};

type LevelState = {
    depth: number;
    list: OrgLevelItem[];
    selectedId: string;
};

export type HierarchySelection = {
    depth: number;
    id: string;
}[];

type HierarchyOptionsProps = {
    onSelectionChange?: (selection: HierarchySelection) => void;
};

type OptionsRenderProps = {
    title: string;
    options: OptionItem[];
    value: string;
    onChange: (value: string) => void;
    loading?: boolean;
    showArrow?: boolean;
};

const OptionsRender = ({ title, options, value, onChange, loading = false, showArrow = true }: OptionsRenderProps) => {
    return (
        <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ mb: 2, color: "text.disabled", fontSize: 14, fontWeight: 500 }}>
                {title}
            </Typography>
            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                    <CircularProgress size={20} />
                </Box>
            ) : (
                <Stack spacing={1.5}>
                    {options.length === 0 ? (
                        <Typography sx={{ fontSize: 13, color: "text.disabled", px: 2 }}>
                            No data
                        </Typography>
                    ) : (
                        options.map((item) => {
                            const selected = item.value === value;

                            return (
                                <Box
                                    key={item.value}
                                    onClick={() => onChange(item.value)}
                                    sx={(theme) => ({
                                        px: 2,
                                        py: 1.25,
                                        borderRadius: 1,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        cursor: "pointer",
                                        color: selected
                                            ? theme.palette.mode === "dark"
                                                ? theme.palette.primary.light
                                                : theme.palette.primary.main
                                            : theme.palette.mode === "dark"
                                                ? theme.palette.semantic.brandAdaptive
                                                : theme.palette.text.primary,
                                        bgcolor: selected
                                            ? theme.palette.primary.main + "1A"
                                            : "transparent",
                                        transition: "background-color 0.15s ease, color 0.15s ease",
                                        "&:hover": {
                                            bgcolor: !selected ? theme.palette.semantic.surfaceSubtle : undefined,
                                        },
                                    })}
                                >
                                    <Typography sx={{ fontSize: 14, lineHeight: 1.35, color: "inherit", fontWeight: selected ? 700 : 300 }}>
                                        {item.label}
                                    </Typography>
                                    {showArrow && selected ? <KeyboardArrowRightIcon fontSize="small" sx={{ color: "inherit" }} /> : null}
                                </Box>
                            );
                        })
                    )}
                </Stack>
            )}
        </Box>
    );
};

const HierarchyOptions = ({ onSelectionChange }: HierarchyOptionsProps) => {
    const { anchorEl, open, handleClick, handleClose } = useMenuToggle();
    const navigate = useNavigate();
    const navigatedSchemeIdRef = useRef<string | null>(null);

    // startDepth = the highest level this account can see (returned by the
    // parent-less call). It may be 1 (公司) or deeper (e.g. 3 = 廠區) depending
    // on the account's permissions, so the menu should start from there.
    const [startDepth, setStartDepth] = useState<number | null>(null);
    const [levels, setLevels] = useState<LevelState[]>([]);
    const [pendingDepth, setPendingDepth] = useState<number | null>(null);
    const [initializing, setInitializing] = useState(true);

    // Fetch the top-most level accessible to the account (no parent_id).
    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            setInitializing(true);
            try {
                const data = await orgLevelService.getList();
                if (cancelled) return;
                const depth = data[0]?.depth ?? 1;
                setStartDepth(depth);
                setLevels([{ depth, list: data, selectedId: data[0]?.id ?? "" }]);
            } catch (error) {
                console.error("Get org level list error:", error);
                if (!cancelled) {
                    setStartDepth(1);
                    setLevels([]);
                }
            } finally {
                if (!cancelled) setInitializing(false);
            }
        };

        init();
        return () => {
            cancelled = true;
        };
    }, []);

    // Cascade: whenever the deepest loaded level has a selection and hasn't
    // reached MAX_DEPTH yet, fetch its children as the next level.
    useEffect(() => {
        const last = levels[levels.length - 1];
        if (!last || last.depth >= MAX_DEPTH || !last.selectedId) {
            setPendingDepth(null);
            return;
        }

        let cancelled = false;
        const nextDepth = last.depth + 1;
        setPendingDepth(nextDepth);

        const fetchNext = async () => {
            let data: OrgLevelItem[] = [];
            try {
                data = await orgLevelService.getList({ parent_id: last.selectedId });
            } catch (error) {
                console.error("Get org level list error:", error);
                data = [];
            }

            if (cancelled) return;
            // append the level even when empty/failed so the column still
            // renders and shows "No data" instead of disappearing
            setLevels((prev) => {
                const currentLast = prev[prev.length - 1];
                // ignore stale response if the selection changed while fetching
                if (!currentLast || currentLast.depth !== last.depth || currentLast.selectedId !== last.selectedId) {
                    return prev;
                }
                return [...prev, { depth: nextDepth, list: data, selectedId: data[0]?.id ?? "" }];
            });
            setPendingDepth(null);
        };

        fetchNext();
        return () => {
            cancelled = true;
        };
    }, [levels]);

    useEffect(() => {
        onSelectionChange?.(levels.map((level) => ({ depth: level.depth, id: level.selectedId })));
    }, [levels, onSelectionChange]);

    // Navigate into the org-scoped route as soon as a 方案 (depth 4) is
    // selected - whether it's the first one auto-selected on initial load,
    // or one picked manually from the last column.
    useEffect(() => {
        const last = levels[levels.length - 1];
        if (!last || last.depth !== MAX_DEPTH || !last.selectedId) return;
        if (navigatedSchemeIdRef.current === last.selectedId) return;

        navigatedSchemeIdRef.current = last.selectedId;
        navigate(PATHS.scheduleManagementByOrg(last.selectedId));
    }, [levels, navigate]);

    // Dead end: the deepest reached level has no data at all, meaning the
    // default (first-item) path never reaches a 方案. Show the blank
    // no-access page instead of leaving the user on a stale route.
    useEffect(() => {
        if (initializing || pendingDepth !== null) return;
        const last = levels[levels.length - 1];
        if (last && last.list.length > 0) return;

        navigatedSchemeIdRef.current = null;
        navigate(PATHS.noAccess, { replace: true });
    }, [initializing, pendingDepth, levels, navigate]);

    const handleSelectAtDepth = (depth: number, value: string) => {
        setLevels((prev) => {
            const idx = prev.findIndex((level) => level.depth === depth);
            if (idx === -1) return prev;
            // truncate deeper levels so the cascade effect re-fetches them
            const truncated = prev.slice(0, idx + 1);
            truncated[idx] = { ...truncated[idx], selectedId: value };
            return truncated;
        });

        if (depth === MAX_DEPTH) {
            handleClose("hierarchy");
        }
    };

    const selectedLabel = useMemo(() => {
        for (let i = levels.length - 1; i >= 0; i -= 1) {
            const level = levels[i];
            const match = level.list.find((item) => item.id === level.selectedId);
            if (match) return match.displayName;
        }
        return "";
    }, [levels]);

    const handleMenuClose = () => {
        handleClose("hierarchy");
    };

    const isOpen = Boolean(open.hierarchy);

    // depths to render: from startDepth up to whichever depth is currently
    // loaded or being fetched (columns appear progressively as data arrives)
    const maxRenderedDepth = pendingDepth ?? levels[levels.length - 1]?.depth ?? startDepth ?? MAX_DEPTH;
    const renderedDepths: number[] = [];
    if (startDepth !== null) {
        for (let depth = startDepth; depth <= Math.min(maxRenderedDepth, MAX_DEPTH); depth += 1) {
            renderedDepths.push(depth);
        }
    }

    return (
        <>
            <Button
                onClick={(event) => (isOpen ? handleMenuClose() : handleClick(event, "hierarchy"))}
                variant="text"
                disableRipple
                endIcon={isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                sx={{
                    minWidth: 300,
                    justifyContent: "space-between",
                    px: 2,
                    py: 1.1,
                    borderRadius: 1,
                    "&:hover": {
                        bgcolor: "semantic.surfaceSubtle",
                    },
                    color: "text.primary",
                    fontSize: "1rem",
                    fontWeight: 400,
                    textTransform: "none",
                }}
            >
                {initializing ? "Loading..." : selectedLabel || "Select hierarchy"}
            </Button>

            <Popover
                open={isOpen}
                anchorEl={anchorEl}
                onClose={handleMenuClose}
                hideBackdrop
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            width: 1000,
                            borderRadius: 2,
                            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.14)",
                        },
                    },
                }}
            >
                <ClickAwayListener onClickAway={handleMenuClose}>
                    <Box sx={{ px: 3, py: 2.25, bgcolor: "background.paper" }}>
                        {initializing ? (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 4, minWidth: 300 }}>
                                <CircularProgress size={24} />
                            </Box>
                        ) : (
                            <Box sx={{ display: "flex", gap: 4, alignItems: "flex-start" }}>
                                {renderedDepths.map((depth) => {
                                    const level = levels.find((l) => l.depth === depth);
                                    const isPending = depth === pendingDepth && !level;

                                    return (
                                        <OptionsRender
                                            key={depth}
                                            title={LEVEL_TITLES[depth] ?? `Level ${depth}`}
                                            options={level ? toOptions(level.list) : []}
                                            value={level?.selectedId ?? ""}
                                            onChange={(value) => handleSelectAtDepth(depth, value)}
                                            loading={isPending}
                                            showArrow={depth !== MAX_DEPTH}
                                        />
                                    );
                                })}
                            </Box>
                        )}
                    </Box>
                </ClickAwayListener>
            </Popover>
        </>
    );
};

export default HierarchyOptions;
