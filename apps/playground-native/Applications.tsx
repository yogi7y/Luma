import { Reader } from "./Reader";
import { BookOpen as AppBookOpen } from "lucide-react-native";
import { Spending } from "./Spending";
import { Receipt as AppReceipt } from "lucide-react-native";
import { Inbox } from "./Inbox";
import { Inbox as AppInbox } from "lucide-react-native";
import { Booking } from "./Booking";
import { House as AppHouse } from "lucide-react-native";
import { Travel } from "./Travel";
import { Plane as AppPlane } from "lucide-react-native";
import { Editor } from "./Editor";
import { Feather as AppFeather } from "lucide-react-native";
import { Family } from "./Family";
import { Landmark as AppLandmark } from "lucide-react-native";
import { Finance } from "./Finance";
import { Wallet as AppWallet } from "lucide-react-native";
import { Analytics } from "./Analytics";
import { ChartLine as AppChartLine } from "lucide-react-native";
import { Pipeline } from "./Pipeline";
import { Handshake as AppHandshake } from "lucide-react-native";
import { Calendar } from "./Calendar";
import { CalendarDays } from "lucide-react-native";
import { ListChecks, PanelsTopLeft } from "lucide-react-native";
import { Tasks } from "./Tasks";
import { Kanban } from "./Kanban";
export const applications = [
  { name: "My tasks", slug: "my-tasks", icon: ListChecks, Demo: Tasks },
  {
    name: "Client pipeline",
    slug: "client-pipeline",
    icon: AppHandshake,
    Demo: Pipeline,
  },
  {
    name: "Store analytics",
    slug: "store-analytics",
    icon: AppChartLine,
    Demo: Analytics,
  },
  {
    name: "Project tracker",
    slug: "project-tracker",
    icon: PanelsTopLeft,
    Demo: Kanban,
  },
  {
    name: "Finance tracker",
    slug: "finance-tracker",
    icon: AppWallet,
    Demo: Finance,
  },
  {
    name: "Family office",
    slug: "family-office",
    icon: AppLandmark,
    Demo: Family,
  },
  { name: "Blog editor", slug: "blog-editor", icon: AppFeather, Demo: Editor },
  {
    name: "Travel & stays",
    slug: "travel-stays",
    icon: AppPlane,
    Demo: Travel,
  },
  {
    name: "Listing & reservation",
    slug: "listing-reservation",
    icon: AppHouse,
    Demo: Booking,
  },
  { name: "Support inbox", slug: "support-inbox", icon: AppInbox, Demo: Inbox },
  { name: "Spending", slug: "spending", icon: AppReceipt, Demo: Spending },
  {
    name: "Studio calendar",
    slug: "studio-calendar",
    icon: CalendarDays,
    Demo: Calendar,
  },
  { name: "Reader", slug: "reader", icon: AppBookOpen, Demo: Reader },
];
