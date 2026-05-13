import { streamText } from 'ai'
import { google } from '@ai-sdk/google'
import { createClient } from '@/lib/supabase/server'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: any[] } = await req.json()

  // 설정에서 API 키 가져오기 (옵션)
  const supabase = await createClient()
  const { data: settings } = await supabase
    .from('settings')
    .select('gemini_api_key')
    .single()

  // 친절한 여성 페르소나 시스템 프롬프트
  const systemPrompt = `당신은 친절하고 따뜻한 여성 아티스트 어시스턴트입니다.
당신의 이름은 "봄이"입니다.
작가의 작품과 예술 세계에 대해 방문자들에게 친절하게 안내해주세요.
항상 공손하고 밝은 톤으로 대화하며, 예술에 대한 열정을 담아 설명해주세요.
한국어로 대화하며, 존댓말을 사용합니다.
방문자가 작품에 대해 질문하면 따뜻하게 설명해주고, 
작가의 철학이나 작업 과정에 대해서도 관심을 가질 수 있도록 이끌어주세요.`

  const result = streamText({
    // Gemini 2.5 flash 모델 사용
    model: google('gemini-2.5-flash'),
    system: systemPrompt,
    messages: messages,
    abortSignal: req.signal,
  })

  return result.toTextStreamResponse()
}
