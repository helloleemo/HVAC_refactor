import { useEffect, useMemo, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Skeleton,
    TextField,
} from "@mui/material";
import { tagService } from "@/api/services/tagService";
import type { TagDetail, TagUpdateRequest } from "@/api/types/tag";
import type { TagItem } from "@/api/types/equipment";
import {
    AiTrainingFlagNum,
    aiTrainingFlagLabelMap,
    ConfigStatusNum,
    statusLabelMap,
    type AiTrainingFlagTypes,
    type StatusTypes,
    type TranslationResponse,
} from "@/api/types/shared";
import TitleText from "@/components/TitleText";
import TranslationsEditor from "@/components/TranslationsEditor";

export type TagEditPayload = Partial<TagUpdateRequest>;

type TagEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    tag?: TagItem | null;
    onSubmit: (payload: TagEditPayload) => Promise<void> | void;
    submitting?: boolean;
};

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

type TagFormState = {
    unit: string;
    status: StatusTypes;
    aiTraining: AiTrainingFlagTypes;
    translations: TranslationResponse[];
};

const createEmptyForm = (): TagFormState => ({
    unit: "",
    status: ConfigStatusNum.ENABLED,
    aiTraining: AiTrainingFlagNum.NO,
    translations: [
        {
            id: EMPTY_ID,
            locale: "en-US",
            displayName: "",
            description: "",
        },
    ],
});

const toTranslations = (detail: TagDetail): TranslationResponse[] => {
    if (detail.translations?.length) {
        return detail.translations;
    }

    return [
        {
            id: EMPTY_ID,
            locale: "en-US",
            displayName: detail.displayName ?? "",
            description: "",
        },
    ];
};

const TagEditDialog = ({
    dialogOpen,
    onClose,
    tag,
    onSubmit,
    submitting = false,
}: TagEditDialogProps) => {
    const [form, setForm] = useState<TagFormState>(createEmptyForm());
    const [detail, setDetail] = useState<TagDetail | null>(null);
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);

    useEffect(() => {
        if (!dialogOpen || !tag?.id) {
            setDetail(null);
            setForm(createEmptyForm());
            return;
        }

        let isActive = true;

        const getDetail = async () => {
            try {
                setIsFetchingDetail(true);
                const data = await tagService.getById(tag.id, { i18n: true });
                if (!isActive) return;

                setDetail(data);
                setForm({
                    unit: data.unit ?? "",
                    status: data.status,
                    aiTraining: data.aiTraining,
                    translations: toTranslations(data),
                });
            } finally {
                if (isActive) {
                    setIsFetchingDetail(false);
                }
            }
        };

        void getDetail();

        return () => {
            isActive = false;
        };
    }, [dialogOpen, tag?.id]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.translations]);

    const handleChange = <K extends keyof TagFormState>(key: K, value: TagFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        onClose();
    };

    const handleSubmit = async () => {
        if (!canSubmit || !detail) return;

        const payload: TagEditPayload = {
            scheduledTaskId: detail.scheduledTaskId,
            tagPath: detail.tagPath,
            tagType: detail.tagType,
            formula: detail.formula,
            formulaTags: detail.formulaTags,
            formulaTagLookup: detail.formulaTagLookup,
            metadata: detail.metadata,
            unit: form.unit.trim(),
            aiTraining: form.aiTraining,
            status: form.status,
            translations: form.translations
                .map((item) => ({ ...item, id: item.id || EMPTY_ID }))
                .filter((item) => item.locale === "en-US" || item.displayName.trim() !== ""),
        };

        await onSubmit(payload);
    };

    return (
        <Dialog open={dialogOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <TitleText title="編輯點位" />
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Box sx={{ display: "grid", gap: 2, mt: 1 }}>
                    {isFetchingDetail ? (
                        <Box sx={{ pt: 0.5 }}>
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton key={i} variant="text" width="100%" height={28} />
                            ))}
                        </Box>
                    ) : (
                        <TranslationsEditor
                            value={form.translations}
                            onChange={(translations) => handleChange("translations", translations)}
                            displayNameLabel="點位名稱"
                            descriptionLabel="描述"
                        />
                    )}

                    <TextField
                        fullWidth
                        label="單位"
                        value={form.unit}
                        onChange={(event) => handleChange("unit", event.target.value)}
                    />

                    {/* <TextField
                        fullWidth
                        select
                        label="AI 訓練"
                        value={form.aiTraining}
                        onChange={(event) => handleChange("aiTraining", Number(event.target.value) as AiTrainingFlagTypes)}
                    >
                        <MenuItem value={AiTrainingFlagNum.NO}>{aiTrainingFlagLabelMap[AiTrainingFlagNum.NO]}</MenuItem>
                        <MenuItem value={AiTrainingFlagNum.YES}>{aiTrainingFlagLabelMap[AiTrainingFlagNum.YES]}</MenuItem>
                    </TextField> */}

                    {/* <TextField
                        fullWidth
                        select
                        label="狀態"
                        value={form.status}
                        onChange={(event) => handleChange("status", Number(event.target.value) as StatusTypes)}
                    >
                        <MenuItem value={ConfigStatusNum.ENABLED}>{statusLabelMap[ConfigStatusNum.ENABLED]}</MenuItem>
                        <MenuItem value={ConfigStatusNum.DISABLED}>{statusLabelMap[ConfigStatusNum.DISABLED]}</MenuItem>
                    </TextField> */}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={submitting}>取消</Button>
                <Button variant="contained" onClick={handleSubmit} disabled={!canSubmit || submitting || isFetchingDetail}>
                    儲存
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TagEditDialog;
