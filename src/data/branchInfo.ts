/**
 * Fixed facts about each branch. Kept free of build-time imports so
 * vite.config.ts can use it to write the per-branch link-preview pages.
 */
export type BranchId = 'financial-district' | 'gowlidoddi';

export interface BranchInfo {
  id: BranchId;
  slug: string;
  name: string;
  locality: string;
  audience: string;
  address: string;
}

export const BRANCH_INFO: Record<BranchId, BranchInfo> = {
  gowlidoddi: {
    id: 'gowlidoddi',
    slug: 'gowlidoddi',
    name: 'NestLife Gowlidoddi',
    locality: 'Gowlidoddi',
    audience: 'Men & Women',
    address: 'Plot No. 62, Padmasree Gardens, Gowlidoddi, Near Q-City & Wipro Circle Road, Hyderabad 500032',
  },
  'financial-district': {
    id: 'financial-district',
    slug: 'financial-district',
    name: 'NestLife Financial District',
    locality: 'Financial District',
    audience: 'Men & Women',
    address:
      'Plot No. 22, Road No. 2A, Sai Signature Lane, behind WaveRock Building, Financial District, Nanakramguda, Hyderabad 500032',
  },
};
