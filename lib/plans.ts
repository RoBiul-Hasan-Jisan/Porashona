/** Prices are placeholders in Bangladeshi taka. Change them here. */
export const PLANS = [
  { id: "monthly", name: "Pro Monthly", price: 199, days: 30, seats: 0, blurb: "For one student, month by month." },
  { id: "yearly", name: "Pro Yearly", price: 1499, days: 365, seats: 0, blurb: "For one student. Cheaper than paying monthly." },
  { id: "coaching", name: "Coaching Centre", price: 2999, days: 30, seats: 30, blurb: "30 student seats and a results view for the teacher." },
] as const;
export type Plan = (typeof PLANS)[number];
export const planById = (id: string): Plan | undefined => PLANS.find((p) => p.id === id);
export const PRO_FEATURES = ["All reference lessons and quizzes", "Timed course exams", "Certificates you can share"];
export const FREE_FEATURES = ["All original Porashona lessons and simulators", "First 2 reference lessons in every course", "Practice library and playground"];
