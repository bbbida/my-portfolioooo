"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { AdminModal } from "@/components/admin-modal"
import { Edit3, Save, X, Upload, User } from "lucide-react"
import { toast } from "sonner"
import { updateProfile } from "@/app/actions"

interface Profile {
  id: string
  profile_image_url: string | null
  profile_text: string | null
  created_at: string
  updated_at: string
}

interface ProfileContentProps {
  initialProfile: Profile | null
}

export function ProfileContent({ initialProfile }: ProfileContentProps) {
  const [profile, setProfile] = useState<Profile | null>(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [editBio, setEditBio] = useState(profile?.profile_text || "")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [adminPassword, setAdminPassword] = useState("")

  const handleEditClick = () => {
    setShowAdminModal(true)
  }

  const handleAdminSuccess = (password: string) => {
    setAdminPassword(password)
    setIsEditing(true)
    setEditBio(profile?.profile_text || "")
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("type", "profile")

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) throw new Error("업로드 실패")

      const { url } = await res.json()

      // 서버 액션으로 프로필 업데이트
      const result = await updateProfile(adminPassword, { profile_image_url: url })
      
      if (result.error) throw new Error(result.error)

      setProfile((prev) => prev ? { ...prev, profile_image_url: url } : { 
        id: "default", 
        profile_image_url: url, 
        profile_text: null, 
        created_at: new Date().toISOString(), 
        updated_at: new Date().toISOString() 
      })
      toast.success("프로필 이미지가 업데이트되었습니다.")
    } catch {
      toast.error("이미지 업로드에 실패했습니다.")
    } finally {
      setIsUploading(false)
    }
  }

  const handleSaveBio = async () => {
    setIsSaving(true)
    try {
      const result = await updateProfile(adminPassword, { profile_text: editBio })
      
      if (result.error) throw new Error(result.error)

      setProfile(result.data)
      setIsEditing(false)
      toast.success("프로필이 저장되었습니다.")
    } catch {
      toast.error("프로필 저장에 실패했습니다.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditBio(profile?.profile_text || "")
    setAdminPassword("")
  }

  return (
    <div className="p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">작가 프로필</h1>
          {!isEditing && (
            <Button onClick={handleEditClick} variant="outline" className="gap-2">
              <Edit3 className="h-4 w-4" />
              프로필 수정
            </Button>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* 프로필 카드 */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-foreground">소개</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 프로필 이미지 */}
              <div className="flex flex-col items-center gap-4">
                <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-primary/30 bg-muted shadow-lg">
                  {profile?.profile_image_url ? (
                    <Image
                      src={profile.profile_image_url}
                      alt="프로필 이미지"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                      <User className="h-24 w-24 text-muted-foreground/50" />
                    </div>
                  )}
                </div>

                {isEditing && (
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      disabled={isUploading}
                      asChild
                    >
                      <span>
                        <Upload className="h-4 w-4" />
                        {isUploading ? "업로드 중..." : "이미지 변경"}
                      </span>
                    </Button>
                  </label>
                )}
              </div>

              {/* 자기소개 */}
              <div>
                <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                  자기소개
                </h3>
                {isEditing ? (
                  <div className="space-y-4">
                    <Textarea
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="자기소개를 작성해주세요..."
                      rows={8}
                      className="resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancel}
                        className="gap-2"
                      >
                        <X className="h-4 w-4" />
                        취소
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveBio}
                        disabled={isSaving}
                        className="gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {isSaving ? "저장 중..." : "저장"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                    {profile?.profile_text || "아직 자기소개가 작성되지 않았습니다."}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AdminModal
        open={showAdminModal}
        onOpenChange={setShowAdminModal}
        onSuccess={handleAdminSuccess}
        title="프로필 수정"
      />
    </div>
  )
}
