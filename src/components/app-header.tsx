import { SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

type AppHeaderProps = {
  title: string
  children?: React.ReactNode
  className?: string
}

export function AppHeader({ title, children, className }: AppHeaderProps) {
  return (
    <header className={cn("flex h-16 shrink-0 items-center justify-between border-b bg-card px-4 md:px-6", className)}>
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-xl font-headline font-bold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        {children}
      </div>
    </header>
  )
}
