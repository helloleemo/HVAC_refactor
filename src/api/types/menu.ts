export interface MenuList {
    id: string;
    parentId: string;
    displayName: string;
    route: string;
    icon: string;
    displayOrder: number;
    children: string[];
}