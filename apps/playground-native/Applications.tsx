import { Calendar } from "./Calendar";
import { CalendarDays } from "lucide-react-native";
import { ListChecks, PanelsTopLeft } from "lucide-react-native";
import { Tasks } from "./Tasks";
import { Kanban } from "./Kanban";
export const applications = [
  { name: "My tasks", slug: "my-tasks", icon: ListChecks, Demo: Tasks },
  {
    name: "Project tracker",
    slug: "project-tracker",
    icon: PanelsTopLeft,
    Demo: Kanban,
  },
  {
    name: "Studio calendar",
    slug: "studio-calendar",
    icon: CalendarDays,
    Demo: Calendar,
  },
];
