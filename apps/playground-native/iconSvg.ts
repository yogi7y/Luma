import { __iconData as HouseData } from "lucide-react-native/icons/house";
import { __iconData as HotelData } from "lucide-react-native/icons/hotel";
import { __iconData as GlobeData } from "lucide-react-native/icons/globe";
import { __iconData as DoorOpenData } from "lucide-react-native/icons/door-open";
import { __iconData as WifiData } from "lucide-react-native/icons/wifi";
import { __iconData as CookingPotData } from "lucide-react-native/icons/cooking-pot";
import { __iconData as CarData } from "lucide-react-native/icons/car";
import { __iconData as CircleCheckData } from "lucide-react-native/icons/circle-check";
import { __iconData as TriangleAlertData } from "lucide-react-native/icons/triangle-exclamation-point";
import { __iconData as InfoData } from "lucide-react-native/icons/info";
import { __iconData as CircleAlertData } from "lucide-react-native/icons/circle-exclamation-point";
import { __iconData as BookmarkData } from "lucide-react-native/icons/bookmark";
import { __iconData as StarData } from "lucide-react-native/icons/star";
import { __iconData as SearchData } from "lucide-react-native/icons/search";
import { __iconData as RefreshCwData } from "lucide-react-native/icons/refresh-cw";
import { __iconData as PlusData } from "lucide-react-native/icons/plus";
import { __iconData as CheckData } from "lucide-react-native/icons/check";
import { __iconData as ChevronRightData } from "lucide-react-native/icons/chevron-right";
import { __iconData as XData } from "lucide-react-native/icons/x";
import { __iconData as MailData } from "lucide-react-native/icons/mail";
import { __iconData as CopyData } from "lucide-react-native/icons/copy";
import { __iconData as SlidersHorizontalData } from "lucide-react-native/icons/sliders-horizontal";
import { __iconData as MoonData } from "lucide-react-native/icons/moon";
import { __iconData as SunData } from "lucide-react-native/icons/sun";
import { __iconData as HeartData } from "lucide-react-native/icons/heart";
import { __iconData as MousePointerClickData } from "lucide-react-native/icons/mouse-pointer-click";
import { __iconData as ListChecksData } from "lucide-react-native/icons/list-checks";
import { __iconData as TextCursorInputData } from "lucide-react-native/icons/text-cursor-input";
import { __iconData as MessageSquareData } from "lucide-react-native/icons/message-square";
import { __iconData as UsersData } from "lucide-react-native/icons/users";
import { __iconData as TypeData } from "lucide-react-native/icons/type";
import { __iconData as PaletteData } from "lucide-react-native/icons/palette";
import { __iconData as MoveHorizontalData } from "lucide-react-native/icons/move-horizontal";
import { __iconData as CalendarData } from "lucide-react-native/icons/calendar";
import { __iconData as ShapesData } from "lucide-react-native/icons/shapes";
import { __iconData as LoaderData } from "lucide-react-native/icons/loader";
import { __iconData as ChartColumnData } from "lucide-react-native/icons/chart-column";
import { __iconData as Columns3Data } from "lucide-react-native/icons/columns-3";
import { __iconData as WorkflowData } from "lucide-react-native/icons/workflow";
import { __iconData as ChevronLeftData } from "lucide-react-native/icons/chevron-left";
import { __iconData as ChevronDownData } from "lucide-react-native/icons/chevron-down";
import { __iconData as CornerDownLeftData } from "lucide-react-native/icons/corner-down-left";
import { __iconData as ArrowDownData } from "lucide-react-native/icons/arrow-down";
import { __iconData as ArrowUpData } from "lucide-react-native/icons/arrow-up";
import { __iconData as PanelRightData } from "lucide-react-native/icons/panel-right";
const drawings = {
  home: HouseData,
  hotel: HotelData,
  globe: GlobeData,
  door: DoorOpenData,
  wifi: WifiData,
  kitchen: CookingPotData,
  car: CarData,
  success: CircleCheckData,
  warn: TriangleAlertData,
  info: InfoData,
  error: CircleAlertData,
  bookmark: BookmarkData,
  star: StarData,
  search: SearchData,
  refresh: RefreshCwData,
  plus: PlusData,
  check: CheckData,
  right: ChevronRightData,
  close: XData,
  mail: MailData,
  copy: CopyData,
  tune: SlidersHorizontalData,
  moon: MoonData,
  sun: SunData,
  heart: HeartData,
  buttons: MousePointerClickData,
  selection: ListChecksData,
  fields: TextCursorInputData,
  feedback: MessageSquareData,
  members: UsersData,
  type: TypeData,
  color: PaletteData,
  spacing: MoveHorizontalData,
  calendar: CalendarData,
  symbols: ShapesData,
  states: LoaderData,
  metrics: ChartColumnData,
  board: Columns3Data,
  flow: WorkflowData,
  left: ChevronLeftData,
  down: ChevronDownData,
  "corner-down-left": CornerDownLeftData,
  "arrow-down": ArrowDownData,
  "arrow-up": ArrowUpData,
  "panel-right": PanelRightData,
};
export function iconSvg(name: keyof typeof drawings, size: string) {
  const icon = drawings[name];
  const children = icon.node
    .map(([tag, attrs]) => {
      const attributes = Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => k + '="' + String(v) + '"')
        .join(" ");
      return "<" + tag + " " + attributes + "/>";
    })
    .join("");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 ' +
    icon.size +
    " " +
    icon.size +
    '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    children +
    "</svg>"
  );
}
