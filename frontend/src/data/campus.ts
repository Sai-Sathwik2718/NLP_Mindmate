import { Activity, Award, BookOpen, Camera, Code, Database, Heart, Lightbulb, ShieldAlert, Sparkles, Terminal, UserCheck, UserCheck2, type LucideIcon } from "lucide-react";

// Campus content for BVRIT Narsapur (static content carried over from the original dashboard).

export interface Club {
  id: number;
  name: string;
  category: string;
  description: string;
  icon: LucideIcon;
}

export const BVRIT_CLUBS: Club[] = [
  { id: 1, name: "Coding Brigade BVRIT", category: "Technical", description: "Coding contests, DSA practice, hackathons, placement preparation, and core workshops.", icon: Code },
  { id: 2, name: "Data Science Visionary Hub", category: "Technical", description: "AI, Machine Learning, Data Science, NLP, and Computer Vision hands-on hackathons.", icon: Database },
  { id: 3, name: "ISTE Student Chapter", category: "Professional", description: "Technical events, national seminars, paper presentations, and innovation challenges.", icon: Award },
  { id: 4, name: "CSI Student Chapter", category: "Technical", description: "Programming competitions, industrial talks by experts, and algorithmic coding sessions.", icon: Terminal },
  { id: 5, name: "NSS BVRIT", category: "Social Service", description: "Blood donation camps, village development near Narsapur, and community awareness drives.", icon: Heart },
  { id: 6, name: "Sports Club", category: "Sports", description: "Inter-college Cricket tournaments, Volleyball, Badminton leagues, and Athletics track meets.", icon: Activity },
  { id: 7, name: "Cultural Club", category: "Cultural", description: "Dance, Music bands, Drama theater groups, and annual literary fest celebrations.", icon: Sparkles },
  { id: 8, name: "Photography & Media Club", category: "Creative", description: "Photography workshops, videography editing, short films, and campus event coverage.", icon: Camera },
  { id: 9, name: "Entrepreneurship & Innovation Cell", category: "Innovation", description: "Startup mentoring, ideathons, business model pitch competitions, and incubator visits.", icon: Lightbulb },
];

export const BVRIT_FACULTY_SUPPORT = [
  { role: "Faculty Coordinator", name: "Dr. A. Satish Babu", dept: "Department of Computer Science & Engineering", email: "support@bvrit.ac.in", icon: UserCheck2 },
  { role: "Student Counselor", name: "Ms. L. Pallavi", dept: "Student Wellness Cell", email: "wellness@bvrit.ac.in", icon: Heart },
  { role: "Academic Mentor", name: "Mr. K. Praveen Kumar", dept: "Training & Placement Cell", email: "training@bvrit.ac.in", icon: Award },
];

export const BVRIT_WELLNESS_RESOURCES = [
  { title: "Student Counseling Cell", desc: "Confidential emotional counseling and stress release sessions.", icon: Heart },
  { title: "Department Mentors", desc: "Academic guidance and personal mentorship from CSE, IT, ECE, EEE, and Mech faculties.", icon: UserCheck },
  { title: "Anti-Ragging Committee", desc: "Campus safety enforcement, anti-ragging helpline, and student protection.", icon: ShieldAlert },
  { title: "Women's Grievance Cell", desc: "Dedicated safety cell providing counseling, support, and empowerment.", icon: Sparkles },
  { title: "Training & Placement Mentors", desc: "Interview stress management, mock drive prep, and career path counseling.", icon: Award },
  { title: "Academic Counselors", desc: "GPA performance counseling, attendance recovery support, and study planning.", icon: BookOpen },
];

export interface CampusEvent {
  id: number;
  title: string;
  /** ISO date (YYYY-MM-DD) */
  date: string;
  location: string;
  organizer: string;
  category: string;
}

export const BVRIT_EVENTS: CampusEvent[] = [
  { id: 1, title: "BVRIT National Hackathon 2026", date: "2026-07-15", location: "Auditorium Block, BVRIT Narsapur", organizer: "Coding Brigade & CSI Chapter", category: "Hackathon" },
  { id: 2, title: "NLP & Applied AI Bootcamp", date: "2026-07-22", location: "Seminar Hall 2, CSE Block", organizer: "Data Science Visionary Hub", category: "Workshop" },
  { id: 3, title: "Placement Sprint Prep Drive", date: "2026-08-05", location: "T&P Cell Lab 3", organizer: "Training & Placement Cell", category: "Placement" },
  { id: 4, title: "AI & Machine Learning Student Meetup", date: "2026-08-18", location: "CSE Dept Computer Lab 5", organizer: "ISTE BVRIT Chapter", category: "Meetup" },
];

export const COUNSELING_OFFICE = {
  location: "Student Counseling Cell, BVRIT Campus, Narsapur, Telangana.",
  hours: "Monday – Friday: 9:30 AM – 4:30 PM",
};
