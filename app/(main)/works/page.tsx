import { createClient } from "@/lib/supabase/server"
import { WorksContent } from "./works-content"

// 캐싱 비활성화 - 항상 최신 데이터 로드
export const revalidate = 0
export const dynamic = "force-dynamic"

export default async function WorksPage() {
  try {
    const supabase = await createClient()
    
    const { data: works, error } = await supabase
      .from("works")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Supabase query error:", JSON.stringify(error, null, 2))
      return <WorksContent initialWorks={[]} />
    }

    return <WorksContent initialWorks={works || []} />
  } catch (error) {
    console.error("Failed to load works:", JSON.stringify(error, null, 2))
    return <WorksContent initialWorks={[]} />
  }
}
