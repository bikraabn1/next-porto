export interface ExperienceItem {
    period: string
    role: string
    company: string
    highlights: string[]
    stack: string[]
}

const CMS_URL = process.env.CMS_URL || process.env.NEXT_PUBLIC_CMS_URL || "http://localhost:5173"

export async function getExperiences(): Promise<ExperienceItem[]> {
    const res = await fetch(`${CMS_URL}/api/experiences`, {
        next: { revalidate: 60 },
    })
    if (!res.ok) {
        throw new Error(`[CMS_ERROR] Failed to fetch experiences: HTTP ${res.status}`)
    }
    const data = await res.json()
    if (!Array.isArray(data)) {
        throw new Error(`[CMS_ERROR] Invalid experiences payload returned by CMS`)
    }
    return data
}
