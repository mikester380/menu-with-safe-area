import {
  Menu,
  MenuItem,
  SubMenu,
  SubMenuTrigger,
  SubMenuContent,
  SubMenuItem,
} from "../menu";
import { Command, Delete, ChevronRight } from "lucide-react";
import _s from "./actions.module.scss";
import clsx from "clsx";

type Actions = {
  showSafeArea?: boolean;
};

const actionWithIcon = clsx(_s.action, _s.actionWithIcon);
const actionWithCmd = clsx(_s.action, _s.actionWithCmd);
const actionWithSubmenu = clsx(_s.actionWithSubmenu, actionWithIcon);

export default function Actions({ showSafeArea }: Actions) {
  return (
    <Menu showSafeArea={showSafeArea} className={clsx(_s.actions, _s.menu)}>
      <MenuItem className={actionWithCmd}>
        New File
        <span>
          <Command />N
        </span>
      </MenuItem>
      <MenuItem className={actionWithCmd}>
        Open...
        <span>
          <Command />O
        </span>
      </MenuItem>
      <Divider />
      <SubMenu>
        <SubMenuTrigger className={actionWithSubmenu}>
          Share <ChevronRight />
        </SubMenuTrigger>
        <SubMenuContent sideOffset={8} className={clsx(_s.actions, _s.submenu)}>
          <SubMenuItem className={_s.action}>Copy Link</SubMenuItem>
          <SubMenuItem className={_s.action}>Duplicate</SubMenuItem>
          <SubMenuItem className={_s.action}>Export...</SubMenuItem>
        </SubMenuContent>
      </SubMenu>
      <SubMenu>
        <SubMenuTrigger className={actionWithSubmenu}>
          Move to <ChevronRight />
        </SubMenuTrigger>
        <SubMenuContent sideOffset={8} className={clsx(_s.actions, _s.submenu)}>
          <SubMenuItem className={_s.action}>Favorites</SubMenuItem>
          <SubMenuItem className={_s.action}>Archives</SubMenuItem>
          <SubMenuItem className={_s.action}>Projects</SubMenuItem>
        </SubMenuContent>
      </SubMenu>
      <Divider />
      <MenuItem className={actionWithCmd}>
        Rename
        <span>
          <Command />R
        </span>
      </MenuItem>
      <MenuItem className={clsx(actionWithIcon, _s.dangerousAction)}>
        Delete
        <Delete />
      </MenuItem>
    </Menu>
  );
}

export function Divider() {
  return <div className={_s.divider} />;
}
