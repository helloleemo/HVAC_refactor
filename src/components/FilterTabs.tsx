import { Box, Tab, Tabs } from "@mui/material";

export type FilterTabOption = {
    value: string;
    label: string;
};

type FilterTabsProps = {
    value: string;
    onChange: (value: string) => void;
    tabs: FilterTabOption[];
};

const FilterTabs = ({ value, onChange, tabs }: FilterTabsProps) => {
    return (
        <Box sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}>
            <Tabs
                value={value}
                onChange={(_, nextValue: string) => onChange(nextValue)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
            >
                {tabs.map((tab) => (
                    <Tab
                        key={tab.value}
                        value={tab.value}
                        label={tab.label}
                        sx={(theme) => ({
                            color: theme.palette.text.secondary,
                            "&.Mui-selected": {
                                color: theme.palette.semantic.brandAdaptive,
                            },
                        })}
                    />
                ))}
            </Tabs>
        </Box>
    );
};

export default FilterTabs;