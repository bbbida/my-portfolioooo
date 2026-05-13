"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AdminModal } from "@/components/admin-modal"
import { WorkModal } from "./work-modal"
import { WorkFormModal } from "./work-form-modal"
import { Link as LinkIcon, Plus, Palette, Trash2, Home } from "lucide-react"
import { toast } from "sonner"
import { deleteWork } from "@/app/actions"

export interface Work {
  id: string
  title: string
  description: string | null
  images: string[]
  thumbnail_url: string | null
  created_at: string
  updated_at: string
}

interface WorksContentProps {
  initialWorks: Work[]
}

export function WorksContent({ initialWorks }: WorksContentProps) {
  const [works, setWorks] = useState<Work[]>(initialWorks)
  const [selectedWork, setSelectedWork] = useState<Work | null>(null)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [showFormModal, setShowFormModal] = useState(false)
  const [adminPassword, setAdminPassword] = useState("")
  const [pendingAction, setPendingAction] = useState<"add" | "delete" | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  // initialWorks가 변경될 때 상태 업데이트 및 로컬 스토리지에 저장
  useEffect(() => {
    setWorks(initialWorks)
    // 서버에서 데이터를 받으면 로컬 스토리지에 백업
    if (initialWorks && initialWorks.length > 0) {
      try {
        localStorage.setItem("works_backup", JSON.stringify(initialWorks))
      } catch (e) {
        console.log("localStorage 저장 실패")
      }
    }
  }, [initialWorks])

  // 페이지 마운트 시 데이터 동기화
  useEffect(() => {
    if (initialWorks.length === 0) {
      // 서버 데이터가 없으면 로컬 스토리지에서 복구
      try {
        const backup = localStorage.getItem("works_backup")
        if (backup) {
          const parsedWorks = JSON.parse(backup)
          setWorks(parsedWorks)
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

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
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
      const result = await deleteWork(password, id)
      
      if (result.error) throw new Error(result.error)
      
      setWorks((prev) => {
        const updated = prev.filter((w) => w.id !== id)
        // 로컬 스토리지도 업데이트
        try {
          localStorage.setItem("works_backup", JSON.stringify(updated))
        } catch (e) {
          console.log("로컬 스토리지 업데이트 실패")
        }
        return updated
      })
      toast.success("작품이 삭제되었습니다.")
    } catch {
      toast.error("삭제에 실패했습니다.")
    }
  }

  const handleWorkCreated = (newWork: Work) => {
    setWorks((prev) => {
      const updated = [newWork, ...prev]
      // 로컬 스토리지도 업데이트
      try {
        localStorage.setItem("works_backup", JSON.stringify(updated))
      } catch (e) {
        console.log("로컬 스토리지 업데이트 실패")
      }
      return updated
    })
    setShowFormModal(false)
    toast.success("작품이 등록되었습니다.")
  }

  return (
    <div className="min-h-screen bg-background px-6 py-12 md:px-12 font-sans">
      <div className="mx-auto max-w-6xl">
        {/* Header matching the new aesthetic */}
        <div className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <h1 className="mb-2 text-4xl font-black uppercase tracking-widest text-foreground">
              WORKS <span className="font-light text-primary">| 작품</span>
            </h1>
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
            사진 업로드하기
          </Button>
        </div>

        {works.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[3rem] border-4 border-foreground bg-card py-32 text-center shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
            <Palette className="mb-6 h-20 w-20 text-muted-foreground/50" />
            <h2 className="mb-4 text-2xl font-black uppercase text-foreground">아직 등록된 작품이 없습니다</h2>
            <p className="text-sm font-bold text-muted-foreground">
              첫 번째 작품을 업로드해보세요!
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work) => (
              <Card
                key={work.id}
                className="group relative overflow-hidden rounded-[2.5rem] border-4 bg-card shadow-[8px_8px_0_0_rgba(0,0,0,1)] transition-all duration-300"
                style={{ borderColor: '#FECBD2' }}
              >
                <div className="relative overflow-hidden bg-muted">
                  {work.thumbnail_url || work.images[0] ? (
                    <Image
                      src={work.thumbnail_url || work.images[0]}
                      alt={work.title}
                      width={500}
                      height={500}
                      className="w-full h-auto object-contain"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Palette className="h-12 w-12 text-muted-foreground/50" />
                    </div>
                  )}
                  
                  {adminPassword && (
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute right-2 top-2 h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => handleDeleteClick(e, work.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="text-balance font-semibold">{work.title}</h3>
                  {work.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {work.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <AdminModal
        open={showAdminModal}
        onOpenChange={setShowAdminModal}
        onSuccess={handleAdminSuccess}
        title={pendingAction === "delete" ? "작품 삭제" : "작품 등록"}
      />

      <WorkModal
        work={selectedWork}
        open={!!selectedWork}
        onOpenChange={(open) => !open && setSelectedWork(null)}
      />

      <WorkFormModal
        open={showFormModal}
        onOpenChange={setShowFormModal}
        onSuccess={handleWorkCreated}
        adminPassword={adminPassword}
      />
    </div>
  )
}
