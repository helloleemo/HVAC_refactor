import Box from "@mui/material/Box";
import { useEffect, useMemo, useState } from "react";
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

type SelectionByDepth = Record<number, string>;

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

    const [rootItems, setRootItems] = useState<OrgLevelItem[]>([]);
    const [startDepth, setStartDepth] = useState<number | null>(null);
    const [selectedByDepth, setSelectedByDepth] = useState<SelectionByDepth>({});
    const [initializing, setInitializing] = useState(true);

    const getListAtDepth = (depth: number, selection: SelectionByDepth): OrgLevelItem[] => {
        if (startDepth === null || depth < startDepth) return [];

        let currentList = rootItems;
        for (let currentDepth = startDepth; currentDepth < depth; currentDepth += 1) {
            const currentId = selection[currentDepth] ?? currentList[0]?.id ?? "";
            const currentItem = currentList.find((item) => item.id === currentId) ?? currentList[0];
            currentList = currentItem?.children ?? [];
            if (!currentItem) return [];
        }

        return currentList;
    };

    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            setInitializing(true);
            try {
                const data = await orgLevelService.getList();
                if (cancelled) return;

                const depth = data[0]?.depth ?? 1;
                setStartDepth(depth);
                setRootItems(data);

                const defaultSelection: SelectionByDepth = {};
                let currentList = data;
                for (let currentDepth = depth; currentDepth <= MAX_DEPTH && currentList.length > 0; currentDepth += 1) {
                    const firstItem = currentList[0];
                    defaultSelection[currentDepth] = firstItem.id;
                    currentList = firstItem.children ?? [];
                }
                setSelectedByDepth(defaultSelection);
            } catch (error) {
                console.error("Get org level list error:", error);
                if (!cancelled) {
                    setStartDepth(1);
                    setRootItems([]);
                    setSelectedByDepth({});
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

    const levels = useMemo<LevelState[]>(() => {
        if (startDepth === null) return [];

        const result: LevelState[] = [];
        let currentList = rootItems;

        for (let depth = startDepth; depth <= MAX_DEPTH; depth += 1) {
            const selectedId = selectedByDepth[depth] ?? currentList[0]?.id ?? "";
            result.push({ depth, list: currentList, selectedId });

            if (depth === MAX_DEPTH) break;

            const selectedItem = currentList.find((item) => item.id === selectedId) ?? currentList[0];
            const children = selectedItem?.children ?? [];
            if (children.length === 0) {
                result.push({ depth: depth + 1, list: [], selectedId: "" });
                break;
            }

            currentList = children;
        }

        return result;
    }, [rootItems, selectedByDepth, startDepth]);

    useEffect(() => {
        onSelectionChange?.(levels.map((level) => ({ depth: level.depth, id: level.selectedId })));
    }, [levels, onSelectionChange]);

    const handleSelectAtDepth = (depth: number, value: string) => {
        setSelectedByDepth((prev) => {
            if (startDepth === null) return prev;

            const next: SelectionByDepth = {};
            for (let currentDepth = startDepth; currentDepth < depth; currentDepth += 1) {
                if (prev[currentDepth]) {
                    next[currentDepth] = prev[currentDepth];
                    continue;
                }

                const list = getListAtDepth(currentDepth, next);
                if (list[0]?.id) {
                    next[currentDepth] = list[0].id;
                }
            }

            next[depth] = value;

            for (let currentDepth = depth + 1; currentDepth <= MAX_DEPTH; currentDepth += 1) {
                const list = getListAtDepth(currentDepth, next);
                if (list.length === 0) break;
                next[currentDepth] = list[0].id;
            }

            return next;
        });

        if (depth === MAX_DEPTH) {
            navigate(PATHS.scheduleManagementByOrg(value));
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
                                {levels.map((level) => {
                                    return (
                                        <OptionsRender
                                            key={level.depth}
                                            title={LEVEL_TITLES[level.depth] ?? `Level ${level.depth}`}
                                            options={toOptions(level.list)}
                                            value={level.selectedId}
                                            onChange={(value) => handleSelectAtDepth(level.depth, value)}
                                            showArrow={level.depth !== MAX_DEPTH}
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
