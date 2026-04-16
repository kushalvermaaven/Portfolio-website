export type Stat = {
  id: number;
  label: string;
  value: string;
  icon: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  codename: string;
  description: string;
  imageUrl: string;
  status: string;
  tags: string[];
  featured: boolean;
};

export type Skill = {
  id: number;
  name: string;
  category: string;
  description: string;
  level: number;
  status: string;
  icon: string;
};

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error ?? "API request failed");
  }

  return data as T;
}

export const api = {
  stats: () => request<Stat[]>("/api/stats"),
  projects: () => request<Project[]>("/api/projects"),
  skills: () => request<Skill[]>("/api/skills"),
  contact: (payload: ContactPayload) =>
    request<{ ok: boolean; id: number; status: string; receivedAt: string }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload)
    })
};
