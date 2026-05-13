"use client"

import { useState } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Upload, X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createWork } from "@/app/actions"
import type { Work } from "./works-content"

interface WorkFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (work: Work) => void
  adminPassword: string
}

export function WorkFormModal({ open, onOpenChange, onSuccess, adminPassword }: WorkFormModalProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("type", "work")

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })

        if (!res.ok) throw new Error("업로드 실패")

        const { url } = await res.json()
        return url
      })

      const uploadedUrls = await Promise.all(uploadPromises)
      setImages((prev) => [...prev, ...uploadedUrls])
      toast.success(`${uploadedUrls.length}개의 이미지가 업로드되었습니다.`)
    } catch {
      toast.error("이미지 업로드에 실패했습니다.")
    } finally {
      setIsUploading(false)
      e.target.value = ""
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || images.length === 0) {
      toast.error("제목과 최소 1개의 이미지가 필요합니다.")
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createWork(adminPassword, {
        title: title.trim(),
        description: description.trim() || undefined,
        images,
        thumbnail_url: images[0],
      })

      if (result.error) throw new Error(result.error)

      onSuccess(result.data)
      resetForm()
    } catch {
      toast.error("작품 등록에 실패했습니다.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setImages([])
  }

  const handleClose = (open: boolean) => {
    if (!open) {
      resetForm()
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>작품 등록</DialogTitle>
          <DialogDescription>
            새로운 작품을 등록합니다. 여러 장의 이미지를 업로드할 수 있습니다.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">제목 *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="작품 제목을 입력하세요"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="작품에 대한 설명을 입력하세요"
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>이미지 * (복수 선택 가능)</Label>
            
            {/* 업로드된 이미지 미리보기 */}
            {images.length > 0 && (
              <div className="mb-4 grid grid-cols-4 gap-3">
                {images.map((url, index) => (
                  <div key={url} className="group relative aspect-square overflow-hidden rounded-lg border border-border">
                    <Image
                      src={url}
                      alt={`업로드 이미지 ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                        썸네일
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 업로드 버튼 */}
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary hover:bg-muted/50">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
                disabled={isUploading}
              />
              {isUploading ? (
                <>
                  <Loader2 className="mb-2 h-8 w-8 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">업로드 중...</span>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    클릭하여 이미지 업로드
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    (이미지는 자동으로 WebP로 변환됩니다)
                  </span>
                </>
              )}
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !title.trim() || images.length === 0}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  등록 중...
                </>
              ) : (
                "등록"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
