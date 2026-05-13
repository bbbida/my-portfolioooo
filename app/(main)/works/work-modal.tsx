"use client"

import { useState } from "react"
import Image from "next/image"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import type { Work } from "./works-content"

interface WorkModalProps {
  work: Work | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WorkModal({ work, open, onOpenChange }: WorkModalProps) {
  const [likedImages, setLikedImages] = useState<Set<string>>(new Set())

  const toggleLike = (imageUrl: string) => {
    setLikedImages((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(imageUrl)) {
        newSet.delete(imageUrl)
      } else {
        newSet.add(imageUrl)
      }
      return newSet
    })
  }

  if (!work) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-auto p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl">{work.title}</DialogTitle>
          {work.description && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
              {work.description}
            </p>
          )}
        </DialogHeader>

        {/* 풀 이미지 그리드 표시 */}
        <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {work.images.length > 0 ? (
            work.images.map((imageUrl, index) => (
              <div key={index} className="relative group rounded-lg overflow-hidden bg-muted">
                <div className="relative aspect-square">
                  <Image
                    src={imageUrl}
                    alt={`${work.title} - ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute bottom-2 right-2 bg-background/80 hover:bg-background opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => toggleLike(imageUrl)}
                >
                  <Heart
                    className="h-5 w-5"
                    fill={likedImages.has(imageUrl) ? "currentColor" : "none"}
                    color={likedImages.has(imageUrl) ? "#FF0055" : "currentColor"}
                  />
                </Button>
              </div>
            ))
          ) : (
            <div className="col-span-full flex h-64 items-center justify-center text-muted-foreground">
              이미지 없음
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
