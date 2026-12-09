// data/loops-data.js
// 반복문 & 별찍기 심화 학습 데이터 (이론, 7종 패턴 시뮬레이터 엔진, 객관식 퀴즈 + 동적 생성기)

window.LOOPS_DATA = {
  theorySections: [
    {
      id: "loop-types",
      badge: "반복문 1",
      title: "for vs while vs do-while 선택 공식",
      summary: "시험 문제 조건을 읽으면 어떤 반복문을 써야 할지 바로 결정됩니다.",
      points: [
        "<b><code>for</code>:</b> 반복 횟수가 명확할 때 (1부터 N까지, N부터 1까지 카운트다운, 구구단, 별찍기 행/열)",
        "<b><code>while</code>:</b> 조건이 참인 동안 반복 (자릿수 합 <code>while (n > 0)</code>, 음수 나오면 멈추는 <code>while (true)</code> + <code>break</code>)",
        "<b><code>do ~ while</code>:</b> <b>최소 1번은 반드시 실행</b> 후 조건 검사 (0~100 유효한 점수 재입력 <code>ScoreRetry</code>! 끝에 세미콜론 <code>;</code> 필수!)",
        "<b><code>break</code> vs <code>continue</code>:</b> <code>break</code>는 반복문 즉시 탈출, <code>continue</code>는 현재 회차 나머지 코드를 건너뛰고 다음 반복(증감식)으로 이동!"
      ],
      code: `// 1) do-while: 잘못된 점수면 다시 입력 (끝에 ; 필수!)
int score;
do {
    score = sc.nextInt();
} while (score < 0 || score > 100);

// 2) while(true) + break: 음수면 누적 전에 탈출!
while (true) {
    int x = sc.nextInt();
    if (x < 0) break; // 누적보다 먼저 검사!
    count++;
    sum += x;
}

// 3) 자릿수 합 패턴 (DigitSum)
while (n > 0) {
    sum += n % 10; // 마지막 자리 추출
    n /= 10;       // 마지막 자리 제거
}`
    },
    {
      id: "star-golden-rule",
      badge: "별찍기 핵심 공식",
      title: "별찍기 3단계 공식: 표만 그리면 무조건 풀린다!",
      summary: "외우지 말고 i = 1, 2, ..., N 일 때 (공백 개수, 별 개수) 표를 만들고 일차식(a·i + b)을 세우세요.",
      points: [
        "<b>1단계 (줄 번호 정하기):</b> 바깥 <code>for (int i = 1; i &lt;= N; i++)</code> 로 고정하면 수식이 훨씬 직관적입니다.",
        "<b>2단계 (표 작성):</b> <code>N = 5</code>일 때 각 줄 <code>i</code>에 공백 몇 개, 별 몇 개인지 적습니다.",
        "<b>3단계 (안쪽 for 2개 배치):</b> 공백 출력 <code>for</code> → 별 출력 <code>for</code> → 마지막에 <code>System.out.println();</code>",
        "<b>주의! 시험 금지 조건:</b> <code>\"*\".repeat(n)</code> 사용 금지 조건이 자주 나오므로 반드시 중첩 <code>for</code>문으로 작성하세요!",
        "<b>오른쪽 공백은 출력하지 않습니다!</b> 별 뒤에는 바로 줄바꿈(<code>println()</code>)합니다."
      ],
      code: `// [만능 별찍기 뼈대]
for (int i = 1; i <= n; i++) {
    // 1) 앞 공백 출력
    for (int j = 1; j <= 공백수식(n, i); j++) {
        System.out.print(" ");
    }
    // 2) 별(또는 속 빈 테두리) 출력
    for (int j = 1; j <= 별수식(n, i); j++) {
        System.out.print("*");
    }
    // 3) 줄바꿈
    System.out.println();
}`
    },
    {
      id: "diamond-hollow-trick",
      badge: "고난도 별찍기",
      title: "다이아몬드 & 속 빈 다이아몬드 정복하기",
      summary: "2N-1줄 다이아몬드는 '윗부분(1~N)'과 '아랫부분(N-1~1)' 두 덩어리로 쪼개면 쉽습니다!",
      points: [
        "<b>윗부분 (i = 1 → N):</b> 공백 <code>N - i</code>개, 별 영역 <code>2*i - 1</code>칸",
        "<b>아랫부분 (i = N - 1 → 1):</b> <code>i</code>를 거꾸로 돌리면 <b>공백/별 수식이 윗부분과 완전히 똑같습니다!</b> (<code>N - i</code>, <code>2*i - 1</code>)",
        "<b>속 빈 다이아몬드 (15번):</b> 별 영역 <code>j = 1 .. 2*i - 1</code> 중 <b>첫 칸(<code>j == 1</code>)</b> 또는 <b>마지막 칸(<code>j == 2*i - 1</code>)</b>에만 <code>*</code>, 나머지는 공백 <code>\" \"</code>!",
        "<b>팁:</b> <code>i = 1</code>일 때 <code>2*i - 1 = 1</code>이므로 <code>j == 1</code>이 첫 칸이자 마지막 칸이라 별 1개만 딱 찍힙니다."
      ],
      code: `// 속 빈 다이아몬드 핵심 조건 (윗부분 i=1..n, 아랫부분 i=n-1..1 동일!)
for (int j = 1; j <= n - i; j++) System.out.print(" ");
for (int j = 1; j <= 2 * i - 1; j++) {
    if (j == 1 || j == 2 * i - 1) {
        System.out.print("*");
    } else {
        System.out.print(" ");
    }
}
System.out.println();`
    },
    {
      id: "for-vs-while-star",
      badge: "for ↔ while 변환",
      title: "별찍기: for문 vs while문 변환 핵심 규칙",
      summary: "중첩 for문을 중첩 while문으로 바꿀 때 가장 많이 틀리는 실수는 '안쪽 j 초기화 위치'와 '증감식(i++, j++) 누락'입니다!",
      points: [
        "<b>초기식 위치:</b> <code>int i = 1;</code>은 바깥 <code>while</code> 위에, <b><code>int j = 1;</code>은 반드시 바깥 <code>while</code> 안쪽(매 줄마다 리셋!)</b>에 선언합니다.",
        "<b>증감식 위치:</b> <code>j++;</code>는 안쪽 <code>while</code> 맨 끝, <code>i++;</code>는 바깥 <code>while</code> 맨 끝(<code>println()</code> 뒤)에 넣어야 무한 루프를 피합니다.",
        "<b>시험 팁:</b> 아래 실습 탭에서 모든 별찍기 11종의 <code>for문</code>과 <code>while문</code> 코드를 나란히 비교하고 빈칸 채우기까지 연습할 수 있습니다!"
      ],
      code: `// [for문 버전]
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= n - i; j++) System.out.print(" ");
    for (int j = 1; j <= i; j++) System.out.print("*");
    System.out.println();
}

// [while문 버전 — j 매 줄마다 초기화 주의!]
int i = 1;
while (i <= n) {
    int j = 1;
    while (j <= n - i) { System.out.print(" "); j++; }
    j = 1; // 두 번째 안쪽 while 전에도 반드시 1로 리셋!
    while (j <= i) { System.out.print("*"); j++; }
    System.out.println();
    i++;
}`
    },
    {
      id: "checkerboard-trick",
      badge: "격자/바둑판",
      title: "바둑판 무늬: (i + j) % 2 의 마법",
      summary: "행(i)과 열(j)의 합이 짝수인지 홀수인지에 따라 문자가 번갈아 나옵니다.",
      points: [
        "<b>10번 Checkerboard (#/.):</b> <code>i = 0..R-1, j = 0..C-1</code>일 때 <code>(i + j) % 2 == 0</code>이면 <code>#</code>, 아니면 <code>.</code>",
        "<b>14번 StarCheckerboard (엇갈린 별):</b> 총 <code>N</code>줄, 줄마다 별 <code>N</code>개. 짝수 인덱스(0, 2, ...) 줄은 <code>* * *</code>, 홀수 인덱스(1, 3, ...) 줄은 앞에 공백 1칸 밀어서 <code> * * *</code>!",
        "<b>끝 공백 주의:</b> 14번에서 마지막 별(<code>j == n - 1</code>) 뒤에는 공백을 붙이지 않도록 <code>if (j < n - 1) System.out.print(\" \");</code> 처리!"
      ],
      code: `// 10번: R x C 바둑판 (#과 .)
for (int i = 0; i < r; i++) {
    for (int j = 0; j < c; j++) {
        System.out.print((i + j) % 2 == 0 ? "#" : ".");
    }
    System.out.println();
}`
    }
  ],

  // 7가지 핵심 별찍기/격자 패턴 정의 (시뮬레이터 + 코드 + 수식)
  starPatterns: [
    {
      id: "right-triangle",
      problemRef: "반복문 9번",
      className: "StarRightTriangle",
      name: "오른쪽 정렬 직각삼각형",
      difficulty: "기초",
      spaceFormula: "N - i",
      starFormula: "i",
      totalRowsDesc: "N줄 (i = 1 .. N)",
      tip: "줄이 내려갈수록 공백은 1씩 줄고(N-i), 별은 1씩 늘어납니다(i).",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          const spaces = n - i;
          const stars = i;
          rows.push({
            rowLabel: `i=${i}`,
            spaces,
            stars,
            text: " ".repeat(spaces) + "*".repeat(stars)
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarRightTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) {
                System.out.print(" ");
            }
            for (int j = 1; j <= i; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarRightTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= n - i) {
                System.out.print(" ");
                j++;
            }
            j = 1;
            while (j <= i) {
                System.out.print("*");
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "reverse-right-triangle",
      problemRef: "반복문 11번",
      className: "StarReverseTriangle",
      name: "오른쪽 정렬 역직각삼각형",
      difficulty: "기초",
      spaceFormula: "i - 1",
      starFormula: "N - i + 1",
      totalRowsDesc: "N줄 (i = 1 .. N)",
      tip: "첫 줄(i=1)은 공백 0개, 별 N개! 내려갈수록 공백은 1씩 늘고(i-1), 별은 1씩 줄어듭니다(N-i+1).",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          const spaces = i - 1;
          const stars = n - i + 1;
          rows.push({
            rowLabel: `i=${i}`,
            spaces,
            stars,
            text: " ".repeat(spaces) + "*".repeat(stars)
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarReverseTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= i - 1; j++) {
                System.out.print(" ");
            }
            for (int j = 1; j <= n - i + 1; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarReverseTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= i - 1) {
                System.out.print(" ");
                j++;
            }
            j = 1;
            while (j <= n - i + 1) {
                System.out.print("*");
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "inverted-pyramid",
      problemRef: "반복문 12번",
      className: "StarInvertedPyramid",
      name: "이등변 역삼각형 (역피라미드)",
      difficulty: "중급",
      spaceFormula: "i - 1",
      starFormula: "2 * (N - i) + 1",
      totalRowsDesc: "N줄 (i = 1 .. N)",
      tip: "첫 줄에 별 2N-1개, 내려갈수록 양쪽에서 1개씩(총 2개씩) 줄어듭니다. i를 N→1로 돌리면 공백 N-i, 별 2i-1로 더 간단!",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          const spaces = i - 1;
          const stars = 2 * (n - i) + 1;
          rows.push({
            rowLabel: `i=${i}`,
            spaces,
            stars,
            text: " ".repeat(spaces) + "*".repeat(stars)
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarInvertedPyramid {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        // i를 n부터 1까지 줄이면 공백(n-i), 별(2*i-1)로 깔끔!
        for (int i = n; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) {
                System.out.print(" ");
            }
            for (int j = 1; j <= 2 * i - 1; j++) {
                System.out.print("*");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarInvertedPyramid {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = n;
        while (i >= 1) {
            int j = 1;
            while (j <= n - i) {
                System.out.print(" ");
                j++;
            }
            j = 1;
            while (j <= 2 * i - 1) {
                System.out.print("*");
                j++;
            }
            System.out.println();
            i--;
        }
        scanner.close();
    }
}`
    },
    {
      id: "diamond",
      problemRef: "반복문 13번",
      className: "StarDiamond",
      name: "다이아몬드",
      difficulty: "중급",
      spaceFormula: "N - i",
      starFormula: "2 * i - 1",
      totalRowsDesc: "2N - 1줄 (위: 1..N, 아래: N-1..1)",
      tip: "윗부분(i=1..N)과 아랫부분(i=N-1..1)으로 나누면 안쪽 루프 수식이 완전히 동일합니다!",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          rows.push({
            rowLabel: `상 i=${i}`,
            spaces: n - i,
            stars: 2 * i - 1,
            text: " ".repeat(n - i) + "*".repeat(2 * i - 1)
          });
        }
        for (let i = n - 1; i >= 1; i--) {
          rows.push({
            rowLabel: `하 i=${i}`,
            spaces: n - i,
            stars: 2 * i - 1,
            text: " ".repeat(n - i) + "*".repeat(2 * i - 1)
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarDiamond {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        // 윗부분 (1 ~ n)
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        // 아랫부분 (n-1 ~ 1)
        for (int i = n - 1; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarDiamond {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        // 윗부분 (1 ~ n)
        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) { System.out.print("*"); j++; }
            System.out.println();
            i++;
        }
        // 아랫부분 (n-1 ~ 1)
        i = n - 1;
        while (i >= 1) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) { System.out.print("*"); j++; }
            System.out.println();
            i--;
        }
        scanner.close();
    }
}`
    },
    {
      id: "hollow-diamond",
      problemRef: "반복문 15번",
      className: "StarHollowDiamond",
      name: "속이 빈 다이아몬드",
      difficulty: "심화",
      spaceFormula: "N - i",
      starFormula: "영역 2*i - 1 중 양끝(j==1 || j==2*i-1)만 *",
      totalRowsDesc: "2N - 1줄 (위: 1..N, 아래: N-1..1)",
      tip: "다이아몬드 코드에서 별을 찍는 부분만 if (j == 1 || j == 2*i - 1) '*' else ' ' 로 바꾸면 끝!",
      generate: (n) => {
        const rows = [];
        const makeRow = (label, i) => {
          const w = 2 * i - 1;
          let body = "";
          for (let j = 1; j <= w; j++) {
            body += (j === 1 || j === w) ? "*" : " ";
          }
          return {
            rowLabel: label,
            spaces: n - i,
            stars: i === 1 ? 1 : 2,
            text: " ".repeat(n - i) + body
          };
        };
        for (let i = 1; i <= n; i++) rows.push(makeRow(`상 i=${i}`, i));
        for (let i = n - 1; i >= 1; i--) rows.push(makeRow(`하 i=${i}`, i));
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarHollowDiamond {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) {
                if (j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
            }
            System.out.println();
        }
        for (int i = n - 1; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) {
                if (j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarHollowDiamond {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) {
                if (j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
                j++;
            }
            System.out.println();
            i++;
        }
        i = n - 1;
        while (i >= 1) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) {
                if (j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
                j++;
            }
            System.out.println();
            i--;
        }
        scanner.close();
    }
}`
    },
    {
      id: "star-checkerboard",
      problemRef: "반복문 14번",
      className: "StarCheckerboard",
      name: "엇갈린 별 바둑판 (N×N)",
      difficulty: "중급",
      spaceFormula: "홀수 인덱스 줄(i%2==1)만 앞 공백 1칸",
      starFormula: "매 줄 별 N개 (사이 공백 1칸)",
      totalRowsDesc: "N줄 (i = 0 .. N-1)",
      tip: "0번 줄부터 시작하면 i % 2 == 1 일 때 앞에 공백 1칸 출력! 별 사이는 공백 1칸, 마지막 별 뒤엔 공백 없음.",
      generate: (n) => {
        const rows = [];
        for (let i = 0; i < n; i++) {
          const lead = i % 2 === 1 ? 1 : 0;
          const body = Array(n).fill("*").join(" ");
          rows.push({
            rowLabel: `i=${i}`,
            spaces: lead,
            stars: n,
            text: " ".repeat(lead) + body
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarCheckerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 0; i < n; i++) {
            if (i % 2 == 1) {
                System.out.print(" ");
            }
            for (int j = 0; j < n; j++) {
                System.out.print("*");
                if (j < n - 1) {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarCheckerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 0;
        while (i < n) {
            if (i % 2 == 1) {
                System.out.print(" ");
            }
            int j = 0;
            while (j < n) {
                System.out.print("*");
                if (j < n - 1) {
                    System.out.print(" ");
                }
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "checkerboard",
      problemRef: "반복문 10번",
      className: "Checkerboard",
      name: "#과 . 바둑판 (N×N 예시)",
      difficulty: "기초",
      spaceFormula: "없음 (공백 없이 문자 출력)",
      starFormula: "(i + j) % 2 == 0 ? '#' : '.'",
      totalRowsDesc: "R줄 × C칸 (시뮬레이터는 N×N)",
      tip: "(i + j) % 2 == 0 이면 '#', 아니면 '.' 를 출력하면 자동으로 바둑판 무늬가 완성됩니다.",
      generate: (n) => {
        const rows = [];
        for (let i = 0; i < n; i++) {
          let line = "";
          let hashCnt = 0;
          for (let j = 0; j < n; j++) {
            if ((i + j) % 2 === 0) {
              line += "#";
              hashCnt++;
            } else {
              line += ".";
            }
          }
          rows.push({
            rowLabel: `i=${i}`,
            spaces: 0,
            stars: hashCnt,
            text: line
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class Checkerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int r = scanner.nextInt();
        int c = scanner.nextInt();

        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                if ((i + j) % 2 == 0) {
                    System.out.print("#");
                } else {
                    System.out.print(".");
                }
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class Checkerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int r = scanner.nextInt();
        int c = scanner.nextInt();

        int i = 0;
        while (i < r) {
            int j = 0;
            while (j < c) {
                if ((i + j) % 2 == 0) {
                    System.out.print("#");
                } else {
                    System.out.print(".");
                }
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "hourglass",
      problemRef: "응용 변형 1",
      className: "StarHourglass",
      name: "모래시계 (역피라미드 + 피라미드)",
      difficulty: "심화",
      spaceFormula: "N - i",
      starFormula: "2 * i - 1",
      totalRowsDesc: "2N - 1줄 (위: N..1, 아래: 2..N)",
      tip: "다이아몬드의 정반대! 윗부분은 i=N→1, 아랫부분은 가운데 줄 중복 방지를 위해 i=2→N 으로 돌립니다.",
      generate: (n) => {
        const rows = [];
        for (let i = n; i >= 1; i--) {
          rows.push({
            rowLabel: `상 i=${i}`,
            spaces: n - i,
            stars: 2 * i - 1,
            text: " ".repeat(n - i) + "*".repeat(2 * i - 1)
          });
        }
        for (let i = 2; i <= n; i++) {
          rows.push({
            rowLabel: `하 i=${i}`,
            spaces: n - i,
            stars: 2 * i - 1,
            text: " ".repeat(n - i) + "*".repeat(2 * i - 1)
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarHourglass {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        // 윗부분 (n ~ 1)
        for (int i = n; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        // 아랫부분 (2 ~ n, i=1 중복 방지!)
        for (int i = 2; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarHourglass {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        // 윗부분 (n ~ 1)
        int i = n;
        while (i >= 1) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) { System.out.print("*"); j++; }
            System.out.println();
            i--;
        }
        // 아랫부분 (2 ~ n)
        i = 2;
        while (i <= n) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) { System.out.print("*"); j++; }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "hollow-pyramid",
      problemRef: "응용 변형 2",
      className: "StarHollowPyramid",
      name: "속이 빈 피라미드",
      difficulty: "심화",
      spaceFormula: "N - i",
      starFormula: "i==N || j==1 || j==2*i-1 이면 *",
      totalRowsDesc: "N줄 (i = 1 .. N)",
      tip: "속 빈 다이아몬드 윗부분에 '마지막 줄(i == n)은 전부 별' 조건만 추가하면 완성됩니다!",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          const w = 2 * i - 1;
          let body = "";
          let starCnt = 0;
          for (let j = 1; j <= w; j++) {
            if (i === n || j === 1 || j === w) {
              body += "*";
              starCnt++;
            } else {
              body += " ";
            }
          }
          rows.push({
            rowLabel: `i=${i}`,
            spaces: n - i,
            stars: starCnt,
            text: " ".repeat(n - i) + body
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarHollowPyramid {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) {
                if (i == n || j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarHollowPyramid {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= n - i) { System.out.print(" "); j++; }
            j = 1;
            while (j <= 2 * i - 1) {
                if (i == n || j == 1 || j == 2 * i - 1) System.out.print("*");
                else System.out.print(" ");
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "hollow-square",
      problemRef: "응용 변형 3",
      className: "StarHollowSquare",
      name: "사각형 테두리 (N×N)",
      difficulty: "기초",
      spaceFormula: "없음 (내부만 공백)",
      starFormula: "i==1 || i==N || j==1 || j==N 이면 *",
      totalRowsDesc: "N줄 × N칸 (i, j = 1 .. N)",
      tip: "첫 줄, 마지막 줄, 첫 칸, 마지막 칸 중 하나라도 해당하면 '*', 아니면 ' '!",
      generate: (n) => {
        const rows = [];
        for (let i = 1; i <= n; i++) {
          let line = "";
          let starCnt = 0;
          for (let j = 1; j <= n; j++) {
            if (i === 1 || i === n || j === 1 || j === n) {
              line += "*";
              starCnt++;
            } else {
              line += " ";
            }
          }
          rows.push({
            rowLabel: `i=${i}`,
            spaces: 0,
            stars: starCnt,
            text: line
          });
        }
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarHollowSquare {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j++) {
                if (i == 1 || i == n || j == 1 || j == n) System.out.print("*");
                else System.out.print(" ");
            }
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarHollowSquare {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= n) {
                if (i == 1 || i == n || j == 1 || j == n) System.out.print("*");
                else System.out.print(" ");
                j++;
            }
            System.out.println();
            i++;
        }
        scanner.close();
    }
}`
    },
    {
      id: "butterfly",
      problemRef: "응용 변형 4",
      className: "StarButterfly",
      name: "나비넥타이 (좌우 대칭)",
      difficulty: "심화",
      spaceFormula: "가운데 공백 2 * (N - i)",
      starFormula: "좌측 i개 + 가운데 공백 + 우측 i개",
      totalRowsDesc: "2N - 1줄 (위: 1..N, 아래: N-1..1)",
      tip: "한 줄에 안쪽 for문이 3개! (별 i개 → 공백 2*(n-i)개 → 별 i개)",
      generate: (n) => {
        const rows = [];
        const makeRow = (label, i) => ({
          rowLabel: label,
          spaces: 2 * (n - i),
          stars: 2 * i,
          text: "*".repeat(i) + " ".repeat(2 * (n - i)) + "*".repeat(i)
        });
        for (let i = 1; i <= n; i++) rows.push(makeRow(`상 i=${i}`, i));
        for (let i = n - 1; i >= 1; i--) rows.push(makeRow(`하 i=${i}`, i));
        return rows;
      },
      javaCode: `import java.util.Scanner;

public class StarButterfly {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= i; j++) System.out.print("*");
            for (int j = 1; j <= 2 * (n - i); j++) System.out.print(" ");
            for (int j = 1; j <= i; j++) System.out.print("*");
            System.out.println();
        }
        for (int i = n - 1; i >= 1; i--) {
            for (int j = 1; j <= i; j++) System.out.print("*");
            for (int j = 1; j <= 2 * (n - i); j++) System.out.print(" ");
            for (int j = 1; j <= i; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`,
      javaWhileCode: `import java.util.Scanner;

public class StarButterfly {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        int i = 1;
        while (i <= n) {
            int j = 1;
            while (j <= i) { System.out.print("*"); j++; }
            j = 1;
            while (j <= 2 * (n - i)) { System.out.print(" "); j++; }
            j = 1;
            while (j <= i) { System.out.print("*"); j++; }
            System.out.println();
            i++;
        }
        i = n - 1;
        while (i >= 1) {
            int j = 1;
            while (j <= i) { System.out.print("*"); j++; }
            j = 1;
            while (j <= 2 * (n - i)) { System.out.print(" "); j++; }
            j = 1;
            while (j <= i) { System.out.print("*"); j++; }
            System.out.println();
            i--;
        }
        scanner.close();
    }
}`
    }
  ],

  // 샌드박스 목표 패턴 (직접 수식 입력 + 정답 Diff 채점용)
  sandboxTargets: [
    {
      id: "sb-right",
      name: "오른쪽 정렬 직각삼각형 (반복문 9번)",
      desc: "i = 1..n 일 때, 앞 공백과 별 개수 수식을 입력하세요.",
      expectedSpace: "n - i",
      expectedWidth: "i",
      expectedCond: "true",
      hint: "공백: n - i / 너비: i / 조건: true"
    },
    {
      id: "sb-rev",
      name: "오른쪽 정렬 역직각삼각형 (반복문 11번)",
      desc: "첫 줄 공백 0, 별 n개에서 시작해 내려갈수록 공백+1, 별-1",
      expectedSpace: "i - 1",
      expectedWidth: "n - i + 1",
      expectedCond: "true",
      hint: "공백: i - 1 / 너비: n - i + 1 / 조건: true"
    },
    {
      id: "sb-inv-pyr",
      name: "이등변 역삼각형 (반복문 12번)",
      desc: "첫 줄 별 2*n - 1개에서 양쪽 1개씩 줄어듭니다.",
      expectedSpace: "i - 1",
      expectedWidth: "2 * (n - i) + 1",
      expectedCond: "true",
      hint: "공백: i - 1 / 너비: 2 * (n - i) + 1 / 조건: true"
    },
    {
      id: "sb-pyr",
      name: "정방향 피라미드 (다이아몬드 윗부분)",
      desc: "공백은 n-1에서 0까지, 별은 1, 3, 5, ..., 2n-1개!",
      expectedSpace: "n - i",
      expectedWidth: "2 * i - 1",
      expectedCond: "true",
      hint: "공백: n - i / 너비: 2 * i - 1 / 조건: true"
    },
    {
      id: "sb-hollow-pyr",
      name: "속이 빈 피라미드 (응용 변형)",
      desc: "피라미드에서 테두리(첫 칸/마지막 칸)와 맨 아랫줄(i == n)만 별을 찍으세요!",
      expectedSpace: "n - i",
      expectedWidth: "2 * i - 1",
      expectedCond: "i == n || j == 1 || j == 2 * i - 1",
      hint: "공백: n - i / 너비: 2 * i - 1 / 조건: i == n || j == 1 || j == 2 * i - 1"
    },
    {
      id: "sb-square",
      name: "속이 빈 사각형 테두리 (N×N)",
      desc: "앞 공백 0, 매 줄 너비 n칸 중 테두리만 별을 찍으세요!",
      expectedSpace: "0",
      expectedWidth: "n",
      expectedCond: "i == 1 || i == n || j == 1 || j == n",
      hint: "공백: 0 / 너비: n / 조건: i == 1 || i == n || j == 1 || j == n"
    }
  ],

  // Java 별찍기 코드 빈칸 채우기 훈련 (8종)
  fillBlankExercises: [
    {
      id: "fb1",
      title: "1. 오른쪽 정렬 직각삼각형 (StarRightTriangle)",
      desc: "i = 1..n 기준 공백 루프와 별 루프의 종료 조건을 채우세요.",
      template: [
        "for (int i = 1; i <= n; i++) {",
        "    for (int j = 1; j <= {{0}}; j++) System.out.print(\" \");",
        "    for (int j = 1; j <= {{1}}; j++) System.out.print(\"*\");",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["n-i"], placeholder: "공백 개수" },
        { answers: ["i"], placeholder: "별 개수" }
      ],
      hint: "1번째 줄은 공백 n-1개, 별 1개입니다."
    },
    {
      id: "fb2",
      title: "2. 오른쪽 정렬 역직각삼각형 (StarReverseTriangle)",
      desc: "첫 줄에 공백 0개, 별 n개가 나오도록 빈칸을 채우세요.",
      template: [
        "for (int i = 1; i <= n; i++) {",
        "    for (int j = 1; j <= {{0}}; j++) System.out.print(\" \");",
        "    for (int j = 1; j <= {{1}}; j++) System.out.print(\"*\");",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["i-1"], placeholder: "공백 개수" },
        { answers: ["n-i+1", "n+1-i"], placeholder: "별 개수" }
      ],
      hint: "i=1일 때 공백=0(i-1), 별=n(n-i+1)입니다."
    },
    {
      id: "fb3",
      title: "3. 이등변 역삼각형 (StarInvertedPyramid)",
      desc: "바깥 루프를 i = n부터 1까지 줄여가며 역피라미드를 완성하세요.",
      template: [
        "for (int i = n; i >= 1; {{0}}) {",
        "    for (int j = 1; j <= {{1}}; j++) System.out.print(\" \");",
        "    for (int j = 1; j <= {{2}}; j++) System.out.print(\"*\");",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["i--", "--i", "i-=1", "i=i-1"], placeholder: "증감식" },
        { answers: ["n-i"], placeholder: "공백 개수" },
        { answers: ["2*i-1"], placeholder: "별 개수" }
      ],
      hint: "i를 1씩 줄이면(i--) i=n일 때 공백 0, 별 2*n-1이 됩니다."
    },
    {
      id: "fb4",
      title: "4. 다이아몬드 아랫부분 (StarDiamond)",
      desc: "가운데 줄이 중복 출력되지 않도록 아랫부분 루프의 시작값과 조건을 채우세요.",
      template: [
        "// 윗부분 (1 ~ n) 출력 완료 후 아랫부분:",
        "for (int i = {{0}}; i >= 1; i--) {",
        "    for (int j = 1; j <= {{1}}; j++) System.out.print(\" \");",
        "    for (int j = 1; j <= {{2}}; j++) System.out.print(\"*\");",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["n-1"], placeholder: "i 시작값" },
        { answers: ["n-i"], placeholder: "공백 개수" },
        { answers: ["2*i-1"], placeholder: "별 개수" }
      ],
      hint: "윗부분에서 i=n을 이미 출력했으므로 아랫부분은 n-1부터 시작합니다!"
    },
    {
      id: "fb5",
      title: "5. 속이 빈 다이아몬드 테두리 조건 (StarHollowDiamond)",
      desc: "별 영역(j = 1 .. 2*i - 1)에서 양 끝에만 '*'을 찍는 if 조건을 채우세요.",
      template: [
        "for (int j = 1; j <= 2 * i - 1; j++) {",
        "    if ({{0}} || {{1}}) {",
        "        System.out.print(\"*\");",
        "    } else {",
        "        System.out.print(\" \");",
        "    }",
        "}"
      ],
      blanks: [
        { answers: ["j==1", "1==j"], placeholder: "첫 칸 조건" },
        { answers: ["j==2*i-1", "2*i-1==j"], placeholder: "마지막 칸 조건" }
      ],
      hint: "첫 칸은 j == 1, 마지막 칸은 j == 2 * i - 1 입니다."
    },
    {
      id: "fb6",
      title: "6. #과 . 바둑판 무늬 (Checkerboard)",
      desc: "행(i)과 열(j)의 합을 이용해 '#'과 '.'이 번갈아 나오게 채우세요.",
      template: [
        "for (int i = 0; i < r; i++) {",
        "    for (int j = 0; j < c; j++) {",
        "        if ({{0}} == 0) System.out.print(\"#\");",
        "        else System.out.print(\".\");",
        "    }",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["(i+j)%2", "(j+i)%2"], placeholder: "짝수 판별식" }
      ],
      hint: "괄호를 꼭 써서 (i + j) % 2 를 계산하세요!"
    },
    {
      id: "fb7",
      title: "7. 엇갈린 별 바둑판 (StarCheckerboard)",
      desc: "홀수 인덱스 줄은 앞 공백 1칸, 마지막 별 뒤에는 공백을 찍지 않도록 채우세요.",
      template: [
        "for (int i = 0; i < n; i++) {",
        "    if ({{0}}) System.out.print(\" \");",
        "    for (int j = 0; j < n; j++) {",
        "        System.out.print(\"*\");",
        "        if ({{1}}) System.out.print(\" \");",
        "    }",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["i%2==1", "i%2!=0"], placeholder: "홀수 줄 조건" },
        { answers: ["j<n-1", "j!=n-1"], placeholder: "마지막 별 제외 조건" }
      ],
      hint: "홀수 줄: i % 2 == 1 / 마지막 별 전까지만 공백: j < n - 1"
    },
    {
      id: "fb8",
      title: "8. 모래시계 아랫부분 (StarHourglass)",
      desc: "윗부분(n → 1) 출력 후 가운데 별 1개 줄이 겹치지 않게 아랫부분을 채우세요.",
      template: [
        "// 윗부분 (n ~ 1) 출력 완료 후 아랫부분:",
        "for (int i = {{0}}; i <= n; i++) {",
        "    for (int j = 1; j <= {{1}}; j++) System.out.print(\" \");",
        "    for (int j = 1; j <= {{2}}; j++) System.out.print(\"*\");",
        "    System.out.println();",
        "}"
      ],
      blanks: [
        { answers: ["2"], placeholder: "i 시작값" },
        { answers: ["n-i"], placeholder: "공백 개수" },
        { answers: ["2*i-1"], placeholder: "별 개수" }
      ],
      hint: "윗부분 마지막이 i=1이었으므로 아랫부분은 2부터 시작합니다!"
    }
  ],

  // Java 별찍기 while문 코드 빈칸 채우기 훈련 (8종)
  fillBlankWhileExercises: [
    {
      id: "wb1",
      title: "1. 오른쪽 정렬 직각삼각형 — while문 버전",
      desc: "while문에서 매 줄마다 안쪽 j를 리셋하고 증감식(j++, i++)을 빠뜨리지 않도록 채우세요.",
      template: [
        "int i = 1;",
        "while (i <= n) {",
        "    int j = 1;",
        "    while (j <= {{0}}) { System.out.print(\" \"); j++; }",
        "    {{1}};",
        "    while (j <= {{2}}) { System.out.print(\"*\"); j++; }",
        "    System.out.println();",
        "    i++;",
        "}"
      ],
      blanks: [
        { answers: ["n-i"], placeholder: "공백 개수" },
        { answers: ["j=1"], placeholder: "j 리셋" },
        { answers: ["i"], placeholder: "별 개수" }
      ],
      hint: "두 번째 while문 실행 전에 반드시 j = 1 로 초기화해야 합니다!"
    },
    {
      id: "wb2",
      title: "2. 오른쪽 정렬 역직각삼각형 — while문 버전",
      desc: "첫 줄 공백 0개, 별 n개가 출력되도록 while문 조건과 증감식을 채우세요.",
      template: [
        "int i = 1;",
        "while (i <= n) {",
        "    int j = 1;",
        "    while (j <= {{0}}) { System.out.print(\" \"); j++; }",
        "    j = 1;",
        "    while (j <= {{1}}) { System.out.print(\"*\"); j++; }",
        "    System.out.println();",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["i-1"], placeholder: "공백 개수" },
        { answers: ["n-i+1", "n+1-i"], placeholder: "별 개수" },
        { answers: ["i++", "++i", "i+=1", "i=i+1"], placeholder: "바깥 증감" }
      ],
      hint: "바깥 while 끝에서 i++ 를 빼먹으면 무한 루프에 빠집니다!"
    },
    {
      id: "wb3",
      title: "3. 이등변 역삼각형 — while문 버전",
      desc: "i를 n부터 1까지 줄여가며 역피라미드를 출력하는 while문을 완성하세요.",
      template: [
        "int i = n;",
        "while ({{0}}) {",
        "    int j = 1;",
        "    while (j <= n - i) { System.out.print(\" \"); j++; }",
        "    j = 1;",
        "    while (j <= {{1}}) { System.out.print(\"*\"); j++; }",
        "    System.out.println();",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["i>=1", "i>0"], placeholder: "바깥 조건" },
        { answers: ["2*i-1"], placeholder: "별 개수" },
        { answers: ["i--", "--i", "i-=1", "i=i-1"], placeholder: "바깥 감소" }
      ],
      hint: "i >= 1 동안 반복하고 매 줄 마지막에 i-- 로 줄입니다."
    },
    {
      id: "wb4",
      title: "4. 다이아몬드 아랫부분 — while문 버전",
      desc: "가운데 줄 중복 없이 아랫부분을 while문으로 작성하세요.",
      template: [
        "int i = {{0}};",
        "while (i >= 1) {",
        "    int j = 1;",
        "    while (j <= n - i) { System.out.print(\" \"); j++; }",
        "    {{1}};",
        "    while (j <= 2 * i - 1) { System.out.print(\"*\"); j++; }",
        "    System.out.println();",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["n-1"], placeholder: "시작값" },
        { answers: ["j=1"], placeholder: "j 리셋" },
        { answers: ["i--", "--i", "i-=1", "i=i-1"], placeholder: "감소식" }
      ],
      hint: "i = n - 1 부터 시작해 j = 1 리셋 후 마지막에 i--!"
    },
    {
      id: "wb5",
      title: "5. 속이 빈 다이아몬드 테두리 — while문 버전",
      desc: "안쪽 while문에서 테두리 조건과 j 증가를 완성하세요.",
      template: [
        "int j = 1;",
        "while (j <= 2 * i - 1) {",
        "    if ({{0}} || {{1}}) System.out.print(\"*\");",
        "    else System.out.print(\" \");",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["j==1", "1==j"], placeholder: "첫 칸" },
        { answers: ["j==2*i-1", "2*i-1==j"], placeholder: "마지막 칸" },
        { answers: ["j++", "++j", "j+=1", "j=j+1"], placeholder: "안쪽 증가" }
      ],
      hint: "if-else 끝난 뒤 반드시 j++; 를 호출해야 다음 칸으로 넘어갑니다!"
    },
    {
      id: "wb6",
      title: "6. #과 . 바둑판 무늬 — while문 버전",
      desc: "중첩 while문으로 R×C 바둑판을 출력하세요.",
      template: [
        "int i = 0;",
        "while (i < r) {",
        "    int j = {{0}};",
        "    while (j < c) {",
        "        System.out.print({{1}} == 0 ? \"#\" : \".\");",
        "        j++;",
        "    }",
        "    System.out.println();",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["0"], placeholder: "j 시작값" },
        { answers: ["(i+j)%2", "(j+i)%2"], placeholder: "짝수 판별" },
        { answers: ["i++", "++i", "i+=1", "i=i+1"], placeholder: "i 증가" }
      ],
      hint: "매 행마다 j = 0 으로 초기화하고 (i + j) % 2 == 0 으로 판별합니다."
    },
    {
      id: "wb7",
      title: "7. 엇갈린 별 바둑판 — while문 버전",
      desc: "홀수 줄 들여쓰기와 별 사이 공백을 while문으로 완성하세요.",
      template: [
        "int i = 0;",
        "while (i < n) {",
        "    if ({{0}}) System.out.print(\" \");",
        "    int j = 0;",
        "    while (j < n) {",
        "        System.out.print(\"*\");",
        "        if ({{1}}) System.out.print(\" \");",
        "        j++;",
        "    }",
        "    System.out.println();",
        "    i++;",
        "}"
      ],
      blanks: [
        { answers: ["i%2==1", "i%2!=0"], placeholder: "홀수 줄" },
        { answers: ["j<n-1", "j!=n-1"], placeholder: "공백 조건" }
      ],
      hint: "홀수 줄은 i % 2 == 1, 마지막 별 전까지만 공백은 j < n - 1!"
    },
    {
      id: "wb8",
      title: "8. 모래시계 아랫부분 — while문 버전",
      desc: "모래시계 아랫부분(2 ~ n)을 while문으로 완성하세요.",
      template: [
        "int i = {{0}};",
        "while (i <= n) {",
        "    int j = 1;",
        "    while (j <= n - i) { System.out.print(\" \"); j++; }",
        "    j = 1;",
        "    while (j <= {{1}}) { System.out.print(\"*\"); j++; }",
        "    System.out.println();",
        "    {{2}};",
        "}"
      ],
      blanks: [
        { answers: ["2"], placeholder: "i 시작값" },
        { answers: ["2*i-1"], placeholder: "별 개수" },
        { answers: ["i++", "++i", "i+=1", "i=i+1"], placeholder: "i 증가" }
      ],
      hint: "윗부분에서 i=1을 출력했으므로 2부터 n까지 i++로 올라갑니다."
    }
  ],

  // 반복문 & 별찍기 객관식 퀴즈 (26문제)
  staticQuizzes: [
    {
      id: "l1",
      topic: "별찍기 수식",
      question: "N줄짜리 오른쪽 정렬 직각삼각형(i = 1 ~ N)에서 i번째 줄에 출력해야 할 (공백 개수, 별 개수)로 올바른 것은?",
      options: ["(N - i, i)", "(i - 1, N - i + 1)", "(N - i, 2*i - 1)", "(i, N - i)"],
      answer: 0,
      explanation: "1번째 줄은 공백 N-1개, 별 1개이고 N번째 줄은 공백 0개, 별 N개이므로 (N - i, i)입니다."
    },
    {
      id: "l2",
      topic: "별찍기 수식",
      question: "오른쪽 정렬 역직각삼각형(StarReverseTriangle, i = 1 ~ N)에서 N = 5일 때 3번째 줄(i = 3)의 공백과 별 개수는?",
      options: ["공백 2개, 별 3개", "공백 3개, 별 2개", "공백 2개, 별 2개", "공백 1개, 별 4개"],
      answer: 0,
      explanation: "공백 = i - 1 = 2개, 별 = N - i + 1 = 5 - 3 + 1 = 3개입니다. (\"  ***\")"
    },
    {
      id: "l3",
      topic: "별찍기 수식",
      question: "크기 N인 다이아몬드(StarDiamond)의 전체 줄 수와 가운데 줄(N번째 줄)의 별 개수는?",
      options: ["N줄, N개", "2N줄, 2N개", "2N - 1줄, 2N - 1개", "2N + 1줄, 2N - 1개"],
      answer: 2,
      explanation: "윗부분 N줄 + 아랫부분 (N-1)줄 = 총 2N - 1줄이며, 가운데 N번째 줄의 별 개수는 2N - 1개입니다."
    },
    {
      id: "l4",
      topic: "별찍기 수식",
      question: "속이 빈 다이아몬드(StarHollowDiamond)에서 i번째 줄의 별 영역(j = 1 ~ 2*i - 1) 중 별(*)을 출력해야 하는 조건은?",
      options: [
        "j == 1 && j == 2 * i - 1",
        "j == 1 || j == 2 * i - 1",
        "j == 0 || j == 2 * i",
        "i == 1 || i == n"
      ],
      answer: 1,
      explanation: "별 영역의 첫 칸(j == 1) 또는 마지막 칸(j == 2*i - 1)에만 '*'을 출력하고 사이는 공백을 출력합니다."
    },
    {
      id: "l5",
      topic: "별찍기 코드 추적",
      question: "다음 코드에 N = 3을 입력했을 때 출력되는 모양으로 올바른 것은?",
      code: `for (int i = n; i >= 1; i--) {\n    for (int j = 1; j <= n - i; j++) System.out.print(" ");\n    for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");\n    System.out.println();\n}`,
      options: [
        "***** /  *** /   * (이등변 역삼각형)",
        "  * /  *** / ***** (이등변 피라미드)",
        "*** /  ** /   * (오른쪽 정렬 역삼각형)",
        "* / ** / *** (왼쪽 정렬 삼각형)"
      ],
      answer: 0,
      explanation: "i=3일 때 공백0 별5(*****), i=2일 때 공백1 별3( ***), i=1일 때 공백2 별1(  *)로 이등변 역삼각형이 출력됩니다."
    },
    {
      id: "l6",
      topic: "별찍기 코드 추적",
      question: "다음 중 바둑판(Checkerboard)에서 (0, 0)이 '#'으로 시작해 '#'과 '.'이 번갈아 나오도록 하는 조건으로 올바른 것은?",
      options: [
        "(i * j) % 2 == 0",
        "(i + j) % 2 == 0",
        "(i - j) == 0",
        "i % 2 == 0"
      ],
      answer: 1,
      explanation: "행 번호 i와 열 번호 j의 합(i + j)은 인접한 상하좌우 칸으로 이동할 때마다 1씩 변하므로 짝수/홀수가 번갈아 나타납니다."
    },
    {
      id: "l7",
      topic: "별찍기 수식",
      question: "크기 N = 4인 엇갈린 별 바둑판(StarCheckerboard)에서 출력되는 총 별(*)의 개수는?",
      options: ["8개", "12개", "16개", "20개"],
      answer: 2,
      explanation: "전체 N줄이고 각 줄마다 별이 정확히 N개씩 놓이므로 총 N × N = 4 × 4 = 16개입니다."
    },
    {
      id: "l8",
      topic: "별찍기 수식",
      question: "크기 N = 4인 다이아몬드(StarDiamond, 속이 꽉 찬)에 출력되는 별(*)의 총 개수는?",
      options: ["16개", "25개", "28개", "32개"],
      answer: 1,
      explanation: "줄별 별 개수: 1 + 3 + 5 + 7 + 5 + 3 + 1 = 25개! (일반 공식: N² + (N-1)² = 16 + 9 = 25)"
    },
    {
      id: "l9",
      topic: "별찍기 수식",
      question: "크기 N = 4인 속이 빈 다이아몬드(StarHollowDiamond)에 출력되는 별(*)의 총 개수는?",
      options: ["10개", "12개", "14개", "16개"],
      answer: 1,
      explanation: "맨 위(1개) + 맨 아래(1개) + 중간 5줄(각 2개 = 10개) = 총 12개! (N>=2일 때 공식: 4*(N-1))"
    },
    {
      id: "l10",
      topic: "별찍기 버그 찾기",
      question: "오른쪽 정렬 삼각형을 찍으려 했는데 모든 별이 한 줄에 붙어서 출력되었다. 가장 유력한 원인은?",
      options: [
        "안쪽 for문에 System.out.println()을 썼다",
        "바깥 for문 끝에 System.out.println()을 빼먹었다",
        "scanner.close()를 호출하지 않았다",
        "i를 0부터 시작했다"
      ],
      answer: 1,
      explanation: "공백과 별은 print()로 이어서 찍고, 한 줄이 끝나는 바깥 for문 마지막에 System.out.println()으로 줄바꿈해야 합니다."
    },
    {
      id: "l11",
      topic: "반복문 추적",
      question: "다음 코드의 출력 결과는?",
      code: `int sum = 0;\nfor (int i = 1; i <= 5; i++) {\n    if (i % 3 == 0) continue;\n    sum += i;\n}\nSystem.out.println(sum);`,
      options: ["15", "12", "9", "3"],
      answer: 1,
      explanation: "i=3일 때 continue로 sum += i를 건너뛰므로 1 + 2 + 4 + 5 = 12가 출력됩니다."
    },
    {
      id: "l12",
      topic: "반복문 추적",
      question: "다음 코드의 출력 결과는?",
      code: `int sum = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i == 4) break;\n    sum += i;\n}\nSystem.out.println(sum);`,
      options: ["6", "10", "15", "55"],
      answer: 0,
      explanation: "i=1, 2, 3까지 더하고(sum=6) i=4가 되는 순간 break로 반복문을 즉시 탈출합니다."
    },
    {
      id: "l13",
      topic: "do-while",
      question: "0 이상 100 이하의 올바른 점수가 입력될 때까지 재입력받는 ScoreRetry의 do-while 조건식으로 올바른 것은?",
      code: `do {\n    score = sc.nextInt();\n} while ( /* 빈칸 */ );`,
      options: [
        "score >= 0 && score <= 100",
        "score < 0 && score > 100",
        "score < 0 || score > 100",
        "score <= 0 || score >= 100"
      ],
      answer: 2,
      explanation: "범위를 벗어난 잘못된 값(0 미만 또는 100 초과)일 때 계속 반복해야 하므로 score < 0 || score > 100 입니다."
    },
    {
      id: "l14",
      topic: "while문 추적",
      question: "양의 정수 N = 1234의 각 자리 숫자 합을 구하는 코드의 출력은?",
      code: `int n = 1234, sum = 0;\nwhile (n > 0) {\n    sum += n % 10;\n    n /= 10;\n}\nSystem.out.println(sum);`,
      options: ["10", "4", "1234", "무한 루프"],
      answer: 0,
      explanation: "4 → 3 → 2 → 1 순서로 n % 10을 더하고 n /= 10으로 자릿수를 줄여 총합 10이 출력됩니다."
    },
    {
      id: "l15",
      topic: "반복문 횟수",
      question: "다음 중첩 for문에서 \"*\"이 출력되는 총 횟수는?",
      code: `for (int i = 1; i <= 4; i++) {\n    for (int j = 1; j <= i; j++) {\n        System.out.print("*");\n    }\n}`,
      options: ["4회", "8회", "10회", "16회"],
      answer: 2,
      explanation: "i=1(1회) + i=2(2회) + i=3(3회) + i=4(4회) = 총 10회입니다."
    },
    {
      id: "l16",
      topic: "반복문 추적",
      question: "다음 코드에서 do-while 블록은 총 몇 번 실행되는가?",
      code: `int x = 10;\ndo {\n    x += 5;\n} while (x < 10);\nSystem.out.println(x);`,
      options: ["0번 (x=10)", "1번 (x=15)", "2번 (x=20)", "무한 루프"],
      answer: 1,
      explanation: "do-while문은 조건과 무관하게 본문을 최소 1번 실행합니다. x가 15가 된 뒤 x < 10이 거짓이므로 종료됩니다."
    },
    {
      id: "l17",
      topic: "반복문 함정",
      question: "CountUntilNegative(음수 입력 시 종료, 0 이상 개수·합계 출력)에서 입력이 '-1' 하나일 때 올바른 결과는?",
      options: ["개수 1, 합계 -1", "개수 0, 합계 0", "개수 1, 합계 0", "에러 발생"],
      answer: 1,
      explanation: "음수 검사를 개수·합계 누적보다 먼저 하고 break해야 하므로 종료용 음수 -1은 포함되지 않아 개수 0, 합계 0입니다."
    },
    {
      id: "l18",
      topic: "반복문 추적",
      question: "MultipleSum(A=-6, B=6, K=2)에서 A 이상 B 이하 정수 중 K의 배수 개수와 합계는? (0과 음수 배수 포함)",
      options: ["개수 3, 합계 12", "개수 6, 합계 0", "개수 7, 합계 0", "개수 7, 합계 12"],
      answer: 2,
      explanation: "-6, -4, -2, 0, 2, 4, 6 으로 총 7개이며, 대칭이므로 합계는 0입니다. (0 % 2 == 0 이므로 0도 배수!)"
    },
    {
      id: "l19",
      topic: "별찍기 버그 찾기",
      question: "다이아몬드(StarDiamond) 아랫부분을 출력할 때 바깥 for문을 for (int i = n; i >= 1; i--) 로 작성하면 어떤 문제가 생기는가?",
      options: [
        "컴파일 에러가 난다",
        "가운데 가장 긴 줄(별 2N-1개)이 두 번 출력된다",
        "맨 아래 별 1개 줄이 출력되지 않는다",
        "문제가 없다"
      ],
      answer: 1,
      explanation: "윗부분에서 이미 i = n 줄을 출력했으므로 아랫부분은 반드시 i = n - 1 부터 시작해야 총 2N - 1줄이 됩니다."
    },
    {
      id: "l20",
      topic: "반복문 추적",
      question: "다음 중첩 반복문의 출력 결과는?",
      code: `for (int i = 0; i < 3; i++) {\n    for (int j = 0; j < 3; j++) {\n        if (j == 1) break;\n        System.out.print(i + "" + j + " ");\n    }\n}`,
      options: ["00 10 20 ", "00 ", "00 02 10 12 20 22 ", "00 01 10 11 20 21 "],
      answer: 0,
      explanation: "break는 가장 가까운 안쪽 for문(j)만 탈출합니다. 따라서 매 i마다 j=0만 출력하고 j=1에서 안쪽 루프를 빠져나옵니다 → 00 10 20 ."
    },
    {
      id: "l21",
      topic: "별찍기 코드 추적",
      question: "다음 코드에 n = 4를 넣었을 때 마지막(4번째) 줄에 출력되는 내용은?",
      code: `for (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= i - 1; j++) System.out.print(" ");\n    for (int j = 1; j <= n - i + 1; j++) System.out.print("*");\n    System.out.println();\n}`,
      options: ["   * (공백 3 + 별 1)", "**** (공백 0 + 별 4)", "*    (별 1 + 공백 3)", "  ** (공백 2 + 별 2)"],
      answer: 0,
      explanation: "i = 4일 때 공백은 i - 1 = 3개, 별은 n - i + 1 = 4 - 4 + 1 = 1개이므로 \"   *\"입니다."
    },
    {
      id: "l22",
      topic: "반복문 추적",
      question: "다음 코드의 실행 결과는?",
      code: `int count = 0;\nfor (int i = 10; i > 0; i -= 3) {\n    count++;\n}\nSystem.out.println(count);`,
      options: ["3", "4", "5", "무한 루프"],
      answer: 1,
      explanation: "i의 변화: 10 → 7 → 4 → 1 → (-2 종료). 총 4번 실행됩니다."
    },
    {
      id: "l23",
      topic: "별찍기 수식",
      question: "이등변 역삼각형(StarInvertedPyramid)에서 N = 5일 때 2번째 줄(위에서 두 번째)의 공백 개수와 별 개수는?",
      options: ["공백 1개, 별 7개", "공백 2개, 별 5개", "공백 1개, 별 9개", "공백 2개, 별 7개"],
      answer: 0,
      explanation: "첫 줄(i=1): 공백 0, 별 9 / 둘째 줄(i=2): 공백 1, 별 7 (2*(5-2)+1 = 7)입니다."
    },
    {
      id: "l24",
      topic: "반복문 함정",
      question: "for (int i = 0; i < 5; i++); { System.out.print(\"*\"); } 의 실행 결과로 올바른 것은? (세미콜론 주의!)",
      options: ["*****", "*", "아무것도 출력 안 됨", "컴파일 에러"],
      answer: 1,
      explanation: "for(...) 뒤에 세미콜론(;)이 붙으면 빈 문장을 5번 반복하고 끝나며, 그 뒤의 { System.out.print(\"*\"); }는 일반 블록으로 딱 1번만 실행됩니다!"
    }
  ],

  // 동적 반복문/별찍기 문제 생성기
  generateDynamicQuiz: function () {
    const types = ["diamondStars", "hollowStars", "invPyramidRow", "rightTriRow", "nestedCount", "digitSum"];
    const type = types[Math.floor(Math.random() * types.length)];
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const makeOpts = (correct, dists) => {
      const arr = [correct];
      for (const d of dists) if (!arr.includes(d)) arr.push(d);
      while (arr.length < 4) {
        const cand = `${rand(2, 40)}개`;
        if (!arr.includes(cand)) arr.push(cand);
      }
      const picked = arr.slice(0, 4);
      for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
      return { options: picked, answer: picked.indexOf(correct) };
    };

    if (type === "diamondStars") {
      const n = rand(3, 7);
      const total = n * n + (n - 1) * (n - 1);
      const correct = `${total}개`;
      const { options, answer } = makeOpts(correct, [
        `${2 * n * n}개`,
        `${total - (2 * n - 1)}개`,
        `${total + 2}개`,
        `${(2 * n - 1) * n}개`
      ]);
      return {
        id: "ldyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 다이아몬드",
        question: `크기 N = ${n} 인 속이 꽉 찬 다이아몬드(StarDiamond)를 출력할 때, 찍히는 별(*)의 총 개수는?`,
        options,
        answer,
        explanation: `윗부분(1+3+...+${2 * n - 1} = ${n}² = ${n * n}) + 아랫부분(${n - 1}² = ${(n - 1) * (n - 1)}) = 총 ${total}개입니다.`
      };
    }

    if (type === "hollowStars") {
      const n = rand(3, 8);
      const total = 4 * (n - 1);
      const correct = `${total}개`;
      const { options, answer } = makeOpts(correct, [
        `${4 * n}개`,
        `${2 * (2 * n - 1)}개`,
        `${total - 2}개`,
        `${total + 2}개`
      ]);
      return {
        id: "ldyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 속 빈 다이아몬드",
        question: `크기 N = ${n} 인 속이 빈 다이아몬드(StarHollowDiamond)를 출력할 때, 찍히는 별(*)의 총 개수는?`,
        options,
        answer,
        explanation: `전체 ${2 * n - 1}줄 중 맨 위·맨 아래 2줄은 별 1개씩(2개), 가운데 ${2 * n - 3}줄은 별 2개씩(${2 * (2 * n - 3)}개)이므로 총 4*(N-1) = ${total}개입니다.`
      };
    }

    if (type === "invPyramidRow") {
      const n = rand(4, 9);
      const row = rand(2, n - 1);
      const sp = row - 1;
      const st = 2 * (n - row) + 1;
      const correct = `공백 ${sp}개, 별 ${st}개`;
      const { options, answer } = makeOpts(correct, [
        `공백 ${row}개, 별 ${st}개`,
        `공백 ${sp}개, 별 ${st + 2}개`,
        `공백 ${n - row}개, 별 ${2 * row - 1}개`,
        `공백 ${sp}개, 별 ${Math.max(1, st - 2)}개`
      ]);
      return {
        id: "ldyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 역피라미드",
        question: `크기 N = ${n} 인 이등변 역삼각형(StarInvertedPyramid)에서 위에서 ${row}번째 줄의 공백과 별 개수는?`,
        options,
        answer,
        explanation: `${row}번째 줄은 공백 = i - 1 = ${sp}개, 별 = 2*(N - i) + 1 = 2*(${n} - ${row}) + 1 = ${st}개입니다.`
      };
    }

    if (type === "rightTriRow") {
      const n = rand(4, 10);
      const row = rand(1, n);
      const sp = n - row;
      const st = row;
      const correct = `공백 ${sp}개, 별 ${st}개`;
      const { options, answer } = makeOpts(correct, [
        `공백 ${st}개, 별 ${sp}개`,
        `공백 ${sp + 1}개, 별 ${st}개`,
        `공백 ${Math.max(0, sp - 1)}개, 별 ${st + 1}개`,
        `공백 ${row - 1}개, 별 ${n - row + 1}개`
      ]);
      return {
        id: "ldyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 직각삼각형",
        question: `크기 N = ${n} 인 오른쪽 정렬 직각삼각형(StarRightTriangle)에서 위에서 ${row}번째 줄의 공백과 별 개수는?`,
        options,
        answer,
        explanation: `오른쪽 정렬 직각삼각형의 i번째 줄은 공백 N - i = ${sp}개, 별 i = ${st}개입니다.`
      };
    }

    if (type === "nestedCount") {
      const a = rand(3, 6);
      const b = rand(2, 5);
      const ans = a * b;
      const correct = `${ans}회`;
      const { options, answer } = makeOpts(correct, [
        `${a + b}회`,
        `${(a - 1) * b}회`,
        `${a * (b + 1)}회`,
        `${ans + 1}회`
      ]);
      return {
        id: "ldyn-" + Date.now() + Math.random(),
        topic: "동적 생성 · 중첩 반복문",
        question: `다음 중첩 for문에서 System.out.print("*")는 총 몇 회 실행되는가?`,
        code: `for (int i = 0; i < ${a}; i++) {\n    for (int j = 1; j <= ${b}; j++) {\n        System.out.print("*");\n    }\n}`,
        options,
        answer,
        explanation: `바깥 루프 ${a}회 × 안쪽 루프 ${b}회 = 총 ${ans}회 실행됩니다.`
      };
    }

    // digitSum
    const d1 = rand(1, 9), d2 = rand(0, 9), d3 = rand(0, 9), d4 = rand(1, 9);
    const num = d1 * 1000 + d2 * 100 + d3 * 10 + d4;
    const sum = d1 + d2 + d3 + d4;
    const correct = String(sum);
    const { options, answer } = makeOpts(correct, [
      String(sum + 1),
      String(sum - 1),
      String(d1 + d4),
      String(sum + 2)
    ]);
    return {
      id: "ldyn-" + Date.now() + Math.random(),
      topic: "동적 생성 · 자릿수 합",
      question: `자릿수 합 프로그램(DigitSum)에 ${num}을 입력했을 때 출력되는 결과는?`,
      options,
      answer,
      explanation: `${d1} + ${d2} + ${d3} + ${d4} = ${sum} 입니다.`
    };
  }
};
