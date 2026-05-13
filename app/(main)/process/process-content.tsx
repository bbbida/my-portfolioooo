"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminModal } from "@/components/admin-modal"
import { ProcessFormModal } from "./process-form-modal"
import { Plus, Layers, Trash2, ChevronLeft, ChevronRight, Calendar, Home } from "lucide-react"
import { toast } from "sonner"
import { deleteProcess } from "@/app/actions"

export interface Process {
  id: string
  title: string
  content: string | null
  images: string[]
  created_at: string
  updated_at: string
}

interface ProcessContentProps {
  initialProcesses: Process[]
}

export function ProcessContent({ initialProcesses }: ProcessContentProps) {
  const [processes, setProcesses] = useState<Process[]>(initialProcesses)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [showFormModal, setShowFormModal] = useState(false)
  const [adminPassword, setAdminPassword] = useState("")
  const [pendingAction, setPendingAction] = useState<"add" | "delete" | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [imageIndexes, setImageIndexes] = useState<Record<string, number>>({})

  // initialProcesses가 변경될 때 상태 업데이트 및 로컬 스토리지에 저장
  useEffect(() => {
    setProcesses(initialProcesses)
    // 서버에서 데이터를 받으면 로컬 스토리지에 백업
    if (initialProcesses && initialProcesses.length > 0) {
      try {
        localStorage.setItem("processes_backup", JSON.stringify(initialProcesses))
      } catch (e) {
        console.log("localStorage 저장 실패")
      }
    }
  }, [initialProcesses])

  // 페이지 마운트 시 데이터 동기화
  useEffect(() => {
    if (initialProcesses.length === 0) {
      // 서버 데이터가 없으면 로컬 스토리지에서 복구
      try {
        const backup = localStorage.getItem("processes_backup")
        if (backup) {
          const parsedProcesses = JSON.parse(backup)
          setProcesses(parsedProcesses)
        }
      } catch (e) {
        console.log("로컬 스토리지에서 복구 실패")
      }
    }
  }, [])

  const handleAddClick = () => {
    setPendingAction("add")
    setShowAdminModal(true)
  }

  const handleDeleteClick = (id: string) => {
    setPendingDeleteId(id)
    setPendingAction("delete")
    setShowAdminModal(true)
  }

  const handleAdminSuccess = async (password: string) => {
    setAdminPassword(password)
    
    if (pendingAction === "add") {
      setShowFormModal(true)
    } else if (pendingAction === "delete" && pendingDeleteId) {
      await handleDelete(pendingDeleteId, password)
    }
    
    setPendingAction(null)
    setPendingDeleteId(null)
  }

  const handleDelete = async (id: string, password: string) => {
    try {
      const result = await deleteProcess(password, id)
      
      if (result.error) throw new Error(result.error)
      
      setProcesses((prev) => {
        const updated = prev.filter((p) => p.id !== id)
        // 로컬 스토리지도 업데이트
        try {
          localStorage.setItem("processes_backup", JSON.stringify(updated))
        } catch (e) {
          console.log("로컬 스토리지 업데이트 실패")
        }
        return updated
      })
      toast.success("과정 글이 삭제되었습니다.")
    } catch {
      toast.error("삭제에 실패했습니다.")
    }
  }

  const handleProcessCreated = (newProcess: Process) => {
    setProcesses((prev) => {
      const updated = [newProcess, ...prev]
      // 로컬 스토리지도 업데이트
      try {
        localStorage.setItem("processes_backup", JSON.stringify(updated))
      } catch (e) {
        console.log("로컬 스토리지 업데이트 실패")
      }
      return updated
    })
    setShowFormModal(false)
    toast.success("과정 글이 등록되었습니다.")
  }

  const nextImage = (processId: string, totalImages: number) => {
    setImageIndexes((prev) => ({
      ...prev,
      [processId]: ((prev[processId] || 0) + 1) % totalImages,
    }))
  }

  const prevImage = (processId: string, totalImages: number) => {
    setImageIndexes((prev) => ({
      ...prev,
      [processId]: ((prev[processId] || 0) - 1 + totalImages) % totalImages,
    }))
  }

  const getCurrentImageIndex = (processId: string) => imageIndexes[processId] || 0

  return (
    <div className="min-h-screen bg-background px-6 py-12 md:px-12 font-sans">
      <div className="mx-auto max-w-4xl">
        {/* Header matching the new aesthetic */}
        <div className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="mb-2 text-4xl font-black uppercase tracking-widest text-foreground">
                PROCESS <span className="font-light text-primary">| 과정</span>
              </h1>
              <p className="text-sm font-medium leading-relaxed text-muted-foreground">
                저의 그림 과정을 보여드릴게요!
              </p>
            </div>
            <Link href="/">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full border-2 border-foreground shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[1px_1px_0_0_rgba(0,0,0,1)] transition-all">
                <Home className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <Button 
            onClick={handleAddClick} 
            className="gap-2 rounded-full border-2 border-foreground px-8 py-6 text-sm font-bold shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:translate-y-1 hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all"
          >
            <Plus className="h-5 w-5" />
            사진업로드하기
          </Button>
        </div>

        {processes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[3rem] border-4 border-foreground bg-card py-32 text-center shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
            <Layers className="mb-6 h-20 w-20 text-muted-foreground/50" />
            <h2 className="mb-4 text-2xl font-black uppercase text-foreground">아직 등록된 과정 글이 없습니다</h2>
            <p className="text-sm font-bold text-muted-foreground">
              작품 제작 과정을 가장 먼저 공유해보세요!
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {processes.map((process) => {
              const currentIndex = getCurrentImageIndex(process.id)
              return (
                <Card key={process.id} className="relative overflow-hidden rounded-[2.5rem] border-4 border-foreground bg-card shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
                  <CardHeader className="flex flex-row items-start justify-between border-b-4 border-foreground px-8 py-6">
                    <div>
                      <CardTitle className="text-xl">{process.title}</CardTitle>
                      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(process.created_at).toLocaleDateString("ko-KR", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    {adminPassword && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDeleteClick(process.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* 이미지 그리드 갤러리 */}
                    {process.images.length > 0 && (
                      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {process.images.map((imageUrl, index) => (
                          <div key={index} className="relative group rounded-lg overflow-hidden bg-muted">
                            <div className="relative aspect-square">
                              <Image
                                src={imageUrl}
                                alt={`${process.title} - ${index + 1}`}
                                fill
                                className="object-cover"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 본문 */}
                    {process.content && (
                      <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                        {process.content}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <AdminModal
        open={showAdminModal}
        onOpenChange={setShowAdminModal}
        onSuccess={handleAdminSuccess}
        title={pendingAction === "delete" ? "과정 삭제" : "과정 작성"}
      />

      <ProcessFormModal
        open={showFormModal}
        onOpenChange={setShowFormModal}
        onSuccess={handleProcessCreated}
        adminPassword={adminPassword}
      />
    </div>
  )
}
