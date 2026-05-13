import { type NextRequest, NextResponse } from "next/server"
import sharp from "sharp"
import { promises as fs } from "fs"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const type = formData.get("type") as string || "general"

    if (!file) {
      return NextResponse.json({ error: "파일이 제공되지 않았습니다." }, { status: 400 })
    }

    // 파일을 Buffer로 변환
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // sharp를 사용하여 WebP로 변환
    const webpBuffer = await sharp(buffer)
      .webp({ quality: 85 })
      .toBuffer()

    // 파일명 생성 (확장자를 .webp로 변경)
    const originalName = file.name.replace(/\.[^/.]+$/, "")
    const timestamp = Date.now()
    const fileName = `${type}-${originalName}-${timestamp}.webp`

    // 로컬 폴더에 저장 (public/uploads)
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadDir, { recursive: true })
    const filePath = path.join(uploadDir, fileName)
    
    await fs.writeFile(filePath, webpBuffer)

    // 업로드된 파일의 로컬 URL 반환
    const url = `/uploads/${fileName}`

    return NextResponse.json({ url })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "업로드에 실패했습니다." }, { status: 500 })
  }
}

