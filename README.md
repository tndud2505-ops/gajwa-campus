# 가좌캠퍼스 3D 산책

[캠퍼스 열기](https://tndud2505-ops.github.io/gajwa-campus/) · 캐릭터를 고른 뒤 WASD 또는 방향키로 이동합니다.

2026-12-15 VR077 통합판의 공개 멀티플레이 버전입니다. 같은 링크에서 최대 12명이 함께 걷고, 가까이에서 E로 인사할 수 있습니다. 접속 중 캐릭터 위치와 동작이 같은 공간의 접속자에게 공개됩니다. 자유 시점에서는 마지막 보행 위치에 캐릭터가 남습니다. 로컬 실행은 1인용입니다. 학교 공식 지도가 아니며 실제 지형 및 건물과 차이가 있습니다. 모델은 약 74 MB입니다. 로컬에서는 이 폴더에서 python -m http.server 를 실행하세요.

지도 데이터 © [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) · ODbL

## Blender에서 캠퍼스 편집하기

[편집용 .blend 다운로드](https://raw.githubusercontent.com/tndud2505-ops/gajwa-campus/main/gajwa-campus.blend)

Blender 4.3.2에서 4a21b4d 버전의 campus.glb를 불러와 만든 편집본입니다. 장면에 사용된 메시 6,672개와 내장 이미지 18개를 포함합니다. 이전 작업 이력, 원본 모디파이어, 현장 사진과 게임 실행 중 코드로 추가되는 요소는 포함되지 않습니다.

게임은 campus.glb를 읽습니다. 편집본을 저장해도 웹에는 자동 반영되지 않습니다. 변경한 모델을 별도 GLB로 내보내고 기존 좌표, 건물 이름, 보행 경로와 충돌을 확인한 뒤 교체하세요.
