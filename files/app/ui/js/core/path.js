// 흥미 공부를 배우는 순서. 앞에서 배운 것만으로 다음 단원을 읽을 수 있게 놓았습니다.
// 단원마다 '단원 id': ['한 줄 소개', { '먼저 볼 단원 id': '왜 먼저인지' }] 를 적습니다.
//   꼭 필요하지는 않지만 알면 더 잘 읽히는 단원은 셋째 칸에 따로 적습니다: ['한 줄 소개', { 꼭 필요한 단원 }, { 알면 좋은 단원 }]. 목표를 고르면 셋째 칸의 단원은 따라오지 않습니다.
//   먼저 볼 단원은 반드시 앞에 있어야 합니다 (tools/check.mjs 가 확인). 단원의 이름과 과목은 engine.js 의 SUBJECTS 에 있습니다.
// 모듈이 새로 넣은 단원은 lab.unit({ …, need: { 'qa-ket': '까닭' }, line: '한 줄 소개' }) 로 자리를 정합니다. 안 적으면 맨 뒤에 놓입니다.
import { inSpace } from './engine.js';

/** 큰길 하나와 갈래들. 큰길을 마치면 어느 갈래를 먼저 가도 됩니다 */
export const ROADS = [
  { id: '', name: '수학과 물리의 바탕', why: '고등학교 대수와 미적분Ⅰ만 알면 시작할 수 있어요' },
  { id: 'part', name: '양자와 입자', ink: 'rose', why: '브라켓에서 출발해 표준모형까지' },
  { id: 'elec', name: '전기와 반도체', ink: 'green', why: '저항 하나에서 출발해 칩까지' },
];

export const STEPS = [
  { id: 'mat', road: '', name: '행렬로 공간 움직이기', why: '행렬을 표가 아니라 움직임으로 보는 데서 시작해요. 양자역학도 이 말로 적혀요.', units: {
    'la-map': ['행렬은 벡터를 옮기는 함수예요', {}],
    'la-sys': ['도착한 곳에서 출발한 곳을 거꾸로 찾아요', { 'la-map': '행렬이 벡터를 어디로 옮기는지 알아야 해요' }],
    'la-det': ['넓이가 몇 배로 변하는지 재요', { 'la-map': '배율은 움직임의 성질이에요', 'la-sys': '역행렬은 연립방정식을 한꺼번에 푸는 일이에요' }],
    'la-vec': ['벡터를 읽는 눈금을 마음대로 골라요', { 'la-sys': '벡터들이 서로 독립인지 연립방정식으로 가려요' }],
    'la-eig': ['움직여도 방향이 그대로인 벡터를 찾아요', { 'la-det': '고윳값은 행렬식을 0으로 만드는 값이에요', 'la-vec': '고유벡터를 새 눈금으로 삼아요' }],
  } },
  { id: 'calc', road: '', name: '변하는 것을 식으로 적기', why: '미분하고, 적분하고, 다항식으로 펼치고, 변하는 규칙에서 함수를 되찾아요.', units: {
    'uc-diff': ['지수, 로그, 삼각함수를 미분해요', {}],
    'uc-int': ['미분의 규칙을 거꾸로 돌려요', { 'uc-diff': '치환은 연쇄법칙을, 부분적분은 곱의 미분을 거꾸로 한 거예요' }],
    'uc-ser': ['어떤 함수든 다항식으로 펼쳐요', { 'uc-diff': '다항식의 계수가 모두 미분한 값이에요' }],
    'mm-cpx': ['곱셈 하나로 돌리고 늘려요', { 'la-map': '복소수를 곱하는 일이 회전 행렬과 같아요', 'uc-ser': '오일러 공식이 테일러 전개에서도 나와요' }],
    'de-1': ['변하는 규칙에서 함수를 되찾아요', { 'uc-int': '변수를 나눈 다음 양쪽을 적분해요' }],
  } },
  { id: 'mech', road: '', name: '힘과 운동', why: '방금 배운 미적분을 바로 써요. 외웠던 공식이 저절로 나와요.', units: {
    'gp-mech': ['힘을 알면 앞으로의 운동을 알아요', { 'uc-int': '가속도를 적분하면 속도와 위치가 나와요', 'de-1': '공기 저항을 받는 운동이 1계 미분방정식이에요' }],
    'gp-rot': ['직선 운동의 말을 회전으로 옮겨요', { 'gp-mech': '힘, 질량, 운동량의 짝을 하나씩 찾아요', 'la-vec': '토크와 각운동량이 외적이에요' }],
    'gp-grav': ['사과와 달이 같은 힘으로 떨어져요', { 'gp-mech': '탈출 속력을 에너지 보존으로 구해요', 'gp-rot': '행성의 넓이 법칙이 각운동량 보존이에요' }],
  } },
  { id: 'wave', road: '', name: '흔들림과 파동', why: '용수철 하나에서 시작해, 어떤 흔들림이든 사인파로 나눠 보게 돼요.', units: {
    'gp-wave': ['흔들림이 전해지고 겹쳐요', { 'gp-mech': '골짜기에 놓인 공에 운동 법칙을 써요' }],
    'de-2': ['용수철과 회로를 한 방법으로 풀어요', { 'de-1': '1계 방정식의 답이던 지수함수를 다시 넣어 봐요', 'mm-cpx': '근이 허수이면 답이 흔들려요', 'la-eig': '연립으로 쓰면 고윳값 문제가 돼요' }],
    'cm-osc': ['흔들림이 잦아들고, 커지고, 섞여요', { 'gp-wave': '단진동에 마찰과 미는 힘을 더해요', 'de-2': '특성방정식의 근이 움직임을 정해요', 'la-eig': '이어진 진동자는 고유벡터 방향으로 나눠 봐요' }],
    'mm-four': ['어떤 모양이든 사인파로 나눠요', { 'la-vec': '사인파끼리 서로 수직이라 내적으로 꺼내요', 'uc-int': '섞인 비율을 적분으로 구해요' }],
  } },
  { id: 'field', road: '', name: '공간을 채운 장', why: '변수가 여럿인 미적분을 익혀 전기와 자기를 읽어요.', units: {
    'uc-mul': ['변수를 하나씩 움직여 미분하고 적분해요', { 'uc-int': '적분을 방향마다 한 번씩 해요', 'la-det': '좌표를 바꿀 때 붙는 배율이 행렬식이에요' }],
    'uc-vec': ['화살표의 솟음과 소용돌이를 재요', { 'uc-mul': '편미분으로 발산과 회전을 만들어요', 'gp-mech': '힘이 한 일이 선적분의 시작이에요' }],
    'gp-em': ['전하와 전류가 둘레의 공간을 바꿔요', { 'uc-vec': '가우스 법칙이 겉으로 나간 양을 재는 일이에요', 'gp-wave': '빛이 전자기장의 파동이에요', 'cm-osc': '코일과 축전기가 용수철처럼 흔들려요' }],
    'de-pde': ['퍼지고 출렁이는 모습을 풀어요', { 'uc-mul': '이웃과의 차이가 두 번 편미분한 값이에요', 'de-2': '변수를 나누면 2계 방정식이 나와요', 'mm-four': '나눠서 푼 답을 푸리에 급수로 모아요' }],
  } },
  { id: 'maxwell', road: '', name: '전기와 자기를 네 줄로', why: '흩어져 있던 법칙이 방정식 네 개로 모이고, 거기서 빛이 나와요.', units: {
    'em-pot': ['전하가 어디 있는지 몰라도 전기장을 찾아요', { 'gp-em': '가우스 법칙과 전위를 이어서 써요', 'de-pde': '전하가 없는 곳의 전위가 라플라스 방정식의 답이에요' }],
    'em-max': ['법칙 네 개를 한 점에서의 말로 모아요', { 'uc-vec': '적분으로 쓴 법칙을 발산과 회전으로 바꿔요', 'em-pot': '전기장이 솟는 곳이 전하라는 말을 이어서 써요' }],
    'em-wave': ['네 방정식에서 빛이 튀어나와요', { 'em-max': '전하가 없는 곳에서 네 식을 맞물려요', 'de-pde': '맞물려 나온 식이 파동방정식이에요', 'mm-cpx': '두 방향의 박자를 복소수로 적어요' }],
  } },
  { id: 'act', road: '', name: '작용과 혼돈', why: '힘 대신 에너지로 역학을 다시 쓰고, 맞힐 수 없는 운동도 만나요.', units: {
    'cm-lag': ['힘 대신 에너지로 운동을 찾아요', { 'uc-mul': '라그랑지언을 위치와 속도로 편미분해요', 'gp-grav': '유효 퍼텐셜로 궤도를 다시 봐요' }],
    'mx-chaos': ['규칙은 분명한데 맞힐 수가 없어요', { 'de-1': '평형점이 안정한지 보는 눈을 이어서 써요', 'la-eig': '고정점 둘레의 흐름을 고윳값으로 가려요', 'mm-cpx': '만델브로 집합은 복소수를 되풀이한 거예요' }],
  } },
  { id: 'mod', road: '', name: '시공간과 양자', why: '아주 빠른 것과 아주 작은 것 앞에서는 지금까지의 규칙이 바뀌어요.', units: {
    'mp-rel': ['빛의 속력이 누구에게나 같으면 시간이 달라져요', { 'gp-mech': '에너지와 운동량을 새로 정해요', 'uc-ser': '느릴 때 앞의 역학이 되는지 펼쳐서 확인해요' }],
    'mp-qm': ['입자를 파동함수로 적고 확률을 구해요', { 'gp-wave': '상자 속의 입자가 정상파예요', 'de-2': '슈뢰딩거 방정식이 2계 방정식이에요', 'la-eig': '나올 수 있는 에너지가 고윳값이에요', 'mm-four': '불확정성은 물결을 나누는 이야기예요' }],
    'mp-hyd': ['원자 하나를 처음부터 끝까지 풀어요', { 'mp-qm': '상자 대신 원자핵이 끄는 힘을 넣어요', 'de-pde': '거리와 방향을 따로 떼어서 풀어요', 'gp-rot': '각운동량이 오비탈의 모양을 정해요', 'em-wave': '흔들리는 전하가 빛을 내요' }],
    'mp-atom': ['전자를 하나씩 채워 주기율표를 만들어요', { 'mp-hyd': '수소의 오비탈이 전자가 앉을 자리예요', 'gp-em': '안쪽 전자가 핵을 가리는 정도를 가우스 법칙으로 봐요' }],
    'em-gauge': ['전자기장을 위상의 말로 다시 써요', { 'em-max': '네 방정식을 퍼텐셜로 줄여 써요', 'cm-lag': '전하의 라그랑지언에 퍼텐셜이 들어가요', 'mp-rel': '전기장과 자기장이 보는 사람에 따라 섞여요', 'mp-qm': '파동함수의 위상이 퍼텐셜을 불러와요' }],
  } },
  { id: 'stat', road: '', name: '수많은 알갱이', why: '하나하나를 몰라도 전체가 어떻게 될지는 알 수 있어요.', units: {
    'gp-therm': ['열과 일을 셈하고, 되돌릴 수 없는 까닭을 봐요', { 'gp-mech': '온도가 분자의 평균 운동 에너지예요', 'uc-int': '기체가 한 일이 그래프의 넓이예요' }],
    'mp-stat': ['경우의 수에서 온도와 엔트로피가 나와요', { 'gp-therm': '엔트로피의 속뜻을 밝혀요', 'mp-qm': '띄엄띄엄한 에너지 상태를 세요', 'uc-mul': '분배함수를 편미분해 평균을 얻어요' }],
  } },

  { id: 'ket', road: 'part', name: '양자역학의 언어', why: '파동함수를 벡터와 연산자로 다시 써요. 여기부터는 모두 이 말로 이야기해요.', units: {
    'qa-ket': ['상태는 벡터, 물음은 연산자예요', { 'mp-qm': '파동함수를 더 넓은 말로 옮겨요', 'la-eig': '재서 나오는 값이 고윳값이에요', 'mm-cpx': '확률 진폭이 복소수예요' }],
    'qa-delta': ['이어진 눈금으로 상태를 읽어요', { 'qa-ket': '끼워 넣는 1이 합에서 적분으로 바뀌어요', 'mm-cpx': '코시의 적분이 복소평면을 한 바퀴 돌아요' }],
    'qa-spin': ['답이 둘뿐인 물음을 끝까지 파고들어요', { 'qa-ket': '두 칸짜리 켓과 2×2 연산자면 돼요', 'gp-rot': '각운동량이 띄엄띄엄해져요' }, { 'mp-hyd': '수소에서 만난 각운동량의 사다리를 까닭부터 밝혀요' }],
  } },
  { id: 'qed', road: 'part', name: '빛과 전자', why: '입자가 태어나고 사라지는 세상을 그림으로 그리고 셈해요.', units: {
    'qe-path': ['모든 길의 화살표를 더해요', { 'cm-lag': '화살표의 방향을 작용이 정해요', 'qa-delta': '한 곳에서 다른 곳으로 갈 진폭을 구해요' }],
    'qe-field': ['입자를 만들고 없애요', { 'qa-ket': '만들고 없애는 일이 연산자예요', 'cm-osc': '장을 나누면 진동자가 모여 있어요', 'mp-stat': '광자는 모이고 전자는 피해요' }],
    'qe-rel': ['상대론을 지키면 반입자가 나와요', { 'mp-rel': '에너지와 운동량의 관계에서 출발해요', 'qa-spin': '디랙의 행렬 속에 스핀이 들어 있어요', 'de-pde': '파동방정식에 질량을 더해요' }],
    'qe-fey': ['빛과 전자의 일을 그림으로 셈해요', { 'qe-path': '일어날 수 있는 그림을 모두 더해요', 'qe-field': '꼭짓점마다 만들고 없애요', 'qe-rel': '거꾸로 가는 선이 반입자예요', 'em-gauge': '위상을 곳마다 바꿔도 되게 하면 빛이 나와요' }],
  } },
  { id: 'exp', road: 'part', name: '입자를 만들고 재기', why: '새 입자를 어떻게 만들고, 무엇을 보고 알아내는지부터 봐요.', units: {
    'pp-acc': ['전기로 밀고 자석으로 돌려요', { 'gp-em': '자기장 속에서 전하가 원을 돌아요', 'mp-rel': '빛의 속력에 가까워지면 박자가 어긋나요' }],
    'pp-kin': ['조각에서 사라진 입자를 되찾아요', { 'mp-rel': '누가 재도 같은 질량을 구해요', 'mp-qm': '봉우리의 너비가 불확정성이에요', 'pp-acc': '부딪칠 때 쓸 수 있는 에너지를 알아야 해요' }],
  } },
  { id: 'sym', road: 'part', name: '대칭에서 쿼크로', why: '대칭의 수학을 익히면 쏟아져 나온 입자들이 저절로 줄을 서요.', units: {
    'mx-group': ['바꿔도 그대로인 것을 수학으로 다뤄요', { 'la-map': '돌리기와 뒤집기를 행렬로 적어요', 'cm-lag': '대칭이 보존 법칙을 낳아요' }],
    'qg-lie': ['매끄러운 대칭을 작은 걸음으로 펼쳐요', { 'mx-group': '군의 약속을 행렬에 씌워요', 'qa-spin': '회전의 생성자가 각운동량이에요' }],
    'pp-iso': ['양성자와 중성자를 한 입자의 두 모습으로 봐요', { 'qg-lie': '두 칸을 섞는 SU(2)를 그대로 써요', 'qa-spin': '스핀을 더하던 방법으로 더해요', 'pp-kin': '붕괴하는 데 걸리는 시간을 견줘요' }],
    'qg-su3': ['두 칸을 세 칸으로 넓혀요', { 'qg-lie': '생성자와 표현의 말을 써요', 'pp-iso': '아이소스핀에 눈금을 하나 더해요' }],
    'pp-quark': ['입자 동물원이 쿼크 셋으로 정리돼요', { 'qg-su3': '여덟과 열이 SU(3)의 표현이에요', 'pp-iso': '기묘도가 스트레인지 쿼크를 센 수예요' }],
  } },
  { id: 'std', road: 'part', name: '표준모형', why: '쿼크를 묶는 색, 맛을 바꾸는 약력, 질량을 주는 힉스까지 모두 모아요.', units: {
    'pp-color': ['쿼크가 혼자 나오지 않는 까닭을 봐요', { 'pp-quark': '색이 없으면 설명되지 않는 입자가 있어요', 'qe-fey': '글루온은 색을 나르는 빛이에요' }],
    'pp-sm': ['알려진 입자와 힘을 한자리에 모아요', { 'pp-color': '쿼크 여섯과 글루온을 알아야 해요', 'qe-fey': '힘은 입자를 주고받는 일이에요' }],
  } },

  { id: 'circ', road: 'elec', name: '회로 읽기', why: '저항, 축전기, 코일이 저마다 어떻게 버티는지 익혀요.', units: {
    'ec-dc': ['규칙 두 개로 전압과 전류를 구해요', { 'la-sys': '마디마다 세운 식이 연립방정식이에요' }],
    'ec-rc': ['스위치를 켠 뒤 따라가는 시간을 재요', { 'ec-dc': '축전기가 보는 회로를 저항 하나로 묶어요', 'gp-em': '축전기와 코일이 에너지를 담아요', 'de-2': '코일까지 있으면 2계 방정식이에요' }],
    'ec-ac': ['미분을 곱셈으로 바꿔 교류를 풀어요', { 'ec-rc': '축전기와 코일의 버릇을 알아야 해요', 'mm-cpx': '어긋난 박자를 복소수로 적어요' }],
    'ec-fil': ['진동수마다 다르게 지나가게 해요', { 'ec-ac': '저항 대신 임피던스로 전압을 나눠요', 'mm-four': '신호를 사인파로 나눠 하나씩 봐요' }],
  } },
  { id: 'semi', road: 'elec', name: '반도체 속의 전자', why: '양자역학과 통계역학이 손에 잡히는 물건이 돼요.', units: {
    'sd-band': ['전자가 가질 수 있는 에너지를 봐요', { 'mp-qm': '전자의 에너지는 정해진 값만 돼요', 'mp-stat': '띠를 채우는 정도가 페르미 분포예요' }, { 'mp-atom': '원자의 준위가 모여 띠가 되고, 바깥 전자 넷이 이웃과 짝을 지어요' }],
    'sd-tran': ['전자가 끌려가고 퍼져요', { 'sd-band': '움직이는 것이 전자와 양공이에요', 'gp-em': '홀 효과는 자기장이 미는 힘이에요' }],
    'sd-pn': ['경계선 하나가 전류를 한쪽으로만 보내요', { 'sd-tran': '확산과 드리프트가 비기는 곳이에요', 'gp-em': '남은 이온이 전기장을 만들어요' }],
    'sd-mos': ['전압으로 전자의 길을 여닫아요', { 'sd-pn': '길이 없을 때는 PN 접합이 막아요', 'gp-em': '게이트와 채널이 축전기예요' }],
  } },
  { id: 'sig', road: 'elec', name: '신호 다루기', why: '다이오드와 트랜지스터로 전기를 펴고, 키우고, 셈하게 해요.', units: {
    'el-dio': ['오가는 전기를 한쪽으로 펴요', { 'sd-pn': '다이오드가 바로 PN 접합이에요', 'ec-rc': '축전기가 골을 메워요' }],
    'el-amp': ['작은 신호로 큰 전류를 움직여요', { 'ec-dc': '전압 나누기로 동작점을 잡아요', 'sd-mos': 'MOSFET으로도 똑같이 증폭해요', 'el-dio': '베이스와 이미터 사이가 다이오드예요' }],
    'el-op': ['되먹임으로 정확하게 셈해요', { 'el-amp': '넘치는 증폭을 되먹임으로 다스려요', 'ec-fil': '이득과 대역폭을 맞바꿔요' }],
  } },
  { id: 'dig', road: 'elec', name: '0과 1로 셈하기', why: '게이트에서 출발해 컴퓨터 한 대까지 가요. 여기부터 따로 시작해도 돼요.', units: {
    'dg-log': ['0과 1로 생각을 적어요', {}],
    'dg-seq': ['회로가 지난 일을 기억해요', { 'dg-log': '게이트 둘을 서로 묶으면 기억이 돼요', 'ec-rc': '555 타이머의 박자가 충전 시간이에요' }],
    'dg-cpu': ['명령을 숫자로 적어 실행해요', { 'dg-seq': '레지스터와 클록을 모아 만들어요' }],
  } },
  { id: 'chip', road: 'elec', name: '칩 만들기', why: '지금까지 배운 것을 실리콘 위에 새겨요.', units: {
    'ic-cmos': ['짝을 이룬 트랜지스터로 게이트를 만들어요', { 'sd-mos': '스위치로 쓰는 MOSFET이 재료예요', 'dg-log': '만들려는 것이 논리 게이트예요', 'ec-rc': '늦어지는 시간이 RC예요' }],
    'ic-fab': ['그리고 깎고 쌓기를 되풀이해요', { 'sd-mos': '쌓아서 만드는 것이 트랜지스터예요', 'gp-wave': '얼마나 가늘게 그릴지 회절이 정해요' }],
  } },
];

/** 어디까지 갈지. to 의 단원에 닿는 데 필요한 단원만 남깁니다 */
export const GOALS = [
  { id: '', name: '전체' },
  { id: 'qed', name: '양자전기역학', to: ['qe-fey'] },
  { id: 'part', name: '쿼크와 입자', to: ['pp-sm'] },
  { id: 'elec', name: '전기와 반도체', to: ['el-op', 'dg-cpu', 'ic-cmos', 'ic-fab'] },
];

const toNeed = n => (Array.isArray(n) ? Object.fromEntries(n.map(x => [x, ''])) : n || {});

/** 배우는 순서를 만듭니다.
 *  goal: GOALS 의 id 나 단원 id. 그곳까지 가는 데 필요한 단원만 남깁니다. 모르는 값이면 전체.
 *  → { goal, roads: [{ id, name, ink, why, steps: [{ id, name, why, no, units }] }], list: [단원들], at: Map(단원 id → 단원) }
 *  단원: { id, name, no, line, need: [{ id, why }], step, road, s: 과목, c: 묶음 } */
export function pathOf(reg, goal = '') {
  const info = new Map(); for (const s of inSpace('fun')) for (const c of s.courses) for (const u of c.units) if (reg.notes.has(u.id) || reg.byUnit(u.id).length) info.set(u.id, { ...reg.units.get(u.id), id: u.id, name: u.name, s, c });
  const roads = ROADS.map(r => ({ ...r })), steps = STEPS.map(t => ({ ...t, units: Object.entries(t.units).filter(([id]) => info.has(id)).map(([id, [line, need, soft]]) => ({ ...info.get(id), line, need: toNeed(need), soft: toNeed(soft) })) })), placed = new Map(steps.flatMap(t => t.units.map(u => [u.id, t])));
  // 모듈이 넣은 단원: 먼저 볼 단원을 적었으면 그 바로 뒤에, 아니면 과목 이름을 단 새 갈래에
  let rest = [...info.values()].filter(u => !placed.has(u.id)).map(u => ({ ...u, line: u.line || '', need: toNeed(u.need) })); for (const u of rest) for (const k in u.need) if (!info.has(k)) delete u.need[k];
  while (rest.length) {
    const u = rest.find(x => Object.keys(x.need).every(k => placed.has(k))) || Object.assign(rest[0], { need: {} }), last = steps.filter(t => t.units.some(x => x.id in u.need)).pop(); rest = rest.filter(x => x !== u);
    if (last) { let i = last.units.map(x => x.id in u.need).lastIndexOf(true) + 1; while (last.units[i]?.extra) i++; last.units.splice(i, 0, { ...u, extra: true }); placed.set(u.id, last); continue; }
    let t = steps.find(x => x.id === '+' + u.c.id); if (!t) { t = { id: '+' + u.c.id, road: '+' + u.s.id, name: u.c.name, why: '', units: [] }; steps.push(t); if (!roads.some(r => r.id === t.road)) roads.push({ id: t.road, name: u.s.name, ink: u.s.ink, why: '' }); } t.units.push(u); placed.set(u.id, t);
  }
  const all = new Map(steps.flatMap(t => t.units.map(u => [u.id, u]))), g = GOALS.find(x => x.id === goal), to = g ? g.to : all.has(goal) ? [goal] : null; let keep = null;
  if (to) { keep = new Set(); const go = id => { if (keep.has(id) || !all.has(id)) return; keep.add(id); Object.keys(all.get(id).need).forEach(go); }; to.forEach(go); }
  const list = [], order = roads.map(r => r.id); steps.sort((a, b) => order.indexOf(a.road) - order.indexOf(b.road)); let no = 0;
  const out = steps.map(t => ({ ...t, units: t.units.filter(u => !keep || keep.has(u.id)) })).filter(t => t.units.length); for (const t of out) { t.no = ++no; t.units = t.units.map(u => { const x = { ...u, no: list.length + 1, step: t, road: t.road, need: [...Object.entries(u.need), ...Object.entries(u.soft || {}).filter(([k]) => !keep || keep.has(k))].filter(([k]) => all.has(k)).map(([id, why]) => ({ id, why })) }; list.push(x); return x; }); }
  return { goal: g ? g.id : to ? goal : '', roads: roads.map(r => ({ ...r, steps: out.filter(t => t.road === r.id) })).filter(r => r.steps.length), list, at: new Map(list.map(u => [u.id, u])) };
}

/** 이 단원을 먼저 볼 단원으로 꼽은 단원들: [{ id, name, why }] */
export const usedIn = (path, id) => path.list.filter(u => u.need.some(n => n.id === id)).map(u => ({ id: u.id, name: u.name, why: u.need.find(n => n.id === id).why }));

/** 다음에 읽을 단원들. 보통은 하나, 큰길의 끝에서는 갈래마다 하나. known(id): 이미 배운 단원인지(배운 것은 건너뜁니다) */
export function nextOf(path, id, known = () => false) {
  const i = path.list.findIndex(u => u.id === id), here = path.list[i]; if (!here) return []; const open = l => l.find(u => u.id !== id && !known(u.id));
  const ahead = open(path.list.slice(i + 1).filter(u => u.road === here.road)); if (ahead) return [ahead];
  const forks = here.road ? [] : path.roads.filter(r => r.id).map(r => open(r.steps.flatMap(s => s.units))).filter(Boolean); if (forks.length) return forks; const left = open(path.list); return left ? [left] : [];
}
