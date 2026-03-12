import React, { type JSX } from "react";
import { createPortal } from "react-dom";

function useRect<NodeType extends HTMLElement>(
  callback?: (rect: DOMRect) => void,
  deps: any[] = [],
): {
  ref: React.RefObject<NodeType | null>;
  rect: DOMRect | null;
} {
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  const ref = React.useRef<NodeType>(null);

  React.useLayoutEffect(() => {
    // bailout if ref is not attached to a dom node
    if (!ref.current) return;

    function computeRect() {
      const r = ref.current?.getBoundingClientRect();
      setRect(r!);
      callback?.(r!);
    }
    computeRect();

    window.addEventListener("resize", computeRect);
    return () => window.removeEventListener("resize", computeRect);
  }, [...deps]);

  return {
    rect,
    ref,
  };
}

type Menu = JSX.IntrinsicElements["div"] & {
  showSafeArea?: boolean;
};

type MenuContextType = {
  showSafeArea: boolean;
  menuRect: DOMRect | null;
  lockItems: boolean;
  setLockItems: React.Dispatch<React.SetStateAction<boolean>>;
};

const MenuContext = React.createContext<MenuContextType>({});
const useMenu = () => React.useContext(MenuContext);

export function Menu({ children, showSafeArea = false, ...props }: Menu) {
  const { ref, rect } = useRect<HTMLDivElement>();
  const [lockItems, setLockItems] = React.useState(false);

  const context = React.useMemo<MenuContextType>(
    () => ({
      showSafeArea,
      menuRect: rect,
      lockItems,
      setLockItems,
    }),
    [showSafeArea, rect, lockItems],
  );

  return (
    <div {...props} ref={ref}>
      <MenuContext.Provider value={context}>{children}</MenuContext.Provider>
    </div>
  );
}

export function MenuItem({
  children,
  ...props
}: JSX.IntrinsicElements["button"]) {
  const { lockItems } = useMenu();
  return (
    <button
      {...props}
      style={{ pointerEvents: lockItems ? "none" : "initial" }}
    >
      {children}
    </button>
  );
}

type SubMenu = React.PropsWithChildren<{}>;

type Point = {
  x: number;
  y: number;
};

type Triangle = {
  p1: Point;
  p2: Point;
  p3: Point;
};

type SubMenuContextType = {
  subMenuOpened: boolean;
  setSubMenuOpened: (state: boolean) => void;
  anchorRect: DOMRect;
  setAnchorRect: React.Dispatch<React.SetStateAction<DOMRect>>;

  triangle: Triangle;
  updateTriangle: React.Dispatch<React.SetStateAction<Triangle>>;
};

const SubMenuContext = React.createContext<SubMenuContextType>({});
const useSubMenuContext = () => React.useContext(SubMenuContext);

const point = (x: number = 0, y: number = 0): Point => ({ x, y });

// can return a positive or negative area depending on if we passed the triangle's points clockwise or counter-clockwise
const shoelace = (p1: Point, p2: Point, p3: Point) =>
  (p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) * 0.5;

export function SubMenu({ children }: SubMenu) {
  const { showSafeArea, setLockItems } = useMenu();
  const [opened, setOpened] = React.useState(false);
  const [anchorRect, setAnchorRect] = React.useState<DOMRect>(new DOMRect());
  const [triangle, setTriangle] = React.useState<Triangle>({
    p1: point(),
    p2: point(),
    p3: point(),
  });
  const triangleRef = React.useRef<Triangle>(triangle);
  const timer = React.useRef<number>(undefined);

  const updateTriangle: typeof setTriangle = (s): void => {
    let val;
    if (typeof s == "function") val = s(triangle);
    else val = s;

    triangleRef.current = val;
    setTriangle(val);
  };

  const setSubMenuOpened = (s: boolean) => {
    setOpened(s);
    setLockItems(s);
  };

  React.useEffect(() => {
    if (!opened) return;

    function safeAreaCheck({ clientX, clientY }: MouseEvent) {
      const cursorLoc = point(clientX, clientY);

      // need a positive area
      const A = Math.abs(
        shoelace(
          triangleRef.current.p1,
          triangleRef.current.p2,
          triangleRef.current.p3,
        ),
      );

      const wA =
        shoelace(cursorLoc, triangleRef.current.p2, triangleRef.current.p3) / A;
      const wB =
        shoelace(cursorLoc, triangleRef.current.p3, triangleRef.current.p1) / A;
      const wC = 1 - wA - wB;

      if (Math.min(wB, wC) < 0) {
        return setSubMenuOpened(false);
      }

      // stop timer when on submenu
      if (wA < 0 && timer.current) {
        clearTimeout(timer.current);
      }

      // if cursor is within triangle and away from point A
      if (Math.min(wA, wB, wC) >= 0 && wA > 0 && wA < 1) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setSubMenuOpened(false), 200);
      } else if (timer.current) {
        clearTimeout(timer.current);
        timer.current = undefined;
      }
    }

    window.addEventListener("mousemove", safeAreaCheck);
    return () => {
      window.removeEventListener("mousemove", safeAreaCheck);
      clearTimeout(timer.current);
    };
  }, [opened]);

  const context = React.useMemo<SubMenuContextType>(
    () => ({
      subMenuOpened: opened,
      setSubMenuOpened,
      anchorRect,
      setAnchorRect,
      triangle,
      updateTriangle,
    }),
    [opened, triangle, anchorRect],
  );

  // we need a positive area here regardless of if we passed in the points clockwise or counter-clockwise (I nearly craze cus of this thing btw)
  const A = Math.abs(shoelace(triangle.p1, triangle.p2, triangle.p3));
  const b = Math.hypot(
    triangle.p3.x - triangle.p2.x,
    triangle.p3.y - triangle.p2.y,
  );
  const h = (2 * A) / (b || 1);

  return (
    <SubMenuContext.Provider value={context}>
      {children}
      {opened &&
        showSafeArea &&
        createPortal(
          <svg
            viewBox={`0 0 ${h} ${b}`}
            width={h}
            height={b}
            overflow="visible"
            style={{
              position: "fixed",
              top: triangle.p2.y,
              left: triangle.p2.x - h,
              pointerEvents: "none",
            }}
          >
            <polygon
              points={`${0},${triangle.p1.y - triangle.p2.y} ${h},${0} ${h},${b}`}
              fill="#dadefd5a"
              stroke="#839cf3"
              strokeWidth={1}
              strokeDasharray="6 4"
            />
            <circle
              cx={0}
              cy={triangle.p1.y - triangle.p2.y}
              r={3}
              fill="#839cf3"
            />
            <circle cx={h} cy={0} r={3} fill="#839cf3" />
            <circle cx={h} cy={b} r={3} fill="#839cf3" />
          </svg>,
          document.body,
        )}
    </SubMenuContext.Provider>
  );
}

export function SubMenuTrigger({
  children,
  onClick,
  ...props
}: JSX.IntrinsicElements["button"]) {
  const { subMenuOpened, setSubMenuOpened, setAnchorRect, updateTriangle } =
    useSubMenuContext();
  const { lockItems } = useMenu();
  const { ref } = useRect<HTMLButtonElement>((rect) => setAnchorRect(rect));

  const updateCursor = (x: number, y: number) =>
    updateTriangle((points) => ({
      ...points,
      p1: point(x, y),
    }));

  return (
    <button
      {...props}
      ref={ref}
      style={{
        pointerEvents: !subMenuOpened && lockItems ? "none" : "initial",
      }}
      data-opened={subMenuOpened}
      onMouseEnter={(event) => {
        updateCursor(event.clientX, event.clientY);
        setSubMenuOpened(true);
      }}
      onMouseMove={(event) => {
        updateCursor(event.clientX, event.clientY);
      }}
    >
      {children}
    </button>
  );
}

type SubMenuContentType = JSX.IntrinsicElements["div"] & {
  sideOffset?: number;
};

export function SubMenuContent({
  children,
  sideOffset = 0,
  ...props
}: SubMenuContentType) {
  const { subMenuOpened, setSubMenuOpened, anchorRect, updateTriangle } =
    useSubMenuContext();
  const { menuRect } = useMenu();
  const { ref } = useRect<HTMLDivElement>(
    (rect) => {
      const x = rect.left;
      const ty = rect.top;
      const by = rect.bottom;

      updateTriangle((points) => ({
        ...points,
        p2: point(x, ty),
        p3: point(x, by),
      }));
    },
    [subMenuOpened],
  );

  return (
    subMenuOpened &&
    createPortal(
      <div
        {...props}
        style={{
          position: "fixed",
          left: menuRect?.right && menuRect.right + Math.abs(sideOffset),
          top: anchorRect?.top,
        }}
        ref={ref}
        onMouseLeave={() => {
          setSubMenuOpened(false);
        }}
      >
        {children}
      </div>,
      document.body,
    )
  );
}

export function SubMenuItem({
  children,
  ...props
}: JSX.IntrinsicElements["button"]) {
  return <button {...props}>{children}</button>;
}
