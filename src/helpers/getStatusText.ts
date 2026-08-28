export const getStatusText = (
    status: number | string,
    t: (key: string) => string
) => {
    if (typeof status !== "number") {
        status = Number(status);
    }
    if (status === 1) return t("shared.statusEnabled");
    if (status === 0) return t("shared.statusDisabled");
    return t("shared.statusUnknown");
};