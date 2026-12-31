"use client";
import { usePathname } from "next/navigation";

const places = [
  { href: "/today", label: "Today", also: [] },
  { href: "/path", label: "My path", also: ["/discover", "/learn", "/tools"] },
  { href: "/work", label: "Work", also: ["/earn"] },
  { href: "/me", label: "Me", also: [] },
];

export function Nav({ signedIn, team }: { signedIn: boolean; team: boolean }) {
  const path = usePathname();
  const list = signedIn ? [...places, ...(team ? [{ href: "/team", label: "Team", also: [] }] : [])] : [{ href: "/join", label: "Create account", also: [] }, { href: "/signin", label: "Sign in", also: [] }];
  const under = (p: string) => path === p || path.startsWith(`${p}/`);
  return (
    <nav aria-label="Main">
      <ul>
        {list.map((l) => (
          <li key={l.href}>
            <a href={l.href} aria-current={path === l.href ? "page" : under(l.href) || l.also.some(under) ? "true" : undefined}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
