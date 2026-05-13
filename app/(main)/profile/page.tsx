import { createClient } from "@/lib/supabase/server"
import { ProfileContent } from "./profile-content"

export default async function ProfilePage() {
  const supabase = await createClient()
  
  // 프로필이 없으면 null 반환 (에러 무시)
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", "default")
    .maybeSingle()

  return <ProfileContent initialProfile={profile} />
}
