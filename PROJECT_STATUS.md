# 작은 모험가 개발 현황

8-1 · 8-2A단계까지 작업했다. 작업 페이지는 `compact-parts.html`, 정면 조합 편집은 `compact-faces.html`이다. 별도 프로젝트인 기존 `index.html`은 아직 통합하지 않았다.

- 64px 기본 캐릭터, 256px 칸, 정수리 등 15개 부착점, 8방향 기본 자세와 대기·걷기·달리기·점프 392프레임.
- 얼굴 58개 선택지와 조합 예시 9개, 수동·자동 감정 12종, 대머리 포함 헤어 10종, 캐릭터 JSON 저장과 불러오기.
- 모험가·전사·마법사 3세트, 혼합 가능한 의상과 장비 7부위, 기존 등불과 조합 파일 호환. [8방향 걷기 비교](compact-outfits-preview.png).
- 새 동작 5종의 원본은 8방향 합계 464프레임이다. 키프레임, 구간·발동 시점, 속도와 반복을 편집하고 동작 파일로 관리한다. [비교](compact-actions-preview.png)와 `node tests/compact-actions.js`로 확인한다.
- 다음 단계는 [로드맵](ROADMAP.md), 형식은 [에셋 규칙](ASSET_RULES.md)과 [동작 규칙](ANIMATION_RULES.md)을 참조한다.
- 재검사는 `node tests/compact-gear.js`와 `node tests/compact-character.js`부터 시작한다. 얼굴은 `compact-faces.js`와 `compact-face-rig.js`, 기존 모션은 `compact-motion.js`와 `compact-eight.js`를 tests 폴더에서 실행한다.
