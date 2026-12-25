import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JournalPage } from "@/components/journal/journal-page";
import { getProfileDisplayName } from "@/lib/profile";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const params = await searchParams;

  return (
    <JournalPage
      displayName={getProfileDisplayName(user)}
      initialComposerOpen={params.new === "1"}
    />
  );
}
