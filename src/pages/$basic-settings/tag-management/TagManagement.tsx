import { useEffect, useMemo, useState } from "react";
import { FilterTabs, SearchBar } from "@/components";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import { Box, Button } from "@mui/material";
import useLoadingState from "@/hooks/useLoadingState";
import useSearchFilter from "@/hooks/useSearchFilter";
import { tagService } from "@/api/services/tagService";
import { TagTypeNum, tagTypeLabelMap } from "@/api/types/shared";
import type { TagItem } from "@/api/types/tag";
import TagDataGrid from "./TagDataGrid";

const ALL_TAG_TYPE_TAB = "all";

const TagManagement = () => {
    const [tags, setTags] = useState<TagItem[]>([])
    const [selectedTagType, setSelectedTagType] = useState<string>(ALL_TAG_TYPE_TAB)
    const { isLoading, withLoading } = useLoadingState()

    const { searchValue, handleSearchChange, filteredItems: filteredTags } = useSearchFilter({
        items: tags,
        fields: ["displayName", "unit"],
    });

    const tagTypeTabs = useMemo(() => ([
        { value: ALL_TAG_TYPE_TAB, label: "全部" },
        { value: String(TagTypeNum.REQUIRED), label: tagTypeLabelMap[TagTypeNum.REQUIRED] },
        { value: String(TagTypeNum.OPTIONAL), label: tagTypeLabelMap[TagTypeNum.OPTIONAL] },
        { value: String(TagTypeNum.FORMULA), label: tagTypeLabelMap[TagTypeNum.FORMULA] },
        { value: String(TagTypeNum.OUTPUT), label: tagTypeLabelMap[TagTypeNum.OUTPUT] },
    ]), []);

    const filteredByTagType = selectedTagType === ALL_TAG_TYPE_TAB
        ? filteredTags
        : filteredTags.filter((item) => String(item.tagType) === selectedTagType)

    const getData = async () => {
        await withLoading(async () => {
            const data = await tagService.getList({
                page: 1,
                pageSize: 1000,
            });
            setTags(data.items)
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
                <TitleText title="點位管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋點位名稱、單位"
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

            <FilterTabs
                value={selectedTagType}
                onChange={setSelectedTagType}
                tabs={tagTypeTabs}
            />

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <TagDataGrid rows={filteredByTagType} loading={isLoading} />
            </Box>
        </SectionLayout>
    )
}

export default TagManagement