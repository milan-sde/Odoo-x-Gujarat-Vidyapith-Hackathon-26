export type AppRole = "manager" | "dispatcher" | "safety_officer" | "financial_analyst";

export const ROLE_LABELS: Record<AppRole, string> = {
    manager: "Manager",
    dispatcher: "Dispatcher",
    safety_officer: "Safety Officer",
    financial_analyst: "Financial Analyst",
};
