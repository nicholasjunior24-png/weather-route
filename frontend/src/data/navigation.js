import {
  Activity,
  Route,
  Navigation,
  CloudRain,
  ShieldCheck,
} from "lucide-react";

const navigationItems = [
  { label: "Dashboard", icon: Activity, href: "#dashboard" },
  { label: "Trip Planner", icon: Route, href: "#trip-planner" },
  { label: "Route Options", icon: Navigation, href: "#route-options" },
  { label: "Weather Conditions", icon: CloudRain, href: "#weather" },
  { label: "Risk Assessment", icon: ShieldCheck, href: "#risk" },
];

export default navigationItems;