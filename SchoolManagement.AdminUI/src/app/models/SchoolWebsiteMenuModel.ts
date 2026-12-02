export interface SchoolWebsiteMenu {
  schoolWebsiteMenuId: number;
  schoolPageId: number | null;
  menuTitle: string;
  pageTitle: string;
  slug: string;
  parentId: number | null;
  menuOrder: number;
  isVisible: boolean;
}