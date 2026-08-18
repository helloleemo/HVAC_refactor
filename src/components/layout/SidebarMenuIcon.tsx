import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import { Box } from "@mui/material";
import {
    N30x30OptionsAIInsight,
    N30x30OptionsAlarm,
    N30x30OptionsCalender,
    N30x30OptionsDetail,
    N30x30OptionsHistory,
    N30x30OptionsList,
    N30x30OptionsPoint,
    N30x30OptionsSearch,
    N30x30OptionsSetting,
    N36x36SecondMenuEnergyMonitoring,
    N36x36SecondMenuFaultAnalysis,
    N36x36SecondMenuPdM,
    N36x36SecondMenuRealtime,
    N36x36SecondMenuSetting,
} from "@/components/icons";
import type { MenuList } from "@/api/types";

type SidebarMenuIconProps = {
    menu: MenuList;
    level: 1 | 2 | 3;
    selected?: boolean;
};

const firstLevelRouteIconMap = {
    "basic-settings": "N36x36SecondMenuSetting",
    "chiller-station-overview": "N36x36SecondMenuRealtime",
    "equipment-model-training": "N36x36SecondMenuPdM",
    "energy-saving-analysis": "N36x36SecondMenuEnergyMonitoring",
    "efficiency-optimization": "N36x36SecondMenuFaultAnalysis",
} as const;

const secondLevelRouteIconMap = {
    "schedule-management": "N30x30OptionsCalender",
    "source-management": "N30x30OptionsSearch",
    "equipment-type-management": "N30x30OptionsList",
    "equipment-management": "N30x30OptionsSetting",
    "tag-management": "N30x30OptionsPoint",
    "chiller-parameter": "N30x30OptionsDetail",
    "equipment-efficiency": "N30x30OptionsSearch",
    "operation-fault": "N30x30OptionsAlarm",
    "list": "N30x30OptionsList",
    "new": "N30x30OptionsSetting",
    "demand-forecast": "N30x30OptionsAIInsight",
    "control-strategy": "N30x30OptionsSetting",
    "historical-commands": "N30x30OptionsHistory",
    "fault-settings": "N30x30OptionsAlarm",
} as const;

const iconComponentMap = {
    N30x30OptionsAIInsight,
    N30x30OptionsAlarm,
    N30x30OptionsCalender,
    N30x30OptionsDetail,
    N30x30OptionsHistory,
    N30x30OptionsList,
    N30x30OptionsPoint,
    N30x30OptionsSearch,
    N30x30OptionsSetting,
    N36x36SecondMenuSetting,
    N36x36SecondMenuRealtime,
    N36x36SecondMenuPdM,
    N36x36SecondMenuEnergyMonitoring,
    N36x36SecondMenuFaultAnalysis,
} as const;

const iconScaleMap = {
    N36x36SecondMenuSetting: 1,
    N36x36SecondMenuRealtime: 0.82,
    N36x36SecondMenuPdM: 0.82,
    N36x36SecondMenuEnergyMonitoring: 0.82,
    N36x36SecondMenuFaultAnalysis: 0.74,
    N30x30OptionsAIInsight: 0.72,
    N30x30OptionsAlarm: 0.72,
    N30x30OptionsCalender: 0.72,
    N30x30OptionsDetail: 0.72,
    N30x30OptionsHistory: 0.72,
    N30x30OptionsList: 0.72,
    N30x30OptionsPoint: 0.72,
    N30x30OptionsSearch: 0.72,
    N30x30OptionsSetting: 0.72,
} as const;

const levelSizeMap = {
    1: 34,
    2: 32,
    3: 24,
} as const;

const resolveIconName = (menu: MenuList, level: 1 | 2 | 3) => {
    if (menu.icon) {
        return menu.icon;
    }

    if (level === 1) {
        return firstLevelRouteIconMap[menu.route as keyof typeof firstLevelRouteIconMap];
    }

    return secondLevelRouteIconMap[menu.route as keyof typeof secondLevelRouteIconMap];
};

const SidebarMenuIcon = ({ menu, level, selected = false }: SidebarMenuIconProps) => {
    const size = levelSizeMap[level];
    const iconName = resolveIconName(menu, level);
    const IconComponent = iconName ? iconComponentMap[iconName as keyof typeof iconComponentMap] : null;

    if (!IconComponent) {
        return (
            <RadioButtonUncheckedRoundedIcon
                sx={{ fontSize: size, color: selected ? "primary.main" : "text.secondary" }}
            />
        );
    }

    const scale = iconScaleMap[iconName as keyof typeof iconScaleMap] ?? 1;
    const isMonoIcon = iconName?.startsWith("N30x30Options");
    const accentColor = isMonoIcon ? (selected ? "primary.main" : "text.secondary") : undefined;

    return (
        <Box
            sx={{
                width: size,
                height: size,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${scale})`,
                transformOrigin: "center",
            }}
        >
            <IconComponent
                width={size}
                height={size}
                accentColor={accentColor}
            />
        </Box>
    );
};

export default SidebarMenuIcon;