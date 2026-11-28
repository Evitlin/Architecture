export type Role = 'Administrator' | 'User';

export interface LinkDto {
  rel: string;
  href: string;
  method: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  links?: LinkDto[];
}

export interface ArchitecturalStyle {
  id: number;
  name: string;
  description: string;
  startYear: number;
  endYear: number;
  links?: LinkDto[];
}

export interface Building {
  id: number;
  name: string;
  address: string;
  city: string;
  description: string;
  architect?: string | null;
  yearBuilt: number;
  architecturalStyleId: number;
  imageUrl?: string | null;
  links?: LinkDto[];
}

export interface Comment {
  id: number;
  content: string;
  rating: number;
  createdAt: string;
  buildingId: number;
  userId: number;
  links?: LinkDto[];
}

export interface BuildingDetails {
  building: Building;
  architecturalStyle: ArchitecturalStyle;
  comments: Comment[];
  links?: LinkDto[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  username: string;
  role: Role;
  userId: number;
}

export interface UserDto {
  id: number;
  username: string;
  role: Role;
}
