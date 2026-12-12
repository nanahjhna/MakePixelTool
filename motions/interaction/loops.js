'use strict';
// 진입과 종료를 제외한 프레임 구간만 반복한다.
const interactionLoops = {read:3, fish:3};
function loopInset(motion){
  return interactionLoops[motion] ?? 0;
}
