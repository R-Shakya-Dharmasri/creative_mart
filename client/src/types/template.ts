export interface Template {
  id: string | number;
  title: string;
  category: string;
  subcategory?: string;
  image: string;
  downloads: number;
  fileType: string;
}