'use client'
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Home, Leaf, BookHeart, ClipboardList, BookOpen, Replace, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AppSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/', label: 'Início', icon: Home, tooltip: "Início" },
    { href: '/food-guide', label: 'Guia de Alimentos', icon: BookOpen, tooltip: "Guia de Alimentos" },
    { href: '/nutritional-info', label: 'Info Nutricional', icon: Leaf, tooltip: "Info Nutricional" },
    { href: '/diet-planner', label: 'Criador de Dietas', icon: ClipboardList, tooltip: "Criador de Dietas" },
    { href: '/substitutions', label: 'Substituições', icon: Replace, tooltip: "Substituições" },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4 justify-center">
        <Link href="/" className="flex items-center gap-2">
          <Leaf className="w-8 h-8 text-primary group-data-[collapsible=icon]:w-6 group-data-[collapsible=icon]:h-6 transition-all" />
          <h1 className="text-xl font-headline font-bold group-data-[collapsible=icon]:hidden">NutriAmazônia</h1>
        </Link>
      </SidebarHeader>
      <SidebarMenu className="flex-1 px-4">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.tooltip}>
              <Link href={item.href}>
                <item.icon />
                <span className="truncate">{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter className="p-4">
        <SidebarMenuItem>
          <SidebarMenuButton tooltip="Configurações">
            <Settings />
            <span>Configurações</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarFooter>
    </Sidebar>
  );
}
