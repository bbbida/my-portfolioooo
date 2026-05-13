"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface AdminModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (password: string) => void
  title?: string
}

const ADMIN_PASSWORD = "0411"

export function AdminModal({ open, onOpenChange, onSuccess, title = "관리자 인증" }: AdminModalProps) {
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // 간단한 지연으로 인증 느낌 부여
    await new Promise((resolve) => setTimeout(resolve, 300))

    if (password === ADMIN_PASSWORD) {
      toast.success("관리자 인증 성공!")
      const pw = password
      setPassword("")
      onSuccess(pw)
      onOpenChange(false)
    } else {
      toast.error("비밀번호가 올바르지 않습니다.")
    }

    setIsLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            게시글을 등록하려면 관리자 비밀번호를 입력해주세요.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">비밀번호</Label>
            <Input
              id="password"
              type="password"
              placeholder="관리자 비밀번호 입력"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              취소
            </Button>
            <Button type="submit" disabled={isLoading || !password}>
              {isLoading ? "확인 중..." : "확인"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
