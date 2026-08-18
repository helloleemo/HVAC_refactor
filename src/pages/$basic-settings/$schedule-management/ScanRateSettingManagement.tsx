import { scheduleTaskService } from "@/api/services/scheduleTaskService"
import type { ScheduledTaskItem, ScheduledTaskUpdateRequest } from "@/api/types/scheduleTask";
import { useEffect, useState } from "react";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useSearchFilter from "@/hooks/useSearchFilter";
import useLoadingState from "@/hooks/useLoadingState";
import useOpenDialog from "@/hooks/useOpenDialog";
import { Box, Button } from "@mui/material";
import { DeleteConfirmDialog } from "@/components";
import ScanRateDataGrid from "./ScanRateDataGrid";
import ScheduleViewDialog from "./components/ScheduleViewDialog";
import ScheduleEditDialog from "./components/ScheduleEditDialog";

const ScanRateSettingManagement = () => {
    const [scanRates, setScanRates] = useState<ScheduledTaskItem[]>([])
    const [viewTarget, setViewTarget] = useState<ScheduledTaskItem | null>(null)
    const [editTarget, setEditTarget] = useState<ScheduledTaskItem | null>(null)
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState<ScheduledTaskItem | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const { isLoading, withLoading } = useLoadingState()
    const { open, openDialog, closeDialog } = useOpenDialog({
        view: false,
        edit: false,
        delete: false,
    });

    const { searchValue, handleSearchChange, filteredItems: filteredScanRates } = useSearchFilter({
        items: scanRates,
        fields: ["taskName", "cronExpression"],
    });

    const getScanRates = async () => {
        await withLoading(async () => {
            const data = await scheduleTaskService.getList();
            setScanRates(data)
            console.log('data', data)
        })
    }

    useEffect(() => {
        getScanRates();

    }, [])

    const handleOpenViewDialog = (row: ScheduledTaskItem) => {
        setViewTarget(row)
        openDialog("view")
    }

    const handleCloseViewDialog = () => {
        closeDialog("view")
        setViewTarget(null)
    }

    const handleOpenEditDialog = (row: ScheduledTaskItem) => {
        setEditTarget(row)
        openDialog("edit")
    }

    const handleCloseEditDialog = () => {
        closeDialog("edit")
        setEditTarget(null)
    }

    const handleSubmitEdit = async (payload: Partial<ScheduledTaskUpdateRequest>) => {
        if (!editTarget) return;

        try {
            setIsSubmittingEdit(true)
            await scheduleTaskService.update(editTarget.id, payload)
            handleCloseEditDialog()
            await getScanRates()
        } finally {
            setIsSubmittingEdit(false)
        }
    }

    const handleOpenDeleteDialog = (row: ScheduledTaskItem) => {
        setDeleteTarget(row)
        openDialog("delete")
    }

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        closeDialog("delete")
        setDeleteTarget(null)
    }

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setIsDeleting(true)
            await scheduleTaskService.delete(deleteTarget.id)
            setDeleteTarget(null)
            await getScanRates()
        } finally {
            setIsDeleting(false)
        }
    }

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
                <TitleText title="掃描頻率管理" />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder="搜尋任務名稱、排程週期"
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
                <ScanRateDataGrid
                    rows={filteredScanRates}
                    loading={isLoading}
                    onView={handleOpenViewDialog}
                    onEdit={handleOpenEditDialog}
                    onDelete={handleOpenDeleteDialog}
                />
            </Box>

            <ScheduleViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                schedule={viewTarget}
            />

            <ScheduleEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                schedule={editTarget}
                onSubmit={handleSubmitEdit}
                submitting={isSubmittingEdit}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title="確認刪除"
                description="這個操作無法復原，確定要刪除這筆資料嗎？"
                itemName={deleteTarget?.taskName}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </SectionLayout>
    )
}

export default ScanRateSettingManagement