export type NotificationItem = {
    label: string;
    value: string;
};

export const notifications: NotificationItem[] = [
    {
        label: "AHU-02 supply temperature exceeded limit",
        value: "Detected 2 minutes ago · Action required",
    },
    {
        label: "Chiller plant load balancing scheduled",
        value: "Updated 18 minutes ago · System Auto",
    },
    {
        label: "Energy efficiency report generated",
        value: "Published 1 hour ago · Daily summary",
    },
];
