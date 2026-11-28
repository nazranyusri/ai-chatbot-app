import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps } from "react";

export type IoniconName = ComponentProps<typeof Ionicons>["name"];
export type MaterialCommunityIconName = ComponentProps<
  typeof MaterialCommunityIcons
>["name"];
export type IconButtonName = IoniconName | MaterialCommunityIconName;
export type IconButtonVariant = "primary" | "secondary" | "ghost";
export type IconButtonProvider = "Ionicons" | "MaterialCommunityIcons";
