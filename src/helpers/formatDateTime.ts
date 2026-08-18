const taipeiMinuteFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
});

const formatDateTime = (value?: string | Date | null) => {
    if (!value) return "-";

    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    const parts = taipeiMinuteFormatter.formatToParts(date);
    const valueByType = Object.fromEntries(parts.map((part) => [part.type, part.value]));

    return `${valueByType.year}-${valueByType.month}-${valueByType.day} ${valueByType.hour}:${valueByType.minute}`;
};

export default formatDateTime;