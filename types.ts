
export type Section = 'A' | 'B' | 'C' | 'D';
export type Gender = 'Male' | 'Female' | 'Other';
export type ApronType = 'White' | 'Blue';

export interface ClassSession {
  subject: string;
  time: string;
  isLab: boolean;
  apronType?: ApronType;
  labManual?: string;
}

export interface DaySchedule {
  day: string;
  classes: ClassSession[];
  isLabDay?: boolean;
}

export interface Timetable {
  section: Section;
  postedBy: string;
  schedule: DaySchedule[];
}

export interface SharedResource {
  id: string;
  ownerName: string;
  ownerSection: Section;
  ownerRoll: string;
  ownerGender: Gender;
  itemNames: string[];
  timestamp: number;
}

export interface LabRequest {
  id: string;
  requesterName: string;
  requesterSection: Section;
  requirement: string;
  targetGender: Gender | 'All';
  targetSections: Section[];
  timestamp: number;
  aiVerificationResult?: string;
}

export interface AppNotification {
  id: string;
  type: 'request' | 'info';
  title: string;
  message: string;
  fromName: string;
  fromSection: Section;
  targetGender: Gender | 'All';
  targetSections: Section[];
  timestamp: number;
  read: boolean;
}

export interface User {
  name: string;
  section: Section;
  rollNumber: string;
  gender: Gender;
  isVerified: boolean;
  isFirstPoster?: boolean;
}
