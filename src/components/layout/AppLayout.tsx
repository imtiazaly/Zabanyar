import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

interface AppLayoutProps {
  children: ReactNode;
}

const navigation = [
  { label: "Reader", path: "/" },
  { label: "Vocabulary", path: "/vocabulary" },
];

function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="border-b border-border">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-6 px-4 py-4 sm:px-6">
          <span className="text-lg font-bold">Zabanyar</span>

          <div className="flex items-center gap-4">
            {navigation.map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary"
                      : "text-muted hover:text-foreground"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {children}
    </div>
  );
}

export default AppLayout;
