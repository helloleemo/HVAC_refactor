
export const getYesOrNoText = (
    yesOrNo: number | string | boolean,
    t: (key: string) => string
) => {
    if (typeof yesOrNo === "boolean") {
        return yesOrNo ? t("shared.yes") : t("shared.no");
    } else if (typeof yesOrNo === "number") {
        return yesOrNo === 1 ? t("shared.yes") : t("shared.no");
    } else if (typeof yesOrNo === "string") {
        return yesOrNo === "1" ? t("shared.yes") : t("shared.no");
    }
    return JSON.stringify(yesOrNo);
};