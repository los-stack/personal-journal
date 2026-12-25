import { redirect } from "next/navigation";
import { AccountSettings } from "@/components/journal/account-settings";
import { createClient } from "@/lib/supabase/server";
import { getProfileDisplayName } from "@/lib/profile";

const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL?.trim().toLowerCase();

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const displayName = getProfileDisplayName(user);
  const isDemoAccount =
    Boolean(demoEmail) && user.email?.trim().toLowerCase() === demoEmail;

  return (
    <AccountSettings
      displayName={displayName}
      email={user.email ?? ""}
      isDemoAccount={isDemoAccount}
    />
  );
}
