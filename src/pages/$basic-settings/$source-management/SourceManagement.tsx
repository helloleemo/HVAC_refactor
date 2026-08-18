import { useEffect, useState } from "react";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useSearchFilter from "@/hooks/useSearchFilter";
import useLoadingState from "@/hooks/useLoadingState";
import { Box, Button } from "@mui/material";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import SourceDataGrid from "./SourceDataGrid";

const SourceManagement = () => {
    const [sources, setSources] = useState<ConnectionConfigItem[]>([])
    const { isLoading, withLoading } = useLoadingState()

    const { searchValue, handleSearchChange, filteredItems: filteredSources } = useSearchFilter({
        items: sources,
        fields: ["configName", "refId"],
    });

    const getData = async () => {
        await withLoading(async () => {
            const data = await connectionConfigService.getList({
                page: 1,
                pageSize: 1000,
            });
            setSources(data.items)
        })
    }

    useEffect(() => {
        getData();
    }, [])

    return (
        <SectionLayout>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                }}
            >
                <TitleText title="來源管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋來源名稱、Ref ID"
                        sx={{ width: 280 }}
                    />

                    <Button
                        variant="outlined"
                        onClick={() => { }}
                    >
                        + 新增
                    </Button>
                </Box>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <SourceDataGrid
                    rows={filteredSources}
                    loading={isLoading}
                />
            </Box>
        </SectionLayout>
    )
};

export default SourceManagement;