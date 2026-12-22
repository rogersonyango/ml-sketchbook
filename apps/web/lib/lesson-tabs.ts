/** The tabs under every sketch, in order. The id doubles as the URL hash (#maths). */
export const lessonTabs = [
  { id: "intuition", label: "Intuition" },
  { id: "maths", label: "The maths" },
  { id: "code", label: "Code walkthrough" },
  { id: "quiz", label: "Quiz" },
  { id: "notebook", label: "Notebook" },
] as const;

export type LessonTabId = (typeof lessonTabs)[number]["id"];

export function tabLabel(id: string): string {
  return lessonTabs.find((t) => t.id === id)?.label ?? id;
}
