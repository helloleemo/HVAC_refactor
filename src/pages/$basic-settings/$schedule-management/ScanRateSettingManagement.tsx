import { scheduleTaskService } from "@/api/services/scheduleTaskService"
import type { ScheduledTaskAddRequest, ScheduledTaskItem, ScheduledTaskUpdateRequest } from "@/api/types/scheduleTask";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import SectionLayout from "@/components/SectionLayout";
import TitleText from "@/components/TitleText";
import SearchBar from "@/components/SearchBar";
import useCrudOperationState from "@/hooks/useCrudOperationState";
import useDialogTarget from "@/hooks/useDialogTarget";
import useOpenDialog from "@/hooks/useOpenDialog";
import { Box, Button } from "@mui/material";
import { DeleteConfirmDialog } from "@/components";
import ScanRateDataGrid from "./ScanRateDataGrid";
import ScheduleViewDialog from "./components/ScheduleViewDialog";
import ScheduleEditDialog from "./components/ScheduleEditDialog";
import ScheduleAddDialog from "./components/ScheduleAddDialog";

const ScanRateSettingManagement = () => {
    const { t } = useTranslation("basicSettings");
    const [scanRates, setScanRates] = useState<ScheduledTaskItem[]>([])
    const [searchValue, setSearchValue] = useState("")
    const { isSubmitting, setIsSubmitting, isDeleting, setIsDeleting, isLoading, withLoading } = useCrudOperationState()
    const { target, setTarget, clearTarget } = useDialogTarget<ScheduledTaskItem, "view" | "edit" | "delete">()
    const { open, openDialog, closeDialog } = useOpenDialog({
        create: false,
        view: false,
        edit: false,
        delete: false,
    });

    const normalizedSearchValue = searchValue.trim();

    const getScanRates = async (keyword = normalizedSearchValue) => {
        await withLoading(async () => {
            const query = {
                ...(keyword ? { taskName: keyword } : {}),
            }
            const data = await scheduleTaskService.getList(query);

            setScanRates(data)
        })
    }

    useEffect(() => {
        const timerId = window.setTimeout(() => {
            void getScanRates(normalizedSearchValue)
        }, 300)

        return () => {
            window.clearTimeout(timerId)
        }
    }, [normalizedSearchValue])

    const handleSearchChange = (value: string) => {
        setSearchValue(value)
    }

    const handleOpenCreateDialog = () => {
        openDialog("create")
    }

    const handleCloseCreateDialog = () => {
        if (isSubmitting) return;
        closeDialog("create")
    }

    const handleSubmitCreate = async (payload: ScheduledTaskAddRequest) => {
        try {
            setIsSubmitting(true)
            await scheduleTaskService.add(payload)
            handleCloseCreateDialog()
            await getScanRates()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenViewDialog = (row: ScheduledTaskItem) => {
        setTarget("view", row)
        openDialog("view")
    }

    const handleCloseViewDialog = () => {
        closeDialog("view")
        clearTarget("view")
    }

    const handleOpenEditDialog = (row: ScheduledTaskItem) => {
        setTarget("edit", row)
        openDialog("edit")
    }

    const handleCloseEditDialog = () => {
        closeDialog("edit")
        clearTarget("edit")
    }

    const handleSubmitEdit = async (payload: Partial<ScheduledTaskUpdateRequest>) => {
        if (!target.edit) return;

        try {
            setIsSubmitting(true)
            await scheduleTaskService.update(target.edit.id, payload)
            handleCloseEditDialog()
            await getScanRates()
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleOpenDeleteDialog = (row: ScheduledTaskItem) => {
        setTarget("delete", row)
        openDialog("delete")
    }

    const handleCloseDeleteDialog = () => {
        if (isDeleting) return;
        closeDialog("delete")
        clearTarget("delete")
    }

    const handleConfirmDelete = async () => {
        if (!target.delete) return;

        try {
            setIsDeleting(true)
            await scheduleTaskService.delete(target.delete.id)
            closeDialog("delete")
            clearTarget("delete")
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
                <TitleText title={t("scanRateManagement.title")} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <SearchBar
                        value={searchValue}
                        onChange={handleSearchChange}
                        placeholder={t("shared.search")}
                        sx={{ width: 280 }}
                    />
                    <Button
                        variant="outlined"
                        onClick={handleOpenCreateDialog}
                    >
                        + {t("shared.add")}
                    </Button>
                </Box>
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                <ScanRateDataGrid
                    rows={scanRates}
                    loading={isLoading}
                    onView={handleOpenViewDialog}
                    onEdit={handleOpenEditDialog}
                    onDelete={handleOpenDeleteDialog}
                />
            </Box>

            <ScheduleViewDialog
                dialogOpen={Boolean(open.view)}
                onClose={handleCloseViewDialog}
                schedule={target.view}
            />

            <ScheduleAddDialog
                dialogOpen={Boolean(open.create)}
                onClose={handleCloseCreateDialog}
                onSubmit={handleSubmitCreate}
                submitting={isSubmitting}
            />

            <ScheduleEditDialog
                dialogOpen={Boolean(open.edit)}
                onClose={handleCloseEditDialog}
                schedule={target.edit}
                onSubmit={handleSubmitEdit}
                submitting={isSubmitting}
            />

            <DeleteConfirmDialog
                open={Boolean(open.delete)}
                title="確認刪除"
                description="這個操作無法復原，確定要刪除這筆資料嗎？"
                itemName={target.delete?.taskName}
                onCancel={handleCloseDeleteDialog}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </SectionLayout>
    )
}

export default ScanRateSettingManagement