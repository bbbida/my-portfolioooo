-- 기본 프로필 생성 (없는 경우에만)
INSERT INTO profiles (id, name, bio, image_url)
VALUES ('00000000-0000-0000-0000-000000000001', '작가', '안녕하세요! 작가입니다. 프로필을 수정해주세요.', NULL)
ON CONFLICT (id) DO NOTHING;
