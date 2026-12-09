import type { SvgIconComponent } from "@mui/icons-material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import type { User } from "@/types/domain";
import { isAdmin } from "@/types/domain";

export type NavItem = {
  label: string;
  href: string;
  icon: SvgIconComponent;
  adminOnly?: boolean;
  description?: string;
};

export const workspaceNav: NavItem[] = [
  { label: "Visão geral", href: "/dashboard", icon: DashboardOutlinedIcon, description: "Saúde do catálogo e atividade recente" },
  { label: "Produtos", href: "/products", icon: Inventory2OutlinedIcon, description: "Gerir o catálogo de produtos" },
  { label: "Utilizadores", href: "/users", icon: PeopleAltOutlinedIcon, adminOnly: true, description: "Contas e acessos" },
];

export const secondaryNav: NavItem[] = [
  { label: "Catálogo", href: "/catalogue", icon: StorefrontOutlinedIcon, description: "Montra pública" },
  { label: "Perfil", href: "/profile", icon: PersonOutlineIcon, description: "A sua conta e segurança" },
];

export function visibleNav(items: NavItem[], user: Pick<User, "role"> | null): NavItem[] {
  return items.filter((item) => !item.adminOnly || isAdmin(user));
}

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}
