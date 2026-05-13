import { createClient } from "@/lib/supabase/server"
import { ProcessContent } from "./process-content"

// 캐싱 비활성화 - 항상 최신 데이터 로드
export const revalidate = 0
export const dynamic = "force-dynamic"

export default async function ProcessPage() {
  try {
    const supabase = await createClient()

    const tableCandidates = ["processes", "process"]
    let processes = []
    let lastError: any = null

    for (const tableName of tableCandidates) {
      const { data, error } = await supabase
        .from(tableName)
        .select("*")
        .order("created_at", { ascending: false })

      console.log("Supabase query table:", tableName)

      if (!error) {
        processes = data || []
        lastError = null
        break
      }

      lastError = error
    }

    if (lastError) {
      console.error("Supabase query error:", JSON.stringify(lastError, null, 2))
      return <ProcessContent initialProcesses={[]} />
    }

    return <ProcessContent initialProcesses={processes} />
  } catch (error) {
    console.error("Failed to load processes:", JSON.stringify(error, null, 2))
    return <ProcessContent initialProcesses={[]} />
  }
}
