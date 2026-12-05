export type Socials = Partial<Record<"github" | "linkedin" | "twitter" | "website" | "youtube", string>>;

export type Profile = {
  id: number;
  full_name: string;
  headline: string;
  bio: string;
  location: string | null;
  public_email: string | null;
  avatar_path: string | null;
  resume_path: string | null;
  socials: Socials;
  updated_at: string;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  tech_stack: string[];
  cover_path: string | null;
  gallery_paths: string[];
  repo_url: string | null;
  live_url: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
  started_on: string | null;
  finished_on: string | null;
  created_at: string;
  updated_at: string;
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issued_on: string | null;
  expires_on: string | null;
  credential_id: string | null;
  credential_url: string | null;
  file_path: string | null;
  thumbnail_path: string | null;
  description: string;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Skill = {
  id: string;
  name: string;
  category: string;
  level: number | null;
  published: boolean;
  sort_order: number;
};

export type TimelineItem = {
  id: string;
  kind: "work" | "education";
  title: string;
  organization: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  description: string;
  published: boolean;
  sort_order: number;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  body: string;
  is_read: boolean;
  created_at: string;
};
