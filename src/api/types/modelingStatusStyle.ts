/**
 * Equipment Status Enum
 */
export const EquipmentStatusEnum = {
    DELETED: -1,
    DISABLED: 0,
    ENABLED: 1,
} as const;

export type EquipmentStatusEnum = typeof EquipmentStatusEnum[keyof typeof EquipmentStatusEnum];

/**
 * Equipment Status Config
 */
export const EQUIPMENT_STATUS_CONFIG = {
    [EquipmentStatusEnum.DELETED]: {
        value: EquipmentStatusEnum.DELETED,
        label: 'equipmentStatus.deleted',
        style: 'bg-red-100 text-red-700',
    },
    [EquipmentStatusEnum.DISABLED]: {
        value: EquipmentStatusEnum.DISABLED,
        label: 'equipmentStatus.disabled',
        style: 'bg-yellow-100 text-yellow-700',
    },
    [EquipmentStatusEnum.ENABLED]: {
        value: EquipmentStatusEnum.ENABLED,
        label: 'equipmentStatus.enabled',
        style: 'bg-green-100 text-green-700',
    },
};

export const EQUIPMENT_STATUS_OPTIONS = Object.values(EQUIPMENT_STATUS_CONFIG).filter(
    config => config.value !== EquipmentStatusEnum.DELETED
);
