import type { Project } from "@/app/types";

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || "http://localhost:5173"

export async function getProjects(): Promise<Project[]> {
    const res = await fetch(`${CMS_URL}/api/projects`, {
        next: { revalidate: 60 },
    })
    if (!res.ok) {
        throw new Error(`[CMS_ERROR] Failed to fetch projects: HTTP ${res.status}`)
    }
    const data = await res.json()
    if (!Array.isArray(data)) {
        throw new Error(`[CMS_ERROR] Invalid projects payload returned by CMS`)
    }
    return data
}
