export type Project = {
    slug?: string
    title: string
    description: string
    imageLink: string
    techStack: string[]
    githubLink?: string
    webLink?: string
    isInternal: boolean
    featured?: boolean
    order?: number
}

export type Certification = { 
    name: string, 
    url: string 
}
