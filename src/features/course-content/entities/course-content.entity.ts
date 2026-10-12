export interface CourseLesson {
    id: string;
    sectionId: string;
    title: string;
    videoUrl: string | null;
    notes: string | null;
    resourceUrl: string | null;
    order: number;
}

export interface CourseSection {
    id: string;
    title: string;
    order: number;
    lessons: CourseLesson[];
}

export interface CourseDoc {
    id: string;
    label: string;
    url: string;
}

export interface CourseContent {
    id: string;
    title: string;
    slug: string;
    repositoryUrl: string | null;
    slidesUrl: string | null;
    docs: CourseDoc[];
    sections: CourseSection[];
}
