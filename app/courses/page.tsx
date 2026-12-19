import CoursesSection from "@/components/CoursesSection";

export const revalidate = 30;

export default function CoursesPage() {
  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-12">
      <CoursesSection showAllDefault />
    </div>
  );
}
