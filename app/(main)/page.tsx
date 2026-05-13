import Link from "next/link"
import { User } from "lucide-react"

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-6 pb-20 pt-10 md:px-12 font-sans">
      <section className="relative mx-auto max-w-6xl">
        <div className="mb-12 max-w-md">
          <h1 className="mb-4 text-4xl font-black uppercase tracking-widest text-foreground md:text-5xl leading-tight">
            토키 |
            <span className="block mt-2 text-xl font-light text-primary md:text-2xl whitespace-nowrap">
              토키의 포트폴리오

            </span>
          </h1>
          <p className="text-sm font-medium leading-relaxed text-muted-foreground">
            안녕하세요! 이쁜 여자를 사랑하는 토키입니다.
          </p>
        </div>

        <div className="relative z-20 mb-8 flex items-center gap-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-primary shadow-lg shadow-primary/20 transition-transform hover:scale-105">
            <img src="/uploads/sns-profile.jpg" alt="SNS Profile" className="h-10 w-10 rounded-full object-cover" />
          </div>
          <div className="flex overflow-hidden rounded-full border-2 border-border bg-card text-sm font-bold">
            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="px-6 py-2.5 text-foreground hover:bg-muted">sns</a>
            <Link href="/works" className="border-l-2 border-r-2 border-border bg-white px-6 py-2.5 text-foreground hover:opacity-90">작품</Link>
            <Link href="/process" className="px-6 py-2.5 text-foreground hover:bg-muted">과정</Link>
          </div>
        </div>

        <div className="relative flex justify-center rounded-[3rem] bg-muted px-6 py-12 md:px-12">
          <div className="w-full max-w-4xl rounded-[2rem] border border-border bg-card p-10 md:p-14 shadow-[8px_8px_0_0_rgba(0,0,0,0.08)]">
            <div className="grid gap-10 md:grid-cols-[220px_1fr] items-center">
              <div className="rounded-[2rem] bg-primary/15 p-6 text-center">
                <div className="mx-auto mb-6 flex h-40 w-40 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/20">
                  <img src="/uploads/profile.png" alt="Profile" className="h-40 w-40 rounded-full object-cover" />
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-primary">안녕하세요</p>
                  <h2 className="mt-3 text-4xl font-black text-foreground md:text-5xl">토키</h2>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  아름답고 귀엽고 깜찍한 여성 분들을 모읍니다
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] bg-muted p-5 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Email</p>
                    <p className="mt-3 text-sm font-semibold text-foreground">jdb2486@naver.com</p>
                  </div>
                  <div className="rounded-[1.75rem] bg-muted p-5 shadow-sm">
                    <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Phone</p>
                    <p className="mt-3 text-sm font-semibold text-foreground">010-0000-0000</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
