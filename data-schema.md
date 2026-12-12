# 프로젝트 v1
pixelstep.project는 name, look(부품별 선택 인덱스), layers(아래부터 id, show, lock, alpha 0~100), clips, edits, bg(null 또는 #RRGGBB)를 가진다. 기본 부품과 동작은 assets/와 motions/에서 로드한다. 외형 번호와 기존 레이어 ID는 유지된다. 원본 디자인이 바뀌면 이전에 수정한 픽셀과 부품 윤곽이 달라질 수 있다.

clips의 name, motion, group(0 공통 1 전투 2 생활), gear, fx, count, fps, loop는 조합과 재생 설정이다. events는 0부터 시작하는 프레임 번호별 문자열 목록이다. poses와 flips는 방향-프레임별 복제 원본 번호와 반전 여부다. pixelstep.preset은 clip 한 개를 저장한다.

edits 키는 클립번호/방향-프레임/레이어번호. blank는 원본 레이어 비우기, pixels는 y×1024+x를 키로 사용하는 색상 사전이다. null은 투명 지우기다. 좌표는 0~255, 방향 번호는 아래·왼쪽·오른쪽·위 순이다.

표정 프리셋을 선택하면 look.brow, look.eyes, look.mouth에 번호를 기록한다. 기존 프로젝트와 같은 필드만 사용한다. look.hair의 0은 대머리이고 1~16이 머리 모양이다. look.nose의 2는 기존 ‘없음’ 옵션이다.
