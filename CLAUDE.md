# 아이템메이트 작업 안내

- 원본은 `app/src`. 설치된 프로그램은 이 저장소 main의 `update.json`을 5분마다(켤 때와 창을 열 때도) 확인한다.
- 고친 뒤 배포: `npm i --no-save @electron/asar` → `node tools/release.mjs <새 버전> "바뀐 점"` → 커밋 후 main에 push. 이미 배포한 버전 번호는 다시 쓰지 않는다.
- `minShell`은 설치된 껍데기(Electron, boot.js, updater.js)가 바뀔 때만 올린다. 그때는 설치 파일을 새로 만들어 직접 전달해야 한다(`app/builder.json`, `app/setup.nsi`).
- 픽창과 게임 정보는 읽기(GET)만 한다. 자동 수락, 픽, 밴은 넣지 않는다. 소환사 이름은 읽거나 저장하지 않는다.
- OP.GG 자료는 실행 중에 받고 저장소에 넣지 않는다.
- 사용자에게 보이는 글은 쉬운 한국어 "~해요" 말투.
