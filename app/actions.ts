"use server"

import { revalidatePath } from "next/cache"
import { promises as fs } from "fs"
import path from "path"
import { randomUUID } from "crypto"

const ADMIN_PASSWORD = "0411"
const DATA_FILE = path.join(process.cwd(), "data.json")

async function readData() {
  try {
    const file = await fs.readFile(DATA_FILE, "utf-8")
    return JSON.parse(file)
  } catch (error) {
    const initialData = { profiles: [], works: [], processes: [], comments: [] }
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2))
    return initialData
  }
}

async function writeData(data: any) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2))
}

// 관리자 비밀번호 검증
function verifyAdmin(password: string): boolean {
  return password === ADMIN_PASSWORD
}

// 프로필 조회
export async function getProfile() {
  const data = await readData()
  return data.profiles[0] || null
}

// 프로필 업데이트
export async function updateProfile(
  password: string,
  updateData: { profile_image_url?: string; profile_text?: string }
) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const data = await readData()
  let profile = data.profiles[0]

  if (profile) {
    profile = { ...profile, ...updateData, updated_at: new Date().toISOString() }
    data.profiles[0] = profile
  } else {
    profile = {
      id: "default",
      ...updateData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    data.profiles = [profile]
  }

  await writeData(data)
  revalidatePath("/profile")
  return { data: profile }
}

// 작품 목록 조회
export async function getWorks() {
  const data = await readData()
  return data.works.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

// 작품 생성
export async function createWork(
  password: string,
  workData: { title: string; description?: string; images: string[]; thumbnail_url: string }
) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const data = await readData()
  const newWork = {
    id: randomUUID(),
    ...workData,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  // Ensure works is an array
  if (!data.works) data.works = []
  data.works.unshift(newWork)
  await writeData(data)

  revalidatePath("/works")
  return { data: newWork }
}

// 작품 삭제
export async function deleteWork(password: string, id: string) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const data = await readData()
  data.works = data.works.filter((w: any) => w.id !== id)
  await writeData(data)

  revalidatePath("/works")
  return { success: true }
}

// 과정 목록 조회
export async function getProcesses() {
  const data = await readData()
  return data.processes.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

// 과정 생성
export async function createProcess(
  password: string,
  processData: { title: string; description?: string; images: string[] }
) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const data = await readData()
  const newProcess = {
    id: randomUUID(),
    title: processData.title,
    content: processData.description || null, // UI currently passes description but DB schema used content
    images: processData.images,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  if (!data.processes) data.processes = []
  data.processes.unshift(newProcess)
  await writeData(data)

  revalidatePath("/process")
  return { data: newProcess }
}

// 과정 삭제
export async function deleteProcess(password: string, id: string) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const data = await readData()
  data.processes = data.processes.filter((p: any) => p.id !== id)
  await writeData(data)

  revalidatePath("/process")
  return { success: true }
}

// 댓글 목록 조회
export async function getComments(artworkId: string) {
  const data = await readData()
  if (!data.comments) return []
  return data.comments
    .filter((c: any) => c.artwork_id === artworkId)
    .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}

// 댓글 생성 (공개 - 비밀번호 불필요)
export async function createComment(commentData: {
  artwork_id: string
  author_name: string
  content: string
}) {
  const data = await readData()
  
  const newComment = {
    id: randomUUID(),
    ...commentData,
    created_at: new Date().toISOString(),
  }

  if (!data.comments) data.comments = []
  data.comments.push(newComment)
  await writeData(data)

  return { data: newComment }
}


// API 키 저장/조회
export async function getApiKey(key: string) {
  const supabase = createServiceClient()
  
  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", key)
    .maybeSingle()

  return data?.value || null
}

export async function setApiKey(password: string, key: string, value: string) {
  if (!verifyAdmin(password)) {
    return { error: "관리자 인증 실패" }
  }

  const supabase = createServiceClient()
  
  const { error } = await supabase
    .from("settings")
    .upsert({
      key,
      value,
      updated_at: new Date().toISOString(),
    }, { onConflict: "key" })

  if (error) {
    console.error("API key save error:", error)
    return { error: "API 키 저장 실패" }
  }

  return { success: true }
}
