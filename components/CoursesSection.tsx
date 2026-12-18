"use client";

import { useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface CourseItem {
  id: string;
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
];

export default function CoursesSection() {
  const { t } = useLanguage();
  const [sportTab, setSportTab] = useState<"football" | "cricket">("football");
  const [showAll, setShowAll] = useState(false);

  const INITIAL_LIMIT = 3;
  const filtered = COURSES.filter((c) => c.sport === sportTab);
  const visible = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#387200] dark:text-[#91DA59] inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            {t("Free Player Learning", "খেলোয়াড়দের জন্য ফ্রি অনলাইন কোর্স")}
          </span>
          <h2 className="font-[family-name:var(--font-barlow-condensed)] font-bold uppercase tracking-wide text-3xl sm:text-4xl text-[var(--text-primary)] mt-0.5">
            {t("Online Coaching & Courses", "অনলাইন কোচিং ও কোর্স")}
          </h2>
        </div>

        <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface-low)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => {
              setSportTab("football");
              setShowAll(false);
            }}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              sportTab === "football"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {t("Football (10)", "ফুটবল (১০)")}
          </button>
          <button
            type="button"
            onClick={() => {
              setSportTab("cricket");
              setShowAll(false);
            }}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              sportTab === "cricket"
                ? "bg-[#135604] text-white dark:bg-[#91D87A] dark:text-[#063900]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {t("Cricket (10)", "ক্রিকেট (১০)")}
          </button>
        </div>
      </div>

      {/* Compact 3-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visible.map((c) => (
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

      {filtered.length > INITIAL_LIMIT && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#7AC143] text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showAll
              ? t("Show Less", "কম দেখুন")
              : t(
                  `See More Courses (${filtered.length - INITIAL_LIMIT} more)`,
                  `আরও কোর্স দেখুন (${filtered.length - INITIAL_LIMIT}টি)`
                )}
          </button>
        </div>
      )}
    </div>
  );
}
