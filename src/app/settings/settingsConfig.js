import {
  Bell,
  BriefcaseBusiness,
  CreditCard,
  LockKeyhole,
  Shield,
  Trash2,
  UserRound,
} from "lucide-react";

export const settingsSections = [
  {
    id: "personal",
    label: "Personal Information",
    description: "Update your personal details",
    icon: UserRound,
  },
  {
    id: "professional",
    label: "Professional Information",
    description: "Manage your artisan profile",
    icon: BriefcaseBusiness,
    artisanOnly: true,
  },
  {
    id: "subscription",
    label: "Subscription & Billing",
    description: "Manage your artisan plan",
    icon: CreditCard,
    artisanOnly: true,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and account access",
    icon: LockKeyhole,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Notification preferences",
    icon: Bell,
  },
  {
    id: "privacy",
    label: "Privacy",
    description: "Control profile visibility",
    icon: Shield,
  },
  {
    id: "delete",
    label: "Delete Account",
    description: "Permanently remove your account",
    icon: Trash2,
    danger: true,
  },
];
