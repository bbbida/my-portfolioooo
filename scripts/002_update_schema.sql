-- 테이블명 및 컬럼명 수정

-- profiles 테이블 컬럼명 변경
ALTER TABLE public.profiles 
  RENAME COLUMN profile_image_url TO image_url;
  
ALTER TABLE public.profiles 
  RENAME COLUMN profile_text TO bio;

-- artworks 테이블명을 works로 변경
ALTER TABLE public.artworks RENAME TO works;

-- comments 테이블의 외래키 컬럼명 변경
ALTER TABLE public.comments 
  RENAME COLUMN artwork_id TO work_id;

-- processes 테이블의 description 컬럼을 content로 변경
ALTER TABLE public.processes 
  RENAME COLUMN description TO content;

-- RLS 정책 이름 변경 (artworks -> works)
DROP POLICY IF EXISTS "Allow public read access on artworks" ON public.works;
DROP POLICY IF EXISTS "Allow service role full access on artworks" ON public.works;

CREATE POLICY "Allow public read access on works" ON public.works FOR SELECT USING (true);
CREATE POLICY "Allow service role full access on works" ON public.works FOR ALL USING (true) WITH CHECK (true);

-- settings 테이블에 Gemini API 키용 컬럼 추가
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS gemini_api_key TEXT;
