import css from "./styles.css?inline";

import { insertStyles } from "./internal/styles";

import Button from "./components/Button.vue";
import Checkbox from "./components/Checkbox.vue";
import Combobox from "./components/Combobox.vue";
import ContextMenu from "./components/ContextMenu.vue";
import Dialog from "./components/Dialog.vue";
import Glass from "./components/Glass.vue";
import Input from "./components/Input.vue";
import Menu from "./components/Menu.vue";
import Modal from "./components/Modal.vue";
import ModalAction from "./components/ModalAction.vue";
import ModalBody from "./components/ModalBody.vue";
import ModalClose from "./components/ModalClose.vue";
import ModalFooter from "./components/ModalFooter.vue";
import ModalHeader from "./components/ModalHeader.vue";
import ModalTitle from "./components/ModalTitle.vue";
import Progress from "./components/Progress.vue";
import RadioGroup from "./components/RadioGroup.vue";
import ScrollArea from "./components/ScrollArea.vue";
import SearchField from "./components/SearchField.vue";
import SegmentedControl from "./components/SegmentedControl.vue";
import Select from "./components/Select.vue";
import Sheet from "./components/Sheet.vue";
import Sidebar from "./components/Sidebar.vue";
import SidebarContent from "./components/SidebarContent.vue";
import SidebarFooter from "./components/SidebarFooter.vue";
import SidebarGroup from "./components/SidebarGroup.vue";
import SidebarGroupAction from "./components/SidebarGroupAction.vue";
import SidebarGroupContent from "./components/SidebarGroupContent.vue";
import SidebarGroupLabel from "./components/SidebarGroupLabel.vue";
import SidebarHeader from "./components/SidebarHeader.vue";
import SidebarInset from "./components/SidebarInset.vue";
import SidebarMenu from "./components/SidebarMenu.vue";
import SidebarMenuAction from "./components/SidebarMenuAction.vue";
import SidebarMenuBadge from "./components/SidebarMenuBadge.vue";
import SidebarMenuButton from "./components/SidebarMenuButton.vue";
import SidebarMenuItem from "./components/SidebarMenuItem.vue";
import SidebarMenuSub from "./components/SidebarMenuSub.vue";
import SidebarMenuSubButton from "./components/SidebarMenuSubButton.vue";
import SidebarMenuSubItem from "./components/SidebarMenuSubItem.vue";
import SidebarProvider from "./components/SidebarProvider.vue";
import SidebarSeparator from "./components/SidebarSeparator.vue";
import SidebarTrigger from "./components/SidebarTrigger.vue";
import Slider from "./components/Slider.vue";
import Spinner from "./components/Spinner.vue";
import Stepper from "./components/Stepper.vue";
import Switch from "./components/Switch.vue";
import TabBar from "./components/TabBar.vue";
import Toolbar from "./components/Toolbar.vue";
import ToolbarTitle from "./components/ToolbarTitle.vue";

// The stylesheet goes in with the components, as the React package's does: a
// page that imports one of them has all it needs.
insertStyles(css);

export {
  Button,
  Checkbox,
  Combobox,
  ContextMenu,
  Dialog,
  Glass,
  Input,
  Menu,
  Modal,
  ModalAction,
  ModalBody,
  ModalClose,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Progress,
  RadioGroup,
  ScrollArea,
  SearchField,
  SegmentedControl,
  Select,
  Sheet,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  Slider,
  Spinner,
  Stepper,
  Switch,
  TabBar,
  Toolbar,
  ToolbarTitle,
};

export { useControllable, usePress, useRefraction } from "./composables";
export { useSidebar } from "./internal/sidebar-context";
export type { SidebarCollapsible, SidebarContextValue } from "./internal/sidebar-context";
export type { ComboboxItem } from "./internal/combobox";
export type { MenuEntry, MenuItem } from "./internal/menu-rows";
export type { RadioGroupItem } from "./internal/radio-group";
export type { SegmentItem } from "./internal/segments";
/** A segmented control's item, and a tab bar's: the same shape, named as each is. */
export type { SegmentItem as SegmentedControlItem, SegmentItem as TabBarItem } from "./internal/segments";
export type { SelectItem } from "./internal/select";
export type { SheetSnapPoint } from "./internal/sheet";
export type { ToolbarEntry, ToolbarItem } from "./internal/toolbar";

export type ButtonProps = InstanceType<typeof Button>["$props"];
export type CheckboxProps = InstanceType<typeof Checkbox>["$props"];
export type ComboboxProps = InstanceType<typeof Combobox>["$props"];
export type ContextMenuProps = InstanceType<typeof ContextMenu>["$props"];
export type DialogProps = InstanceType<typeof Dialog>["$props"];
export type GlassProps = InstanceType<typeof Glass>["$props"];
export type InputProps = InstanceType<typeof Input>["$props"];
export type MenuProps = InstanceType<typeof Menu>["$props"];
export type ModalProps = InstanceType<typeof Modal>["$props"];
export type ProgressProps = InstanceType<typeof Progress>["$props"];
export type RadioGroupProps = InstanceType<typeof RadioGroup>["$props"];
export type ScrollAreaProps = InstanceType<typeof ScrollArea>["$props"];
export type SearchFieldProps = InstanceType<typeof SearchField>["$props"];
export type SegmentedControlProps = InstanceType<typeof SegmentedControl>["$props"];
export type SelectProps = InstanceType<typeof Select>["$props"];
export type SheetProps = InstanceType<typeof Sheet>["$props"];
export type SidebarProps = InstanceType<typeof Sidebar>["$props"];
export type SidebarGroupProps = InstanceType<typeof SidebarGroup>["$props"];
export type SidebarMenuItemProps = InstanceType<typeof SidebarMenuItem>["$props"];
export type SidebarMenuActionProps = InstanceType<typeof SidebarMenuAction>["$props"];
export type SidebarMenuButtonProps = InstanceType<typeof SidebarMenuButton>["$props"];
export type SidebarMenuSubButtonProps = InstanceType<typeof SidebarMenuSubButton>["$props"];
export type SidebarProviderProps = InstanceType<typeof SidebarProvider>["$props"];
export type SliderProps = InstanceType<typeof Slider>["$props"];
export type SpinnerProps = InstanceType<typeof Spinner>["$props"];
export type StepperProps = InstanceType<typeof Stepper>["$props"];
export type SwitchProps = InstanceType<typeof Switch>["$props"];
export type TabBarProps = InstanceType<typeof TabBar>["$props"];
export type ToolbarProps = InstanceType<typeof Toolbar>["$props"];
export type ToolbarTitleProps = InstanceType<typeof ToolbarTitle>["$props"];
