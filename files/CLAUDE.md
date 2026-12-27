# PahoLab 개발 안내서 (Claude가 먼저 읽는 파일)

윈도우 데스크톱 공부 프로그램입니다. 왼쪽 위에서 두 공간을 오갑니다. 같은 폴더에 `CLAUDE.local.md`가 있으면 그것도 읽으세요. 이 컴퓨터를 쓰는 사람에 대한 메모이고, 다른 사람에게 보내는 파일에는 들어가지 않습니다.

| 공간 | 하는 일 | 과목 | 겉모습 |
|---|---|---|---|
| **수능** (`exam`) | 2028 수능(2027-11-18) 준비 | 수학(대수, 미적분Ⅰ, 확률과 통계, 간접 범위인 공통수학), 통합과학, 통합사회 | OMR 답안지 |
| **흥미 공부** (`fun`) | 시험과 상관없이 좋아서 하는 공부 | 대학 수학, 대학 물리, 전기와 반도체, 양자와 입자 | 모눈 공책 |

수능 공간에는 문제와 모의고사 말고도 **영어 단어**(`modules/words`)와 **인강과 시간**(`modules/study`)이 있습니다.
문제, 복습, 통계, 공부 시간, 기록 파일이 공간마다 따로입니다. **둘을 섞지 마세요.** 시험 공부와 좋아서 하는 공부를 나누려고 만든 공간입니다. 수능 공간에는 D-day, 모의고사가 있고, 흥미 공간에는 개념 노트가 있고 날짜 압박이나 점수가 없습니다.
사용자가 "기능을 추가해 줘"라고 하면 이 안내서대로 `modules` 폴더에 넣으면 됩니다. 빌드 과정은 없습니다. 글 파일을 넣고 프로그램에서 F5를 누르면 바로 적용됩니다.

**프로그램 위치: 보통 `C:\Users\<계정 이름>\PahoLab`** (사용자 폴더 바로 아래). 새 대화에서는 이 폴더의 접근 권한부터 요청하세요.
문서 폴더에는 두지 마세요. '제어된 폴더 액세스'가 켜진 윈도우에서는 문서 폴더에 새 파일을 만들 수 없습니다. 그 보안 설정을 끄라고 권하지도 마세요.

## 1. 폴더

| 위치 | 내용 | 고쳐도 되나 |
|---|---|---|
| `modules/<이름>/index.js` | 문제 유형, 시뮬레이터, 새 화면. **새 기능은 거의 다 여기** | 예 |
| `modules/_example/` | 본보기. `_`로 시작하는 폴더는 불러오지 않음 | 복사해서 쓰기 |
| `modules/_uni/` | 흥미 과목 모듈들이 함께 쓰는 도구 (답 만들기, 등고선, 급수, 회로 그림, 부울 대수, 8비트 컴퓨터, 복소 행렬, 입자표, SU(3) 무게, 파인먼 도형) | 예 |
| `modules/_soc/` | 통합사회 문제 도구(보기 뽑기, 짝짓기, 성질표)와 세계 지도 | 예 |
| `app/ui/` | 화면 본체 (`js/pages`, `js/app`, `js/core`, `js/sim`, `css`) | 꼭 필요할 때만 |
| `app/ui/js/core/path.js` | 흥미 공부의 배우는 순서: 단원의 차례, 먼저 볼 단원과 그 까닭, 목표 | 예 |
| `app/main.js`, `app/preload.js`, `app/update.js`, `app/backup.js` | 창, 파일 저장, AI 통신, PDF, 업데이트, 기록 백업 | 되도록 그대로 |
| `data/` | 사용자의 공부 기록과 설정 | **쓰기·지우기 금지.** 읽기만 |
| `data/claude/학습기록.md` | 수능 공부 요약. 프로그램이 자동으로 씀. 단원별 정답률, 약한 유형, 최근 틀린 문제 | 읽기만 |
| `data/claude/흥미공부기록.md` | 흥미 공부 요약. 배운 단원, 푼 문제, 공부 시간 | 읽기만 |
| `data/words.json`, `data/study.json` | 외우는 단어와 복습 날짜 / 강좌, 강의, 들은 기록, 직접 적은 공부 시간 | 읽기만. 넣을 것이 있으면 `가져오기` 폴더로 |
| `data/keys.json` | 암호화된 AI 키 | 열지도 옮기지도 말 것 |
| `가져오기/` | Claude가 대화에서 정리한 기록을 넣는 곳. 사용자가 프로그램에서 '가져오기'를 누르면 받고 `끝난 것`으로 옮김 | 새 파일 넣기만 |
| `백업/` | 날짜별 기록 백업(zip). 프로그램이 만듦 | 읽기만 |
| `runtime/` | Electron 45.8.2 공식 실행기 그대로. `resources/app`의 두 파일만 더했음(실행기를 그냥 켜도 PahoLab이 열리게 `app/main.js`로 이어 줌) | 손대지 말 것 |
| `tools/` | 검사 도구와 설치 파일 만들기 (리눅스 작업 공간에서 씀) | 예 |

사용자가 공부 상담이나 공부 기록을 부탁하면 `data/claude/학습기록.md`를 먼저 읽으세요. 대학 과목 이야기라면 `흥미공부기록.md`를 봅니다. 원본은 `data/attempts.jsonl`(풀이 한 줄씩, 두 공간이 과목 이름 `s`로 구분됨)과 `data/time.json`(날짜별 공부 시간)입니다. 영어 단어와 인강의 요약도 `학습기록.md`에 들어 있습니다.

## 2. 기능을 추가하는 순서

1. 컴퓨터의 `PahoLab` 폴더에서 `CLAUDE.md`, `app/ui/js`, 관련 `modules` 폴더를 작업 공간으로 가져옵니다. 폴더 모양을 그대로 유지하세요. 상대 경로로 서로를 불러옵니다.
2. `modules/<새이름>/index.js`와 `module.json`을 만듭니다. 이미 있는 유형을 고칠 때는 그 모듈을 고칩니다.
3. 검사합니다 (6번). 문제 생성기는 `node tools/check.mjs <모듈이름> 1000`이 오류 0이어야 합니다. 몇 문제는 `tools/show.mjs`로 직접 읽고 스스로 풀어 봅니다.
4. 바꾼 파일만 컴퓨터의 같은 자리에 되돌려 넣습니다. `data`와 `runtime`은 건드리지 않습니다. 이미 있는 파일을 바꿀 때는 먼저 컴퓨터에서 가져와 읽고, 그때 받은 수정 시각을 함께 보내야 저장됩니다. 사용자가 직접 고친 부분이 있으면 살려 주세요.
5. 사용자에게 무엇이 어디에 생겼는지, F5를 누르면 된다는 것을 알려 줍니다. `app/main.js`나 `app/preload.js`를 바꿨다면 F5로는 적용되지 않으니 프로그램을 껐다 켜야 합니다.
6. 9번 '바뀐 기록'에 한 줄 적습니다.

`module.json`:
```json
{ "name": "메뉴에 보일 이름", "desc": "한 줄 설명", "version": "1.0", "order": 100, "by": "Claude", "added": "2026-12-26" }
```

모듈 하나가 망가져도 나머지는 그대로 돌아갑니다. 오류는 '기능 추가' 화면과 `data/logs/errors.log`에 남습니다.

## 3. 문제 유형 만들기: `lab.gen({...})`

```js
lab.gen({
  id: 'st.prob.new',          // 겹치면 안 됨. 단원.묶음.이름
  unit: 'st-prob',            // 아래 단원 표
  title: '유형 이름', levels: [1, 2, 3],   // 1 기본, 2 표준, 3 심화
  short: true,                // 단답형으로도 낼 수 있나. [2, 3]처럼 난도 목록도 가능
  make(r, L) { return { stem, ask, tail, short, frac, choices, bogi, hints, solution, check, sim }; }, // 조건에 안 맞으면 null
});
```

| 칸 | 뜻 |
|---|---|
| `stem` | 문제 글. `$…$`, `$$…$$`는 KaTeX. HTML과 `F`로 만든 그림·표를 섞을 수 있음 |
| `ask` | 묻는 것. 객관식이면 `은?`, 단답형이면 `을 구하시오.`가 저절로 붙음 (조사 자동). '몇 배', '몇 %', '몇 개'처럼 끝나면 `인가?`, `인지 구하시오.`가 붙음 |
| `tail` | `(단, …)` |
| `short` | 단답형 정답. 0~999 정수만 |
| `frac` | 답이 분수일 때 `q(a,b)`. 단답형은 저절로 `q/p`꼴의 `p+q`를 묻게 바뀜 |
| `choices` | `num(r, 정답, [흔한 오답들], {min, max, step})` 또는 `txt(r, '정답', ['오답', …], {keep: 순서})` |
| `bogi` + `choices` | `lab.bogi(r, [{t: '보기 글', v: true, why: '이유', g: '같이 나오면 안 되는 묶음'}, …])`의 결과를 펼쳐 넣음. `ㄱㄴㄷ` 합답형 |
| `hints` | 2~3개. 앞의 힌트일수록 덜 알려 주기. **해요체** |
| `solution` | 한 줄에 한 단계. **합니다체** |
| `check` | `() => boolean`. **풀이와 다른 방법으로** 답을 다시 구해 비교 (전부 세기, 수치 적분, 대입 등). 틀리면 그 문제는 버려짐 |
| `sim` | `{ id: 'normal', p: {…} }`. '시뮬레이터로 확인' 단추가 생김. 매개변수는 5번 표. 없는 이름을 부르면 `check.mjs`가 알려 줌 |
| `num` | **흥미 공부용 '직접 쓰기' 답.** 소수, 음수, 분수, 단위를 받음. 아래 '대학 문제' 참고 |

꼭 지킬 것
- `check`에 풀이의 식을 그대로 다시 쓰지 마세요. 독립된 계산이어야 의미가 있습니다.
- 답이 0이나 1인 확률·경우의 수는 엔진이 버립니다. 필요하면 `allowTrivial: true`.
- 오답은 실제로 하는 실수(부호, 끝값, 계수 빠뜨림)에서 만드세요.
- 교육과정: 2022 개정. **미적분Ⅰ은 다항함수의 미적분까지**, 삼각함수의 미분·급수·이계도함수 활용은 범위 밖. 확률과 통계에 모비율 추정은 있고 원순열은 없음.
- 글투는 수능 문제처럼. 수식 안에 한글을 넣지 않기. 수식 뒤 조사(`은/는`, `이/가` 등)는 자동으로 맞춰집니다. 괄호 속 말은 건너뛰고 그 앞 글자에 맞춥니다. 입자 이름의 어깨글자(`^+`, `^-`, `^0`, `^{*0}`)와 윗줄(`\bar{n}`)은 플러스, 제로, 바처럼 받침 없이 읽습니다. 노트 글은 자동으로 고치지 않으니 처음부터 맞게 씁니다.
- 기출문제나 시중 교재의 문장을 베끼지 마세요. 유형만 참고하고 새로 씁니다.

`lab`에 들어 있는 계산 도구 (`app/ui/js/core/math.js`)
- 난수 `r`: `int(a,b)` `nz(a,b)`(0 제외) `not(a,b,…제외)` `pick([])` `bool(p)` `sign()` `shuffle([])` `sample([],k)`. 씨앗이 같으면 같은 문제. `Math.random` 쓰지 말 것
- 유리수 `q(a,b)`, `Q`: `.add .sub .mul .div .neg .inv .pow .eq .cmp`, `.v`(소수) `.t`(TeX) `.isInt`
- 다항식 `P.of(1,-3,2)` = x²−3x+2, `P.roots(앞계수, 근…)`: `.at(x)` `.f(x)` `.d()` `.int(c)` `.I(a,b)` `.tex()` `.add .sub .mul .scale .shift`, `px(p)`는 시뮬레이터용 식 문자열
- `gcd lcm fact nPr nCr nHr isSquare divisors range sum near surd perms combos tuples`, 수치 `integrate slope zeros limit Phi phi`
- 표기 `T.par T.co T.sg T.sgt T.xm T.rt T.arb T.cases T.mat T.pi T.num`, 조사 `josa('3', '은')`
- 표준정규분포표 `Z`, `zp(z)`, 표 그림 `F.ztable()`
- 그림 `F.plane({w,h,x:[],y:[]})` → `.fn(f) .area(f,g,a,b) .pt(x,y,'A') .seg() .lab() .tx() .ty() .svg()`, `F.new(w,h)` → `.line .path .poly .rect .circle .ellipse .dot .text .arrow .arc .svg()`, `F.table(rows,{side,cap})`, `F.box(html)`, `F.row(그림1, 그림2)`. 그림 글자는 `V_{out}` `x^2` `K^-` `Δ^{++}`를 알아듣고, 단위(V, m, s, kHz…)는 바로 세움. 단위와 이름이 같은 변수(`s`, `m`, `g`)는 `.text(x, y, 's', { i: true })`

단원 id

| 과목 | 단원 |
|---|---|
| 공통수학1·2 | `c1-poly` 다항식, `c1-eq` 방정식과 부등식, `c1-cnt` 경우의 수, `c1-mat` 행렬, `c2-geo` 도형의 방정식, `c2-set` 집합과 명제, `c2-fn` 함수와 그래프 |
| 대수 | `al-exp` 지수·로그함수, `al-trig` 삼각함수, `al-seq` 수열 |
| 미적분Ⅰ | `ca-lim` 극한과 연속, `ca-diff` 미분, `ca-int` 적분 |
| 확률과 통계 | `st-cnt` 경우의 수, `st-prob` 확률, `st-stat` 통계 |
| 통합과학1 | `s1-base` 과학의 기초, `s1-mat` 물질과 규칙성, `s1-sys` 시스템과 상호작용 |
| 통합과학2 | `s2-chg` 변화와 다양성, `s2-env` 환경과 에너지, `s2-fut` 과학과 미래 사회 |
| 통합사회1 | `h1-view` 통합적 관점, `h1-happy` 행복, `h1-nat` 자연환경과 인간, `h1-cul` 문화와 다양성, `h1-spa` 생활공간과 사회 |
| 통합사회2 | `h2-right` 인권 보장과 헌법, `h2-just` 사회정의와 불평등, `h2-mkt` 시장경제와 지속가능발전, `h2-peace` 세계화와 평화, `h2-fut` 미래와 지속가능한 삶 |

| 대학 수학 (흥미) | `la-map` 행렬과 선형변환, `la-sys` 연립방정식과 계수, `la-det` 행렬식과 역행렬, `la-vec` 벡터공간과 직교, `la-eig` 고윳값과 대각화 / `uc-diff` 초월함수의 미분, `uc-int` 적분 기법과 이상적분, `uc-ser` 급수와 테일러 전개, `uc-mul` 다변수 미적분, `uc-vec` 벡터 해석 / `mm-cpx` 복소수와 오일러 공식, `mm-four` 푸리에 급수 / `de-1` 1계, `de-2` 2계 미분방정식, `de-pde` 편미분방정식 / `mx-chaos` 카오스와 프랙탈, `mx-group` 군론과 대칭 |
| 대학 물리 (흥미) | `gp-mech` 역학, `gp-rot` 회전, `gp-grav` 중력과 궤도, `gp-wave` 진동과 파동, `gp-em` 전기와 자기, `gp-therm` 열역학 / `cm-osc` 감쇠 진동과 공명, `cm-lag` 라그랑주 역학 / `em-pot` 전위와 경계 조건, `em-max` 맥스웰 방정식, `em-wave` 전자기파와 편광, `em-gauge` 퍼텐셜과 게이지 / `mp-rel` 특수 상대론, `mp-qm` 양자역학 입문, `mp-hyd` 수소 원자와 오비탈, `mp-atom` 전자 배치와 주기율표, `mp-stat` 통계역학 |
| 전기와 반도체 (흥미) | `ec-dc` 직류 회로, `ec-rc` 과도 응답, `ec-ac` 교류와 임피던스, `ec-fil` 필터 / `sd-band` 에너지띠와 캐리어, `sd-tran` 드리프트와 확산, `sd-pn` PN 접합, `sd-mos` MOSFET / `el-dio` 다이오드 회로, `el-amp` 트랜지스터 증폭기, `el-op` 연산 증폭기 / `dg-log` 논리 회로, `dg-seq` 순차 회로, `dg-cpu` 컴퓨터 구조 / `ic-cmos` CMOS 회로, `ic-fab` 공정과 수율 |
| 양자와 입자 (흥미) | `qa-ket` 브라켓과 연산자, `qa-delta` 델타함수와 위치·운동량, `qa-spin` 스핀과 각운동량 / `qe-path` 경로적분, `qe-field` 입자의 생성과 소멸, `qe-rel` 상대론적 방정식과 반입자, `qe-fey` 파인먼 도형과 QED / `pp-acc` 입자가속기, `pp-kin` 충돌과 붕괴의 계산 / `qg-lie` 행렬군과 리대수, `pp-iso` 아이소스핀과 기묘도, `qg-su3` SU(3)와 표현, `pp-quark` 쿼크모형 / `pp-color` 색과 무거운 쿼크, `pp-sm` 약력과 표준모형 |

새 단원은 `lab.unit({ id, name, course, courseName, subject: 'math'·'sci'·'soc'·'umath'·'uphys'·'uelec'·'upart' })`로 추가합니다. 새 과목은 모듈에서 `lab.subject({ id, name, ink, space: 'fun' 또는 'exam', courses: [{ id, name, units: [{ id, name }] }] })`로 추가합니다. 잉크 색은 `rose`, `green`, `ochre`, `violet`, `blue` 가운데 고릅니다.

### 배우는 순서 (흥미 공부)

흥미 공부의 첫 화면은 **앞에서 배운 것만으로 다음 단원이 읽히는 순서**입니다. 자료는 모두 `app/ui/js/core/path.js`에 있고, 첫 화면, 단원 화면의 '먼저 볼 단원'과 '쓰이는 곳', '다음' 단추, 문제를 다 푼 뒤의 안내, 시뮬레이터 목록, AI 튜터에게 주는 설명이 이것을 함께 씁니다.

- `STEPS`: 마디의 목록. 단원마다 `'단원 id': ['한 줄 소개', { '먼저 볼 단원 id': '왜 먼저인지' }]`. 꼭 필요하지는 않지만 알면 더 잘 읽히는 단원은 셋째 칸 `{ … }`에 따로 적습니다(목표를 고르면 따라오지 않음). 까닭은 "고유벡터를 새 눈금으로 삼아요"처럼 앞 단원의 무엇이 어디에 쓰이는지 한 문장으로 적습니다.
- `ROADS`: 큰길(수학과 물리의 바탕)과 갈래(양자와 입자, 전기와 반도체). 갈래는 큰길을 마친 뒤 어느 쪽을 먼저 가도 됩니다. `GOALS`: '어디까지 갈까요'의 목표. 그 단원에 닿는 데 필요한 단원만 남깁니다.
- 새 단원은 먼저 볼 단원들 뒤에 넣고, 그 단원을 쓰는 뒤 단원의 까닭도 함께 적습니다. 모듈에서 넣는 단원은 `lab.unit({ …, line: '한 줄 소개', need: { 'qa-ket': '까닭' } })`로 자리를 정할 수 있습니다. 안 적으면 과목 이름을 단 새 갈래로 맨 뒤에 놓입니다.
- 노트를 쓸 때는 앞 단원들에서 배운 말만 씁니다. 뒤에 나올 말을 꼭 써야 하면 그 자리에서 한 문장으로 풀어 주거나 "나중에 '브라켓과 연산자'에서 만나요"처럼 어디서 배우는지 적습니다. 문제도 그 단원까지 배운 것만으로 풀 수 있어야 합니다.
- `node tools/check.mjs`가 먼저 볼 단원이 정말 앞에 있는지, 빠지거나 겹친 단원이 없는지 확인합니다.
- 배운 단원은 `lab.store.learned(단원)`(노트를 다 읽었거나 숙련도 4칸 이상), 표시는 `lab.store.markRead(단원, 켬)`입니다. 어느 단원까지의 길만 보여 주려면 `app.go('home', { goal: '단원 id' })`.

### 통합사회 문제

`modules/_soc/tools.js`를 쓰고 본보기는 `modules/soc-1`, `modules/soc-2`입니다. 자료(지도, 그래프, 표, 대화, 글)를 읽고 고르는 문제가 대부분이고, 배점은 1.5·2·2.5점입니다.
- 보기 은행에는 `[글, 참?, 이유, 같이 나오면 안 되는 묶음]`을 넉넉히 적습니다. 도구가 옳은 것과 틀린 것을 알맞은 수만큼 뽑아 섞습니다.
- 답은 자료나 교과서 개념에서 하나로 정해져야 합니다. 의견이 갈리는 문제에서는 특정 입장이 옳다고 하지 말고 '누가 무엇을 주장하나'를 묻습니다.
- 해마다 바뀌는 통계는 연도를 적거나 지어낸 나라 이름(갑국, 을국)과 수로 만듭니다. 실제 제도와 조문은 넣기 전에 확인합니다.
- 지도는 `modules/_soc/world.js`(Natural Earth, 퍼블릭 도메인)를 씁니다.

### 대학 문제 (흥미 공부)

`modules/_uni/tools.js`를 쓰면 '직접 쓰기'와 '객관식'이 함께 만들어집니다. 본보기는 `modules/uni-phys/mech.js`(값), `modules/uni-linalg/index.js`(정수·분수)입니다.

```js
import tools from '../_uni/tools.js';
export default function (lab) {
  const { gen, s } = lab, { val, int, say, bq, u, K, near, rel } = tools(lab);
  gen({ id: 'gp.mech.new', unit: 'gp-mech', title: '유형 이름', levels: [1], short: true, make(r) {
    const m = r.int(2, 9), a = r.int(2, 6);
    return { stem: s`질량 $${u(m, 'kg')}$인 물체가 가속도 $${u(a, 'm/s^2')}$으로 움직일 때,`, ask: '알짜힘의 크기',
      ...val(r, m * a, [m * a * a / 2, m / a], { u: 'N' }), // 정답, 흔한 오답들, 단위
      hints: ['…', '…'], solution: ['…'], check: () => true /* 다른 방법으로 검산 */ };
  } });
}
```

- `val(r, 값, [오답], { u: 단위, t: 정답 표기, n: 유효숫자, tol: 상대 오차(기본 1%), gap })`: 재거나 계산한 값. 쓴 답이 1% 안쪽이면 맞음
- `int(r, 값, [오답], { u })`: 정수나 분수(`q(a,b)`)처럼 **정확한 값**. 정수는 똑같아야 하고, 분수를 소수로 쓰면 유효숫자 세 자리까지 맞아야 함. 흔한 오답과 아주 가까우면 요구하는 자릿수가 저절로 늘어남
- `say(r, 정답, [오답])`: 식이나 글이 답인 객관식. `bq(r, 글, [[보기, 참?, 설명, 묶음, 확인 함수], …], 힌트)`: ㄱㄴㄷ
- 물리 상수 `K`, 검산 도구 `rk4 simpson toInf dbl pd maxOf det rank rref inv`. `ap(값, n)`은 풀이에 쓸 표기로, 딱 떨어지면 `=`, 아니면 `\approx`를 붙여 줌(`aq`는 등호 앞의 식까지). 큰 수와 작은 수는 저절로 $1.6\times10^{-19}$ 꼴
- 전기와 반도체 도구: `_uni/circuit.js`(회로도와 게이트 그림), `_uni/logic.js`(부울식 계산, 진리표, 카르노 맵 최소화), `_uni/sap.js`(8비트 컴퓨터: 어셈블리 → 메모리, 클록 한 번씩 실행). 문제와 시뮬레이터가 같은 계산을 씁니다.
- 원자 자료: `_uni/atoms.js`(원소 118개의 이름, 이온화 에너지, 공유 반지름, 전자 배치 `conf`, 규칙대로 채우기 `fill`, 표에서의 자리 `place`, 방에 넣기 `rooms`, 짝 없는 전자 `unpaired`). 원소의 값과 배치는 문제에 직접 쓰지 말고 여기서 가져오세요.
- 양자와 입자 도구: `_uni/cx.js`(복소 행렬, 행렬 지수함수, 고윳값, 스핀 행렬, 겔만 행렬, 클레브슈-고르단), `_uni/parts.js`(입자표 `P`, 쿼크 `QK`, 수명 `life`, 주된 붕괴 `DEC`, 반응 판정 `judge`, 입자 뒤의 조사 `pj`), `_uni/su3.js`(무게 `weights`, 곱 `times`, 분해 `split`, 무게 그림 `wfig`), `_uni/feyn.js`(도형 모음 `DIA`, SVG로 그리기 `draw`). 문제와 노트의 그림은 `modules/uni-part/figs.js`에 있습니다. 입자의 질량과 수명은 문제에 직접 쓰지 말고 `P`에서 가져오세요.
- 교육과정 제한은 없습니다. 대신 그 단원과 앞 단원의 노트에 나온 내용만으로 풀 수 있게 하고, 처음 나오는 공식은 문제에 적어 주세요.

### 개념 노트: `lab.note({ unit, body: [ … ] })`

단원마다 하나. 본문은 조각의 목록입니다: `'글'`, `{ h: '소제목' }`, `{ eq: 'TeX' }`, `{ box: '글', t: '제목' }`, `{ list: […] }`, `{ fig: 그림, cap: '설명' }`, `{ table: [[…]] }`, `{ ask: '질문', a: '답' }`(눌러서 답 보기), `{ ex: '예제', a: ['풀이 한 줄씩'] }`, `{ sim: 'id', p: {…}, t: '단추 글', say: '무엇을 볼지' }`. 글 속 `**굵게**`는 수식을 품어도 됩니다.

쓰는 방식: 아는 것(고등학교 내용)에서 시작해 '왜'를 먼저 말하고, 식은 그다음에. 해요체. 노트마다 생각해 보기(`ask`) 두 개 이상, 시뮬레이터 하나 이상. 본보기는 `modules/uni-linalg/notes.js`입니다.

## 4. 새 화면 만들기: `lab.page({ id, name, mount, space })`

`space`를 `'exam'`이나 `'fun'`으로 주면 그 공간의 메뉴에만 나옵니다. 안 주면 두 곳에 다 나옵니다.

`mount(app, params)`는 `{ el, key?(이벤트), leave?(갈 곳), ready?() }`를 돌려줍니다. `key`가 `true`를 돌려주면 그 키를 처리한 것이고, `leave`가 `false`를 돌려주면 화면을 떠나지 않습니다. 왼쪽 메뉴에 `name`이 생깁니다.

- 메뉴 자리는 `after: 'review'`(그 화면 바로 뒤에), 메뉴 옆의 수는 `count: () => 수`. '오늘' 화면의 할 일은 `lab.today(app => ({ t: '제목', d: '설명', b: '단추 글', on: () => … }) 또는 null)`, `학습기록.md`에 덧붙일 줄은 `lab.logs(공간 => [줄, …] 또는 null)`
- 화면 도구 `lab.ui`: `h('div', {class, onclick, html}, 자식…)`, `rich(글)`(수식 있는 글, **모듈이 쓴 글에만**), `md(글)`(AI 답이나 사용자가 쓴 글처럼 밖에서 온 글. 태그를 막음), `clear(el)`, `toast(글)`, `modal(제목, 내용, [{t, v}])`, `seg(항목, 값, 바뀔때)`, `problemView(문제)`, `solutionView(문제)`, `mmss`, `hm`, `tip`, `svg`
- 저장: `await host.read('이름.json')`, `await host.write('이름.json', 글)`, `host.append`. `data` 폴더 안에만 저장됩니다. 파일 이름은 모듈 이름으로 시작하게 하세요. `localStorage`는 쓰지 마세요.
- 기록: `lab.store`의 `attempts(공간)`, `cards(공간)`, `due(공간)`, `byDay(공간)`, `weakTypes(개수, 공간)`, `mastery(단원)`, `learned(단원)`, `spent(며칠)`, `addAttempt(문제, {ok, ms, …})`, `addCard(문제)`. 공간을 안 적으면 지금 공간(`space()`)입니다. `S.attempts`를 바로 쓰면 두 공간이 섞이니 피하세요. 문제 수·난도 같은 선택은 `prefs()`
- 문제 뽑기: `app.lab.reg.gens`, `makeProblem`은 `lab.makeProblem(생성기, {seed, level, form})`. 문제 풀이 화면으로 보내기: `app.go('practice', { start: { gens: [...], count: 5, level: 2 } })`
- AI: `host.ai.chat({ provider, model, base, system, messages, maxTokens })` → `{ text, cut }`. 설정값은 `lab.store.S.settings.ai`. 키가 없을 수 있으니 `host.ai.providers()`의 `hasKey`를 먼저 확인하고, 없으면 AI 없이 할 수 있는 길을 함께 보여 주세요. AI 답은 틀릴 수 있다고 표시하세요.

### 영어 단어장과 인강 기록

- `modules/words`: 규칙은 `plan.js`(맞히면 2·4·7·14·30일 뒤, 틀리면 내일, 네 번 이어서 맞히고 정답률 80% 이상이면 외운 단어, 최근 7일 정답률이 60% 아래면 새 단어를 줄이고 복습이 많이 밀리면 쉼), 자료는 `bank/b*.js`. 한 줄이 `단어|품사. 뜻|예문|해석`이고 `#1 #2 #3`이 기본·중급·고난도입니다. 예문은 새로 쓴 문장만 넣고, 뜻이 가까운 단어는 `bank/syn.js`에 한 줄로 묶어 보기에 함께 나오지 않게 합니다. `node tools/calc/words.mjs`가 빠진 칸, 겹친 단어, 예문에 단어가 있는지, 120일 동안 밀리지 않는지 확인합니다.
- `modules/study`: 강좌와 강의 목록, 들은 기록, 직접 적은 공부 시간. 시간 계산은 `calc.js`, 붙여 넣은 강의 목록 읽기는 `parse.js`, 확인은 `tools/calc/study.mjs`. 강의 이름과 시간은 사용자가 넣습니다. 특정 강사나 강좌 이름을 코드에 쓰지 마세요.
- 대화에서 정리한 기록을 넣어 줄 때는 `data`를 고치지 말고 `가져오기/이름.json`을 만듭니다. `{ "paholab": "words" 또는 "study", "title": "화면에 보일 이름", "say": "한 줄 설명", …그 기록 }`. 프로그램의 '오늘' 화면에 '가져오기'가 뜨고, 이미 있는 기록과 합칩니다(지우지 않음). 기록의 모양은 `data/words.json`(`w`: 단어마다 `{ on, n, c, k, due }`, `own`: 직접 넣은 단어의 `{ m, lv, ex, ko }`)과 `data/study.json`을 그대로 따릅니다. 새 기능도 `lab.take('종류', async (자료, app) => '알림 글')`로 받을 수 있습니다.

화면 코드는 인터넷에 직접 연결할 수 없고, `eval`과 `new Function`도 막혀 있습니다. 필요한 라이브러리는 파일로 `modules/<이름>/`에 함께 넣으세요.

## 5. 시뮬레이터 만들기: `lab.sim({ id, group, title, desc, units, gens, space, mount(c) })`

`space`는 안 주면 수능, `'fun'`이면 흥미 공부, `'both'`면 두 곳. `both`일 때 흥미 공간에서 쓸 묶음과 단원은 `funGroup`, `funUnits`에 적습니다. 흥미 공간의 목록은 `units`(또는 `funUnits`)를 보고 배우는 순서대로 놓입니다.

`c`로 조절판과 그림을 만듭니다 (`app/ui/js/sim/kit.js`).

- 조절판: `c.slider(이름, 최소, 최대, 간격, 처음값, 바뀔때, 표시함수)` → `.v`, `c.text(이름, 처음글, 바뀔때)`, `c.toggle(이름, 켬, 바뀔때)`, `c.select(이름, [[값, 글]], 처음값, 바뀔때)`, `c.buttons([글, 할일, 'pri'], …)`, `c.group(제목)`, `c.note(글)`
- 결과: `const out = c.outs('값', [['키', '이름']]); out.set({ 키: 값 })`(값이 `null`이면 그 줄을 숨기고, `['새 이름', 값]`이면 이름도 바뀜), 범례 `c.over().set(['s1', '이름'], …)`, 관찰 과제 `c.tasks([['질문', '답'], …])`. **관찰 과제는 꼭 넣기.** 먼저 예상하고 움직여 확인하게 하는 것이 이 프로그램의 학습 방식입니다.
- 좌표평면: `const P = c.plane({ x: [a,b], y: [c,d], equal, piX, fixed, lockY, xl, yl, left, handles: () => [{ x, y, col, set(x, y) }] }, p => { p.fn(f, {c:'s1'}); p.area(f, g, a, b); p.line(x1,y1,x2,y2,{dash}); p.pt(x,y,{t:'A'}); p.arrow(); p.bars(); p.poly(); p.text(); })`. 끌기, 확대, 두 번 눌러 되돌리기는 저절로 됩니다. 값이 바뀌면 `P.draw()`. 눈금 숫자를 빼려면 `xt: false`, `yt: false`. `left: 'edge'`는 x의 처음 값이 왼쪽 세로축 위에 오게, `bottom`은 가로축을 맨 아래에, `top`은 촘촘한 그림 위에 눈금 글자를 한 번 더. 범례를 나눈 칸에 붙이려면 `c.over(칸)`
- 자유 그림: `c.canvas((g, o) => {…})`. `o.w`, `o.h`, `o.col.s1` 등. 움직임: `const L = c.loop(dt => {…}); L.start(); L.toggle()` (`dt`는 0~0.05초)
- 대학용 도구: `modules/_uni/draw.js`의 `contour grid levels`(등고선), `mix`(색 섞기), `step`(룽게-쿠타 한 걸음), `modules/_uni/series.js`의 `series(f, a, n)`(정확한 테일러 계수), `radius`(수렴 반지름), `complexFn`(복소함수). 계산은 화면과 떼어 `modules/sim-uni-phys/phys.js`, `modules/sim-elec/{mna,dev,logic-lib}.js`, `modules/sim-uni-math2/calc.js`, `modules/sim-part/calc.js`, `modules/sim-atom/calc.js`, `modules/sim-em/calc.js`에 모아 두었고 `tools/calc/{phys,elec,math2,part,atom,em}.mjs`가 이론값과 비교합니다. 새 시뮬레이터도 이렇게 나누세요
- 그리기 도구 `modules/sim-part/ui.js`: `inCanvas`(나눈 칸 안의 그림), `text`, `name`(`π^+`, `~ν_e`처럼 첨자와 윗줄이 있는 이름), `arrow`, `dial`(복소수를 시곗바늘로), `drag`(누르고 끌기), `pick`(하나만 눌린 단추 줄), `vis`(조절판 칸 숨기기), `far`(길이를 알맞은 단위로), `sci`. 다른 모듈에서도 `import tools from '../sim-part/ui.js'`로 쓸 수 있습니다
- 식: `kit.fnOf('2x^2+1')`, `kit.compile(글)`. 이어 쓴 부등식 `a<b<c`, `=`, `그리고`, `또는`도 읽음
- 무거운 계산: `new kit.Farm(new URL('./worker.js', import.meta.url))`. 프로세서 수만큼 나눠 돌림. 본보기는 `modules/sim-prob/worker.js`(횟수 나누기), `modules/sim-uni-math2/worker.js`(그림을 줄 묶음으로 나누기)
- `id`는 모든 모듈에서 하나뿐이어야 합니다. 겹치면 그 모듈이 오류로 표시됩니다.
- 화면을 나눌 때 `kit.split(c.stage, [0.6, 0.4], 'col')`. 직접 만든 `new kit.Plane`은 `c.off(() => P.stop())`로 정리
- 색은 `s1`(파랑) `s2`(주황) `s3`(초록) `s4`(보라) `s5`(노랑) `s6`(분홍), `ink`, `ink2`, `ink3`, `rule`. 이 색들은 밝은 화면과 어두운 화면에서 색각 이상까지 확인한 조합입니다. 빨강은 채점에만 씁니다.

있는 시뮬레이터와 매개변수 `p`

| id | p |
|---|---|
| `fn` 함수 실험실 | `f: ['식', …4개까지]`, `x: [a,b]`, `y: [c,d]`, `p: {a: 1}` |
| `explog` `unit` `quad` | `{a,m,n}`, `{fn:'sin',a,b,c,k}`, `{}` |
| `limit` `deriv` `integ` `motion` | `{f,at}`, `{f,at}`, `{f,g,a,b}`, `{v:'t의 식',T,x0}` |
| `matrix` `tri` `circle` `seq` | `{m:[[a,b],[c,d]]}`, `{a,b,c}`·`{b,c,A}`·`{a,A,B}`, `{cx,cy,r,line:[a,b,c]}`, `{type:'arith'·'geom'·'expr',a,d,expr}` |
| `mc` 무작위 실험실 | `{exp:'cond',src:'a+b=7',m:6,distinct}`, `dice{k}` `bag{a,b,k}` `walk{n,u,d,p}` `birth{k}` `monty` `match{k}` `coupon{k}` `streak{n}` `pi` |
| `count` `path` `pascal` `bayes` | `{mode:'perm'·'multi'·'hcomb'·'comb'·'tuple',n,k,word}`, `{w,h,via:[x,y],block:[x,y]}`, `{n,k}`, `{prior,hit,false}`·`{n,a,b,ab}`·`{table:[[..],[..]]}` |
| `galton` `binom` `normal` `clt` `ci` | `{n,p}`, `{n,p}`, `{m,s,lo,hi}`(null이면 열린 범위), `{n,m,s}`, `{n,s,conf,m}`·`{mode:'p',n,p,conf}` |
| `throw` `impulse` `neutral` `select` `induct` | `{h1,h2,v}`, `{}`, `{acid,base,ratio}`, `{}`, `{}` |
| 통합사회 `climap` `popul` `lorenz` `comparative` | `{a:'서울',b:'케이프타운'}`, `{kind:'old'·'young'…}`, `{a:[다섯 계층의 몫],b:[…]}`, `{a,b,c,d}`(한 단위에 드는 노동) |

흥미 공부 (`fn` `matrix` `deriv` `integ` `mc` `clt` `induct`는 두 공간에 함께 나옴)

| id | p |
|---|---|
| `rowred` 가우스 소거 / `lsq` 최소제곱 | `{m, aug, nc, run}` / `{pts: [[x,y],…], deg}` |
| `taylor` `surface` `vfield` `slope` | `{f,a,n}`, `{f:'x,y의 식',x,y}`, `{P,Q,x,y}`, `{f:'x,y의 식',x0,y0,h,view}` |
| `fourier` `cplx` | `{w:'square'·'saw'·'tri'·'para'·'pulse'·'own',n}`, `{z:[re,im],f}` |
| `proj` `collide` `roll` `orbit` | `{ball:'none'·'base'·'shuttle'·'ping'·'iron'·'beach',v,th}`, `{m1,v1,m2,v2,e,mode:'pi'}`, `{th,mu,L}`, `{v}` |
| `damp` `coupled` `dpend` `hoop` | `{b,w0,F,w}`, `{n,c}`, `{a,b}`, `{W,a}` |
| `ripple` `cycle` `mbgas` | `{kind:'double'·'two'·'single'·'slow'·'lens'·'mirror'·'own'}`, `{kind:'carnot'·'otto'·'diesel'·'stirling'·'box',Th,Tc,r,gam}`, `{N}` |
| `charge` `lorentz` | `{q:[[x,y,μC],…]}`, `{kind:'ev'·'sim'·'rod'·'twin'·'barn',b,x,t}` |
| `heat` `string` `drum` `laplace` | `{init:'step'·'spike'·'two'·'flat'·'sine',n,bc:'fix'·'ins'·'mix',a,b,src}`, `{shape:'tri'·'bell'·'box'·'mode'·'hit',n,bc:'fix'·'free'·'mix'·'far'}`, `{shape:'square'·'rect'·'circle',a,m,n}`, `{edge:[위,오른쪽,아래,왼쪽]}`(null은 단열) |
| `logistic` `butterfly`(로렌츠 방정식) `mandel` `fractal` | `{r,x0}`, `{rho,gap}`, `{c:[re,im]}`, `{kind:'koch'·'cantor'·'sier'·'grid'·'game'·'fern',n,on:[칸 번호]}` |
| `dihedral` `wallpaper` `rot3` | `{n}`, `{g:'p6m'…17가지}`, `{a:'x90',b:'z90'}` |
| `circuit` 회로 실험대 | `{ex:'divider'·'bridge'·'rc'·'rlc'·'half'·'npn'·'inv'…29가지, v:{부품:값}, view}` |
| `phasor` `filter` `amp` | `{R,L,C,f,V}`, `{kind:'lp'·'hp'·'lp2'·'bp'·'amp',R,C,L}`, `{V,R1,R2,RC,RE,beta,type,k}` |
| `band` `drift` `pnj` `mosfet` | `{m,nd,na,T}`, `{mu,E}`, `{Na,Nd,V}`, `{vg,vd,vt,tox,log}` |
| `kmap` `logic` `cpu8` | `{n,on:[…],dc:[…]}`, `{ex:'half'·'add4'·'dff'·'jk'·'counter'·'shift'·'lfsr'…}`, `{src:'어셈블리'}` |
| `wafer` `litho` | `{A,D,n}`, `{lam,na,pitch}` |
| `bloch` `stern` | `{th}`·`{v:[[re,im],[re,im]],ax}`·`{th,b:'z'}`, `{a:[각,…],s:[1,-1,…]}` |
| `arrows` 빛의 화살표 / `action` `fock` | `{kind:'mirror'·'slit'·'glass',n}` / `{pot:'f'·'g'·'h'}`, `{n}`·`{kind:'b'·'f'·'c',m}` |
| `feyn` 파인먼 도형 | `{d:'moller'·'emu'·'annih'·'bhabhaS'·'bhabhaT'·'compton'·'pair2'·'create'·'self'·'vac'·'vertex'·'mudec'·'beta'·'qqg'·'jet3'}` |
| `liesum` `weights` | `{}`·`{e: 도}`, `{p,q}`·`{a:[p,q],b:[p,q]}`·`{g:2}`(스핀 더하기) |
| `hadron` `zoo` `decay` | `{q:'uud'·'ud~'·'uu~\|dd~'}`, `{k:'O-'}`, `{k:'L'}`·`{a:['pi-','p'],b:['K0','L']}` (입자 이름은 `_uni/parts.js`의 `P`) |
| `cyclo` `bubble` `peak` | `{B}`·`{V}`·`{K}`·`{kind:'lin'·'sync'}`, `{B}`·`{k}`·`{ev:'pair'·'pimue'·'lam'·'omega'}`, `{k:'Z'·'Jpsi'·'De++'…}` |
| `confine` `nuosc` | `{a}`·`{kind:'em'·'w'}`, `{dm,E,L}` |
| `qwell` `qwave` `orbital` `ising` | `{kind:'box'·'fin'·'ho'·'dbl'·'slope'·'many'·'own',n}`, `{kind:'one'·'two'·'step'·'slope',E,V,a}`, `{n,l,m}`, `{T}` |
| `radial` 핵에서의 거리 / `jump` 두 상태 섞기 | `{n,l,r}`·`{k:'shoot',l,E}`(에너지를 돌려 상태 찾기) / `{a:'10',b:'21'}`(글자는 n과 l, 뒤에 `+`를 붙이면 m) |
| `hspec` 수소의 빛 / `ptable` 주기율표 | `{a,b,Z}`·`{a}`(떨어진 뒤, 떨어지기 전) / `{z}`·`{by:'E'·'r'·'u'}` |
| `image` 거울 속의 전하 / `maxcap` 변위 전류 | `{}`·`{kind:'corner',n:3}`·`{kind:'sphere'}`·`{kind:'ball',k}`(고른 전기장 속의 공, 유전 상수) / `{at:'flat'·'bag'·'gap',r}`·`{kind:'wire'}`(저항으로 드는 에너지) |
| `emwave` 전자기파 / `polar` 편광판 | `{ax,ay,d: 도}` / `{list:[각,['h',각],['q',각]],src:'un'·'lin'·'cir'}`(h 반파장판, q 사분파장판) |
| `fresnel` 경계면 / `radiate` 흔들리는 전하 / `abohm` | `{n1,n2,th: 도}` / `{kind:'osc'·'circ'·'stop'·'start'·'move'·'hand',b}` / `{f}`(선속을 h/e로 나눈 값) |

## 6. 시험하기

작업 공간(리눅스)에서 합니다. 사용자의 컴퓨터에는 Node가 없어도 됩니다.

```bash
node tools/check.mjs                 # 모든 유형 대량 검산, 노트의 수식, 배우는 순서
node tools/check.mjs math-prob 1000  # 한 모듈만
node tools/check.mjs --show st.prob.cond
node tools/show.mjs math-prob 씨앗1   # 유형마다 한 문제씩 읽어 보기
xvfb-run -a node tools/smoke.mjs     # 두 공간의 모든 화면·노트·시뮬레이터를 열어 오류 찾기, 사진 남기기
xvfb-run -a node tools/monkey.mjs    # 시뮬레이터의 모든 단추·막대·끌기를 건드려 보기 (뒤에 `heat,drum`처럼 적으면 그것만)
xvfb-run -a node tools/spaces.mjs    # 두 공간의 기록·복습·통계가 섞이지 않는지
for f in tools/calc/*.mjs; do node $f; done   # 채점 규칙, 대학 문제 답, 물리·회로·반도체·논리·편미분·카오스·군론·양자와 입자·원자·전자기 계산, 단어장, 인강 시간, 업데이트
```

사용자의 컴퓨터에서 직접 볼 때는 컴퓨터 사용 도구로 'PahoLab' 접근 허락을 받은 뒤 `open_application`으로 켜고 창 화면을 봅니다. 실제 공부 기록에 남으니 **문제를 풀거나 설정을 바꾸지 말고** 화면만 확인하세요.

화면 시험에는 리눅스용 Electron과 Playwright가 필요합니다.
`https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-linux-x64.zip`을 `/tmp/electron-linux`에 풀고, 다른 곳이면 `ELECTRON`에 위치를 적습니다. 시험할 때는 `PAHOLAB_DATA`로 빈 폴더를 쓰므로 실제 기록은 바뀌지 않습니다. 사진은 꼭 직접 보고 글자 겹침, 잘림, 어두운 화면을 확인하세요.

## 7. 글과 디자인 규칙

- 수능 공간의 겉모습은 **수능 OMR 답안지와 시험지**에서 왔습니다. 수학은 분홍, 통합과학은 초록, 통합사회는 황토, 시뮬레이터는 파랑 잉크. 얇은 선과 칸으로 나누고 그림자·둥근 카드·그라데이션은 쓰지 않습니다. 고른 것은 검게 칠한 칸, 채점은 빨간 펜 동그라미와 빗금입니다.
- 흥미 공간은 **모눈 공책**입니다. 대학 수학은 황토(`ochre`), 대학 물리는 보라(`violet`), 전기와 반도체는 초록(`green`), 양자와 입자는 분홍(`rose`) 잉크. 첫 화면은 배우는 순서이고 '과목별'로 바꿔 볼 수도 있습니다. 배운 단원은 번호 칸을 칠하고, 숙련도는 모눈 다섯 칸으로 보여 줍니다. 선과 칸, 채점 방식은 수능 공간과 같습니다. `<html data-space>`로 나뉩니다.
- 글꼴: 화면 IBM Plex Sans KR, 문제 나눔명조, 수식 KaTeX. 모두 `app/fonts`, `app/lib`에 들어 있습니다(OFL, MIT).
- 화면 글은 해요체로 짧게. 단추에는 하는 일을 그대로 적습니다. 색은 `app.css`의 변수만 씁니다.
- 칭찬으로 부풀리지 않습니다. 틀린 것은 틀렸다고 하고, 다음에 할 일을 알려 줍니다.

## 8. 다른 사람에게 보내기와 업데이트

`app/source.json`에 적힌 공개 깃허브 저장소가 배포하는 곳입니다. 저장소는 설치 파일과 같은 모양이라 `https://github.com/<repo>/archive/refs/heads/main.zip`이 곧 설치 파일입니다. 받은 사람이 압축을 풀고 '설치하기'를 누르면 `C:\Users\<계정 이름>\PahoLab`에 설치되고, 실행기는 그때 Electron 공식 주소에서 받아 SHA-256을 확인합니다.

설치된 PahoLab은 켤 때 저장소의 `update.json`을 봅니다. 새 버전이 있으면 메뉴 아래에 알리고, 쓰는 사람이 설정에서 '지금 업데이트'를 누르면 바뀐 파일만 바꿉니다(`app/update.js`). `data`, `runtime`, 직접 만든 모듈은 그대로 두고, 바꾸기 전 파일은 `이전 버전` 폴더에 남깁니다. `update.json`은 Ed25519로 서명돼 있어서, 저장소가 남의 손에 들어가도 서명 열쇠가 없으면 아무것도 바꾸지 못합니다.

사용자가 "친구한테도 보내 줘"나 "업데이트 올려 줘"라고 하면
1. 6번의 검사를 모두 하고, 작업 공간의 파일이 사용자 컴퓨터의 PahoLab과 같은지 확인합니다.
2. `app/package.json`의 버전을 올립니다. 받는 쪽은 이 숫자로 새 버전인지 압니다. 9번에도 한 줄 적습니다.
3. 저장소를 올리기 권한으로 받아 오고, 서명 열쇠를 `CLAUDE.local.md`에 적힌 자리에서 작업 공간(프로그램 폴더 밖)으로 가져옵니다. 열쇠의 내용은 대화에 옮기지 말고 파일 위치만 씁니다.
4. `node tools/publish.mjs <저장소 폴더> <열쇠.pem> --push "바뀐 점" "바뀐 점"`. 바뀐 점은 받는 사람이 읽는 글이니 해요체로 짧게, 무엇이 달라졌는지만 적습니다.
5. `node tools/publish.mjs --check`로 공개 주소에서 실제로 받아 확인합니다. 올리고 몇십 초 동안은 옛 답이 나올 수 있으니, 그러면 조금 뒤 다시 합니다.

지킬 것
- 공개 저장소라 누구나 봅니다. 사용자가 올려 달라고 할 때만 올리고, 노트북에만 넣어 본 기능은 올리지 마세요.
- `data`, `runtime`, `백업`, `가져오기`, `CLAUDE.local.md`, `local`은 절대 넣지 않습니다. `pack.mjs`와 `publish.mjs`는 계정 이름이 든 경로, 키, 메일 주소, `CLAUDE.local.md`의 '숨길 말'이 보이면 멈춥니다. 멈추면 그 글을 일반적인 말로 바꾸세요. 검사를 끄지 마세요.
- 특정한 사람에게만 맞는 내용(이름, 진로, 성적)은 코드나 이 안내서에 쓰지 말고 `CLAUDE.local.md`에 적습니다.
- 서명 열쇠를 잃어버리면 새 열쇠를 만들어 `app/source.json`을 바꾸고, 모두에게 설치 파일로 한 번 다시 설치해 달라고 해야 합니다.
- 실행기(Electron) 버전을 올리면 `app/setup.ps1`의 버전과 SHA-256을 함께 바꿉니다. 받는 쪽은 자동으로 바뀌지 않고 새로 설치하라는 안내를 봅니다.
- 파일로 직접 보낼 때는 `node tools/pack.mjs <저장할 파일.zip>`. 안내문과 시작 파일은 `tools/share`에 있습니다. '설치하기.bat'은 한국어 윈도우의 명령 창에 맞춘 CP949 글자이니 UTF-8로 바꾸지 마세요. `app/setup.ps1`은 BOM이 있는 UTF-8이고, 윈도우에 들어 있는 PowerShell 5.1에서 돌아야 합니다.
- 서명이 없는 실행 파일이라 받는 쪽에 'Windows의 PC 보호' 안내가 뜹니다. 보안 기능을 끄라고 권하지 마세요.

## 9. 사실과 바뀐 기록

확인한 사실 (2026-12-26)
- 2028 수능: 2027-11-18(목). 수학 30문항 100분(단답형 9), 통합과학과 통합사회는 저마다 25문항 40분(1.5점 8, 2점 9, 2.5점 8). 모의고사의 배점 자리와 단원 비율은 평가원 2028 예시문항을 따랐습니다. 실제 시험에서 바뀔 수 있으니 평가원 발표가 나오면 `engine.js`의 `BLUEPRINT`를 고치세요.
- Groq의 `llama-3.3-70b-versatile`은 2026-08-16에 끝났습니다. 기본 모델은 `openai/gpt-oss-120b`입니다. 서비스와 기본 모델은 `app/main.js`의 `PROVIDERS`에 있습니다.
- 자동으로 만든 문제는 유형 연습용입니다. 수능 최고난도와 새 유형은 기출과 EBS로 채워야 합니다. 사용자에게도 그렇게 말해 주세요.
- 전기와 반도체는 2~3학년 교재(회로 이론, 반도체 소자, 전자 회로, 디지털 논리, 공정 개론)의 뼈대입니다. 반도체 값은 300 K 실리콘($n_i=1.0\times10^{10}\,\mathrm{cm^{-3}}$)을 씁니다.
- 양자와 입자는 브라켓, 경로적분, 양자전기역학, 리군, 입자가속기, 쿼크모형, 표준모형을 교양 과학책에서 학부 3~4학년 교재 첫머리까지 잇습니다. 장론의 적분은 결과만 쓰고, 대신 왜 그런지를 화살표와 도형으로 보여 줍니다. 입자의 값은 Particle Data Group의 2026년 표(중입자는 2025년 표)입니다. 해마다 조금씩 바뀌니 고칠 때는 `_uni/parts.js`만 고치면 됩니다.
- 원자의 이온화 에너지와 전자 배치는 NIST, 공유 반지름은 Cordero 등(2008)의 값입니다. 전자가 여럿인 원자는 정확히 풀 수 없어서, 가려 주는 정도와 채우는 순서로 어림해 설명합니다. 전자기학의 시뮬레이터 `radiate`는 움직이는 전하의 전기장(리에나르-비헤르트)을 어림 없이 그립니다.
- 영어 단어장은 수능에 자주 나오는 낱말 1,713개(기본 714, 중급 613, 고난도 386)입니다. 뜻은 한두 개만 적었고 예문은 모두 새로 썼습니다. 어느 해 시험에 몇 번 나왔는지를 센 목록은 아니니 그렇게 말하지 마세요.
- 대학 과목 노트와 문제는 1학년 교재(일반물리학, 미적분학, 선형대수)와 2학년 초반(고전역학, 수리물리, 현대물리)의 뼈대입니다. 교재를 대신하지는 않습니다. 사용자가 더 깊이 가고 싶어 하면 그 단원의 노트와 유형을 늘려 주세요.

바뀐 기록
- 2026-12-26 1.0: 처음 만듦. 문제 유형 159개, 시뮬레이터 27개, 모의고사, 오답 복습, 통계, AI 튜터.
- 2026-12-26 1.1: 수능과 흥미 공부로 공간을 나눔. 대학 수학·물리 노트 25개, 문제 유형 170개, 시뮬레이터 25개. 소수·분수를 직접 쓰는 답과 자릿수 채점. 기록·복습·통계·공부 시간을 공간별로 따로. 작업 표시줄에 고정해도 켜지게 함. 모두 문제 유형 329개, 시뮬레이터 52개.
- 2026-12-26 1.1.1: 다른 사람에게 보낼 설치 파일을 만들 수 있게 함(`tools/pack.mjs`). 설치 프로그램에 업데이트, 받는 양 표시, 이전 버전 보관을 더함.
- 2026-12-26 1.2.0: 업데이트 기능. 켤 때 공개 저장소에서 새 버전을 확인하고, 설정에서 눌러 바꿈. 서명 확인, 되돌리기, 이전 버전 보관.
- 2026-12-26 1.2.1: 업데이트를 확인할 때 지금 커밋을 먼저 물어, 올린 버전이 바로 보이게 함.
- 2026-12-26 1.3.0: 수능에 통합사회(문제 유형 96개, 시뮬레이터 4개, 25문항 모의고사). 흥미에 전기와 반도체(노트 16개, 문제 유형 97개, 시뮬레이터 13개: 회로 실험대, 논리 회로 실험대, 8비트 컴퓨터 등). 대학 수학에 편미분방정식, 카오스와 프랙탈, 군론과 대칭(노트 3개, 문제 유형 33개, 시뮬레이터 11개). 모두 문제 유형 555개, 노트 44개, 시뮬레이터 80개.
- 2026-12-27 1.4.0: 흥미에 양자와 입자(노트 15개, 문제 유형 143개, 시뮬레이터 16개: 블로흐 구, 파인먼 도형 그리기, 무게 그림, 쿼크로 강입자 만들기, 거품 상자, 질량 봉우리 등). 검사 도구가 화살표 뒤에 빈칸이 빠진 식을 찾음. 분수가 위아래 줄에 이어져도 맞닿지 않게 줄 사이를 벌림. 모두 문제 유형 698개, 노트 59개, 시뮬레이터 96개.
- 2026-12-27 1.5.0: 흥미 공부를 개념 순서대로 배치함. 첫 화면이 배우는 순서(바탕 27개 단원, 갈래 둘에 16개씩)가 되고 과목별 보기는 그대로 둠. 목표 고르기, 단원마다 먼저 볼 단원과 쓰이는 곳, 다음 단원 단추, 이미 아는 단원 표시. 시뮬레이터 목록도 같은 순서. 뒤에 배울 말을 앞에서 쓰던 노트를 고치고 비어 있던 설명(축전기, 임피던스, 데시벨, 스핀의 두 상태, 이진수 등)을 채움. 검사 도구가 순서를 확인함.
- 2026-12-27 1.6.0: 영어 단어(1,713개, 하루 15개, 간격 복습, 뜻 쓰기, 시험지 PDF, 직접 넣기), 인강과 시간(강의 목록 붙여 넣기, 1.5배·2배로 들은 시간, 끝나는 날 계산, 날짜별 기록), 기록 백업(날짜별 자동 저장, 다른 폴더에도 저장, 되돌리기). Claude가 정리한 기록을 받는 '가져오기'. 모듈이 '오늘' 화면, 학습기록, 메뉴에 자기 것을 넣을 수 있게 함.
- 2026-12-27 1.7.0: 대학 물리에 전자기학 과목(전위와 경계 조건, 맥스웰 방정식, 전자기파와 편광, 퍼텐셜과 게이지)과 수소 원자와 오비탈, 전자 배치와 주기율표를 넣음. 노트 6개, 문제 유형 68개, 시뮬레이터 11개(에너지를 돌려 상태 찾기, 흔들리는 전자구름, 수소의 빛, 주기율표 채우기, 거울 속의 전하, 변위 전류, 전자기파, 편광판, 경계면, 전하 흔들기, 아로노프-봄 효과). 배우는 순서의 바탕이 33개 단원이 됨. 파인먼 도형과 표준모형 노트에 힘이 대칭에서 나오는 이야기를 더함. 모두 문제 유형 766개, 노트 65개, 시뮬레이터 107개.
