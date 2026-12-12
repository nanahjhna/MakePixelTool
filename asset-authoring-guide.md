# 캐릭터 에셋 제작 규칙

- assets/catalog.js의 choices와 layerNames는 프로젝트 v1의 인덱스 기준이다. 기존 부품의 위치를 유지하고 신규 부품을 각 목록 뒤에 추가한다.
- 남성 기본형은 assets/bodies/male.js에서 수정한다. male-base-preview.html, 에디터, 외형 모음과 PNG가 sprites()를 공유한다. 시안에 캐릭터를 중복 정의하지 않는다.
- malePixels의 각 항목은 [기준점 기준 x, y, ...도트 행]이다. 정면과 뒷면은 leg를 좌우 대칭으로 사용하며 신발은 각각 boot와 heel을 쓴다. 측면은 trailing, leading, sideBoot를 사용하고 양쪽 발목 간격은 21px이다. 왼쪽을 그릴 때는 마지막에 좌우를 반전하므로 광원 위치는 먼저 보정한다. 상체는 호흡을 따라가고 반바지와 다리는 골반에 고정한다. 손의 기준점은 maleGrip과 motions/pose.js가 공유한다.
- 남성의 기본 측면 얼굴과 기본 표정은 malePixels에서, 나머지 얼굴형과 표정 조합은 assets/heads/faces.js에서 그린다. 몸과 얼굴 파츠는 레이어를 구분한다. 동작으로 기준점이 달라지는 팔다리는 maleLimb가 관절을 연결한다.
- 여성 체형과 공통 피부 팔레트는 assets/bodies/base.js를 쓴다. 피부색은 어두운 단계에서 밝은 단계 순으로 5색이다.
- assets/heads/faces.js에 정수리에서 턱까지 20행의 너비를 정의한다. eyes, eyebrows, noses, mouths 하위 파일은 문자 한 칸이 픽셀 하나인 패턴을 사용한다. 점은 투명하며 나머지 기호는 drawFace의 palette에 정의한다. 표정 조합은 motions/emotion/expressions.js에 추가한다.
- assets/hairs/styles.js는 두 열마다 앞머리 끝 높이를 지정한다. 뒷머리는 2번, 앞머리는 11번 레이어다. 새 실루엣은 drawHair에서 처리한다.
- 의상, 손장비, 생활 소품, 효과는 각각 outfits, equipment, props, effects에서 관리한다. sprites.js는 부품별 픽셀을 레이어에 모으고 왼쪽 방향으로 반전한다.
- 대머리 대기 첫 프레임의 높이는 64px, 발 기준은 (128,176)이다. 장비와 효과를 포함한 픽셀은 x,y 모두 8~247 안에 둔다.

## 모션 추가

motions/common, combat, magic, life의 해당 목록에 이름과 고유 모션 ID를 추가한다. 동작 계산은 motions/pose.js, 조합과 파생 프리셋은 motions/presets.js, 진입·종료 길이는 motions/interaction/loops.js에 있다. 모션 ID와 파생 프리셋의 참조를 일치시킨다.

## 확인

브라우저에서 character-sheet.html로 외형을 비교하고 browser-check.html의 TEST PASS를 확인한다. Node가 있으면 프로젝트 폴더에서 node tests/assets.js로 두 체형의 기준점과 4방향 경계를 검사한다. 남성 기본형의 대기 동작은 방향별 다리 대칭과 발끝 방향, 뒤꿈치 피부 노출, 한 칸짜리 투명 구멍, 몸에 고립된 외곽선과 끊긴 선도 확인한다. 새 JS 파일을 추가할 때는 index.html, browser-check.html, character-sheet.html의 script 로딩 순서도 확인한다.

## 작은 모험가 파츠 모델

- `CompactRig.pose(dir, frame, expression, motion)`은 발을 원점으로 19개 부위의 독립적인 픽셀을 생성한다. `dir`은 정면 0, 뒤 1, 왼쪽 2, 오른쪽 3, 왼앞 4, 오른앞 5, 왼뒤 6, 오른뒤 7이며 기본 자세(`base`)는 -1, `walk`, `idle`, `run`, `jump`는 0~11이다. 동작을 생략하면 프레임에 따라 기본 자세 또는 걷기를 사용한다. 표정은 0~3 또는 `CompactRig.features`의 파츠별 번호를 담은 객체를 받는다.
- `CompactRig.motions`에서 동작 이름과 권장 FPS를 관리한다. `pose.phase`는 동작 구간, `airborne`은 공중 여부, `lift`는 점프 높이(도트 칸 수)다. JSON의 `liftPx`는 높이를 픽셀로 환산한 값이다. 높이는 그림과 부착점에 이미 반영되어 있으므로 다시 빼지 않는다. 좌우 달리기는 지지 구간에서 프레임당 3칸(6px) 이동에 맞췄다.
- 대각선은 `quarterFace`와 `quarterNape`를 구별하고, `quarterWalk`와 `quarterRun`에서 발목의 가로 이동, 깊이, 들어 올리는 높이를 지정한다. 뒤를 향하면 깊이와 가까운 팔다리의 화면 위치가 반대로 바뀐다. `CompactRig.isBack(dir)`와 `CompactRig.isLeft(dir)`를 사용해 장비 방향을 정한다.
- JSON의 `rowDirs`는 위에서부터 각 행의 방향 번호를 기록한다. 한 방향만 내보내도 `frames[].dir`은 원래 방향 번호를 쓴다.
- `layers`의 순서는 뒤에서 앞으로다. 뒷모습에는 얼굴형만 남기고 이목구비를 생략한다. 캐릭터의 왼손과 오른손은 각각 `leftGrip`, `rightGrip`을 사용한다. 화면에서 보이는 좌우와 다를 수 있다. 가까운 팔과 먼 팔은 방향에 따라 순서가 바뀐다.
- `CompactWear.dress(pose, options)`에서 각 옷은 몸 파츠 뒤에 바로 덧그린다. 손등불처럼 손잡이를 감싸는 소품은 손을 그리기 전에 놓는다. 새 소품을 추가할 때는 연결할 `host`와 해당 부착점을 고른 뒤 `attach`로 등록한다.
- 좌표 변환은 `[128 + 2*x, 176 + 2*y]`다. 내보낸 JSON은 이미 변환된 각 칸 내부의 픽셀 좌표를 쓴다. `frames[].x,y`를 더하면 시트 좌표가 된다. 각 `layers[].dots`의 [x, y, 색상]마다 `dotSize`를 한 변의 길이로 사용해 뒤에서 앞으로 그린다. 기존 작업실은 2px, 새 얼굴 조합은 1px이다. 새 조합은 몸과 장비의 2×2px 도트도 JSON에 네 개의 1px 점으로 기록한다. 표시용 기준선과 부착점은 그림에 포함하지 않는다.
- `node tests/compact-parts.js`로 파츠 합성, 원본과의 일치, 부착 위치, 방향별 가림과 여백을 확인한다. `node tests/compact-motion.js`는 3개 동작의 144프레임에 대해 좌우 대칭, 관절 틈, 양손 착용과 여백, 지지발과 공중 구간을 확인한다.
- `node tests/compact-eight.js`는 대각선 196프레임의 좌우 대응, 팔의 앞뒤 순서, 착용 파츠, 발 접지, 투명 구멍, 칸 여백과 표정 파츠의 독립성을 확인한다.

## 얼굴 파츠와 방향

- `FaceStudies.layers(choices)`는 발 사이가 (0, 0)인 64px 정면 파츠를 생성한다. `CompactFaceRig.direction(dir, choices, blink)`는 해당 좌표계에서 방향별 턱과 귀, 이목구비를 배치한다. 뒤쪽 세 방향에는 이목구비를 그리지 않는다.
- 파츠 작업실은 `CompactWear.dress` 뒤에 `CompactFaceRig.apply`를 호출해 정수리에 얼굴을 고정한다. `unit: 1` 파츠만 원래 좌표계에서 반 칸씩 그린다. 앞머리, 가까운 귀, 이목구비 순으로 덧그리며 먼 귀는 머리 뒤에 위치한다.
- `node tests/compact-faces.js`와 `node tests/compact-face-rig.js`로 정면 원본, 파츠 간격, 방향별 대칭, 프리셋 전달, 대기 중 깜빡임, 부착 위치와 여백을 확인한다.
