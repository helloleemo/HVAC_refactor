export interface MenuList {
    id: string;
    parentId: string | null;
    displayName: string;
    route: string;
    icon: string;
    displayOrder: number;
    children: MenuList[];
}