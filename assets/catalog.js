'use strict';
const namesOf=rows=>rows.map(row=>row[0]);
const choices={
 body:bodies.map(v=>v.name),tone:namesOf(skinTones),face:namesOf(faceShapes),
 brow:namesOf(browStyles),eyes:namesOf(eyeStyles),nose:namesOf(noseStyles),
 mouth:namesOf(mouthStyles),hair:namesOf(hairstyles),hairColor:namesOf(hairPalettes),
 outfit:outfitNames,tint:namesOf(clothPalettes),gear:gearNames,
 cape:['없음','망토'],shield:['없음','원형 방패']
};
const labels='신체 피부 얼굴형 눈썹 눈 코 입 머리 머리색 복장 의상색 손장비·소품 망토 보조손'.split(' ');
const layerNames=['뒤 효과','망토','뒷머리','다리','신체','복장','얼굴형','눈썹','눈','코','입','머리','팔','장비','손','방패','효과','자유 편집'];
const palette='251c30 48354d 775069 a57d80 e8c5a6 fff1cf ffffff 823e37 bf6346 e78d60 ffbc84 ffd99a f8c247 e78b32 b03451 e75760 fe9494 6d3da0 9261d8 c694ff ffa9da 254762 3877bb 65c8ee 99f5ec 247567 59b781 b8ee73'.split(' ');
