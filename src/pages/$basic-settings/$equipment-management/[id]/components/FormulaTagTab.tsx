import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { tagService } from "@/api/services/tagService";
import type { ScheduledTaskItem } from "@/api/types/scheduleTask";
import { AiTrainingFlagNum, ConfigStatusNum, type TranslationResponse } from "@/api/types/shared";
import type { TagAddRequest, TagItem } from "@/api/types/tag";
import FORMULAS from "../helpers/formulas";
import { useTranslation } from "react-i18next";

interface FormulaTagTabProps {
    equipmentId: string;
    scheduleOptions: ScheduledTaskItem[];
    selectedScheduleTaskId: string;
    onScheduleChange: (nextId: string) => void;
    translations: TranslationResponse[];
    setTranslations: Dispatch<SetStateAction<TranslationResponse[]>>;
    onRefresh?: () => void | Promise<void>;
    onClose: () => void;
    onError?: (message: string) => void;
    submitRef?: React.MutableRefObject<(() => Promise<void>) | null>;
}

const EMPTY_ID = "00000000-0000-0000-0000-000000000000";

const FormulaTagTab = ({
    equipmentId,
    scheduleOptions,
    selectedScheduleTaskId,
    onScheduleChange,
    translations,
    onRefresh,
    onClose,
    onError,
    submitRef,
}: FormulaTagTabProps) => {
    const { t } = useTranslation("basicSettings");
    const [formulaTagOptions, setFormulaTagOptions] = useState<TagItem[]>([]);
    const [selectedFormulaTagIds, setSelectedFormulaTagIds] = useState<string[]>([]);
    const [formulaExpression, setFormulaExpression] = useState<string>("");
    const [formulaEntries, setFormulaEntries] = useState<Array<{ id: string; kind: "tag" | "text"; label: string; raw: string; tagId?: string }>>([]);

    const buildFormulaEntries = (expression: string) => {
        if (!expression.trim()) {
            return [];
        }

        const tagTokenMap = Object.fromEntries(
            formulaTagOptions.map((tag) => [String(tag.displayName || tag.id).trim(), tag.id]),
        );
        const entries: Array<{ id: string; kind: "tag" | "text"; label: string; raw: string; tagId?: string }> = [];
        const tagPattern = /\[[^\]]+\]/g;
        let lastIndex = 0;

        for (const match of expression.matchAll(tagPattern)) {
            const rawToken = match[0];
            const tokenText = rawToken.slice(1, -1).trim();
            const tagId = tagTokenMap[tokenText] || formulaTagOptions.find((tag) => tag.id === tokenText)?.id;

            if (match.index !== undefined && match.index > lastIndex) {
                const textValue = expression.slice(lastIndex, match.index);
                if (textValue) {
                    entries.push({ id: `text-${lastIndex}`, kind: "text", label: textValue, raw: textValue });
                }
            }

            entries.push({
                id: `tag-${tagId || tokenText}-${match.index ?? lastIndex}`,
                kind: "tag",
                label: tokenText,
                raw: rawToken,
                tagId: tagId,
            });

            lastIndex = (match.index ?? 0) + rawToken.length;
        }

        if (lastIndex < expression.length) {
            const remainingText = expression.slice(lastIndex);
            if (remainingText) {
                entries.push({ id: `text-${lastIndex}`, kind: "text", label: remainingText, raw: remainingText });
            }
        }

        return entries;
    };
    const [formulaValuesByTagId, setFormulaValuesByTagId] = useState<Record<string, number>>({});
    const [manualValuesByTagId, setManualValuesByTagId] = useState<Record<string, string>>({});
    const [formulaValidationText, setFormulaValidationText] = useState<string>("");
    const [editingTagId, setEditingTagId] = useState<string | null>(null);
    const [isFormulaValidated, setIsFormulaValidated] = useState(false);
    const [isLoadingFormulaTags, setIsLoadingFormulaTags] = useState(false);
    const [isValidatingFormula, setIsValidatingFormula] = useState(false);

    const formulaTagLookup = useMemo(
        () => Object.fromEntries(formulaTagOptions.map((tag) => [tag.id, tag.displayName || tag.id])),
        [formulaTagOptions],
    );

    const canSubmitFormulaTag = useMemo(() => {
        return !!selectedScheduleTaskId && selectedFormulaTagIds.length > 0 && !!formulaExpression.trim() && isFormulaValidated;
    }, [selectedScheduleTaskId, selectedFormulaTagIds, formulaExpression, isFormulaValidated]);

    const normalizeFormulaForApi = useMemo(() => {
        if (!formulaExpression.trim()) return "";

        return formulaExpression.replace(/\[([^\]]+)\]/g, (_, rawToken) => {
            const token = String(rawToken).trim();
            const matchedTag = formulaTagOptions.find((item) => {
                const label = (item.displayName || "").trim();
                return label === token || item.id === token;
            });

            return matchedTag ? `[${matchedTag.id}]` : `[${token}]`;
        });
    }, [formulaExpression, formulaTagOptions]);

    useEffect(() => {
        const fetchFormulaTags = async () => {
            try {
                setIsLoadingFormulaTags(true);
                const data = await tagService.getList({ page: 1, pageSize: 9999 });
                const items = data.items ?? [];
                setFormulaTagOptions(items);
            } catch (error) {
                console.error("Failed to fetch tag list for formula builder", error);
                setFormulaTagOptions([]);
                setFormulaValidationText(t("equipmentManagement.tagDialog.messages.fetchFormulaTagsFailed"));
            } finally {
                setIsLoadingFormulaTags(false);
            }
        };

        void fetchFormulaTags();
    }, []);

    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    const insertFormulaTextAtCursor = (value: string) => {
        const input = inputRef.current;
        const start = input?.selectionStart ?? formulaExpression.length;
        const end = input?.selectionEnd ?? formulaExpression.length;
        const nextExpression = formulaExpression.slice(0, start) + value + formulaExpression.slice(end);

        setFormulaExpression(nextExpression);
        setFormulaValidationText("");
        setIsFormulaValidated(false);

        requestAnimationFrame(() => {
            input?.focus();
            const nextCursorPosition = start + value.length;
            input?.setSelectionRange?.(nextCursorPosition, nextCursorPosition);
        });
    };

    const handleFormulaInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormulaExpression(event.target.value);
        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const appendFormulaText = (token: string) => {
        const cleanToken = token.trim();
        if (!cleanToken) return;

        insertFormulaTextAtCursor(cleanToken);
    };

    const handleSelectFormulaTag = async (tag: TagItem) => {
        if (selectedFormulaTagIds.includes(tag.id)) return;

        const tagLabel = tag.displayName?.trim() || tag.id;
        const formattedTag = `[${tagLabel}]`;

        setSelectedFormulaTagIds((prev) => [...prev, tag.id]);
        insertFormulaTextAtCursor(formattedTag);

        try {
            const values = await tagService.getLatestValue({ tagIds: [tag.id] });
            const latestValue = values.find((item) => item.dataTagId === tag.id)?.numericValue;

            if (typeof latestValue === "number") {
                setFormulaValuesByTagId((prev) => ({ ...prev, [tag.id]: latestValue }));
                setManualValuesByTagId((prev) => ({ ...prev, [tag.id]: String(latestValue) }));
            }
        } catch (error) {
            console.error("Failed to get latest value for selected formula tag", error);
        }
    };

    const handleRemoveFormulaToken = (entryId: string) => {
        const removedEntry = formulaEntries.find((entry) => entry.id === entryId);
        if (!removedEntry) return;

        if (removedEntry.kind === "tag") {
            const tagId = removedEntry.tagId;
            const tagLabel = removedEntry.label;

            setFormulaExpression((prev) => prev.replace(new RegExp(`\\[${tagLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`, "g"), ""));

            if (tagId) {
                setSelectedFormulaTagIds((prev) => prev.filter((id) => id !== tagId));
                setFormulaValuesByTagId((prev) => {
                    const next = { ...prev };
                    delete next[tagId];
                    return next;
                });
                setManualValuesByTagId((prev) => {
                    const next = { ...prev };
                    delete next[tagId];
                    return next;
                });
            }
        }

        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const getTagInputValue = (tagId: string) => {
        if (manualValuesByTagId[tagId] !== undefined) {
            return manualValuesByTagId[tagId];
        }

        if (typeof formulaValuesByTagId[tagId] === "number") {
            return String(formulaValuesByTagId[tagId]);
        }

        return "";
    };

    const handleManualValueChange = (tagId: string, value: string) => {
        setManualValuesByTagId((prev) => ({ ...prev, [tagId]: value }));
        setFormulaValidationText("");
        setIsFormulaValidated(false);
    };

    const handleChipEditValue = (tagId: string) => {
        setEditingTagId((prev) => (prev === tagId ? null : tagId));
    };

    const commitManualValue = (tagId: string) => {
        const value = manualValuesByTagId[tagId] ?? "";
        if (value.trim() !== "" && !Number.isNaN(Number(value))) {
            setFormulaValuesByTagId((prev) => ({ ...prev, [tagId]: Number(value) }));
        }
        setEditingTagId(null);
    };

    const hasTagNumericValue = (tagId?: string) => {
        if (!tagId) return false;

        const manualValue = manualValuesByTagId[tagId];
        if (manualValue !== undefined && manualValue !== "") {
            return !Number.isNaN(Number(manualValue));
        }

        return typeof formulaValuesByTagId[tagId] === "number";
    };

    useEffect(() => {
        setFormulaEntries(buildFormulaEntries(formulaExpression));
    }, [formulaExpression, formulaTagOptions]);

    useEffect(() => {
        if (!submitRef) return;
        submitRef.current = handleSubmitFormulaTag;

        return () => {
            submitRef.current = null;
        };
    }, [submitRef]);

    const handleValidateFormula = async () => {
        if (!selectedScheduleTaskId || selectedFormulaTagIds.length === 0 || !formulaExpression.trim()) {
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedScheduleAndTagAndFormula"));
            setIsFormulaValidated(false);
            return;
        }

        const formulaValueMap: Record<string, number> = {};

        for (const tagId of selectedFormulaTagIds) {
            const rawValue = manualValuesByTagId[tagId];
            const resolvedValue = rawValue !== undefined && rawValue !== "" ? Number(rawValue) : formulaValuesByTagId[tagId];

            if (typeof resolvedValue !== "number" || Number.isNaN(resolvedValue)) {
                setFormulaValidationText(t("equipmentManagement.tagDialog.messages.validateNeedNumericValues"));
                setIsFormulaValidated(false);
                return;
            }

            formulaValueMap[tagId] = resolvedValue;
        }

        try {
            setIsValidatingFormula(true);
            setFormulaValuesByTagId((prev) => ({ ...prev, ...formulaValueMap }));

            const payload = {
                formula: normalizeFormulaForApi,
                formulaTags: selectedFormulaTagIds.map((id) => ({
                    tag: id,
                    value: formulaValueMap[id],
                })),
            };

            await tagService.validateFormula(payload);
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

    const handleSubmitFormulaTag = async () => {
        if (!canSubmitFormulaTag) {
            setFormulaValidationText(t("equipmentManagement.tagDialog.messages.needValidatedFormula"));
            return;
        }

        try {
            onError?.("");

            // 自訂公式的payload
            const payload: TagAddRequest = {
                equipmentId,
                scheduledTaskId: selectedScheduleTaskId,
                tagPath: "",
                tagType: 9,
                formula: normalizeFormulaForApi,
                formulaTags: JSON.stringify(selectedFormulaTagIds),
                formulaTagLookup: Object.fromEntries(
                    selectedFormulaTagIds.map((id) => [
                        id,
                        formulaTagLookup[id] || id,
                    ]),
                ),
                metadata: "",
                unit: "",
                aiTraining: AiTrainingFlagNum.NO,
                status: ConfigStatusNum.ENABLED,
                translations: translations
                    .map((item) => ({
                        ...item,
                        id: item.id || EMPTY_ID,
                    }))
                    .filter((item) => item.displayName.trim() || item.description?.trim()),
            };

            await tagService.add(payload);
            await onRefresh?.();
            onClose();
        } catch (error) {
            console.error("Failed to add formula tag", error);
            onError?.(t("equipmentManagement.tagDialog.messages.addFormulaFailed"));
        }
    };

    return (
        <Box>

            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 2 }}>
                <Box>
                    <TextField
                        select
                        fullWidth
                        label={t("equipmentManagement.tagDialog.settingDialog.schedule")}
                        value={selectedScheduleTaskId}
                        onChange={(event) => onScheduleChange(event.target.value)}
                        disabled={scheduleOptions.length === 0}
                        sx={{ my: 2 }}
                    >
                        {scheduleOptions.length === 0 ? (
                            <MenuItem value="" disabled>
                                {t("equipmentManagement.tagDialog.settingDialog.noSchedules")}
                            </MenuItem>
                        ) : (
                            scheduleOptions.map((schedule) => (
                                <MenuItem key={schedule.id} value={schedule.id}>
                                    {schedule.taskName || schedule.cronExpression}
                                </MenuItem>
                            ))
                        )}
                    </TextField>

                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        {t("equipmentManagement.tagDialog.customSetting.availableTags")}
                    </Typography>

                    {isLoadingFormulaTags ? (
                        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                            <CircularProgress size={22} />
                        </Box>
                    ) : (
                        <Stack spacing={1} sx={{ maxHeight: 300, overflowY: "auto", p: 1 }}>
                            {formulaTagOptions.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    {t("equipmentManagement.tagDialog.customSetting.noTags")}
                                </Typography>
                            ) : (
                                formulaTagOptions.map((tag) => {
                                    const label = tag.displayName || tag.id;
                                    const isSelected = selectedFormulaTagIds.includes(tag.id);

                                    return (
                                        <Button
                                            key={tag.id}
                                            variant={isSelected ? "contained" : "outlined"}
                                            size="small"
                                            onClick={() => handleSelectFormulaTag(tag)}
                                            disabled={isSelected}
                                            sx={{ justifyContent: "flex-start", width: "fit-content" }}
                                        >
                                            {label}
                                        </Button>
                                    );
                                })
                            )}
                        </Stack>
                    )}
                </Box>

                <Box sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        {t("equipmentManagement.tagDialog.customSetting.formulaSetting")}
                    </Typography>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
                        {FORMULAS.map((item) => (
                            <Button
                                key={item.label}
                                variant="outlined"
                                size="small"
                                onClick={() => appendFormulaText(item.value)}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </Box>
                    {formulaValidationText ? (
                        <Alert severity={isFormulaValidated ? "success" : "error"} sx={{ mt: 2 }}>
                            {formulaValidationText}
                        </Alert>
                    ) : null}
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
                        {t("equipmentManagement.tagDialog.customSetting.formulaInput")}
                    </Typography>
                    <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 2 }}>

                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            inputRef={inputRef}
                            value={formulaExpression}
                            onChange={handleFormulaInputChange}
                            placeholder={t("equipmentManagement.tagDialog.customSetting.formulaPlaceholder")}
                            sx={{
                                ".MuiInputBase-root": {
                                    p: 1.5,
                                    minHeight: 88,
                                    backgroundColor: "rgba(0, 0, 0, 0.01)",
                                    mb: 5,
                                },
                            }}
                        />

                        <Button
                            variant="outlined"
                            onClick={handleValidateFormula}
                            disabled={isValidatingFormula || selectedFormulaTagIds.length === 0 || !formulaExpression.trim()}
                        >
                            {isValidatingFormula
                                ? t("equipmentManagement.tagDialog.customSetting.validating")
                                : t("equipmentManagement.tagDialog.customSetting.validateFormula")}
                        </Button>

                    </Box>

                    {formulaEntries.length > 0 ? (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, my: 2 }}>
                            {formulaEntries.map((entry) => {
                                if (entry.kind === "text") {
                                    return (
                                        <Typography
                                            key={entry.id}
                                            component="span"
                                            sx={{
                                                fontSize: 14,
                                                lineHeight: 1.6,
                                                color: "text.primary",
                                                whiteSpace: "pre-wrap",
                                            }}
                                        >
                                            {entry.label}
                                        </Typography>
                                    );
                                }

                                const hasValue = hasTagNumericValue(entry.tagId);
                                const chipColor = editingTagId === entry.tagId ? "primary" : hasValue ? "success" : "warning";

                                return (
                                    <Chip
                                        key={entry.id}
                                        label={entry.label}
                                        clickable
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            handleChipEditValue(entry.tagId ?? "");
                                        }}
                                        onDelete={() => handleRemoveFormulaToken(entry.id)}
                                        color={chipColor}
                                        variant={editingTagId === entry.tagId ? "filled" : "outlined"}
                                    />
                                );
                            })}
                        </Box>
                    ) : null}

                    {editingTagId ? (
                        <Box sx={{ mb: 2 }}>
                            <TextField
                                fullWidth
                                size="small"
                                value={getTagInputValue(editingTagId)}
                                onChange={(event) => handleManualValueChange(editingTagId, event.target.value)}
                                onBlur={() => commitManualValue(editingTagId)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        commitManualValue(editingTagId);
                                        event.currentTarget.blur();
                                    }
                                }}
                                label={
                                    typeof formulaValuesByTagId[editingTagId] === "number"
                                        ? `${t("equipmentManagement.tagDialog.sourceSetting.instantValue")} ${formulaValuesByTagId[editingTagId]}`
                                        : t("equipmentManagement.tagDialog.customSetting.inputValue")
                                }
                                placeholder={t("equipmentManagement.tagDialog.customSetting.inputValuePlaceholder")}
                            />
                        </Box>
                    ) : null}





                </Box>
            </Box>




        </Box>
    );
};

export default FormulaTagTab;
