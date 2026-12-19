"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, BookOpen, ExternalLink, PlayCircle } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface CourseItem {
  id: string;
  kind: "course" | "video";
  sport: "football" | "cricket";
  title: string;
  titleBn: string;
  provider: string;
  desc: string;
  descBn: string;
  url: string;
  badge: string;
  badgeBn: string;
}

const COURSES: CourseItem[] = [
  // 10 Free Football Courses
  {
    id: "fb-1",
    kind: "course",
    sport: "football",
    title: "FIFA Training Centre",
    titleBn: "ফিফা ট্রেনিং সেন্টার",
    provider: "FIFA",
    desc: "Football coaching, tactics, player development and training sessions.",
    descBn: "ফুটবল কোচিং, কৌশল, খেলোয়াড় উন্নয়ন ও অনুশীলন সেশন।",
    url: "https://www.fifatrainingcentre.com/",
    badge: "Free Resources",
    badgeBn: "ফ্রি রিসোর্স",
  },
  {
    id: "fb-2",
    kind: "course",
    sport: "football",
    title: "FA Playmaker",
    titleBn: "এফএ প্লে-মেকার",
    provider: "England Football",
    desc: "Introduction to grassroots football coaching. Beginner-friendly.",
    descBn: "তৃণমূল ফুটবল কোচিংয়ের প্রাথমিক ও সহজ কোর্স।",
    url: "https://learn.englandfootball.com/",
    badge: "Free Course",
    badgeBn: "ফ্রি কোর্স",
  },
  {
    id: "fb-3",
    kind: "course",
    sport: "football",
    title: "UEFA Grassroots Coaching",
    titleBn: "উয়েফা গ্রাসরুটস কোচিং",
    provider: "UEFA",
    desc: "Coaching fundamentals, player development and grassroots football.",
    descBn: "কোচিংয়ের মূলনীতি, খেলোয়াড় উন্নয়ন ও গ্রাসরুটস ফুটবল।",
    url: "https://www.uefa.com/insideuefa/football-development/technical/grassroots/",
    badge: "Free Resources",
    badgeBn: "ফ্রি রিসোর্স",
  },
  {
    id: "fb-4",
    kind: "course",
    sport: "football",
    title: "FIFA Football Analysis & Tactics",
    titleBn: "ফিফা ফুটবল বিশ্লেষণ ও কৌশল",
    provider: "FIFA",
    desc: "Match analysis, tactics and technical development.",
    descBn: "ম্যাচ বিশ্লেষণ, কৌশল ও টেকনিক্যাল উন্নয়ন।",
    url: "https://www.fifatrainingcentre.com/",
    badge: "Free Resources",
    badgeBn: "ফ্রি রিসোর্স",
  },
  {
    id: "fb-5",
    kind: "course",
    sport: "football",
    title: "The Business of Football",
    titleBn: "ফুটবল ব্যবস্থাপনা ও অর্থনীতি",
    provider: "Open University",
    desc: "Football economics, business and the professional football industry.",
    descBn: "ফুটবল অর্থনীতি, ব্যবস্থাপনা ও পেশাদার ফুটবল শিল্প।",
    url: "https://www.open.edu/openlearn/",
    badge: "Free Learning",
    badgeBn: "ফ্রি কোর্স",
  },
  {
    id: "fb-6",
    kind: "course",
    sport: "football",
    title: "Strength & Conditioning",
    titleBn: "শক্তি ও ফিটনেস ট্রেনিং",
    provider: "NPTEL",
    desc: "Athlete conditioning, exercise programming and strength training.",
    descBn: "খেলোয়াড়দের ফিটনেস, ব্যায়াম ও শক্তি বৃদ্ধির প্রশিক্ষণ।",
    url: "https://onlinecourses.nptel.ac.in/",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "fb-7",
    kind: "course",
    sport: "football",
    title: "Sports Psychology",
    titleBn: "ক্রীড়া মনোবিজ্ঞান",
    provider: "NPTEL",
    desc: "Motivation, concentration and athlete performance.",
    descBn: "মনোযোগ, আত্মবিশ্বাস ও মাঠের পারফরম্যান্স উন্নয়ন।",
    url: "https://onlinecourses.nptel.ac.in/",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "fb-8",
    kind: "course",
    sport: "football",
    title: "Referee Education",
    titleBn: "রেফারি শিক্ষা (FIFA)",
    provider: "FIFA",
    desc: "Laws of the Game, refereeing and match officiating resources.",
    descBn: "খেলার আইন, রেফারিং এবং ম্যাচ পরিচালনা।",
    url: "https://www.fifa.com/",
    badge: "Free Resources",
    badgeBn: "ফ্রি রিসোর্স",
  },
  {
    id: "fb-9",
    kind: "course",
    sport: "football",
    title: "Sports Nutrition",
    titleBn: "খেলোয়াড়দের পুষ্টিবিজ্ঞান",
    provider: "NPTEL",
    desc: "Nutrition, energy requirements and athletic performance.",
    descBn: "সঠিক পুষ্টি, শক্তি ও খেলার পারফরম্যান্স।",
    url: "https://onlinecourses.nptel.ac.in/",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "fb-10",
    kind: "course",
    sport: "football",
    title: "Football Coaching",
    titleBn: "ফুটবল কোচিং",
    provider: "OpenLearn",
    desc: "Sport coaching, communication and player development.",
    descBn: "স্পোর্টস কোচিং, যোগাযোগ ও খেলোয়াড় উন্নয়ন।",
    url: "https://www.open.edu/openlearn/health-sports-psychology",
    badge: "Free Course",
    badgeBn: "ফ্রি কোর্স",
  },

  // 10 Free Cricket Courses
  {
    id: "cr-1",
    kind: "course",
    sport: "cricket",
    title: "ICC Coaching Foundation Certificate",
    titleBn: "আইসিসি কোচিং ফাউন্ডেশন সার্টিফিকেট",
    provider: "ICC",
    desc: "Cricket rules, player safety, understanding players and session planning.",
    descBn: "ক্রিকেটের নিয়ম, নিরাপত্তা, খেলোয়াড়দের বোঝা এবং অনুশীলন পরিচালনা।",
    url: "https://www.icc-cricket.com/about/development/training-and-education",
    badge: "Free Certificate",
    badgeBn: "ফ্রি সার্টিফিকেট",
  },
  {
    id: "cr-2",
    kind: "course",
    sport: "cricket",
    title: "ICC Umpiring Foundation Certificate",
    titleBn: "আইসিসি আম্পায়ারিং ফাউন্ডেশন",
    provider: "ICC",
    desc: "Umpiring, laws of cricket, match management and decision making.",
    descBn: "আম্পায়ারিং, ক্রিকেটের আইন, ম্যাচ পরিচালনা ও সিদ্ধান্ত গ্রহণ।",
    url: "https://www.icc-cricket.com/about/development/training-and-education",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "cr-3",
    kind: "course",
    sport: "cricket",
    title: "Cricket Coaching Certificate – NPTEL",
    titleBn: "ক্রিকেট কোচিং কোর্স – NPTEL",
    provider: "NPTEL",
    desc: "Batting, bowling, fielding, coaching techniques and cricket training.",
    descBn: "ব্যাটিং, বোলিং, ফিল্ডিং, কোচিং টেকনিক ও ক্রিকেট প্রশিক্ষণ।",
    url: "https://nptel.ac.in/courses/109105597",
    badge: "Free to Audit",
    badgeBn: "ফ্রি কোর্স",
  },
  {
    id: "cr-4",
    kind: "course",
    sport: "cricket",
    title: "Foundation Coaching – NZ Cricket",
    titleBn: "ফাউন্ডেশন কোচিং – নিউজিল্যান্ড ক্রিকেট",
    provider: "New Zealand Cricket",
    desc: "Coaching new cricketers, communication, behaviour and basic skills.",
    descBn: "নতুন ক্রিকেটারদের কোচিং, যোগাযোগ, আচরণ এবং বেসিক ক্রিকেট স্কিল।",
    url: "https://play.nzc.nz/foundation-coaching-course-landing-page",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "cr-5",
    kind: "course",
    sport: "cricket",
    title: "Cricketlab Beginners Coaching",
    titleBn: "ক্রিকেটল্যাব বিগিনার্স কোচিং",
    provider: "CricketLAB",
    desc: "Basic batting, bowling and fielding techniques and drills.",
    descBn: "ব্যাটিং, বোলিং ও ফিল্ডিংয়ের বেসিক টেকনিক এবং অনুশীলন।",
    url: "https://courses.cricketlab.co/p/free-cricket-coaching-tips-course",
    badge: "Free Enrolment",
    badgeBn: "ফ্রি এনরোলমেন্ট",
  },
  {
    id: "cr-6",
    kind: "course",
    sport: "cricket",
    title: "Introduction to Umpiring",
    titleBn: "আম্পায়ারিং পরিচিতি – আয়ারল্যান্ড",
    provider: "Cricket Ireland",
    desc: "Foundational umpiring knowledge and match officiating.",
    descBn: "আম্পায়ারিংয়ের প্রাথমিক জ্ঞান এবং ম্যাচ পরিচালনা।",
    url: "https://cricketireland.ie/get-involved/how-to/become-an-umpire/",
    badge: "Free Guide",
    badgeBn: "ফ্রি গাইড",
  },
  {
    id: "cr-7",
    kind: "course",
    sport: "cricket",
    title: "ECB Basics of Cricket Scoring",
    titleBn: "ইসিবি ক্রিকেট স্কোরিং বেসিকস",
    provider: "ECB / Devon Cricket",
    desc: "Scoring, runs, wickets, overs and match record keeping.",
    descBn: "স্কোরিং, রান, উইকেট, ওভার এবং ম্যাচের হিসাব রাখা।",
    url: "https://www.devoncricket.co.uk/page.php?u1=umpiring-scorers-online-courses",
    badge: "Free Course",
    badgeBn: "ফ্রি কোর্স",
  },
  {
    id: "cr-8",
    kind: "course",
    sport: "cricket",
    title: "ICC Coaching Level 1 Modules",
    titleBn: "আইসিসি কোচিং লেভেল ১ মডিউল",
    provider: "ICC",
    desc: "Coaching developing players and running practical training.",
    descBn: "নতুন খেলোয়াড়দের কোচিং এবং প্র্যাকটিক্যাল ট্রেনিং পরিচালনা।",
    url: "https://www.icc-cricket.com/about/development/training-and-education",
    badge: "Free Online",
    badgeBn: "ফ্রি অনলাইন",
  },
  {
    id: "cr-9",
    kind: "course",
    sport: "cricket",
    title: "Cricket Pitch & Ground Preparation",
    titleBn: "ক্রিকেট পিচ ও মাঠ প্রস্তুতি",
    provider: "ICC Education",
    desc: "Cricket grounds, pitch preparation and playing conditions.",
    descBn: "ক্রিকেট মাঠ, পিচ এবং খেলার পরিবেশ সম্পর্কে শিক্ষা।",
    url: "https://www.icc-cricket.com/about/development/training-and-education",
    badge: "ICC Portal",
    badgeBn: "আইসিসি পোর্টাল",
  },
  {
    id: "cr-10",
    kind: "course",
    sport: "cricket",
    title: "ICC Development & Training",
    titleBn: "আইসিসি ক্রিকেট উন্নয়ন ও প্রশিক্ষণ",
    provider: "ICC",
    desc: "Cricket development, coaching, officiating and training education.",
    descBn: "ক্রিকেটের উন্নয়ন, কোচিং, ম্যাচ পরিচালনা ও প্রশিক্ষণ।",
    url: "https://www.icc-cricket.com/news/training-education",
    badge: "Free Resources",
    badgeBn: "ফ্রি রিসোর্স",
  },

  // Curated Football YouTube Videos (shown first)
  {
    id: "fbv-u1",
    kind: "video",
    sport: "football",
    title: "Football Training Session 1",
    titleBn: "ফুটবল অনুশীলন সেশন ১",
    provider: "YouTube",
    desc: "Recommended football training & match skills video.",
    descBn: "ক্লাবের খেলোয়াড়দের জন্য নির্বাচিত ফুটবল অনুশীলন ভিডিও।",
    url: "https://youtu.be/jWNJb3z_7q8",
    badge: "Featured Video",
    badgeBn: "নির্বাচিত ভিডিও",
  },
  {
    id: "fbv-u2",
    kind: "video",
    sport: "football",
    title: "Football Training Session 2",
    titleBn: "ফুটবল অনুশীলন সেশন ২",
    provider: "YouTube",
    desc: "Recommended football drills & ball control.",
    descBn: "ফুটবল ড্রিলস ও বল কন্ট্রোল অনুশীলন।",
    url: "https://youtu.be/K7acvXyyto0",
    badge: "Featured Video",
    badgeBn: "নির্বাচিত ভিডিও",
  },
  {
    id: "fbv-u3",
    kind: "video",
    sport: "football",
    title: "Football Training Session 3",
    titleBn: "ফুটবল অনুশীলন সেশন ৩",
    provider: "YouTube",
    desc: "Recommended football tactics & passing.",
    descBn: "ফুটবল পাসিং ও মাঠের কৌশল।",
    url: "https://youtu.be/WaaRc1VtbXo",
    badge: "Featured Video",
    badgeBn: "নির্বাচিত ভিডিও",
  },
  {
    id: "fbv-u4",
    kind: "video",
    sport: "football",
    title: "Football Training Session 4",
    titleBn: "ফুটবল অনুশীলন সেশন ৪",
    provider: "YouTube",
    desc: "Football skill development & agility.",
    descBn: "ফুটবল স্কিল ও দ্রুতগতি অনুশীলন।",
    url: "https://youtu.be/HJ0zBG0nczk",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-u5",
    kind: "video",
    sport: "football",
    title: "Football Training Session 5",
    titleBn: "ফুটবল অনুশীলন সেশন ৫",
    provider: "YouTube",
    desc: "Football shooting & finishing practice.",
    descBn: "শুটিং ও ফিনিশিং অনুশীলন।",
    url: "https://youtu.be/x_H_Q-tJVS8",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-u6",
    kind: "video",
    sport: "football",
    title: "Football Training Session 6",
    titleBn: "ফুটবল অনুশীলন সেশন ৬",
    provider: "YouTube",
    desc: "Football match awareness & movement.",
    descBn: "ম্যাচ সচেতনতা ও পজিশনিং।",
    url: "https://youtu.be/eISXGz4Z7nI",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-u7",
    kind: "video",
    sport: "football",
    title: "Football Training Session 7",
    titleBn: "ফুটবল অনুশীলন সেশন ৭",
    provider: "YouTube",
    desc: "Football defending & team shape.",
    descBn: "ডিফেন্ডিং ও দলগত ফর্মেশন।",
    url: "https://youtu.be/RAUVaM9juz4",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-u8",
    kind: "video",
    sport: "football",
    title: "Football Training Session 8",
    titleBn: "ফুটবল অনুশীলন সেশন ৮",
    provider: "YouTube",
    desc: "Football stamina & match fitness.",
    descBn: "স্ট্যামিনা ও ম্যাচ ফিটনেস।",
    url: "https://youtu.be/K1850UfG3Bs",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-u9",
    kind: "video",
    sport: "football",
    title: "Football Training Session 9",
    titleBn: "ফুটবল অনুশীলন সেশন ৯",
    provider: "YouTube",
    desc: "Football speed & reaction drills.",
    descBn: "গতি ও রিঅ্যাকশন অনুশীলন।",
    url: "https://youtu.be/hfowmMo3fl4",
    badge: "Video",
    badgeBn: "ভিডিও",
  },

  // 10 Football Video Resources
  {
    id: "fbv-1",
    kind: "video",
    sport: "football",
    title: "FIFA Training Centre Videos",
    titleBn: "ফিফা ট্রেনিং সেন্টার ভিডিও",
    provider: "FIFA",
    desc: "Professional coaching, drills and tactical analysis.",
    descBn: "পেশাদার কোচিং, অনুশীলন ও কৌশলগত বিশ্লেষণ।",
    url: "https://www.youtube.com/channel/UCY05LkmhPbbfuRaTNsjOoHg",
    badge: "Video Lessons",
    badgeBn: "ভিডিও লেসন",
  },
  {
    id: "fbv-2",
    kind: "video",
    sport: "football",
    title: "FIFA 11+ Injury Prevention",
    titleBn: "ফিফা ১১+ ওয়ার্ম-আপ ও ইনজুরি প্রতিরোধ",
    provider: "FIFA 11+",
    desc: "Injury prevention and warm-up exercises.",
    descBn: "চোট প্রতিরোধ ও ওয়ার্ম-আপ অনুশীলন প্লেলিস্ট।",
    url: "https://www.youtube.com/playlist?list=PLAPyvPaEZQXmX02V78z-je7e92iLfvD-G",
    badge: "Playlist",
    badgeBn: "প্লেলিস্ট",
  },
  {
    id: "fbv-3",
    kind: "video",
    sport: "football",
    title: "UEFA Football Training",
    titleBn: "উয়েফা ফুটবল ট্রেনিং",
    provider: "UEFA",
    desc: "Coaching and grassroots football.",
    descBn: "ফুটবল কোচিং ও গ্রাসরুটস অনুশীলন ভিডিও।",
    url: "https://www.youtube.com/results?search_query=UEFA+Football+Training",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-4",
    kind: "video",
    sport: "football",
    title: "England Football Coaching",
    titleBn: "ইংল্যান্ড ফুটবল কোচিং",
    provider: "England Football",
    desc: "Grassroots coaching and drills.",
    descBn: "গ্রাসরুটস কোচিং এবং অনুশীলন ড্রিলস।",
    url: "https://www.youtube.com/results?search_query=England+Football+Coaching+drills",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-5",
    kind: "video",
    sport: "football",
    title: "The Coaches' Voice",
    titleBn: "দ্য কোচেস ভয়েস",
    provider: "Coaches' Voice",
    desc: "Professional tactical analysis and manager interviews.",
    descBn: "পেশাদার ট্যাকটিক্যাল বিশ্লেষণ ও কোচদের সাক্ষাৎকার।",
    url: "https://www.youtube.com/@CoachesVoice",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "fbv-6",
    kind: "video",
    sport: "football",
    title: "The FA Coaching",
    titleBn: "দ্য এফএ কোচিং",
    provider: "The FA",
    desc: "Football coaching and development.",
    descBn: "ফুটবল কোচিং ও খেলোয়াড় উন্নয়ন।",
    url: "https://www.youtube.com/@TheFA",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "fbv-7",
    kind: "video",
    sport: "football",
    title: "FIFA World Cup Analysis",
    titleBn: "ফিফা বিশ্বকাপ ম্যাচ বিশ্লেষণ",
    provider: "FIFA",
    desc: "Match tactics and technical analysis.",
    descBn: "ম্যাচ কৌশল ও টেকনিক্যাল বিশ্লেষণ।",
    url: "https://www.youtube.com/@fifa",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-8",
    kind: "video",
    sport: "football",
    title: "Soccer Coach TV",
    titleBn: "সকার কোচ টিভি",
    provider: "Soccer Coach TV",
    desc: "Practical football training drills.",
    descBn: "মাঠের বাস্তব ফুটবল অনুশীলন ড্রিলস।",
    url: "https://www.youtube.com/results?search_query=Soccer+Coach+TV+drills",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "fbv-9",
    kind: "video",
    sport: "football",
    title: "Become Elite",
    titleBn: "বিকাম এলিট (ফিটনেস)",
    provider: "Become Elite",
    desc: "Individual football development and fitness.",
    descBn: "ব্যক্তিগত ফুটবল দক্ষতা ও ফিটনেস উন্নয়ন।",
    url: "https://www.youtube.com/@BecomeElite",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "fbv-10",
    kind: "video",
    sport: "football",
    title: "Football Made Simple",
    titleBn: "ফুটবল মেড সিম্পল",
    provider: "Football Made Simple",
    desc: "Football formations and tactical breakdowns.",
    descBn: "ফুটবল ফর্মেশন ও সহজ কৌশল বিশ্লেষণ।",
    url: "https://www.youtube.com/@FootballMadeSimple",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },

  // Curated Cricket YouTube Videos & Playlists (shown first)
  {
    id: "crv-u1",
    kind: "video",
    sport: "cricket",
    title: "Cricket Coaching Full Playlist",
    titleBn: "ক্রিকেট কোচিং সম্পূর্ণ প্লেলিস্ট",
    provider: "YouTube Playlist",
    desc: "Complete cricket batting, bowling & fielding video series.",
    descBn: "ব্যাটিং, বোলিং ও ফিল্ডিংয়ের সম্পূর্ণ প্লেলিস্ট।",
    url: "https://youtube.com/playlist?list=PLx3PJUNvVHmtD50quwnWU1Ooto2YIWfsj",
    badge: "Featured Playlist",
    badgeBn: "নির্বাচিত প্লেলিস্ট",
  },
  {
    id: "crv-u2",
    kind: "video",
    sport: "cricket",
    title: "Cricket Training Lesson 1",
    titleBn: "ক্রিকেট অনুশীলন লেসন ১",
    provider: "YouTube",
    desc: "Recommended cricket technique & practice session.",
    descBn: "ক্রিকেট টেকনিক ও নেট অনুশীলন ভিডিও।",
    url: "https://youtu.be/GZsQ2lgz2Kc",
    badge: "Featured Video",
    badgeBn: "নির্বাচিত ভিডিও",
  },
  {
    id: "crv-u3",
    kind: "video",
    sport: "cricket",
    title: "Cricket Training Lesson 2",
    titleBn: "ক্রিকেট অনুশীলন লেসন ২",
    provider: "YouTube",
    desc: "Batting stance, footwork & shot selection.",
    descBn: "ব্যাটিং স্ট্যান্স, ফুটওয়ার্ক ও শট সিলেকশন।",
    url: "https://youtu.be/aDOJMB3TKfk",
    badge: "Featured Video",
    badgeBn: "নির্বাচিত ভিডিও",
  },
  {
    id: "crv-u4",
    kind: "video",
    sport: "cricket",
    title: "Cricket Training Lesson 3",
    titleBn: "ক্রিকেট অনুশীলন লেসন ৩",
    provider: "YouTube",
    desc: "Bowling rhythm, line & length drills.",
    descBn: "বোলিং রিদম, লাইন ও লেংথ অনুশীলন।",
    url: "https://youtu.be/s7Nsq8fv7qE",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-u5",
    kind: "video",
    sport: "cricket",
    title: "Cricket Training Lesson 4",
    titleBn: "ক্রিকেট অনুশীলন লেসন ৪",
    provider: "YouTube",
    desc: "Fielding agility, catching & throwing.",
    descBn: "ফিল্ডিং, ক্যাচিং ও থ্রোয়িং অনুশীলন।",
    url: "https://youtu.be/yj-4wXZI6tA",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-u6",
    kind: "video",
    sport: "cricket",
    title: "Cricket Training Lesson 5",
    titleBn: "ক্রিকেট অনুশীলন লেসন ৫",
    provider: "YouTube",
    desc: "Match strategy & game awareness.",
    descBn: "ম্যাচ কৌশল ও খেলার পরিকল্পনা।",
    url: "https://youtu.be/YJtJFeFbMvM",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-u7",
    kind: "video",
    sport: "cricket",
    title: "Cricket Practice Series Playlist",
    titleBn: "ক্রিকেট প্র্যাকটিস সিরিজ প্লেলিস্ট",
    provider: "YouTube Playlist",
    desc: "Full cricket training & skill-building playlist.",
    descBn: "ক্রিকেট দক্ষতা উন্নয়নের সম্পূর্ণ প্লেলিস্ট।",
    url: "https://youtube.com/playlist?list=PLHVi03gUGXTmh1m_fnoK0EQ1FBt40zxsP",
    badge: "Playlist",
    badgeBn: "প্লেলিস্ট",
  },

  // 10 Cricket Video Resources
  {
    id: "crv-1",
    kind: "video",
    sport: "cricket",
    title: "NPTEL – Cricket Coaching (74 Lectures)",
    titleBn: "NPTEL – ক্রিকেট কোচিং (৭৪টি লেকচার)",
    provider: "NPTEL",
    desc: "74 lectures covering batting, coaching, cricket laws and skills.",
    descBn: "ব্যাটিং, কোচিং, ক্রিকেটের আইন ও দক্ষতা নিয়ে ৭৪টি লেকচার।",
    url: "https://nptel.ac.in/courses/109105597",
    badge: "74 Lectures",
    badgeBn: "৭৪টি লেকচার",
  },
  {
    id: "crv-2",
    kind: "video",
    sport: "cricket",
    title: "ICC – Umpire Education",
    titleBn: "আইসিসি আম্পায়ার এডুকেশন",
    provider: "ICC",
    desc: "Introduction to professional cricket umpiring.",
    descBn: "পেশাদার ক্রিকেট আম্পায়ারিং পরিচিতি ভিডিও।",
    url: "https://www.youtube.com/watch?v=amU6zq75NU4",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-3",
    kind: "video",
    sport: "cricket",
    title: "Sri Lanka Cricket – Coaching Videos",
    titleBn: "শ্রীলঙ্কা ক্রিকেট – কোচিং ভিডিও",
    provider: "Sri Lanka Cricket",
    desc: "Coaching, wicketkeeping, bowling and player development.",
    descBn: "কোচিং, উইকেটকিপিং, বোলিং ও খেলোয়াড় উন্নয়ন।",
    url: "https://srilankacricket.lk/ceu-videos/",
    badge: "Video Hub",
    badgeBn: "ভিডিও হাব",
  },
  {
    id: "crv-4",
    kind: "video",
    sport: "cricket",
    title: "B3 Cricket Coaching Hub (100+ Videos)",
    titleBn: "বি৩ ক্রিকেট কোচিং (১০০+ ভিডিও)",
    provider: "B3 Cricket",
    desc: "100+ free videos covering batting, bowling, fielding and fitness.",
    descBn: "ব্যাটিং, বোলিং, ফিল্ডিং ও ফিটনেসের ১০০+ ফ্রি ভিডিও।",
    url: "https://b3cricket.com/blogs/blog/practice-makes-perfect",
    badge: "100+ Videos",
    badgeBn: "১০০+ ভিডিও",
  },
  {
    id: "crv-5",
    kind: "video",
    sport: "cricket",
    title: "Australian Cricket – Umpire Training",
    titleBn: "অস্ট্রেলিয়ান ক্রিকেট – আম্পায়ার ট্রেনিং",
    provider: "Cricket Australia",
    desc: "LBW, wides, run-outs and umpiring techniques.",
    descBn: "এলবিডব্লিউ, ওয়াইড, রান-আউট ও আম্পায়ারিং কৌশল।",
    url: "https://www.youtube.com/results?search_query=Cricket+Australia+Umpire+Training",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-6",
    kind: "video",
    sport: "cricket",
    title: "Queensland Cricket – Umpire Videos",
    titleBn: "কুইন্সল্যান্ড ক্রিকেট – আম্পায়ার ভিডিও",
    provider: "Queensland Cricket",
    desc: "Match preparation and professional umpiring.",
    descBn: "ম্যাচ প্রস্তুতি ও পেশাদার আম্পায়ারিং।",
    url: "https://www.youtube.com/results?search_query=Queensland+Cricket+Umpire+Videos",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
  {
    id: "crv-7",
    kind: "video",
    sport: "cricket",
    title: "NZ Cricket – Coaching",
    titleBn: "নিউজিল্যান্ড ক্রিকেট – কোচিং",
    provider: "NZ Cricket",
    desc: "Foundation coaching and practical training.",
    descBn: "ফাউন্ডেশন কোচিং এবং প্র্যাকটিক্যাল অনুশীলন।",
    url: "https://www.youtube.com/@nzcricket",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "crv-8",
    kind: "video",
    sport: "cricket",
    title: "Cricket Scotland Umpiring",
    titleBn: "ক্রিকেট স্কটল্যান্ড আম্পায়ারিং",
    provider: "Cricket Scotland",
    desc: "Umpiring education and match officiating.",
    descBn: "আম্পায়ারিং শিক্ষা ও ম্যাচ পরিচালনা।",
    url: "https://www.youtube.com/@CricketScotland",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "crv-9",
    kind: "video",
    sport: "cricket",
    title: "ICC Cricket Education Videos",
    titleBn: "আইসিসি ক্রিকেট এডুকেশন ভিডিও",
    provider: "ICC",
    desc: "International cricket education and development videos.",
    descBn: "আন্তর্জাতিক ক্রিকেট শিক্ষা ও উন্নয়নমূলক ভিডিও।",
    url: "https://www.youtube.com/@ICC",
    badge: "Channel",
    badgeBn: "চ্যানেল",
  },
  {
    id: "crv-10",
    kind: "video",
    sport: "cricket",
    title: "Cricket Coaching – CoachTube",
    titleBn: "ক্রিকেট কোচিং – কোচটিউব",
    provider: "CoachTube",
    desc: "Batting, bowling and cricket fundamentals.",
    descBn: "ব্যাটিং, বোলিং ও ক্রিকেটের মৌলিক কৌশল।",
    url: "https://coachtube.com/cricket",
    badge: "Video",
    badgeBn: "ভিডিও",
  },
];

interface OlympicSportItem {
  id: string;
  category: "track" | "team" | "combat" | "strength" | "endurance";
  title: string;
  titleBn: string;
  equipment: string;
  equipmentBn: string;
  desc: string;
  descBn: string;
  youtubeUrl: string;
  olympicsUrl: string;
}

const OLYMPIC_SPORTS: OlympicSportItem[] = [
  // 1. Track, Field & Aquatics
  {
    id: "oly-1",
    category: "track",
    title: "Athletics (Sprint, Jump & Throw)",
    titleBn: "অ্যাথলেটিক্স (দৌড়, লাফ ও নিক্ষেপ)",
    equipment: "Field Only",
    equipmentBn: "শুধু মাঠ",
    desc: "100m, 400m, relay, long/high jump, shot put & javelin on local grounds.",
    descBn: "১০০মি, ৪০০মি দৌড়, রিলে, লং/হাই জাম্প, শট পুট ও বর্শা নিক্ষেপ।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+athletics+track+and+field+events+explained",
    olympicsUrl: "https://olympics.com/en/sports/athletics/",
  },
  {
    id: "oly-2",
    category: "track",
    title: "Marathon & Race Walking",
    titleBn: "ম্যারাথন ও রেস ওয়াকিং",
    equipment: "Road / Shoes",
    equipmentBn: "রাস্তা / জুতা",
    desc: "42.195km endurance running, pacing, hydration, and race-walking form.",
    descBn: "দীর্ঘ দূরত্বের দৌড়, দম নিয়ন্ত্রণ ও রেস-ওয়াকিংয়ের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+marathon+and+race+walking+rules+training",
    olympicsUrl: "https://olympics.com/en/sports/athletics/",
  },
  {
    id: "oly-3",
    category: "track",
    title: "Swimming",
    titleBn: "সাঁতার (সুইমিং)",
    equipment: "Pond / Pool",
    equipmentBn: "পুকুর / পুল",
    desc: "Freestyle, backstroke, breaststroke, butterfly, and racing turns.",
    descBn: "ফ্রিস্টাইল, ব্যাকস্ট্রোক, ব্রেস্টস্ট্রোক, বাটারফ্লাই ও রেসিং টার্ন।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+swimming+4+strokes+technique+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/swimming/",
  },
  {
    id: "oly-4",
    category: "track",
    title: "Diving",
    titleBn: "ডাইভিং",
    equipment: "Pool / Board",
    equipmentBn: "পুল ও বোর্ড",
    desc: "Springboard and platform acrobatics, clean entry, and scoring.",
    descBn: "স্প্রিংবোর্ড ও প্ল্যাটফর্ম ডাইভিং, পানিতে প্রবেশ ও স্কোরিং নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+diving+rules+and+basics+explained",
    olympicsUrl: "https://olympics.com/en/sports/diving/",
  },
  {
    id: "oly-5",
    category: "track",
    title: "Artistic Swimming",
    titleBn: "আর্টিস্টিক সুইমিং",
    equipment: "Pool",
    equipmentBn: "পুল",
    desc: "Synchronized swimming routines combining breath control and choreography.",
    descBn: "সঙ্গীতের তালে দলগত ও একক সিঙ্ক্রোনাইজড সাঁতার কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+artistic+swimming+explained",
    olympicsUrl: "https://olympics.com/en/sports/artistic-swimming/",
  },
  {
    id: "oly-6",
    category: "track",
    title: "Water Polo",
    titleBn: "ওয়াটার পোলো",
    equipment: "Pool & Ball",
    equipmentBn: "পুল ও বল",
    desc: "7-a-side aquatic team sport combining swimming, passing, and shooting.",
    descBn: "পানিতে ৭ জনের দলগত খেলা — সাঁতার, পাসিং ও গোল করার নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+water+polo+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/water-polo/",
  },
  {
    id: "oly-7",
    category: "track",
    title: "Rowing",
    titleBn: "রোয়িং (নৌকা বাইচ)",
    equipment: "Boat & Oars",
    equipmentBn: "নৌকা ও বৈঠা",
    desc: "Single & team sculling strokes, rhythm, and 2000m race strategy.",
    descBn: "বৈঠা চালানো, দলের ছন্দ ও ২০০০ মিটার রেসের কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+rowing+technique+and+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/rowing/",
  },
  {
    id: "oly-8",
    category: "track",
    title: "Canoe Sprint & Slalom",
    titleBn: "ক্যানো স্প্রিন্ট ও স্লালম",
    equipment: "Kayak / Canoe",
    equipmentBn: "কায়াক / ক্যানো",
    desc: "Flatwater kayak racing and whitewater gate navigation.",
    descBn: "নদী বা লেকে দ্রুতগতির কায়াক রেস ও গেট অতিক্রমের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+canoe+sprint+and+slalom+explained",
    olympicsUrl: "https://olympics.com/en/sports/canoe-sprint/",
  },
  {
    id: "oly-9",
    category: "track",
    title: "Sailing",
    titleBn: "সেইলিং (পালতোলা নৌকা)",
    equipment: "Sailboat",
    equipmentBn: "পালতোলা নৌকা",
    desc: "Wind reading, tacking, and Olympic regatta course rules.",
    descBn: "বাতাসের দিক বোঝা, পাল নিয়ন্ত্রণ ও সেইলিং রেসের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+sailing+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/sailing/",
  },
  {
    id: "oly-10",
    category: "track",
    title: "Surfing",
    titleBn: "সার্ফিং",
    equipment: "Surfboard",
    equipmentBn: "সার্ফবোর্ড",
    desc: "Wave riding, balance, turns, and Olympic heat scoring.",
    descBn: "সমুদ্রের ঢেউয়ে ভারসাম্য, টার্ন ও অলিম্পিক স্কোরিং।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+surfing+rules+and+beginner+guide",
    olympicsUrl: "https://olympics.com/en/sports/surfing/",
  },

  // 2. Team, Ball & Racket Sports
  {
    id: "oly-11",
    category: "team",
    title: "Football (Soccer)",
    titleBn: "ফুটবল",
    equipment: "Field & Ball",
    equipmentBn: "মাঠ ও বল",
    desc: "11-a-side Olympic football rules, tactics, and U-23 squad format.",
    descBn: "১১ জনের অলিম্পিক ফুটবলের নিয়ম, কৌশল ও ফরম্যাট।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+football+rules+and+training",
    olympicsUrl: "https://olympics.com/en/sports/football/",
  },
  {
    id: "oly-12",
    category: "team",
    title: "Cricket (LA28 Olympic)",
    titleBn: "ক্রিকেট (LA28 অলিম্পিক)",
    equipment: "Bat, Ball & Pitch",
    equipmentBn: "ব্যাট, বল ও পিচ",
    desc: "T20 Olympic cricket format returning at Los Angeles 2028.",
    descBn: "২০২৮ লস অ্যাঞ্জেলেস অলিম্পিকে অন্তর্ভুক্ত টি-২০ ক্রিকেট ফরম্যাট।",
    youtubeUrl: "https://www.youtube.com/results?search_query=t20+cricket+olympics+2028+rules+and+skills",
    olympicsUrl: "https://olympics.com/en/sports/cricket/",
  },
  {
    id: "oly-13",
    category: "team",
    title: "Field Hockey",
    titleBn: "ফিল্ড হকি",
    equipment: "Stick & Ball",
    equipmentBn: "হকি স্টিক ও বল",
    desc: "Fast stickwork, penalty corners, and 4-quarter Olympic hockey rules.",
    descBn: "হকি স্টিক নিয়ন্ত্রণ, পেনাল্টি কর্নার ও খেলার নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+field+hockey+rules+and+skills+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/hockey/",
  },
  {
    id: "oly-14",
    category: "team",
    title: "Volleyball",
    titleBn: "ভলিবল",
    equipment: "Ball & Net",
    equipmentBn: "বল ও নেট",
    desc: "Passing, setting, spiking, rotation rules, and 6-a-side team tactics.",
    descBn: "পাসিং, সেটিং, স্পাইকিং ও রোটেশনের সম্পূর্ণ নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=volleyball+rules+and+passing+setting+spiking+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/volleyball/",
  },
  {
    id: "oly-15",
    category: "team",
    title: "Beach Volleyball",
    titleBn: "বিচ ভলিবল",
    equipment: "Sand & Net",
    equipmentBn: "বালু ও নেট",
    desc: "2-a-side sand court volleyball — great for Sandwip river/beach sand.",
    descBn: "২ জনের দলগত বিচ ভলিবল — সন্দ্বীপের বালুময় মাঠেও খেলা সম্ভব।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+beach+volleyball+rules+and+drills",
    olympicsUrl: "https://olympics.com/en/sports/beach-volleyball/",
  },
  {
    id: "oly-16",
    category: "team",
    title: "Basketball & 3x3",
    titleBn: "বাস্কেটবল ও ৩×৩",
    equipment: "Hoop & Ball",
    equipmentBn: "হুপ ও বল",
    desc: "Full-court 5v5 and fast half-court Olympic 3x3 basketball.",
    descBn: "৫ বনাম ৫ এবং কম জায়গায় খেলা যায় এমন অলিম্পিক ৩×৩ বাস্কেটবল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=3x3+basketball+olympic+rules+and+shooting+drills",
    olympicsUrl: "https://olympics.com/en/sports/3x3-basketball/",
  },
  {
    id: "oly-17",
    category: "team",
    title: "Handball",
    titleBn: "হ্যান্ডবল",
    equipment: "Ball & Goal",
    equipmentBn: "বল ও গোলপোস্ট",
    desc: "High-scoring 7-a-side passing, jumping shots, and goalkeeper saves.",
    descBn: "হাতে পাস ও জাম্প শটের মাধ্যমে দ্রুতগতির ৭ জনের দলগত খেলা।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+handball+rules+and+basics+explained",
    olympicsUrl: "https://olympics.com/en/sports/handball/",
  },
  {
    id: "oly-18",
    category: "team",
    title: "Rugby Sevens",
    titleBn: "রাগবি সেভেনস",
    equipment: "Field & Rugby Ball",
    equipmentBn: "মাঠ ও রাগবি বল",
    desc: "7-a-side, 14-minute high-speed rugby sprints, tries, and tackling.",
    descBn: "৭ জনের ১৪ মিনিটের দ্রুতগতির রাগবি সেভেনস নিয়ম ও কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+rugby+sevens+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/rugby-sevens/",
  },
  {
    id: "oly-19",
    category: "team",
    title: "Badminton",
    titleBn: "ব্যাডমিন্টন",
    equipment: "Racket & Net",
    equipmentBn: "র‍্যাকেট ও নেট",
    desc: "21-point rally scoring, court footwork, smash, and net drop techniques.",
    descBn: "২১-পয়েন্ট স্কোরিং, কোর্ট ফুটওয়ার্ক, স্ম্যাশ ও নেট ড্রপ কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=badminton+footwork+and+smash+tutorial+beginners",
    olympicsUrl: "https://olympics.com/en/sports/badminton/",
  },
  {
    id: "oly-20",
    category: "team",
    title: "Table Tennis",
    titleBn: "টেবিল টেনিস",
    equipment: "Club Room Table",
    equipmentBn: "ক্লাব রুম টেবিল",
    desc: "Grip, spin serves, forehand loops, and official 11-point match rules.",
    descBn: "গ্রিপ, স্পিন সার্ভ, ফোরহ্যান্ড শট ও ১১-পয়েন্ট ম্যাচের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=table+tennis+rules+and+beginner+training+drills",
    olympicsUrl: "https://olympics.com/en/sports/table-tennis/",
  },
  {
    id: "oly-21",
    category: "team",
    title: "Tennis",
    titleBn: "লন টেনিস",
    equipment: "Racket & Court",
    equipmentBn: "র‍্যাকেট ও কোর্ট",
    desc: "Serve, forehand, backhand, and tiebreak scoring rules.",
    descBn: "সার্ভ, ফোরহ্যান্ড, ব্যাকহ্যান্ড ও টাইব্রেক স্কোরিং নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=tennis+rules+and+beginner+forehand+serve+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/tennis/",
  },
  {
    id: "oly-22",
    category: "team",
    title: "Squash (LA28 Olympic)",
    titleBn: "স্কোয়াশ (LA28 অলিম্পিক)",
    equipment: "Racket & Wall",
    equipmentBn: "র‍্যাকেট ও দেয়াল",
    desc: "Fast indoor wall-racket sport debuting at the 2028 Olympics.",
    descBn: "২০২৮ অলিম্পিকে যুক্ত হওয়া ইনডোর ওয়াল-র‍্যাকেট খেলা।",
    youtubeUrl: "https://www.youtube.com/results?search_query=squash+rules+and+beginner+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/squash/",
  },
  {
    id: "oly-23",
    category: "team",
    title: "Baseball / Softball & Lacrosse",
    titleBn: "বেসবল / সফটবল ও ল্যাক্রোস",
    equipment: "Bat / Stick & Ball",
    equipmentBn: "ব্যাট / স্টিক ও বল",
    desc: "Olympic bat-and-ball & stick team sports featured at LA28.",
    descBn: "LA28 অলিম্পিকে অন্তর্ভুক্ত দলগত বেসবল, সফটবল ও ল্যাক্রোস।",
    youtubeUrl: "https://www.youtube.com/results?search_query=baseball+softball+and+lacrosse+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/baseball-softball/",
  },
  {
    id: "oly-24",
    category: "team",
    title: "Flag Football (LA28 Olympic)",
    titleBn: "ফ্ল্যাগ ফুটবল (LA28 অলিম্পিক)",
    equipment: "Ball & Flags",
    equipmentBn: "বল ও ফ্ল্যাগ বেল্ট",
    desc: "Non-contact 5-a-side American football debuting at LA28 Olympics.",
    descBn: "ট্যাকলবিহীন ৫ জনের দলগত ফ্ল্যাগ ফুটবল (LA28 অলিম্পিক)।",
    youtubeUrl: "https://www.youtube.com/results?search_query=flag+football+olympic+rules+explained",
    olympicsUrl: "https://olympics.com/en/sports/flag-football/",
  },

  // 3. Combat & Martial Arts
  {
    id: "oly-25",
    category: "combat",
    title: "Olympic Boxing",
    titleBn: "অলিম্পিক বক্সিং",
    equipment: "Gloves / Shadow",
    equipmentBn: "গ্লাভস / শ্যাডো",
    desc: "Amateur boxing scoring rules, footwork, guard, and shadowboxing.",
    descBn: "বক্সিংয়ের নিয়ম, ফুটওয়ার্ক, গার্ড ও শ্যাডো-বক্সিং অনুশীলন।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+boxing+rules+and+beginner+footwork+training",
    olympicsUrl: "https://olympics.com/en/sports/boxing/",
  },
  {
    id: "oly-26",
    category: "combat",
    title: "Wrestling (Freestyle & Greco)",
    titleBn: "কুস্তি / রেসলিং",
    equipment: "Mat / Grass",
    equipmentBn: "ম্যাট / ঘাসের মাঠ",
    desc: "Olympic wrestling stances, takedowns, and point scoring.",
    descBn: "অলিম্পিক কুস্তির নিয়ম, পয়েন্ট হিসাব ও প্রাথমিক কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+freestyle+wrestling+rules+and+basics",
    olympicsUrl: "https://olympics.com/en/sports/wrestling/",
  },
  {
    id: "oly-27",
    category: "combat",
    title: "Taekwondo",
    titleBn: "তায়কোয়ান্দো",
    equipment: "No Gear Needed",
    equipmentBn: "সরঞ্জাম ছাড়াই শুরু",
    desc: "Flexibility, kicks, Olympic sparring scoring, and discipline.",
    descBn: "নমনীয়তা, কিক টেকনিক ও তায়কোয়ান্দোর অলিম্পিক নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=taekwondo+olympic+rules+and+basic+kicks+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/taekwondo/",
  },
  {
    id: "oly-28",
    category: "combat",
    title: "Judo",
    titleBn: "জুডো",
    equipment: "Mat / Club",
    equipmentBn: "ম্যাট / ক্লাব",
    desc: "Balance, safe falling (ukemi), throws, and Ippon scoring.",
    descBn: "ভারসাম্য, নিরাপদে পড়া (উকেমি) ও জুডোর মৌলিক থ্রো।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+judo+rules+and+beginner+techniques",
    olympicsUrl: "https://olympics.com/en/sports/judo/",
  },
  {
    id: "oly-29",
    category: "combat",
    title: "Karate",
    titleBn: "কারাতে",
    equipment: "No Gear Needed",
    equipmentBn: "সরঞ্জাম ছাড়াই শুরু",
    desc: "Kata forms and Kumite sparring techniques for self-defense & fitness.",
    descBn: "আত্মরক্ষা ও ফিটনেসের জন্য কাতা ও কুমিটে কারাতে কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+karate+kata+kumite+rules+beginners",
    olympicsUrl: "https://olympics.com/en/sports/karate/",
  },
  {
    id: "oly-30",
    category: "combat",
    title: "Fencing",
    titleBn: "ফেন্সিং (তলোয়ার চালনা)",
    equipment: "Foil / Epee / Sabre",
    equipmentBn: "ফয়েল / ইপি / সেবার",
    desc: "Footwork, lunges, and priority rules across Foil, Epee, and Sabre.",
    descBn: "ফুটওয়ার্ক, লাঞ্জ এবং ফয়েল, ইপি ও সেবার খেলার নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+fencing+rules+explained+for+beginners",
    olympicsUrl: "https://olympics.com/en/sports/fencing/",
  },

  // 4. Strength, Precision & Gymnastics
  {
    id: "oly-31",
    category: "strength",
    title: "Archery",
    titleBn: "আর্চারি (তীরন্দাজি)",
    equipment: "Bow & Target",
    equipmentBn: "ধনুক ও টার্গেট",
    desc: "Bangladesh's proud Olympic sport — stance, aim, and 70m recurve rules.",
    descBn: "বাংলাদেশের গর্বের খেলা — নিশানা, শ্বাস নিয়ন্ত্রণ ও নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=archery+olympic+rules+and+beginner+form+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/archery/",
  },
  {
    id: "oly-32",
    category: "strength",
    title: "Weightlifting",
    titleBn: "ভারোত্তোলন",
    equipment: "Stick / Barbell",
    equipmentBn: "বারবেল / স্টিক",
    desc: "Snatch & Clean and Jerk technique fundamentals for strength athletes.",
    descBn: "স্ন্যাচ ও ক্লিন-অ্যান্ড-জার্কের নিরাপদ প্রাথমিক কৌশল ও নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+weightlifting+snatch+clean+and+jerk+beginners",
    olympicsUrl: "https://olympics.com/en/sports/weightlifting/",
  },
  {
    id: "oly-33",
    category: "strength",
    title: "Shooting (Rifle & Pistol)",
    titleBn: "শুটিং (রাইফেল ও পিস্তল)",
    equipment: "Range / Club",
    equipmentBn: "শুটিং রেঞ্জ",
    desc: "10m air rifle/pistol focus, breathing control, and Olympic finals.",
    descBn: "মনোযোগ, শ্বাস নিয়ন্ত্রণ ও ১০ মিটার এয়ার রাইফেল/পিস্তল নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+10m+air+rifle+and+pistol+shooting+rules",
    olympicsUrl: "https://olympics.com/en/sports/shooting/",
  },
  {
    id: "oly-34",
    category: "strength",
    title: "Artistic & Rhythmic Gymnastics",
    titleBn: "জিমন্যাস্টিকস",
    equipment: "Mat / Floor",
    equipmentBn: "ম্যাট / ফ্লোর",
    desc: "Floor tumbling, balance, flexibility, and body-weight strength.",
    descBn: "ফ্লোর এক্সারসাইজ, নমনীয়তা, ভারসাম্য ও শারীরিক সক্ষমতা।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+gymnastics+basics+and+scoring+explained",
    olympicsUrl: "https://olympics.com/en/sports/artistic-gymnastics/",
  },
  {
    id: "oly-35",
    category: "strength",
    title: "Trampoline Gymnastics",
    titleBn: "ট্রাম্পোলিন জিমন্যাস্টিকস",
    equipment: "Trampoline",
    equipmentBn: "ট্রাম্পোলিন",
    desc: "Aerial flips, twists, and clean landing control in Olympic routines.",
    descBn: "আকাশে ফ্লিপ, টুইস্ট ও নিয়ন্ত্রিত ল্যান্ডিংয়ের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+trampoline+gymnastics+explained",
    olympicsUrl: "https://olympics.com/en/sports/trampoline-gymnastics/",
  },
  {
    id: "oly-36",
    category: "strength",
    title: "Golf",
    titleBn: "গলফ",
    equipment: "Clubs & Ball",
    equipmentBn: "গলফ ক্লাব ও বল",
    desc: "72-hole stroke play, swing mechanics, and putting fundamentals.",
    descBn: "সুইং কৌশল, পাটিং ও ৭২-হোল অলিম্পিক গলফ নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=golf+rules+and+beginner+swing+tutorial",
    olympicsUrl: "https://olympics.com/en/sports/golf/",
  },
  {
    id: "oly-37",
    category: "strength",
    title: "Equestrian",
    titleBn: "ইকুয়েস্ট্রিয়ান (অশ্বারোহণ)",
    equipment: "Horse Riding",
    equipmentBn: "ঘোড়দৌড় ও লাফ",
    desc: "Dressage, eventing, and show jumping partnership with horses.",
    descBn: "ঘোড়া চালনা, বাধা অতিক্রম (শো জাম্পিং) ও নিয়মাবলি।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+equestrian+events+explained",
    olympicsUrl: "https://olympics.com/en/sports/equestrian/",
  },
  {
    id: "oly-38",
    category: "strength",
    title: "Modern Pentathlon",
    titleBn: "মডার্ন পেন্টাথলন",
    equipment: "Multi-Event",
    equipmentBn: "৫টি খেলার সমন্বয়",
    desc: "5-in-1 sport: fencing, swimming, obstacle course, laser run & shooting.",
    descBn: "ফেন্সিং, সাঁতার, অবস্ট্যাকল কোর্স, দৌড় ও লেজার শুটিংয়ের সমন্বয়।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+modern+pentathlon+explained",
    olympicsUrl: "https://olympics.com/en/sports/modern-pentathlon/",
  },

  // 5. Cycling, Urban & Winter Olympics
  {
    id: "oly-39",
    category: "endurance",
    title: "Road & Track Cycling",
    titleBn: "রোড ও ট্র্যাক সাইক্লিং",
    equipment: "Bicycle",
    equipmentBn: "সাইকেল",
    desc: "Cadence, endurance training, drafting, and Olympic race formats.",
    descBn: "দম বাড়ানো, পেডালিং ছন্দ ও অলিম্পিক সাইক্লিং ইভেন্ট।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+cycling+training+and+events+explained",
    olympicsUrl: "https://olympics.com/en/sports/cycling-road/",
  },
  {
    id: "oly-40",
    category: "endurance",
    title: "Mountain Bike & BMX",
    titleBn: "মাউন্টেন বাইক ও বিএমএক্স",
    equipment: "MTB / BMX",
    equipmentBn: "বাইক ও হেলমেট",
    desc: "Off-road trail handling, BMX sprint racing, and freestyle balance.",
    descBn: "কাঁচা রাস্তায় বাইক চালনা, বিএমএক্স রেস ও ফ্রিস্টাইল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+bmx+and+mountain+bike+explained",
    olympicsUrl: "https://olympics.com/en/sports/cycling-bmx-racing/",
  },
  {
    id: "oly-41",
    category: "endurance",
    title: "Triathlon",
    titleBn: "ট্রায়াথলন",
    equipment: "Swim + Bike + Run",
    equipmentBn: "সাঁতার + সাইকেল + দৌড়",
    desc: "Continuous 1.5km swim, 40km cycling, and 10km running endurance.",
    descBn: "টানা সাঁতার, সাইক্লিং ও দৌড়ের কঠিন ফিটনেস প্রতিযোগিতা।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+triathlon+rules+and+training+beginners",
    olympicsUrl: "https://olympics.com/en/sports/triathlon/",
  },
  {
    id: "oly-42",
    category: "endurance",
    title: "Sport Climbing",
    titleBn: "স্পোর্ট ক্লাইম্বিং",
    equipment: "Climbing Wall",
    equipmentBn: "ক্লাইম্বিং ওয়াল",
    desc: "Bouldering, speed climbing, and lead climbing grip & footwork.",
    descBn: "বোল্ডারিং, স্পিড ক্লাইম্বিং ও গ্রিপ-ফুটওয়ার্ক কৌশল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+sport+climbing+rules+and+beginner+tips",
    olympicsUrl: "https://olympics.com/en/sports/sport-climbing/",
  },
  {
    id: "oly-43",
    category: "endurance",
    title: "Skateboarding",
    titleBn: "স্কেটবোর্ডিং",
    equipment: "Skateboard",
    equipmentBn: "স্কেটবোর্ড",
    desc: "Street and park tricks, ollies, balance, and Olympic run scoring.",
    descBn: "অলি, ব্যালেন্স ও স্ট্রিট/পার্ক স্কেটবোর্ডিংয়ের নিয়ম।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+skateboarding+rules+and+beginner+tricks",
    olympicsUrl: "https://olympics.com/en/sports/skateboarding/",
  },
  {
    id: "oly-44",
    category: "endurance",
    title: "Breaking (Breakdance)",
    titleBn: "ব্রেকিং (ব্রেকড্যান্স)",
    equipment: "Floor Only",
    equipmentBn: "সরঞ্জাম ছাড়াই",
    desc: "Toprock, footwork, freezes, power moves, and 1v1 Olympic battles.",
    descBn: "টপরক, ফুটওয়ার্ক, ফ্রিজ ও ১ বনাম ১ ব্রেকিং ব্যাটেল।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+breaking+rules+and+beginner+moves",
    olympicsUrl: "https://olympics.com/en/sports/breaking/",
  },
  {
    id: "oly-45",
    category: "endurance",
    title: "Ice Hockey & Curling (Winter)",
    titleBn: "আইস হকি ও কার্লিং (শীতকালীন)",
    equipment: "Winter Ice",
    equipmentBn: "শীতকালীন আইস",
    desc: "Fast-paced Winter Olympic ice hockey and strategic curling.",
    descBn: "শীতকালীন অলিম্পিকের জনপ্রিয় আইস হকি ও কৌশলগত কার্লিং।",
    youtubeUrl: "https://www.youtube.com/results?search_query=winter+olympic+ice+hockey+and+curling+rules",
    olympicsUrl: "https://olympics.com/en/sports/ice-hockey/",
  },
  {
    id: "oly-46",
    category: "endurance",
    title: "Figure & Speed Skating (Winter)",
    titleBn: "ফিগার ও স্পিড স্কেটিং (শীতকালীন)",
    equipment: "Ice Skates",
    equipmentBn: "আইস স্কেটস",
    desc: "Short-track speed racing and artistic jumps on ice.",
    descBn: "শর্ট-ট্র্যাক স্পিড স্কেটিং ও শৈল্পিক ফিগার স্কেটিং।",
    youtubeUrl: "https://www.youtube.com/results?search_query=olympic+figure+skating+and+speed+skating+explained",
    olympicsUrl: "https://olympics.com/en/sports/figure-skating/",
  },
  {
    id: "oly-47",
    category: "endurance",
    title: "Skiing & Snowboarding (Winter)",
    titleBn: "স্কিইং ও স্নোবোর্ডিং (শীতকালীন)",
    equipment: "Snow / Winter",
    equipmentBn: "বরফ / শীতকালীন",
    desc: "Alpine downhill, cross-country endurance, ski jumping & snowboard.",
    descBn: "আলপাইন স্কিইং, ক্রস-কান্ট্রি ও স্নোবোর্ডিং ইভেন্ট।",
    youtubeUrl: "https://www.youtube.com/results?search_query=winter+olympic+skiing+and+snowboarding+explained",
    olympicsUrl: "https://olympics.com/en/sports/alpine-skiing/",
  },
  {
    id: "oly-48",
    category: "endurance",
    title: "Biathlon & Bobsleigh (Winter)",
    titleBn: "বায়াথলন ও ববস্লেই (শীতকালীন)",
    equipment: "Snow / Winter",
    equipmentBn: "বরফ / শীতকালীন",
    desc: "Cross-country skiing + rifle shooting (Biathlon) & high-speed sledding.",
    descBn: "স্কিইং + শুটিং (বায়াথলন) ও ববস্লেই-লুজ-স্কেলেটন।",
    youtubeUrl: "https://www.youtube.com/results?search_query=winter+olympic+biathlon+and+bobsleigh+explained",
    olympicsUrl: "https://olympics.com/en/sports/biathlon/",
  },
];

export default function CoursesSection({
  seeMoreHref,
  showAllDefault = false,
}: {
  seeMoreHref?: string;
  showAllDefault?: boolean;
}) {
  const { t } = useLanguage();
  const [kindTab, setKindTab] = useState<"video" | "course" | "olympics">("olympics");
  const [sportTab, setSportTab] = useState<"football" | "cricket">("football");
  const [olympicCat, setOlympicCat] = useState<
    "all" | "track" | "team" | "combat" | "strength" | "endurance"
  >("all");
  const [showAll, setShowAll] = useState(showAllDefault);

  const INITIAL_LIMIT = 3;
  const filteredCourses = COURSES.filter(
    (c) => c.kind === kindTab && c.sport === sportTab
  );
  const filteredOlympics = OLYMPIC_SPORTS.filter(
    (o) => olympicCat === "all" || o.category === olympicCat
  );

  const activeListLength =
    kindTab === "olympics" ? filteredOlympics.length : filteredCourses.length;
  const visibleCourses = showAll
    ? filteredCourses
    : filteredCourses.slice(0, INITIAL_LIMIT);
  const visibleOlympics = showAll
    ? filteredOlympics
    : filteredOlympics.slice(0, INITIAL_LIMIT);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1.5">
            {kindTab === "olympics" ? (
              <Award className="w-3.5 h-3.5" />
            ) : kindTab === "course" ? (
              <BookOpen className="w-3.5 h-3.5" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5" />
            )}
            {t("Free Player Learning", "খেলোয়াড়দের জন্য ফ্রি শিক্ষা")}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            {t(
              "Olympic Sports, Videos & Online Courses",
              "অলিম্পিক ক্রীড়া, ভিডিও ও অনলাইন কোর্স"
            )}
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2 w-full md:w-auto">
          <div className="inline-flex flex-wrap p-1 rounded-2xl sm:rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] max-w-full">
            <button
              type="button"
              onClick={() => {
                setKindTab("olympics");
                setShowAll(showAllDefault);
              }}
              className={`px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[36px] ${
                kindTab === "olympics"
                  ? "bg-[#135604] text-white"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {t("Olympic Sports 🏅", "অলিম্পিক ক্রীড়া 🏅")}
            </button>
            <button
              type="button"
              onClick={() => {
                setKindTab("video");
                setShowAll(showAllDefault);
              }}
              className={`px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[36px] ${
                kindTab === "video"
                  ? "bg-[#22272A] text-white"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {t("Videos", "ভিডিও")}
            </button>
            <button
              type="button"
              onClick={() => {
                setKindTab("course");
                setShowAll(showAllDefault);
              }}
              className={`px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[36px] ${
                kindTab === "course"
                  ? "bg-[#22272A] text-white"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {t("Courses", "কোর্স")}
            </button>
          </div>

          {kindTab === "olympics" ? (
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
              {(
                [
                  { id: "all", en: "All (48)", bn: "সব (৪৮)" },
                  { id: "track", en: "Track & Aquatics", bn: "অ্যাথলেটিক্স ও সাঁতার" },
                  { id: "team", en: "Team & Net", bn: "দলগত ও নেট" },
                  { id: "combat", en: "Combat", bn: "কমব্যাট" },
                  { id: "strength", en: "Strength & Target", bn: "শক্তি ও নিশানা" },
                  { id: "endurance", en: "Urban & Winter", bn: "সাইক্লিং ও শীতকালীন" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setOlympicCat(cat.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    olympicCat === cat.id
                      ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {t(cat.en, cat.bn)}
                </button>
              ))}
            </div>
          ) : (
            <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setSportTab("football");
                  setShowAll(showAllDefault);
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  sportTab === "football"
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {t("Football", "ফুটবল")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSportTab("cricket");
                  setShowAll(showAllDefault);
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  sportTab === "cricket"
                    ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {t("Cricket", "ক্রিকেট")}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Compact 3-column grid */}
      {kindTab === "olympics" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {visibleOlympics.map((o) => (
            <div
              key={o.id}
              className="pjg-card-glow rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] p-4 flex flex-col justify-between gap-3 transition-all"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ACF771] text-[#183800]">
                    {t(o.equipment, o.equipmentBn)}
                  </span>
                  <span className="text-[11px] font-semibold text-[#387200] dark:text-[#91DA59]">
                    {t("Olympic Sport", "অলিম্পিক ক্রীড়া")}
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-base text-[var(--text-primary)]">
                  {t(o.title, o.titleBn)}
                </h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {t(o.desc, o.descBn)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]/60">
                <a
                  href={o.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BA1A1A] dark:text-[#FF897D] hover:underline"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  {t("YouTube Guide", "ইউটিউব টিউটোরিয়াল")}
                </a>
                <a
                  href={o.olympicsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#135604] dark:text-[#91D87A] hover:underline"
                >
                  {t("Rules", "নিয়ম")}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {visibleCourses.map((c) => (
            <a
              key={c.id}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pjg-card-glow group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] p-4 flex flex-col justify-between gap-3 transition-all"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ACF771] text-[#183800]">
                    {t(c.badge, c.badgeBn)}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {c.provider}
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-radio-canada)] font-bold text-base text-[var(--text-primary)] group-hover:text-[#135604] dark:group-hover:text-[#91D87A] transition-colors">
                  {t(c.title, c.titleBn)}
                </h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {t(c.desc, c.descBn)}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#135604] dark:text-[#91D87A] pt-2 border-t border-[var(--border-subtle)]/60">
                {t("Open Free Course", "কোর্স দেখুন")}
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      )}

      {activeListLength > INITIAL_LIMIT && (
        <div className="flex justify-center">
          {seeMoreHref ? (
            <Link
              href={seeMoreHref}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors"
            >
              {t(
                `See All Courses & Olympic Sports →`,
                `সব কোর্স ও অলিম্পিক ক্রীড়া দেখুন →`
              )}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {showAll
                ? t("Show Less", "কম দেখুন")
                : t(
                    `See More (${activeListLength - INITIAL_LIMIT} more)`,
                    `আরও দেখুন (${activeListLength - INITIAL_LIMIT}টি)`
                  )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
