import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Education {
    endDate: string;
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startDate: string;
}
export interface Document {
    id: bigint;
    name: string;
    user: Principal;
    description: string;
    timestamp: bigint;
    fileReference: ExternalBlob;
}
export interface CoverLetter {
    id: bigint;
    companyTitle: string;
    tailoredSkills: Array<string>;
    body: string;
    jobId: bigint;
    fullText: string;
    closing: string;
    timestamp: bigint;
    intro: string;
    profileHighlights: string;
}
export interface Profile {
    contactInfo: ContactInfo;
    education: Array<Education>;
    workHistory: Array<WorkExperience>;
    resumeFile?: ResumeFile;
    summary: string;
    resumeText: string;
    timestamp: bigint;
    skills: Array<string>;
}
export interface ResumeFile {
    file: ExternalBlob;
    mimeType: string;
    filename: string;
}
export interface ChatSession {
    id: bigint;
    messages: Array<ChatMessage>;
    name: string;
    timestamp: bigint;
}
export interface WorkExperience {
    endDate: string;
    description: string;
    company: string;
    position: string;
    skills: Array<string>;
    startDate: string;
}
export interface JobEntry {
    id: bigint;
    title: string;
    responsibilities: string;
    description: string;
    seniority: string;
    company: string;
    timestamp: bigint;
    analysis: JobAnalysis;
    skills: Array<string>;
    postingFile?: ExternalBlob;
    postingText: string;
}
export interface ChatMessage {
    id: bigint;
    content: string;
    isUser: boolean;
    sender: string;
    timestamp: bigint;
    sessionId: bigint;
}
export interface JobAnalysis {
    roleType: string;
    responsibilities: Array<string>;
    seniority: string;
    keySkills: Array<string>;
    keywords: Array<string>;
}
export interface ContactInfo {
    linkedin: string;
    name: string;
    email: string;
    address: string;
    phone: string;
}
export interface UserProfile {
    name: string;
    hasCreatedProfile: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createChatSession(name: string, messages: Array<ChatMessage>): Promise<ChatSession>;
    createCoverLetter(jobId: bigint, intro: string, body: string, closing: string, tailoredSkills: Array<string>, companyTitle: string, profileHighlights: string, fullText: string): Promise<CoverLetter>;
    createJobEntry(company: string, title: string, skills: Array<string>, responsibilities: string, seniority: string, description: string, postingText: string, postingFile: ExternalBlob | null): Promise<JobEntry>;
    deleteDocument(id: bigint): Promise<void>;
    deleteFile(arg0: ExternalBlob): Promise<void>;
    getAllChatSessionsByUser(user: Principal): Promise<Array<ChatSession>>;
    getAllCoverLettersByUser(user: Principal): Promise<Array<CoverLetter>>;
    getAllJobEntriesByUser(user: Principal): Promise<Array<JobEntry>>;
    getAllProfiles(): Promise<Array<Profile>>;
    getAllProfilesWithContactInfo(): Promise<Array<[Profile, ContactInfo]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChatSession(id: bigint): Promise<ChatSession>;
    getCoverLetter(id: bigint): Promise<CoverLetter>;
    getDocument(id: bigint): Promise<Document>;
    getDocumentsCountByUser(user: Principal): Promise<bigint>;
    getJobEntry(id: bigint): Promise<JobEntry>;
    getProfile(user: Principal): Promise<Profile>;
    getUserChatSessions(user: Principal): Promise<Array<ChatSession>>;
    getUserCoverLetters(user: Principal): Promise<Array<CoverLetter>>;
    getUserDocuments(user: Principal): Promise<Array<Document>>;
    getUserJobEntries(user: Principal): Promise<Array<JobEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveProfile(profile: Profile): Promise<void>;
    updateProfile(profile: Profile): Promise<void>;
    uploadDocument(name: string, description: string, fileReference: ExternalBlob): Promise<Document>;
}
