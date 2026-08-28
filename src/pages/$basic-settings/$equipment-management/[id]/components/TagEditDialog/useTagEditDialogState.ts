import { useEffect, useMemo, useRef, useState } from "react";
import { connectionConfigService } from "@/api/services/connectionConfigService";
import { scheduleTaskService } from "@/api/services/scheduleTaskService";
import { tagService } from "@/api/services/tagService";
import { vtscadaService } from "@/api/services/vtscadaRestService";
import type { ConnectionConfigItem } from "@/api/types/connectionConfig";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
import type { TagDetail, TagItem, TagUpdateRequest } from "@/api/types/tag";
import type { AiTrainingFlagTypes, StatusTypes, TranslationResponse } from "@/api/types/shared";
import type { ValueMode } from "../TagAddDialog/addEquipmentTagDialog.types";
import { buildFormulaEntries, formatFormulaForDisplay, normalizeFormulaForApi } from "../TagAddDialog/addEquipmentTagDialog.utils";
import { useTranslation } from "react-i18next";

export type TagEditPayload = Partial<TagUpdateRequest>;

export type TagEditDialogProps = {
    dialogOpen: boolean;
    onClose: () => void;
    tag?: TagItem | null;
    onSubmit: (payload: TagEditPayload) => Promise<void> | void;
    submitting?: boolean;
};

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

export type TagFormState = {
    unit: string;
    status: StatusTypes;
    aiTraining: AiTrainingFlagTypes;
    translations: TranslationResponse[];
};

const createEmptyForm = (): TagFormState => ({
    unit: "",
    status: 1 as StatusTypes,
    aiTraining: 0 as AiTrainingFlagTypes,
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

export const useTagEditDialogState = ({ dialogOpen, tag, onClose, onSubmit, submitting = false }: TagEditDialogProps) => {
    const { t } = useTranslation("basicSettings");
    const [form, setForm] = useState<TagFormState>(createEmptyForm());
    const [detail, setDetail] = useState<TagDetail | null>(null);
    const [isFetchingDetail, setIsFetchingDetail] = useState(false);
    const [settingDialogOpen, setSettingDialogOpen] = useState(false);
    const [settingMode, setSettingMode] = useState<ValueMode>("source");
    const [settingScheduleTaskId, setSettingScheduleTaskId] = useState("");
    const [settingSourceId, setSettingSourceId] = useState("");
    const [settingTagPath, setSettingTagPath] = useState("");
    const [settingFormula, setSettingFormula] = useState("");
    const [scheduleOptions, setScheduleOptions] = useState<ScheduledTaskItem[]>([]);
    const [sourceOptions, setSourceOptions] = useState<ConnectionConfigItem[]>([]);
    const [tagOptions, setTagOptions] = useState<string[]>([]);
    const [settingTagOptions, setSettingTagOptions] = useState<string[]>([]);
    const [settingTagValue, setSettingTagValue] = useState("");
    const [formulaTagOptions, setFormulaTagOptions] = useState<TagItem[]>([]);
    const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
    const [isLoadingSources, setIsLoadingSources] = useState(false);
    const [isLoadingSettingTags, setIsLoadingSettingTags] = useState(false);
    const [isLoadingSettingValue, setIsLoadingSettingValue] = useState(false);
    const [isLoadingFormulaTags, setIsLoadingFormulaTags] = useState(false);
    const [settingErrorText, setSettingErrorText] = useState("");
    const [formulaValidationText, setFormulaValidationText] = useState("");
    const [isFormulaValidated, setIsFormulaValidated] = useState(false);
    const [isValidatingFormula, setIsValidatingFormula] = useState(false);
    const [selectedFormulaTagIds, setSelectedFormulaTagIds] = useState<string[]>([]);
    const [formulaValuesByTagId, setFormulaValuesByTagId] = useState<Record<string, number>>({});
    const [manualValuesByTagId, setManualValuesByTagId] = useState<Record<string, string>>({});
    const [editingFormulaTagId, setEditingFormulaTagId] = useState<string | null>(null);
    const formulaInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    const formulaEntries = useMemo(() => buildFormulaEntries(settingFormula, formulaTagOptions), [settingFormula, formulaTagOptions]);

    const normalizedFormulaForApi = useMemo(
        () => normalizeFormulaForApi(settingFormula, formulaTagOptions),
        [settingFormula, formulaTagOptions],
    );

    useEffect(() => {
        if (!dialogOpen || !tag?.id) {
            setDetail(null);
            setForm(createEmptyForm());
            setSettingDialogOpen(false);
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
                setSettingMode(data.tagType === 9 ? "custom" : "source");
                setSettingScheduleTaskId(data.scheduledTaskId ?? "");
                setSettingSourceId("");
                setSettingTagPath(data.tagPath ?? "");
                setSettingFormula(formatFormulaForDisplay(data.formula ?? "", data.formulaTagLookup ?? {}));
                setSelectedFormulaTagIds(data.formulaTagLookup ? Object.keys(data.formulaTagLookup) : []);
                setSettingTagOptions([]);
                setSettingTagValue("");
                setSettingErrorText("");
                setFormulaValidationText("");
                setIsFormulaValidated(false);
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

    useEffect(() => {
        if (!dialogOpen) return;

        const fetchOptions = async () => {
            try {
                setIsLoadingSchedules(true);
                setIsLoadingSources(true);
                setIsLoadingFormulaTags(true);

                const [scheduleData, sourceData, formulaData] = await Promise.all([
                    scheduleTaskService.getList(),
                    connectionConfigService.getList({ page: 1, pageSize: 9999 }),
                    tagService.getList({ page: 1, pageSize: 9999 }),
                ]);

                setScheduleOptions(scheduleData ?? []);
                setSourceOptions(sourceData.items ?? []);
                setFormulaTagOptions(formulaData.items ?? []);
            } catch (error) {
                console.error("Failed to load tag setting options", error);
                setScheduleOptions([]);
                setSourceOptions([]);
                setFormulaTagOptions([]);
            } finally {
                setIsLoadingSchedules(false);
                setIsLoadingSources(false);
                setIsLoadingFormulaTags(false);
            }
        };

        void fetchOptions();
    }, [dialogOpen]);

    useEffect(() => {
        if (!settingDialogOpen || settingMode !== "source") {
            setTagOptions([]);
            setSettingTagOptions([]);
            setSettingTagValue("");
            return;
        }

        if (!settingSourceId && sourceOptions[0]?.id) {
            setSettingSourceId(sourceOptions[0].id);
            return;
        }

        if (!settingSourceId) {
            setSettingErrorText(t("equipmentManagement.tagDialog.sourceSetting.noSourceHelper"));
            setSettingTagOptions([]);
            setSettingTagPath("");
            setSettingTagValue("");
            return;
        }

        const fetchTagOptions = async () => {
            try {
                setIsLoadingSettingTags(true);
                setSettingErrorText("");
                const data = await vtscadaService.getTagList({
                    page: 1,
                    pageSize: 9999,
                    connectionConfigId: settingSourceId,
                });

                const names = (data ?? []).map((item) => item.name).filter(Boolean);
                setTagOptions(names);
                setSettingTagOptions(names);

                if (names.length === 0) {
                    setSettingTagPath("");
                    setSettingTagValue("");
                    setSettingErrorText(t("equipmentManagement.tagDialog.sourceSetting.noTag"));
                    return;
                }

                if (!names.includes(settingTagPath)) {
                    setSettingTagPath(names[0]);
                }
            } catch (error) {
                console.error("Failed to fetch tag options", error);
                setTagOptions([]);
                setSettingTagOptions([]);
                setSettingTagPath("");
                setSettingErrorText(t("equipmentManagement.tagDialog.messages.fetchSourceTagsFailed"));
            } finally {
                setIsLoadingSettingTags(false);
            }
        };

        void fetchTagOptions();
    }, [settingDialogOpen, settingMode, settingSourceId, sourceOptions]);

    useEffect(() => {
        if (!settingDialogOpen || settingMode !== "source" || !settingSourceId || !settingTagPath) {
            setSettingTagValue("");
            return;
        }

        const fetchTagValue = async () => {
            try {
                setIsLoadingSettingValue(true);
                const data = await vtscadaService.getValue({
                    connectionConfigId: settingSourceId,
                    tags: [settingTagPath],
                });
                setSettingTagValue(String(data?.[0]?.value ?? "-"));
            } catch (error) {
                console.error("Failed to fetch tag value", error);
                setSettingTagValue("-");
            } finally {
                setIsLoadingSettingValue(false);
            }
        };

        void fetchTagValue();
    }, [settingDialogOpen, settingMode, settingSourceId, settingTagPath]);

    const canSubmit = useMemo(() => {
        const en = form.translations.find((item) => item.locale === "en-US");
        return !!en?.displayName.trim();
    }, [form.translations]);

    const handleChange = <K extends keyof TagFormState>(key: K, value: TagFormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleClose = () => {
        if (submitting) return;
        setSettingDialogOpen(false);
        onClose();
    };

    const handleCloseSettingDialog = () => {
        setSettingDialogOpen(false);
        setSettingErrorText("");
        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const insertFormulaTextAtCursor = (value: string) => {
        const input = formulaInputRef.current;
        const start = input?.selectionStart ?? settingFormula.length;
        const end = input?.selectionEnd ?? settingFormula.length;
        const next = settingFormula.slice(0, start) + value + settingFormula.slice(end);

        setSettingFormula(next);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        requestAnimationFrame(() => {
            input?.focus();
            const nextPos = start + value.length;
            input?.setSelectionRange?.(nextPos, nextPos);
        });
    };

    const appendFormulaText = (token: string) => {
        if (!token.trim()) return;
        insertFormulaTextAtCursor(token.trim());
    };

    const handleSelectFormulaTag = (tag: TagItem) => {
        if (selectedFormulaTagIds.includes(tag.id)) return;

        const label = tag.displayName || tag.id;
        setSelectedFormulaTagIds((prev) => [...prev, tag.id]);
        insertFormulaTextAtCursor(`[${label}]`);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        void tagService.getLatestValue({ tagIds: [tag.id] })
            .then((values) => {
                const latestValue = values.find((item) => item.dataTagId === tag.id)?.numericValue;
                if (typeof latestValue === "number") {
                    setFormulaValuesByTagId((prev) => ({ ...prev, [tag.id]: latestValue }));
                    setManualValuesByTagId((prev) => ({ ...prev, [tag.id]: String(latestValue) }));
                }
            })
            .catch((error) => {
                console.error("Failed to fetch latest value for formula tag", error);
            });
    };

    const handleToggleEditFormulaTagId = (tagId: string | null) => {
        setEditingFormulaTagId((prev) => (prev === tagId ? null : tagId));
    };

    const handleRemoveFormulaToken = (entryId: string) => {
        const targetEntry = formulaEntries.find((entry) => entry.id === entryId);
        if (!targetEntry || targetEntry.kind !== "tag") return;

        const labelPattern = targetEntry.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        setSettingFormula((prev) => prev.replace(new RegExp(`\\[${labelPattern}\\]`, "g"), ""));

        if (targetEntry.tagId) {
            setSelectedFormulaTagIds((prev) => prev.filter((id) => id !== targetEntry.tagId));
            setFormulaValuesByTagId((prev) => {
                const next = { ...prev };
                delete next[targetEntry.tagId!];
                return next;
            });
            setManualValuesByTagId((prev) => {
                const next = { ...prev };
                delete next[targetEntry.tagId!];
                return next;
            });
        }

        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const getTagInputValue = (tagId: string) => {
        if (manualValuesByTagId[tagId] !== undefined) return manualValuesByTagId[tagId];
        if (typeof formulaValuesByTagId[tagId] === "number") return String(formulaValuesByTagId[tagId]);
        return "";
    };

    const handleManualValueChange = (tagId: string, value: string) => {
        setManualValuesByTagId((prev) => ({ ...prev, [tagId]: value }));
        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const commitManualValue = (tagId: string) => {
        const value = manualValuesByTagId[tagId] ?? "";
        if (value.trim() !== "" && !Number.isNaN(Number(value))) {
            setFormulaValuesByTagId((prev) => ({ ...prev, [tagId]: Number(value) }));
        }
        setEditingFormulaTagId(null);
    };

    const hasTagNumericValue = (tagId?: string) => {
        if (!tagId) return false;
        const manualValue = manualValuesByTagId[tagId];
        if (manualValue !== undefined && manualValue !== "") {
            return !Number.isNaN(Number(manualValue));
        }
        return typeof formulaValuesByTagId[tagId] === "number";
    };

    const handleValidateFormula = async () => {
        if (!settingScheduleTaskId) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needSchedule"));
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.needSchedule"));
            setIsFormulaValidated(false);
            return;
        }

        if (!normalizedFormulaForApi.trim() || selectedFormulaTagIds.length === 0) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.validateNeedScheduleAndTagAndFormula"));
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedScheduleAndTagAndFormula"));
            setIsFormulaValidated(false);
            return;
        }

        const formulaValueMap: Record<string, number> = {};
        for (const tagId of selectedFormulaTagIds) {
            const rawValue = manualValuesByTagId[tagId];
            const resolvedValue = rawValue !== undefined && rawValue !== "" ? Number(rawValue) : formulaValuesByTagId[tagId];

            if (typeof resolvedValue !== "number" || Number.isNaN(resolvedValue)) {
                setSettingErrorText(t("equipmentManagement.tagDialog.messages.validateNeedNumericValues"));
                setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedNumericValues"));
                setIsFormulaValidated(false);
                return;
            }

            formulaValueMap[tagId] = resolvedValue;
        }

        try {
            setIsValidatingFormula(true);
            setSettingErrorText("");
            await tagService.validateFormula({
                formula: normalizedFormulaForApi,
                formulaTags: selectedFormulaTagIds.map((tagId) => ({ tag: tagId, value: formulaValueMap[tagId] })),
            });
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateSuccess"));
            setIsFormulaValidated(true);
        } catch (error) {
            console.error("Failed to validate formula", error);
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateFailed"));
            setIsFormulaValidated(false);
        } finally {
            setIsValidatingFormula(false);
        }
    };

    const canConfirmSetting = useMemo(() => {
        if (!settingScheduleTaskId) return false;
        if (settingMode === "source") {
            return !!settingSourceId && !!settingTagPath;
        }
        return !!normalizedFormulaForApi.trim() && selectedFormulaTagIds.length > 0 && isFormulaValidated;
    }, [settingMode, settingScheduleTaskId, settingSourceId, settingTagPath, normalizedFormulaForApi, selectedFormulaTagIds, isFormulaValidated]);

    const handleConfirmSetting = () => {
        if (!detail) return;

        if (!settingScheduleTaskId) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needSchedule"));
            return;
        }

        if (settingMode === "source" && (!settingSourceId || !settingTagPath)) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needSourceAndTag"));
            return;
        }

        if (settingMode === "custom" && (!normalizedFormulaForApi.trim() || selectedFormulaTagIds.length === 0 || !isFormulaValidated)) {
            setSettingErrorText(t("equipmentManagement.tagDialog.messages.needValidatedFormula"));
            return;
        }

        const nextFormulaTagLookup = settingMode === "custom"
            ? Object.fromEntries(
                selectedFormulaTagIds.map((id) => [
                    id,
                    formulaTagOptions.find((tag) => tag.id === id)?.displayName || detail.formulaTagLookup?.[id] || id,
                ]),
            )
            : detail.formulaTagLookup ?? {};

        setDetail({
            ...detail,
            scheduledTaskId: settingScheduleTaskId,
            tagPath: settingMode === "source" ? settingTagPath : detail.tagPath,
            tagType: settingMode === "source" ? 2 : 9,
            formula: settingMode === "custom" ? normalizedFormulaForApi : detail.formula,
            formulaTags: settingMode === "custom" ? JSON.stringify(selectedFormulaTagIds) : detail.formulaTags,
            formulaTagLookup: settingMode === "custom" ? nextFormulaTagLookup : detail.formulaTagLookup,
            metadata: detail.metadata,
        });
        setSettingErrorText("");
        setSettingDialogOpen(false);
    };

    const handleSubmit = async () => {
        if (!canSubmit || !detail) return;

        const nextFormulaTagLookup = settingMode === "custom"
            ? Object.fromEntries(
                selectedFormulaTagIds.map((id) => [
                    id,
                    formulaTagOptions.find((tag) => tag.id === id)?.displayName || detail.formulaTagLookup?.[id] || id,
                ]),
            )
            : detail.formulaTagLookup ?? {};

        const payload: TagEditPayload = {
            scheduledTaskId: settingScheduleTaskId || detail.scheduledTaskId,
            tagPath: settingMode === "source" ? (settingTagPath || detail.tagPath) : detail.tagPath,
            tagType: settingMode === "source" ? 2 : 9,
            formula: settingMode === "custom" ? normalizedFormulaForApi : detail.formula,
            formulaTags: settingMode === "custom" ? JSON.stringify(selectedFormulaTagIds) : detail.formulaTags,
            formulaTagLookup: settingMode === "custom" ? nextFormulaTagLookup : detail.formulaTagLookup,
            metadata: detail.metadata,
            unit: form.unit.trim(),
            aiTraining: form.aiTraining,
            status: form.status,
            translations: form.translations
                .map((item) => ({
                    ...item,
                    id: item.id || EMPTY_ID,
                    displayName: item.displayName.trim(),
                    description: (item.description ?? "").trim(),
                }))
                .filter((item) => item.locale === "en-US" || item.displayName !== "" || item.description !== ""),
        };

        await onSubmit(payload);
    };

    return {
        form,
        detail,
        isFetchingDetail,
        settingDialogOpen,
        setSettingDialogOpen,
        settingMode,
        setSettingMode,
        settingScheduleTaskId,
        setSettingScheduleTaskId,
        settingSourceId,
        setSettingSourceId,
        settingTagPath,
        setSettingTagPath,
        settingFormula,
        setSettingFormula,
        scheduleOptions,
        sourceOptions,
        tagOptions,
        settingTagOptions,
        settingTagValue,
        formulaTagOptions,
        isLoadingSchedules,
        isLoadingSources,
        isLoadingSettingTags,
        isLoadingSettingValue,
        isLoadingFormulaTags,
        settingErrorText,
        setSettingErrorText,
        formulaValidationText,
        setFormulaValidationText,
        isFormulaValidated,
        setIsFormulaValidated,
        isValidatingFormula,
        selectedFormulaTagIds,
        setSelectedFormulaTagIds,
        formulaEntries,
        formulaInputRef,
        normalizedFormulaForApi,
        editingFormulaTagId,
        appendFormulaText,
        handleToggleEditFormulaTagId,
        handleRemoveFormulaToken,
        hasTagNumericValue,
        getTagInputValue,
        handleManualValueChange,
        commitManualValue,
        canSubmit,
        canConfirmSetting,
        handleChange,
        handleClose,
        handleCloseSettingDialog,
        handleSelectFormulaTag,
        handleValidateFormula,
        handleConfirmSetting,
        handleSubmit,
        submitting,
    };
};

export type UseTagEditDialogStateResult = ReturnType<typeof useTagEditDialogState>;
