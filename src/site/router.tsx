import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

type Navigate = (to: string) => void;

const NavContext = createContext<Navigate>(() => undefined);
const RouteContext = createContext<string>("/");

export function useNavigate(): Navigate {
  return useContext(NavContext);
}

export function useRoute(): string {
  return useContext(RouteContext);
}

const clean = (p: string) => p.replace(/\/+$/, "") || "/";

/** Deploy base (e.g. "/StudioPortfolio" on GitHub Pages project sites), "" at a domain root. */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, "");

/** Prefix an app-absolute route with the deploy base for real hrefs / history entries. */
export const withBase = (to: string) => `${BASE}${to === "/" ? "/" : to}`;

/** Strip the deploy base from a location pathname, then clean trailing slashes. */
const fromLocation = (p: string) => {
  if (BASE && (p === BASE || p.startsWith(`${BASE}/`))) p = p.slice(BASE.length);
  return clean(p);
};

/** Minimal history-API router — no external dependency, real URLs, real back button. */
export function Router({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(() => fromLocation(window.location.pathname));

  useEffect(() => {
    const onPop = () => {
      setPath(fromLocation(window.location.pathname));
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback<Navigate>((to) => {
    const next = clean(to);
    if (next === clean(window.location.pathname)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.history.pushState({}, "", withBase(next));
    setPath(next);
    window.scrollTo(0, 0);
  }, []);

  return (
    <NavContext.Provider value={navigate}>
      <RouteContext.Provider value={path}>{children}</RouteContext.Provider>
    </NavContext.Provider>
  );
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const navigate = useNavigate();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    )
      return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={withBase(to)} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

export function matchRoute(path: string): { name: string; param?: string } {
  if (path === "/" || path === "") return { name: "home" };
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "work") return parts[1] ? { name: "project", param: parts[1] } : { name: "work" };
  if (parts[0] === "writing") return parts[1] ? { name: "piece", param: parts[1] } : { name: "writing" };
  if (["about", "timeline", "contact", "board"].includes(parts[0])) return { name: parts[0] };
  return { name: "notfound" };
}
