// data/professor-data.js
// 교수님이_공부하라고_하신_내용.txt 기반 이론, 39개 연산자 데이터, 객관식 문제 은행 및 동적 문제 생성기

window.PROFESSOR_DATA = {
  fileName: "교수님이_공부하라고_하신_내용.txt",
  rawNotes: [
    "문자열 비교 시 (연산자는 ==, != 밖에 없고, 여기서 내용 판단 불가능) → .equals() 사용",
    "연산자 공부: 산술, 증감, 비교, 논리, 비트 및 시프트, 대입, 삼항, 기타(구분자/키워드: (타입) 캐스팅, instanceof, 객체 멤버 접근 .)까지 총 39개",
    "2의 보수 공부 (예: -5 % 2 -> -1)",
    "몫과 나머지를 구해야 할 때: Math.floorMod(a, b) (및 Math.floorDiv(a, b))"
  ],

  // 39개 연산자 완벽 분류 (5 + 2 + 6 + 3 + 7 + 12 + 1 + 3 = 39개)
  operators39: [
    {
      category: "산술 연산자",
      count: 5,
      color: "#2563eb",
      desc: "기본 사칙연산과 나머지 연산. 정수 나눗셈(/)은 소수점을 버리고, 나머지(%)는 피제수(왼쪽)의 부호를 따릅니다.",
      items: [
        { symbol: "+", name: "덧셈 / 문자열 연결", precedence: 4, example: "3 + 4 → 7, \"a\" + 1 → \"a1\"", note: "피연산자 중 하나라도 String이면 문자열 연결" },
        { symbol: "-", name: "뺄셈", precedence: 4, example: "10 - 3 → 7", note: "단항 부호 반전(-x)으로도 쓰임" },
        { symbol: "*", name: "곱셈", precedence: 3, example: "4 * 5 → 20", note: "int * int 오버플로우 주의" },
        { symbol: "/", name: "나눗셈 (몫)", precedence: 3, example: "7 / 2 → 3, -5 / 2 → -2", note: "정수끼리 나누면 0 방향 절사(Truncation)" },
        { symbol: "%", name: "나머지 (모듈로)", precedence: 3, example: "-5 % 2 → -1, 5 % -2 → 1", note: "결과 부호는 항상 왼쪽(피제수) 부호와 동일!" }
      ]
    },
    {
      category: "증감 연산자",
      count: 2,
      color: "#7c3aed",
      desc: "변수의 값을 1 증가 또는 1 감소. 전위(++x)는 증감 후 사용, 후위(x++)는 사용 후 증감.",
      items: [
        { symbol: "++", name: "증가 연산자", precedence: 1, example: "int a=5; int b=a++; // b=5, a=6", note: "전위(++a): 먼저 +1 후 식에 대입 / 후위(a++): 대입 후 +1" },
        { symbol: "--", name: "감소 연산자", precedence: 1, example: "int a=5; int b=--a; // b=4, a=4", note: "리터럴(5++)에는 사용 불가, 변수에만 사용" }
      ]
    },
    {
      category: "비교(관계) 연산자",
      count: 6,
      color: "#059669",
      desc: "두 값의 크기나 동등함을 비교하여 boolean(true/false) 반환. 참조형(String 등)의 ==는 주소 비교!",
      items: [
        { symbol: "==", name: "같다", precedence: 7, example: "5 == 5 → true", note: "String은 주소 비교! 내용 비교는 .equals() 필수" },
        { symbol: "!=", name: "다르다", precedence: 7, example: "5 != 3 → true", note: "String 비교 시 !a.equals(b) 사용" },
        { symbol: ">", name: "크다", precedence: 6, example: "5 > 3 → true", note: "문자열에는 사용 불가" },
        { symbol: "<", name: "작다", precedence: 6, example: "3 < 5 → true", note: "0 <= x <= 100 불가! (0 <= x && x <= 100)" },
        { symbol: ">=", name: "크거나 같다", precedence: 6, example: "60 >= 60 → true", note: "순서 주의 (=> 는 문법 오류)" },
        { symbol: "<=", name: "작거나 같다", precedence: 6, example: "5 <= 5 → true", note: "순서 주의 (=< 는 문법 오류)" }
      ]
    },
    {
      category: "논리 연산자",
      count: 3,
      color: "#d97706",
      desc: "boolean 값을 결합하거나 부정. &&와 ||는 단락 평가(Short-circuit)를 수행합니다.",
      items: [
        { symbol: "&&", name: "논리 AND (그리고)", precedence: 11, example: "x >= 0 && x <= 100", note: "왼쪽이 false면 오른쪽은 평가하지 않음" },
        { symbol: "||", name: "논리 OR (또는)", precedence: 12, example: "score < 0 || score > 100", note: "왼쪽이 true면 오른쪽은 평가하지 않음" },
        { symbol: "!", name: "논리 NOT (부정)", precedence: 2, example: "!isStudent", note: "단항 연산자. true↔false 반전" }
      ]
    },
    {
      category: "비트 및 시프트 연산자",
      count: 7,
      color: "#db2777",
      desc: "정수의 이진수(2의 보수) 비트 단위로 연산. >>>는 부호 없는 오른쪽 시프트(Java 특징!).",
      items: [
        { symbol: "&", name: "비트 AND", precedence: 8, example: "5 & 3 → 1 (0101 & 0011 = 0001)", note: "둘 다 1일 때만 1" },
        { symbol: "|", name: "비트 OR", precedence: 10, example: "5 | 3 → 7 (0101 | 0011 = 0111)", note: "하나 이상 1이면 1" },
        { symbol: "^", name: "비트 XOR", precedence: 9, example: "5 ^ 3 → 6 (0101 ^ 0011 = 0110)", note: "서로 다를 때 1" },
        { symbol: "~", name: "비트 NOT (1의 보수)", precedence: 2, example: "~5 → -6 (~n == -(n+1))", note: "모든 비트 반전. 2의 보수에서 ~n + 1 == -n" },
        { symbol: "<<", name: "왼쪽 시프트", precedence: 5, example: "3 << 2 → 12 (3 × 2²)", note: "오른쪽 빈 비트는 0으로 채움" },
        { symbol: ">>", name: "부호 있는 오른쪽 시프트", precedence: 5, example: "-8 >> 1 → -4", note: "왼쪽 빈 비트를 부호 비트(음수면 1, 양수면 0)로 채움" },
        { symbol: ">>>", name: "부호 없는 오른쪽 시프트", precedence: 5, example: "-1 >>> 24 → 255", note: "부호와 무관하게 왼쪽 빈 비트를 무조건 0으로 채움" }
      ]
    },
    {
      category: "대입(복합 대입) 연산자",
      count: 12,
      color: "#0891b2",
      desc: "오른쪽 식의 결과를 왼쪽 변수에 저장. 우선순위가 가장 낮고 오른쪽→왼쪽 결합. 복합 대입은 자동 형변환 포함!",
      items: [
        { symbol: "=", name: "단순 대입", precedence: 14, example: "int a = 10;", note: "비교 연산자(==)와 혼동 주의" },
        { symbol: "+=", name: "덧셈 후 대입", precedence: 14, example: "sum += i;", note: "short s=1; s+=2; 는 자동 캐스팅되어 컴파일 OK" },
        { symbol: "-=", name: "뺄셈 후 대입", precedence: 14, example: "x -= 3;", note: "x = (type)(x - 3)" },
        { symbol: "*=", name: "곱셈 후 대입", precedence: 14, example: "x *= 2;", note: "누적 곱셈에 활용" },
        { symbol: "/=", name: "나눗셈 후 대입", precedence: 14, example: "n /= 10;", note: "자릿수 합 구할 때 n /= 10 핵심!" },
        { symbol: "%=", name: "나머지 후 대입", precedence: 14, example: "x %= 5;", note: "x = x % 5" },
        { symbol: "&=", name: "비트 AND 후 대입", precedence: 14, example: "mask &= 0xFF;", note: "특정 비트 마스킹" },
        { symbol: "|=", name: "비트 OR 후 대입", precedence: 14, example: "flags |= 0x01;", note: "특정 비트 켜기" },
        { symbol: "^=", name: "비트 XOR 후 대입", precedence: 14, example: "flags ^= 0x01;", note: "특정 비트 토글" },
        { symbol: "<<=", name: "왼쪽 시프트 후 대입", precedence: 14, example: "x <<= 1;", note: "2배 후 대입" },
        { symbol: ">>=", name: "부호 오른쪽 시프트 대입", precedence: 14, example: "x >>= 1;", note: "부호 유지 1/2 후 대입" },
        { symbol: ">>>=", name: "부호 없는 오른쪽 시프트 대입", precedence: 14, example: "x >>>= 1;", note: "0 채움 시프트 후 대입" }
      ]
    },
    {
      category: "삼항(조건) 연산자",
      count: 1,
      color: "#4f46e5",
      desc: "유일하게 피연산자가 3개인 연산자. 간단한 if-else를 한 줄 식으로 표현할 때 사용.",
      items: [
        { symbol: "? :", name: "삼항 조건 연산자", precedence: 13, example: "String res = (score >= 60) ? \"합격\" : \"불합격\";", note: "조건식 ? 참일때값 : 거짓일때값" }
      ]
    },
    {
      category: "기타 (구분자 / 키워드 분류)",
      count: 3,
      color: "#475569",
      desc: "교수님 강조! JLS에서 구분자/키워드로 분류되지만 연산자처럼 동작하는 3가지까지 합쳐 총 39개.",
      items: [
        { symbol: "(타입)", name: "명시적 형변환 (캐스팅)", precedence: 2, example: "int x = (int) 68.9; // 68", note: "큰 자료형→작은 자료형 변환 시 필수 (소수점 절사)" },
        { symbol: "instanceof", name: "객체 타입 검사 키워드", precedence: 6, example: "obj instanceof String → true/false", note: "참조 변수가 해당 타입(또는 하위 타입) 인스턴스인지 확인" },
        { symbol: ".", name: "객체 멤버 접근 구분자", precedence: 1, example: "str.equals(\"A\"), Math.sqrt(x)", note: "가장 높은 우선순위. 객체의 필드/메서드에 접근" }
      ]
    }
  ],

  // 이론 섹션 카드
  theorySections: [
    {
      id: "str-equals",
      badge: "핵심 1",
      title: "문자열 비교: == vs .equals()",
      summary: "String은 참조형(Reference Type)이므로 ==, != 연산자는 문자열 내용이 아니라 메모리 주소(참조값)를 비교합니다.",
      points: [
        "Java에서 문자열에 사용할 수 있는 비교 연산자는 <code>==</code>, <code>!=</code> 뿐이며 (<code>&lt;</code>, <code>&gt;</code> 불가), 이마저도 <b>내용 비교가 불가능</b>합니다.",
        "문자열 리터럴 <code>\"abc\" == \"abc\"</code>는 String Constant Pool 재사용 때문에 우연히 <code>true</code>가 나오지만, <code>new String(\"abc\")</code>나 <code>Scanner.next()</code>로 입력받은 문자열은 새 객체가 생성되어 <code>==</code> 결과가 <code>false</code>가 됩니다.",
        "따라서 문자열 내용 비교는 반드시 <code>a.equals(b)</code>를 사용해야 합니다.",
        "<b>NullPointerException 방지 팁:</b> 상수 문자열을 앞에 두는 <code>\"yes\".equals(input)</code> 패턴이 안전합니다."
      ],
      code: `String s1 = "Java";
String s2 = "Java";
String s3 = new String("Java");

System.out.println(s1 == s2);      // true  (같은 String Pool 주소)
System.out.println(s1 == s3);      // false (서로 다른 힙 객체 주소!)
System.out.println(s1.equals(s3)); // true  (문자열 내용 비교 -> 정답!)

// Scanner 입력 시
// String op = sc.next();
// if (op == "+")        <-- 틀림! 항상 false 가능성
// if (op.equals("+"))   <-- 정답!`
    },
    {
      id: "twos-complement",
      badge: "핵심 2",
      title: "2의 보수 (Two's Complement) & 음수 표현",
      summary: "컴퓨터(Java의 byte, short, int, long)가 음수를 이진수로 표현하는 표준 방식입니다.",
      points: [
        "<b>2의 보수 구하는 법:</b> ① 양수를 이진수로 변환 → ② 모든 비트를 반전(<b>1의 보수</b>, <code>~n</code>) → ③ <b>+1</b> 더하기",
        "<b>최상위 비트(MSB)</b>가 <code>0</code>이면 양수(또는 0), <code>1</code>이면 음수입니다.",
        "<b>공식 암기:</b> <code>-n == ~n + 1</code>, 그리고 <code>~n == -(n + 1)</code> (예: <code>~5 == -6</code>, <code>~(-1) == 0</code>)",
        "<b>8비트(byte) 범위:</b> <code>-128 (1000 0000)</code> ~ <code>+127 (0111 1111)</code>. <code>0</code>이 하나뿐이라 음수가 하나 더 많습니다!",
        "<b>오버플로우:</b> <code>(byte)(127 + 1)</code> → <code>0111 1111 + 1 = 1000 0000</code> → <code>-128</code>"
      ],
      code: `// 예: 8비트에서 -5 구하기
// 1단계: +5  = 0000 0101
// 2단계: 반전 = 1111 1010  (1의 보수 = ~5 = -6)
// 3단계: +1  = 1111 1011  (2의 보수 = -5)

// 검증: +5 + (-5)
//   0000 0101
// + 1111 1011
// = (1)0000 0000 -> 자리올림 버림 -> 0!

int n = 5;
System.out.println(~n);     // -6
System.out.println(~n + 1); // -5`
    },
    {
      id: "mod-floormod",
      badge: "핵심 3",
      title: "음수 나머지(%) vs Math.floorMod(a, b)",
      summary: "Java의 % 연산자는 수학적 나머지(항상 0 이상)가 아니라 피제수(왼쪽)의 부호를 따릅니다.",
      points: [
        "<b>Java <code>/</code> 와 <code>%</code> 규칙 (0 방향 절사):</b> <code>a == (a / b) * b + (a % b)</code>",
        "예시: <code>-5 / 2 = -2</code> (0쪽으로 버림) → <code>-5 % 2 = -5 - (-2 * 2) = -1</code>!",
        "<b>함정!</b> 홀수 판별 시 <code>n % 2 == 1</code>로 쓰면 음수 홀수(<code>-5 % 2 == -1</code>)에서 <b>실패</b>합니다! 반드시 <code>n % 2 != 0</code> 또는 <code>n % 2 == 0</code>으로 판별해야 합니다.",
        "<b><code>Math.floorMod(a, b)</code>:</b> 몫을 음의 무한대 방향(내림, <code>Math.floorDiv</code>)으로 구해, 나머지의 부호가 <b>나누는 수(b)의 부호</b>를 따릅니다.",
        "예시: <code>Math.floorDiv(-5, 2) = -3</code> → <code>Math.floorMod(-5, 2) = -5 - (-3 * 2) = +1</code>! (시계, 요일, 순환 배열 인덱스 계산에 필수)"
      ],
      code: `// % 연산자 (왼쪽 피연산자 부호 유지)
System.out.println(-5 / 2);  // -2
System.out.println(-5 % 2);  // -1  <-- 교수님 강조 예시!
System.out.println(5 % -2);  //  1
System.out.println(-5 % -2); // -1

// Math.floorDiv / Math.floorMod (오른쪽 나누는 수 부호 유지)
System.out.println(Math.floorDiv(-5, 2)); // -3
System.out.println(Math.floorMod(-5, 2)); //  1  (양수 2로 나눴으므로 0 <= r < 2)
System.out.println(Math.floorMod(5, -2)); // -1
System.out.println(Math.floorMod(-5, -2));// -1`
    },
    {
      id: "operators-39-summary",
      badge: "핵심 4",
      title: "Java 연산자 총 39개 분류 & 우선순위 암기법",
      summary: "산술(5) + 증감(2) + 비교(6) + 논리(3) + 비트/시프트(7) + 대입(12) + 삼항(1) + 기타(3) = 39개",
      points: [
        "<b>개수 암기 공식:</b> <code>5 + 2 + 6 + 3 + 7 + 12 + 1 + 3 = 39</code>",
        "<b>우선순위 큰 흐름:</b> <code>.</code> / <code>++ --</code>(단항) → <code>* / %</code> → <code>+ -</code> → 시프트(<code>&lt;&lt; &gt;&gt; &gt;&gt;&gt;</code>) → 비교(<code>&lt; &gt; instanceof</code>) → 동등(<code>== !=</code>) → 비트(<code>&amp;</code> → <code>^</code> → <code>|</code>) → 논리(<code>&amp;&amp;</code> → <code>||</code>) → 삼항(<code>?:</code>) → 대입(<code>= += ...</code>)",
        "<b>단락 평가(Short-circuit):</b> <code>false &amp;&amp; (++x &gt; 0)</code> 에서 오른쪽 <code>++x</code>는 아예 실행되지 않습니다!",
        "<b>기타 3개 꼭 기억:</b> <code>(타입)</code> 명시적 캐스팅, <code>instanceof</code> 타입 검사, <code>.</code> 객체 멤버 접근"
      ],
      code: `// 단락 평가(Short-circuit) 주의 예시
int x = 10;
boolean result = (x > 20) && (++x > 10);
// 왼쪽 (x > 20)이 false이므로 ++x는 실행 안 됨!
System.out.println(x); // 10 (11이 아님!)

// 캐스팅과 우선순위
double avg = (double) 253 / 3;  // 84.333... (253을 먼저 double로 변환)
double bad = (double) (253 / 3);// 84.0      (정수 나눗셈 84 후 double 변환)`
    }
  ],

  // 정적 객관식 문제 은행 (교수님 강조 내용 집중 32문제)
  staticQuizzes: [
    {
      id: "p1",
      topic: "문자열 비교",
      question: "다음 Java 코드의 실행 결과로 올바른 것은?",
      code: `String a = new String("hello");\nString b = new String("hello");\nSystem.out.println((a == b) + ", " + a.equals(b));`,
      options: ["true, true", "false, true", "true, false", "false, false"],
      answer: 1,
      explanation: "new String()은 매번 힙 메모리에 새 객체를 생성하므로 참조 주소 비교인 ==는 false, 내용 비교인 .equals()는 true를 반환합니다."
    },
    {
      id: "p2",
      topic: "문자열 비교",
      question: "Java에서 문자열(String)에 직접 사용할 수 있는 비교 연산자만 바르게 짝지은 것은?",
      options: ["==, !=, <, >", "==, !=", "equals, !=, >=", "모든 비교 연산자(6개) 사용 가능"],
      answer: 1,
      explanation: "문자열(참조형)에는 ==, != 만 문법적으로 사용할 수 있으며(<, > 등은 컴파일 오류), 이마저도 주소 비교이므로 내용 비교는 .equals()를 써야 합니다."
    },
    {
      id: "p3",
      topic: "문자열 비교",
      question: "Scanner로 입력받은 문자열 op가 \"+\"와 같은지 비교할 때, NullPointerException까지 안전하게 방지하는 가장 좋은 코드는?",
      options: ["op == \"+\"", "op != \"+\"", "\"+\".equals(op)", "op.compareTo(\"+\")"],
      answer: 2,
      explanation: "리터럴 \"+\"를 앞에 두고 \"+\".equals(op)로 호출하면 op가 null이더라도 NullPointerException 없이 안전하게 false를 반환합니다."
    },
    {
      id: "p4",
      topic: "문자열 비교",
      question: "다음 중 컴파일 에러가 발생하는 코드는?",
      options: [
        "\"abc\" == \"def\"",
        "\"abc\" != \"def\"",
        "\"abc\" < \"def\"",
        "\"abc\".equals(\"def\")"
      ],
      answer: 2,
      explanation: "대소 비교 연산자(<, >, <=, >=)는 숫자형(기본형)에만 사용할 수 있으며 String에는 사용할 수 없습니다. 사전순 비교는 compareTo()를 씁니다."
    },
    {
      id: "p5",
      topic: "문자열 비교",
      question: "다음 코드의 출력 결과는?",
      code: `String s1 = "Java";\nString s2 = "Ja" + "va";\nString s3 = new String("Java");\nSystem.out.println((s1 == s2) + " " + (s1 == s3));`,
      options: ["true true", "true false", "false true", "false false"],
      answer: 1,
      explanation: "\"Ja\" + \"va\"는 컴파일 타임 상수 폴딩으로 \"Java\" 리터럴과 같은 String Pool 주소를 참조하므로 s1 == s2는 true, new String은 새 객체이므로 s1 == s3는 false입니다."
    },
    {
      id: "p6",
      topic: "연산자 39개",
      question: "교수님 정리 기준 Java의 연산자 총 39개에 포함되는 '기타(구분자/키워드)' 3가지가 모두 바르게 나열된 것은?",
      options: [
        "(타입), instanceof, . (객체 멤버 접근)",
        "new, this, super",
        "?:, instanceof, ::",
        "(타입), new, []"
      ],
      answer: 0,
      explanation: "명시적 형변환 (타입), 타입 검사 instanceof, 객체 멤버 접근 . 의 3가지가 기타 분류에 포함되어 총 39개입니다."
    },
    {
      id: "p7",
      topic: "연산자 39개",
      question: "Java의 대입(복합 대입 포함) 연산자는 총 몇 개인가?",
      options: ["6개", "9개", "11개", "12개"],
      answer: 3,
      explanation: "=, +=, -=, *=, /=, %=, &=, |=, ^=, <<=, >>=, >>>= 로 총 12개입니다."
    },
    {
      id: "p8",
      topic: "연산자 39개",
      question: "Java의 비트 및 시프트 연산자(총 7개)에 속하지 않는 것은?",
      options: ["~", "^", ">>>", "!"],
      answer: 3,
      explanation: "!는 논리 NOT 연산자(논리 연산자 3개 중 하나)입니다. 비트 및 시프트 7개는 &, |, ^, ~, <<, >>, >>> 입니다."
    },
    {
      id: "p9",
      topic: "연산자 39개",
      question: "다음 중 연산자 우선순위가 가장 높은 것은?",
      options: ["==", "&&", ".", "+="],
      answer: 2,
      explanation: "객체 멤버 접근(.)은 최우선 순위(1순위)이며, ==, &&, += 순으로 우선순위가 낮아집니다."
    },
    {
      id: "p10",
      topic: "연산자 39개",
      question: "다음 코드의 실행 결과로 x와 y의 값은?",
      code: `int x = 5;\nint y = x++ + ++x;\nSystem.out.println(x + ", " + y);`,
      options: ["7, 11", "7, 12", "6, 11", "7, 10"],
      answer: 1,
      explanation: "왼쪽 x++는 5를 평가한 뒤 x를 6으로 증가시킵니다. 이어서 ++x는 x를 7로 증가시킨 뒤 7을 평가합니다. 따라서 y = 5 + 7 = 12, 최종 x = 7입니다."
    },
    {
      id: "p11",
      topic: "연산자 39개",
      question: "다음 코드에서 출력되는 x의 값은? (단락 평가 주의)",
      code: `int x = 10;\nboolean b = (x == 10) || (++x > 10);\nSystem.out.println(x);`,
      options: ["10", "11", "12", "컴파일 에러"],
      answer: 0,
      explanation: "|| 연산자는 왼쪽(x == 10)이 이미 true이면 오른쪽(++x > 10)을 평가하지 않는 단락 평가(Short-circuit)를 수행하므로 x는 그대로 10입니다."
    },
    {
      id: "p12",
      topic: "연산자 39개",
      question: "논리 연산자 && 와 || 중 우선순위가 더 높은 것은? 그리고 다음 식의 결과는?",
      code: `true || false && false`,
      options: [
        "||가 높음, 결과 false",
        "&&가 높음, 결과 true",
        "우선순위 동일(왼쪽부터), 결과 false",
        "&&가 높음, 결과 false"
      ],
      answer: 1,
      explanation: "&&가 ||보다 우선순위가 높습니다. 따라서 true || (false && false) → true || false → true가 됩니다."
    },
    {
      id: "p13",
      topic: "연산자 39개",
      question: "다음 중 컴파일 에러가 발생하지 않고 정상 컴파일되는 코드는?",
      options: [
        "byte a = 10; a = a + 5;",
        "byte a = 10; a += 5;",
        "int a = 5; int b = 5++;",
        "int x = 50; boolean ok = (0 <= x <= 100);"
      ],
      answer: 1,
      explanation: "복합 대입 연산자(+=)는 내부적으로 명시적 형변환을 포함(a = (byte)(a + 5))하므로 정상 컴파일됩니다. a + 5는 int가 되어 byte에 그냥 대입할 수 없고, 5++는 리터럴 증감 불가, 0 <= x <= 100은 문법 오류입니다."
    },
    {
      id: "p14",
      topic: "연산자 39개",
      question: "다음 중 결합 방향(Associativity)이 오른쪽에서 왼쪽(Right-to-Left)인 연산자는?",
      options: ["산술 연산자 (+, -)", "비교 연산자 (<, >)", "대입 연산자 (=, +=)", "비트 AND (&)"],
      answer: 2,
      explanation: "대입 연산자(a = b = 10)와 삼항 연산자, 단항 연산자는 오른쪽에서 왼쪽으로 결합합니다."
    },
    {
      id: "p15",
      topic: "연산자 39개",
      question: "다음 코드의 출력 결과는?",
      code: `System.out.println(1 + 2 + "3" + 4 + 5);`,
      options: ["12345", "3345", "339", "15"],
      answer: 1,
      explanation: "+는 왼쪽에서 오른쪽으로 결합합니다. (1 + 2) → 3, 3 + \"3\" → \"33\", \"33\" + 4 → \"334\", \"334\" + 5 → \"3345\"."
    },
    {
      id: "p16",
      topic: "연산자 39개",
      question: "Java에서 >>> 연산자의 역할로 올바른 것은?",
      options: [
        "왼쪽 빈 비트를 부호 비트로 채우며 오른쪽 시프트",
        "부호와 상관없이 왼쪽 빈 비트를 무조건 0으로 채우며 오른쪽 시프트",
        "3비트씩 오른쪽으로 이동하는 산술 시프트",
        "삼항 연산자의 축약형"
      ],
      answer: 1,
      explanation: ">>>는 부호 없는 오른쪽 시프트(Unsigned Right Shift)로, 음수라도 왼쪽 빈 비트를 무조건 0으로 채웁니다."
    },
    {
      id: "p17",
      topic: "연산자 39개",
      question: "다음 코드의 출력 결과는?",
      code: `Object obj = "Hello";\nSystem.out.println(obj instanceof String);\nSystem.out.println(obj instanceof Integer);`,
      options: ["true / true", "true / false", "false / true", "컴파일 에러"],
      answer: 1,
      explanation: "instanceof는 실제 참조하는 객체가 해당 타입의 인스턴스인지 검사합니다. obj는 String 인스턴스를 참조하므로 첫 줄은 true, 둘째 줄은 false입니다."
    },
    {
      id: "p18",
      topic: "연산자 39개",
      question: "다음 삼항 연산자 코드의 결과는?",
      code: `int score = 75;\nString grade = (score >= 90) ? "A" : (score >= 80) ? "B" : (score >= 70) ? "C" : "D";\nSystem.out.println(grade);`,
      options: ["A", "B", "C", "D"],
      answer: 2,
      explanation: "75는 90 이상(거짓), 80 이상(거짓), 70 이상(참)이므로 \"C\"가 반환됩니다."
    },
    {
      id: "p19",
      topic: "2의 보수",
      question: "8비트 2의 보수 표현에서 십진수 -5를 이진수로 바르게 나타낸 것은?",
      options: ["1000 0101", "1111 1010", "1111 1011", "0000 0101"],
      answer: 2,
      explanation: "+5 = 0000 0101 → 1의 보수(반전) = 1111 1010 → +1 = 1111 1011 입니다."
    },
    {
      id: "p20",
      topic: "2의 보수",
      question: "Java에서 비트 NOT 연산자 ~ 를 적용한 ~7 의 값은?",
      options: ["-7", "-8", "8", "-6"],
      answer: 1,
      explanation: "2의 보수 체계에서 ~n = -(n + 1) 입니다. 따라서 ~7 = -(7 + 1) = -8입니다."
    },
    {
      id: "p21",
      topic: "2의 보수",
      question: "8비트 2의 보수 이진수 1111 1111 은 십진수로 얼마인가?",
      options: ["-127", "-128", "-1", "255"],
      answer: 2,
      explanation: "1111 1111에 1을 더하면 (1)0000 0000 = 0이 되므로, 모든 비트가 1인 수는 항상 -1입니다."
    },
    {
      id: "p22",
      topic: "2의 보수",
      question: "8비트 부호 있는 정수(byte)로 표현할 수 있는 값의 범위는?",
      options: ["-127 ~ 127", "-128 ~ 127", "-128 ~ 128", "0 ~ 255"],
      answer: 1,
      explanation: "2의 보수는 +0과 -0의 중복이 없어 1000 0000을 -128로 사용합니다. 따라서 -2⁷(-128) ~ 2⁷-1(127)입니다."
    },
    {
      id: "p23",
      topic: "2의 보수",
      question: "다음 Java 코드의 출력 결과는?",
      code: `byte b = 127;\nb++;\nSystem.out.println(b);`,
      options: ["128", "-128", "-127", "0"],
      answer: 1,
      explanation: "127(0111 1111)에 1을 더하면 1000 0000이 되며, 2의 보수 오버플로우로 인해 -128이 됩니다."
    },
    {
      id: "p24",
      topic: "2의 보수",
      question: "8비트 2의 보수 이진수 1111 0100 은 십진수로 얼마인가?",
      options: ["-11", "-12", "-13", "-20"],
      answer: 1,
      explanation: "음수이므로 다시 2의 보수를 취합니다: 반전(0000 1011 = 11) + 1 = 0000 1100 = 12. 따라서 원래 수는 -12입니다."
    },
    {
      id: "p25",
      topic: "2의 보수",
      question: "Java에서 -8 >> 1 의 결과로 올바른 것은?",
      options: ["-4", "4", "-16", "2147483644"],
      answer: 0,
      explanation: ">>는 부호 비트를 유지하는 산술 오른쪽 시프트이므로 -8 / 2 = -4가 됩니다."
    },
    {
      id: "p26",
      topic: "나머지 & floorMod",
      question: "Java에서 -5 % 2 의 결과는? (교수님 노트 직접 출제!)",
      options: ["1", "-1", "-2", "2"],
      answer: 1,
      explanation: "Java의 % 연산자는 왼쪽 피연산자(피제수)의 부호를 따릅니다. -5 = (-2) * 2 + (-1) 이므로 결과는 -1입니다."
    },
    {
      id: "p27",
      topic: "나머지 & floorMod",
      question: "Java에서 Math.floorMod(-5, 2) 의 결과는?",
      options: ["-1", "1", "-3", "0"],
      answer: 1,
      explanation: "Math.floorDiv(-5, 2) = -3 이므로, Math.floorMod(-5, 2) = -5 - (-3 * 2) = 1 입니다. 나누는 수(2)가 양수이므로 결과도 0 <= r < 2 범위의 양수입니다."
    },
    {
      id: "p28",
      topic: "나머지 & floorMod",
      question: "Java에서 5 % -2 와 Math.floorMod(5, -2) 의 결과를 순서대로 바르게 나열한 것은?",
      options: ["1, -1", "-1, 1", "1, 1", "-1, -1"],
      answer: 0,
      explanation: "5 % -2는 왼쪽(5) 부호를 따라 +1입니다. Math.floorMod(5, -2)는 Math.floorDiv(5, -2) = -3이므로 5 - (-3 * -2) = 5 - 6 = -1(오른쪽 -2의 부호)입니다."
    },
    {
      id: "p29",
      topic: "나머지 & floorMod",
      question: "정수 n(음수 포함)이 홀수인지 정확하게 판별하는 조건식으로 올바른 것은?",
      options: [
        "n % 2 == 1",
        "n % 2 != 0",
        "n / 2 == 1",
        "n % 2 > 0"
      ],
      answer: 1,
      explanation: "n이 음수 홀수(예: -5)일 때 n % 2는 -1이므로 n % 2 == 1은 false가 됩니다! 음수까지 정확히 판별하려면 n % 2 != 0 (또는 Math.floorMod(n, 2) == 1)을 사용해야 합니다."
    },
    {
      id: "p30",
      topic: "나머지 & floorMod",
      question: "현재 시각이 2시일 때, 5시간 전의 시각을 0~11시 범위로 구하려고 한다. (2 - 5)를 12로 나눈 나머지로 올바른 식은?",
      options: [
        "(2 - 5) % 12  →  9",
        "Math.floorMod(2 - 5, 12)  →  9",
        "(2 - 5) / 12  →  9",
        "Math.floorDiv(2 - 5, 12)  →  9"
      ],
      answer: 1,
      explanation: "(2 - 5) % 12는 -3이 나오지만, Math.floorMod(-3, 12)는 9를 반환합니다. 시계·요일·순환 배열에서 음수 인덱스를 다룰 때 Math.floorMod가 핵심입니다."
    },
    {
      id: "p31",
      topic: "나머지 & floorMod",
      question: "다음 중 -7 / 3 과 Math.floorDiv(-7, 3) 의 결과로 올바른 것은?",
      options: ["-2 와 -3", "-3 와 -2", "-2 와 -2", "-3 와 -3"],
      answer: 0,
      explanation: "-7 / 3은 0 방향 절사(-2.333... → -2)이고, Math.floorDiv(-7, 3)은 음의 무한대 방향 내림(-2.333... → -3)입니다."
    },
    {
      id: "p32",
      topic: "연산자 39개",
      question: "다음 코드의 실행 결과는?",
      code: `int a = 12; // 1100\nint b = 10; // 1010\nSystem.out.println((a & b) + ", " + (a | b) + ", " + (a ^ b));`,
      options: ["8, 14, 6", "14, 8, 6", "8, 14, 4", "10, 12, 6"],
      answer: 0,
      explanation: "1100 & 1010 = 1000(8), 1100 | 1010 = 1110(14), 1100 ^ 1010 = 0110(6)입니다."
    }
  ],

  // 무한 동적 문제 생성기 (계속 새로 풀 수 있게!)
  generateDynamicQuiz: function () {
    const types = ["mod", "floorMod", "twosComp", "bitNot", "shift", "incDec", "opCount"];
    const type = types[Math.floor(Math.random() * types.length)];
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const shuffleWithAnswer = (correct, distractors) => {
      const unique = [correct];
      for (const d of distractors) {
        if (!unique.includes(d)) unique.push(d);
      }
      while (unique.length < 4) {
        const extra = String(Number(correct) + rand(-5, 5));
        if (!unique.includes(extra)) unique.push(extra);
      }
      const picked = unique.slice(0, 4);
      for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
      return { options: picked, answer: picked.indexOf(correct) };
    };

    if (type === "mod") {
      const a = -rand(3, 29);
      const b = (Math.random() < 0.7 ? 1 : -1) * rand(2, 9);
      const ans = a % b; // JS % matches Java % (truncated division)
      const q = Math.trunc(a / b);
      const fMod = ((a % b) + Math.abs(b)) % Math.abs(b);
      const correct = String(ans);
      const { options, answer } = shuffleWithAnswer(correct, [
        String(fMod),
        String(-ans),
        String(ans + b),
        String(q)
      ]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 음수 %",
        question: `Java에서 (${a}) % (${b}) 의 계산 결과로 올바른 것은?`,
        code: `System.out.println(${a} % ${b});`,
        options,
        answer,
        explanation: `Java의 /는 0 방향 절사이므로 ${a} / ${b} = ${q}. 따라서 ${a} % ${b} = ${a} - (${q} × ${b}) = ${ans} 입니다. (피제수 ${a}의 부호를 따름)`
      };
    }

    if (type === "floorMod") {
      const a = -rand(3, 29);
      const b = rand(2, 9);
      const fDiv = Math.floor(a / b);
      const fMod = a - fDiv * b;
      const javaMod = a % b;
      const correct = String(fMod);
      const { options, answer } = shuffleWithAnswer(correct, [
        String(javaMod),
        String(-fMod),
        String(fDiv),
        String(b - fMod)
      ]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · Math.floorMod",
        question: `Java에서 Math.floorMod(${a}, ${b}) 의 반환값으로 올바른 것은?`,
        code: `System.out.println(Math.floorMod(${a}, ${b}));`,
        options,
        answer,
        explanation: `Math.floorDiv(${a}, ${b}) = ${fDiv} (내림)이므로, Math.floorMod(${a}, ${b}) = ${a} - (${fDiv} × ${b}) = ${fMod} 입니다. (참고: ${a} % ${b} = ${javaMod})`
      };
    }

    if (type === "twosComp") {
      const n = rand(2, 30);
      const toBin8 = (num) => {
        const s = ((num >>> 0) & 0xFF).toString(2).padStart(8, "0");
        return s.slice(0, 4) + " " + s.slice(4);
      };
      const correct = toBin8(-n);
      const onesComp = toBin8(~n);
      const signMag = "1" + toBin8(n).slice(1);
      const wrongPlus = toBin8(-(n - 1));
      const { options, answer } = shuffleWithAnswer(correct, [onesComp, signMag, wrongPlus, toBin8(n)]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 2의 보수",
        question: `8비트 2의 보수 표현으로 십진수 -${n} 을 바르게 나타낸 것은?`,
        options,
        answer,
        explanation: `+${n} = ${toBin8(n)} → 1의 보수(비트 반전) = ${onesComp} → +1 더하면 2의 보수 = ${correct} 입니다.`
      };
    }

    if (type === "bitNot") {
      const n = (Math.random() < 0.6 ? 1 : -1) * rand(1, 25);
      const ans = ~n;
      const correct = String(ans);
      const { options, answer } = shuffleWithAnswer(correct, [
        String(-n),
        String(-n + 1),
        String(n - 1),
        String(ans - 1)
      ]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 비트 NOT(~)",
        question: `Java에서 ~(${n}) 의 결과는?`,
        code: `int n = ${n};\nSystem.out.println(~n);`,
        options,
        answer,
        explanation: `2의 보수에서 ~n = -(n + 1) 공식이 성립합니다. ~(${n}) = -(${n} + 1) = ${ans} 입니다.`
      };
    }

    if (type === "shift") {
      const isLeft = Math.random() < 0.5;
      const base = isLeft ? rand(2, 15) : rand(8, 64);
      const k = rand(1, 3);
      const ans = isLeft ? (base << k) : (base >> k);
      const op = isLeft ? "<<" : ">>";
      const correct = String(ans);
      const { options, answer } = shuffleWithAnswer(correct, [
        String(isLeft ? base * k : Math.floor(base / k)),
        String(isLeft ? base << (k + 1) : base >> (k + 1)),
        String(ans + 1),
        String(ans * 2)
      ]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 시프트 연산",
        question: `Java에서 ${base} ${op} ${k} 의 결과는?`,
        code: `System.out.println(${base} ${op} ${k});`,
        options,
        answer,
        explanation: isLeft
          ? `${base} << ${k} 는 ${base} × 2^${k} = ${base} × ${1 << k} = ${ans} 입니다.`
          : `${base} >> ${k} 는 ${base} ÷ 2^${k} (정수 몫) = ${base} ÷ ${1 << k} = ${ans} 입니다.`
      };
    }

    if (type === "incDec") {
      const init = rand(3, 10);
      const pre = Math.random() < 0.5;
      const aVal = pre ? init + 1 : init;
      const finalX = init + 1;
      const expr = pre ? "++x" : "x++";
      const correct = `x=${finalX}, y=${aVal}`;
      const { options, answer } = shuffleWithAnswer(correct, [
        `x=${finalX}, y=${pre ? init : init + 1}`,
        `x=${init}, y=${aVal}`,
        `x=${init + 2}, y=${aVal}`
      ]);
      return {
        id: "dyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 증감 연산자",
        question: `다음 코드 실행 후 x와 y의 값은?`,
        code: `int x = ${init};\nint y = ${expr};`,
        options,
        answer,
        explanation: pre
          ? `전위 증가(++x)는 x를 먼저 ${finalX}로 증가시킨 뒤 y에 대입하므로 x=${finalX}, y=${aVal}입니다.`
          : `후위 증가(x++)는 현재 x값(${init})을 먼저 y에 대입한 뒤 x를 ${finalX}로 증가시키므로 x=${finalX}, y=${aVal}입니다.`
      };
    }

    // opCount
    const cats = this.operators39;
    const picked = cats[rand(0, cats.length - 1)];
    const correct = `${picked.count}개`;
    const { options, answer } = shuffleWithAnswer(correct, [
      `${picked.count + 1}개`,
      `${Math.max(1, picked.count - 1)}개`,
      `${picked.count + 2}개`,
      `${picked.count + 3}개`
    ]);
    return {
      id: "dyn-" + Date.now() + Math.random(),
      topic: "동적 생성 · 연산자 39개",
      question: `Java 연산자 39개 분류 중 '${picked.category}'에 속하는 연산자는 총 몇 개인가?`,
      options,
      answer,
      explanation: `${picked.category}는 ${picked.items.map(i => i.symbol).join(", ")} 로 총 ${picked.count}개입니다.`
    };
  }
};
