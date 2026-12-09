// data/assignments-data.js
// 과제로_나온_문제들(시험범위).txt 전체 48개 고유 문제 (기말모음 22선 배지 포함) + 단원 이론 + 객관식 퀴즈

window.ASSIGNMENTS_DATA = {
  fileName: "과제로_나온_문제들(시험범위).txt",

  units: [
    { id: "all", label: "전체 (48)" },
    { id: "finalPick", label: "⭐ 교수님 기말모음 22선" },
    { id: "types", label: "자료형·형변환 (5)" },
    { id: "io", label: "표준입출력 (7)" },
    { id: "cond", label: "조건문 활용 (10)" },
    { id: "loop", label: "반복문·별찍기 (15)" },
    { id: "array", label: "배열·메서드 (11)" }
  ],

  theorySections: [
    {
      id: "unit-types",
      badge: "단원 1 · 자료형과 형변환",
      title: "기본 자료형, 자동/강제 형변환 & printf 서식",
      summary: "정수 나눗셈 함정, 강제 캐스팅 (int), printf 서식 지정자를 완벽히 외워두세요.",
      points: [
        "<b>주요 자료형:</b> <code>int</code>(정수), <code>double</code>(실수), <code>char</code>(문자 1개, 작은따옴표 <code>'A'</code>), <code>boolean</code>(<code>true</code>/<code>false</code>), <code>String</code>(문자열, 큰따옴표)",
        "<b>printf 서식 지정자:</b> <code>%s</code>(문자열), <code>%d</code>(정수), <code>%c</code>(문자), <code>%b</code>(불리언), <code>%.1f</code>(소수 1자리), <code>%.2f</code>(소수 2자리), <code>%n</code>(OS 독립 줄바꿈)",
        "<b>자동 vs 강제 형변환:</b> <code>int → double</code>은 자동(<code>95 → 95.0</code>), <code>double → int</code>는 강제 캐스팅 <code>(int)</code> 필수(소수점 버림: <code>(int)68.9 → 68</code>)",
        "<b>평균 계산 함정:</b> <code>int / int</code>는 정수 나눗셈! 반드시 <code>(double) sum / 3</code> 또는 <code>sum / 3.0</code>으로 실수 변환!"
      ],
      code: `int sum = 90 + 85 + 78; // 253
double avg = (double) sum / 3; // 84.3333...
System.out.printf("총점: %d%n평균: %.2f%n", sum, avg);

int price = 12900;
double discountRate = 0.15;
int finalPrice = (int) (price * (1 - discountRate)); // 10965`
    },
    {
      id: "unit-io",
      badge: "단원 2 · 표준입출력",
      title: "Scanner vs BufferedReader 완벽 비교",
      summary: "시험에서 클래스 이름과 입력 도구(Scanner / BufferedReader) 조건을 꼭 확인하세요!",
      points: [
        "<b>Scanner:</b> <code>import java.util.Scanner;</code> / <code>nextInt()</code>는 공백·탭·줄바꿈을 모두 구분자로 자동 건너뜁니다. 마지막에 <code>scanner.close()</code>!",
        "<b>BufferedReader:</b> <code>import java.io.*;</code> / <code>main</code>에 <code>throws IOException</code> 선언 필수! <code>readLine()</code>은 한 줄 전체를 <code>String</code>으로 읽습니다.",
        "<b>한 줄에 여러 정수 (BufferedReader):</b> <code>String[] parts = reader.readLine().trim().split(\"\\\\s+\");</code> 후 <code>Integer.parseInt(parts[0])</code>!",
        "<b>안내 문구 주의:</b> <code>print()</code>는 줄바꿈 없음, <code>println()</code>은 줄바꿈 포함!"
      ],
      code: `// BufferedReader 한 줄 공백 분리 정석 패턴
BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
System.out.print("두 정수 입력: ");
String[] parts = reader.readLine().trim().split("\\s+");
int a = Integer.parseInt(parts[0]);
int b = Integer.parseInt(parts[1]);
System.out.println("덧셈 결과: " + (a + b));
reader.close();`
    },
    {
      id: "unit-cond",
      badge: "단원 3 · 조건문",
      title: "if / else if / else 설계 & 경계값 체크",
      summary: "입력 유효성 검사를 가장 먼저 배치하고, 독립 판별과 상호 배타적 판별을 구분하세요.",
      points: [
        "<b>범위 검사:</b> <code>0 &lt;= score &amp;&amp; score &lt;= 100</code> (Java에서 <code>0 &lt;= score &lt;= 100</code> 문법 오류!)",
        "<b>잘못된 입력 먼저 검사:</b> 놀이기구(<code>height &lt;= 0 || age &lt; 0</code>), 배송비(<code>weight &lt;= 0</code>), 삼각형(<code>a+b&lt;=c || a+c&lt;=b || b+c&lt;=a</code>)",
        "<b>독립 판별 vs 연결 판별:</b> 짝수/홀수와 3의 배수 판별(<code>NumberCheck</code>)은 서로 독립이므로 <code>if-else</code>를 2개 따로 작성!",
        "<b>윤년 공식 암기:</b> <code>(year % 4 == 0 &amp;&amp; year % 100 != 0) || (year % 400 == 0)</code>"
      ],
      code: `// 윤년 판별 공식
if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)) {
    System.out.println("윤년입니다.");
} else {
    System.out.println("평년입니다.");
}`
    },
    {
      id: "unit-array",
      badge: "단원 4 · 배열 & 메서드",
      title: "배열 순회, 정렬, ArrayList, 메서드 분리",
      summary: "실제 입력 개수(count) 관리, n == 0 예외 처리, 메서드 반환 타입(void vs int/double/boolean/String)이 핵심!",
      points: [
        "<b>빈 배열 방어:</b> <code>n == 0</code>이면 즉시 <code>\"점수가 없습니다.\"</code> 출력 후 종료 (0으로 나누기 / <code>scores[0]</code> IndexOutOfBounds 방지!)",
        "<b>초기값 0 vs 실제 입력 0점 구분:</b> 배열 크기(<code>5</code>) 대신 실제 입력 개수 변수 <code>count</code>만큼만 반복!",
        "<b>최솟값/최댓값 위치:</b> <code>min = scores[0]; minIdx = 0;</code>으로 초기화하고, <b>처음 나온 위치</b>를 유지하려면 <code>&lt;</code>, <code>&gt;</code> (등호 없이!) 비교. 출력할 때 <code>idx + 1</code>번!",
        "<b>원본 보존 정렬:</b> <code>int[] sorted = scores.clone();</code> 또는 새 배열 복사 후 이중 <code>for</code>문(버블/선택 정렬) 수행. 출력은 <code>Arrays.toString(arr)</code>!",
        "<b>ArrayList&lt;Integer&gt;:</b> <code>add(val)</code>, <code>size()</code>, <code>get(i)</code>, <code>isEmpty()</code>, <code>System.out.println(list)</code>는 <code>[80, 0]</code> 형식 자동 출력!"
      ],
      code: `// 이중 for문 오름차순 정렬 (Arrays.sort 금지 시)
int[] sorted = new int[n];
for (int i = 0; i < n; i++) sorted[i] = scores[i];

for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
        if (sorted[i] > sorted[j]) {
            int tmp = sorted[i];
            sorted[i] = sorted[j];
            sorted[j] = tmp;
        }
    }
}`
    }
  ],

  // 48개 고유 문제 전체
  problems: [
    // ================= 1. 자료형과 형변환 (5) =================
    {
      id: "t1", unit: "types", num: "자료형 1", finalPick: true, className: "Main",
      title: "변수 저장 및 printf() 한 줄씩 출력",
      desc: "이름(\"Lee\"), 나이(22), 키(178.3), 학생 여부(true)를 알맞은 자료형 변수에 저장한 뒤 printf()로 한 줄씩 출력하세요.",
      conditions: ["키는 소수점 첫째 자리까지 출력 (%.1f)", "줄바꿈은 %n 사용"],
      exampleIn: "(없음)",
      exampleOut: "이름: Lee\n나이: 22\n키: 178.3\n학생 여부: true",
      hints: ["String, int, double, boolean 자료형을 사용하세요.", "%s, %d, %.1f, %b 와 %n 서식을 사용합니다."],
      solution: `public class Main {
    public static void main(String[] args) {
        String name = "Lee";
        int age = 22;
        double height = 178.3;
        boolean isStudent = true;

        System.out.printf("이름: %s%n", name);
        System.out.printf("나이: %d%n", age);
        System.out.printf("키: %.1f%n", height);
        System.out.printf("학생 여부: %b%n", isStudent);
    }
}`
    },
    {
      id: "t2", unit: "types", num: "자료형 2", finalPick: true, className: "Main",
      title: "국·영·수 총점과 평균 출력",
      desc: "국어(90), 영어(85), 수학(78) 점수를 정수로 저장하고, 총점과 평균을 출력하세요.",
      conditions: ["평균은 소수점 둘째 자리까지 출력 (%.2f)"],
      exampleIn: "(없음)",
      exampleOut: "총점: 253\n평균: 84.33",
      hints: ["total / 3 은 정수 나눗셈이 되어 84가 됩니다!", "(double) total / 3 또는 total / 3.0 으로 실수 나눗셈을 하세요."],
      solution: `public class Main {
    public static void main(String[] args) {
        int korean = 90;
        int english = 85;
        int math = 78;

        int total = korean + english + math;
        double avg = total / 3.0;

        System.out.printf("총점: %d%n", total);
        System.out.printf("평균: %.2f%n", avg);
    }
}`
    },
    {
      id: "t3", unit: "types", num: "자료형 3", finalPick: true, className: "Main",
      title: "할인된 최종 가격 정수 출력",
      desc: "상품 원래 가격(12900)과 할인율(0.15)을 저장하고, 할인된 최종 가격을 정수로 출력하세요.",
      conditions: ["최종 가격은 정수로 출력"],
      exampleIn: "(없음)",
      exampleOut: "원래 가격: 12900원\n할인 가격: 10965원",
      hints: ["할인 가격 = price * (1 - discountRate) 입니다.", "double 결과를 (int)로 강제 형변환하세요."],
      solution: `public class Main {
    public static void main(String[] args) {
        int price = 12900;
        double discountRate = 0.15;
        int discountedPrice = (int) (price * (1 - discountRate));

        System.out.printf("원래 가격: %d원%n", price);
        System.out.printf("할인 가격: %d원%n", discountedPrice);
    }
}`
    },
    {
      id: "t4", unit: "types", num: "자료형 4", finalPick: true, className: "Main",
      title: "자동 형변환과 강제 형변환 확인",
      desc: "value1 = 95(정수)를 실수 변수에 넣는 자동 형변환과, value2 = 68.9(실수)를 정수로 바꾸는 강제 형변환 결과를 출력하세요.",
      conditions: ["자동 형변환과 강제 형변환 결과를 예시 형식대로 출력"],
      exampleIn: "(없음)",
      exampleOut: "자동 형 변환: 95.0\n강제 형 변환: 68",
      hints: ["double d = value1; 은 자동 형변환됩니다.", "int i = (int) value2; 는 소수점을 버립니다."],
      solution: `public class Main {
    public static void main(String[] args) {
        int value1 = 95;
        double value2 = 68.9;

        double autoCast = value1;
        int forceCast = (int) value2;

        System.out.println("자동 형 변환: " + autoCast);
        System.out.println("강제 형 변환: " + forceCast);
    }
}`
    },
    {
      id: "t5", unit: "types", num: "자료형 5", finalPick: true, className: "Main",
      title: "printf() 한 번으로 4개 값 이어서 출력",
      desc: "name=\"Kim\", grade='A', score=92.5, isPassed=true 를 저장하고 printf() 한 번으로 모두 출력하세요.",
      conditions: ["점수는 소수점 첫째 자리까지 출력 (%.1f)", "printf() 한 번으로 네 값을 모두 출력"],
      exampleIn: "(없음)",
      exampleOut: "Kim 학생의 학점은 A, 점수는 92.5점, 합격 여부: true",
      hints: ["grade는 char형('A')이므로 서식 지정자는 %c입니다.", "서식 문자열: \"%s 학생의 학점은 %c, 점수는 %.1f점, 합격 여부: %b%n\""],
      solution: `public class Main {
    public static void main(String[] args) {
        String name = "Kim";
        char grade = 'A';
        double score = 92.5;
        boolean isPassed = true;

        System.out.printf("%s 학생의 학점은 %c, 점수는 %.1f점, 합격 여부: %b%n",
                name, grade, score, isPassed);
    }
}`
    },

    // ================= 2. 표준입출력 (7) =================
    {
      id: "io1", unit: "io", num: "입출력 1", finalPick: true, className: "CalculatorScannerIO",
      title: "Scanner로 두 줄 정수 입력받아 더하기",
      desc: "정수를 한 줄에 하나씩 두 번 입력받아 더한 결과를 출력하세요. 입력 안내 문구는 print(), 결과는 println()으로 출력합니다.",
      conditions: ["클래스 이름: CalculatorScannerIO", "Scanner와 nextInt() 사용", "scanner.close() 호출"],
      exampleIn: "3\n4",
      exampleOut: "정수 입력: 정수 입력: 덧셈 결과: 7",
      hints: ["System.out.print(\"정수 입력: \"); 를 각 입력 전에 출력합니다.", "결과는 System.out.println(\"덧셈 결과: \" + (a + b));"],
      solution: `import java.util.Scanner;

public class CalculatorScannerIO {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.print("정수 입력: ");
        int a = scanner.nextInt();
        System.out.print("정수 입력: ");
        int b = scanner.nextInt();
        System.out.println("덧셈 결과: " + (a + b));
        scanner.close();
    }
}`
    },
    {
      id: "io2", unit: "io", num: "입출력 2", finalPick: true, className: "CalculatorBufferedReaderIO",
      title: "BufferedReader로 두 줄 정수 입력받아 더하기",
      desc: "BufferedReader로 정수를 한 줄에 하나씩 두 번 입력받아 합을 출력하세요.",
      conditions: ["클래스 이름: CalculatorBufferedReaderIO", "BufferedReader, InputStreamReader, readLine(), Integer.parseInt() 사용", "main에 throws IOException 선언", "reader.close() 호출"],
      exampleIn: "3\n4",
      exampleOut: "정수 입력: 정수 입력: 덧셈 결과: 7",
      hints: ["import java.io.BufferedReader; import java.io.InputStreamReader; import java.io.IOException;", "int a = Integer.parseInt(reader.readLine().trim());"],
      solution: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class CalculatorBufferedReaderIO {
    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        System.out.print("정수 입력: ");
        int a = Integer.parseInt(reader.readLine().trim());
        System.out.print("정수 입력: ");
        int b = Integer.parseInt(reader.readLine().trim());
        System.out.println("덧셈 결과: " + (a + b));
        reader.close();
    }
}`
    },
    {
      id: "io3", unit: "io", num: "입출력 3", finalPick: true, className: "CalculatorScannerIO2",
      title: "Scanner로 한 줄 공백 구분 두 정수 더하기",
      desc: "두 정수를 한 줄에 공백으로 구분하여 입력받고 합을 출력하세요.",
      conditions: ["클래스 이름: CalculatorScannerIO2", "nextInt() 두 번 호출", "scanner.close() 호출"],
      exampleIn: "3 4",
      exampleOut: "두 정수 입력: 덧셈 결과: 7",
      hints: ["Scanner는 공백을 구분자로 자동 인식하므로 nextInt()를 연속 두 번 호출하면 됩니다."],
      solution: `import java.util.Scanner;

public class CalculatorScannerIO2 {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.print("두 정수 입력: ");
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println("덧셈 결과: " + (a + b));
        scanner.close();
    }
}`
    },
    {
      id: "io4", unit: "io", num: "입출력 4", finalPick: true, className: "CalculatorBufferedReaderIO2",
      title: "BufferedReader로 한 줄 공백 구분 두 정수 더하기",
      desc: "readLine()을 한 번만 호출해 공백으로 구분된 두 정수의 합을 출력하세요.",
      conditions: ["클래스 이름: CalculatorBufferedReaderIO2", "readLine() 한 번만 호출", "trim()과 split(\"\\\\s+\") 후 Integer.parseInt() 변환", "reader.close() 호출"],
      exampleIn: "3 4",
      exampleOut: "두 정수 입력: 덧셈 결과: 7",
      hints: ["String[] tokens = reader.readLine().trim().split(\"\\\\s+\");", "Java 문자열 리터럴에서 역슬래시는 두 번(\\\\s+) 써야 합니다!"],
      solution: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class CalculatorBufferedReaderIO2 {
    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        System.out.print("두 정수 입력: ");
        String[] tokens = reader.readLine().trim().split("\\\\s+");
        int a = Integer.parseInt(tokens[0]);
        int b = Integer.parseInt(tokens[1]);
        System.out.println("덧셈 결과: " + (a + b));
        reader.close();
    }
}`
    },
    {
      id: "io5", unit: "io", num: "입출력 5", finalPick: true, className: "SwapPrint",
      title: "두 정수 순서 바꿔 출력하기",
      desc: "한 줄에 공백으로 구분된 두 정수 a, b를 입력받아 b a 순서로 출력하세요.",
      conditions: ["클래스 이름: SwapPrint", "산술 연산자 사용 금지", "Scanner 사용 및 close()"],
      exampleIn: "3 4",
      exampleOut: "바뀐 순서: 4 3",
      hints: ["계산 없이 b와 a 순서로 출력하면 됩니다."],
      solution: `import java.util.Scanner;

public class SwapPrint {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println("바뀐 순서: " + b + " " + a);
        scanner.close();
    }
}`
    },
    {
      id: "io6", unit: "io", num: "입출력 6", finalPick: true, className: "SumThree",
      title: "세 정수의 합 출력",
      desc: "한 줄에 공백으로 구분된 세 정수를 입력받아 모두 더한 값을 출력하세요.",
      conditions: ["클래스 이름: SumThree", "Scanner 사용, + 연산자만 사용", "scanner.close() 호출"],
      exampleIn: "1 2 3",
      exampleOut: "합계: 6",
      hints: ["nextInt() 세 번 호출 후 sum = a + b + c"],
      solution: `import java.util.Scanner;

public class SumThree {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        int c = scanner.nextInt();
        System.out.println("합계: " + (a + b + c));
        scanner.close();
    }
}`
    },
    {
      id: "io7", unit: "io", num: "입출력 7", finalPick: true, className: "PurchaseCalculator",
      title: "물건 가격과 개수로 총금액 계산",
      desc: "물건 한 개의 가격과 구매 개수를 입력받아 총금액(가격 * 개수)을 출력하세요.",
      conditions: ["클래스 이름: PurchaseCalculator", "Scanner 사용 및 close()"],
      exampleIn: "1500 3",
      exampleOut: "총금액: 4500원",
      hints: ["int total = price * count; 후 \"총금액: \" + total + \"원\" 출력"],
      solution: `import java.util.Scanner;

public class PurchaseCalculator {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int price = scanner.nextInt();
        int count = scanner.nextInt();
        System.out.println("총금액: " + (price * count) + "원");
        scanner.close();
    }
}`
    },

    // ================= 3. 조건문 활용 (10) =================
    {
      id: "c1", unit: "cond", num: "조건문 1", finalPick: true, className: "PassCheck",
      title: "합격/불합격 판정 및 공통 문장 출력",
      desc: "0~100 정수 점수를 입력받아 60점 이상이면 '합격입니다.', 아니면 '불합격입니다.' 출력 후 항상 '판정을 마쳤습니다.'를 출력하세요.",
      conditions: ["클래스 이름: PassCheck", "Scanner와 nextInt() 사용", "scanner.close() 호출"],
      exampleIn: "85",
      exampleOut: "합격입니다.\n판정을 마쳤습니다.",
      hints: ["if-else 바깥에 공통 문장을 배치하세요."],
      solution: `import java.util.Scanner;

public class PassCheck {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();

        if (score >= 60) {
            System.out.println("합격입니다.");
        } else {
            System.out.println("불합격입니다.");
        }
        System.out.println("판정을 마쳤습니다.");
        scanner.close();
    }
}`
    },
    {
      id: "c2", unit: "cond", num: "조건문 2", finalPick: true, className: "GradeCheck",
      title: "점수별 등급 출력 (A/B/C/D)",
      desc: "0~100 정수 점수를 입력받아 90이상 A등급, 80이상 B등급, 70이상 C등급, 70미만 D등급을 출력하세요.",
      conditions: ["클래스 이름: GradeCheck", "if, else if, else 사용", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "85",
      exampleOut: "B등급입니다.",
      hints: ["높은 점수 조건(>=90)부터 순서대로 else if로 내려오세요."],
      solution: `import java.util.Scanner;

public class GradeCheck {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();

        if (score >= 90) {
            System.out.println("A등급입니다.");
        } else if (score >= 80) {
            System.out.println("B등급입니다.");
        } else if (score >= 70) {
            System.out.println("C등급입니다.");
        } else {
            System.out.println("D등급입니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c3", unit: "cond", num: "조건문 3", finalPick: true, className: "ScoreRangeCheck",
      title: "유효한 점수(0~100) 범위 검사",
      desc: "정수를 입력받아 0~100 사이이면 '유효한 점수입니다.', 범위 밖이면 '잘못된 점수입니다.'를 출력하세요.",
      conditions: ["클래스 이름: ScoreRangeCheck", "논리 연산자(&&)로 두 비교식 결합", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "75",
      exampleOut: "유효한 점수입니다.",
      hints: ["0 <= score <= 100 불가! score >= 0 && score <= 100 사용"],
      solution: `import java.util.Scanner;

public class ScoreRangeCheck {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();

        if (score >= 0 && score <= 100) {
            System.out.println("유효한 점수입니다.");
        } else {
            System.out.println("잘못된 점수입니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c4", unit: "cond", num: "조건문 4", finalPick: true, className: "RideCheck",
      title: "놀이기구 탑승 가능 여부 판정",
      desc: "키(cm)와 나이를 입력받아 입력값 유효성(키<=0 || 나이<0)을 먼저 검사하고, 키>=120 && 나이>=8 기준으로 4가지 상태를 판정하세요.",
      conditions: ["클래스 이름: RideCheck", "입력값 검사에 ||, 탑승 판정에 && 사용", "입력값 검사를 가장 먼저 수행", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "119 8",
      exampleOut: "키가 부족합니다.",
      hints: ["1) height <= 0 || age < 0 먼저 체크", "2) height >= 120 && age >= 8 → 가능 / age >= 8 → 키 부족 / height >= 120 → 나이 부족 / else → 불가"],
      solution: `import java.util.Scanner;

public class RideCheck {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int height = scanner.nextInt();
        int age = scanner.nextInt();

        if (height <= 0 || age < 0) {
            System.out.println("입력을 확인하세요.");
        } else if (height >= 120 && age >= 8) {
            System.out.println("탑승 가능합니다.");
        } else if (age >= 8) {
            System.out.println("키가 부족합니다.");
        } else if (height >= 120) {
            System.out.println("나이가 부족합니다.");
        } else {
            System.out.println("탑승할 수 없습니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c5", unit: "cond", num: "조건문 5", finalPick: true, className: "NumberCheck",
      title: "짝수/홀수 및 3의 배수 독립 판별",
      desc: "정수를 입력받아 짝수/홀수 여부와 3의 배수 여부를 각각 독립된 if-else로 출력하세요.",
      conditions: ["클래스 이름: NumberCheck", "% 연산자와 == 0 비교만 사용 (음수 나머지 주의!)", "별도의 if-else 2개 작성", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "6",
      exampleOut: "짝수입니다.\n3의 배수입니다.",
      hints: ["음수 홀수는 n % 2 == -1 이므로 반드시 n % 2 == 0 으로 비교하세요!"],
      solution: `import java.util.Scanner;

public class NumberCheck {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        if (n % 2 == 0) {
            System.out.println("짝수입니다.");
        } else {
            System.out.println("홀수입니다.");
        }

        if (n % 3 == 0) {
            System.out.println("3의 배수입니다.");
        } else {
            System.out.println("3의 배수가 아닙니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c6", unit: "cond", num: "조건문 6", finalPick: true, className: "DeliveryFee",
      title: "택배 무게 및 빠른배송 배송비 계산",
      desc: "무게(kg)와 빠른배송(1/0)을 입력받아 1~5kg:3000원, 6~10kg:5000원, 11kg이상:8000원, 빠른배송 시 +2000원을 계산하세요. 무게<=0이면 안내 문구 출력.",
      conditions: ["클래스 이름: DeliveryFee", "잘못된 무게(<=0)를 가장 먼저 검사", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "6 0",
      exampleOut: "배송비: 5000원",
      hints: ["if (weight <= 0) 먼저 처리 후 else 블록에서 기본요금 결정 + if (fast == 1) fee += 2000;"],
      solution: `import java.util.Scanner;

public class DeliveryFee {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int weight = scanner.nextInt();
        int fast = scanner.nextInt();

        if (weight <= 0) {
            System.out.println("무게를 확인하세요.");
        } else {
            int fee;
            if (weight <= 5) {
                fee = 3000;
            } else if (weight <= 10) {
                fee = 5000;
            } else {
                fee = 8000;
            }
            if (fast == 1) {
                fee += 2000;
            }
            System.out.println("배송비: " + fee + "원");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c7", unit: "cond", num: "조건문 7", finalPick: true, className: "SimpleCalculator",
      title: "연산 번호 기반 사칙연산 계산기",
      desc: "정수 a, 연산번호 op(1:+, 2:-, 3:*, 4:/), 정수 b를 입력받아 계산 결과를 출력하세요. 4번에서 b==0이면 에러 문구, 1~4 외는 미지원 문구 출력.",
      conditions: ["클래스 이름: SimpleCalculator", "정수는 nextInt(), 연산자는 next()로 입력 (.equals() 비교 필수!)", "0으로 나누기 방어", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "7 1 3",
      exampleOut: "결과: 10",
      hints: ["입력 순서 주의! 예제 #1이 '7 1 3' (a, op, b 순서)입니다.", "op를 next()로 받으므로 op.equals(\"1\") 또는 switch(op) 사용!"],
      solution: `import java.util.Scanner;

public class SimpleCalculator {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        String op = scanner.next();
        int b = scanner.nextInt();

        if (op.equals("1")) {
            System.out.println("결과: " + (a + b));
        } else if (op.equals("2")) {
            System.out.println("결과: " + (a - b));
        } else if (op.equals("3")) {
            System.out.println("결과: " + (a * b));
        } else if (op.equals("4")) {
            if (b == 0) {
                System.out.println("0으로 나눌 수 없습니다.");
            } else {
                System.out.println("결과: " + (a / b));
            }
        } else {
            System.out.println("지원하지 않는 연산입니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c8", unit: "cond", num: "조건문 8", finalPick: true, className: "TriangleType",
      title: "삼각형 성립 여부 및 종류 판별",
      desc: "세 변의 길이를 입력받아 삼각형 성립 여부를 먼저 검사한 뒤 정삼각형/이등변삼각형/일반삼각형을 출력하세요.",
      conditions: ["클래스 이름: TriangleType", "삼각형 성립 여부를 가장 먼저 검사", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3 3 5",
      exampleOut: "이등변삼각형입니다.",
      hints: ["성립 불가 조건: a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a", "정삼각형(a==b && b==c)을 이등변삼각형(a==b || b==c || a==c)보다 먼저 검사!"],
      solution: `import java.util.Scanner;

public class TriangleType {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        int c = scanner.nextInt();

        if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
            System.out.println("삼각형이 아닙니다.");
        } else if (a == b && b == c) {
            System.out.println("정삼각형입니다.");
        } else if (a == b || b == c || a == c) {
            System.out.println("이등변삼각형입니다.");
        } else {
            System.out.println("일반삼각형입니다.");
        }
        scanner.close();
    }
}`
    },
    {
      id: "c9", unit: "cond", num: "조건문 9", finalPick: true, className: "MaxOfThree",
      title: "세 정수 중 최댓값 구하기",
      desc: "공백으로 구분된 세 정수 중 가장 큰 값을 Math.max 없이 if문으로 구해 출력하세요.",
      conditions: ["클래스 이름: MaxOfThree", "Math.max 등 라이브러리 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3 7 5",
      exampleOut: "최댓값: 7",
      hints: ["int max = a; 로 두고 if (b > max) max = b; if (c > max) max = c; 하면 아주 깔끔합니다!"],
      solution: `import java.util.Scanner;

public class MaxOfThree {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        int c = scanner.nextInt();

        int max = a;
        if (b > max) max = b;
        if (c > max) max = c;

        System.out.println("최댓값: " + max);
        scanner.close();
    }
}`
    },
    {
      id: "c10", unit: "cond", num: "조건문 10", finalPick: true, className: "LeapYear",
      title: "윤년 / 평년 판별",
      desc: "연도를 입력받아 (4의 배수 && 100의 배수 아님) 또는 (400의 배수)이면 윤년, 그 외 평년을 출력하세요.",
      conditions: ["클래스 이름: LeapYear", "Scanner와 nextInt() 사용", "scanner.close() 호출"],
      exampleIn: "2024",
      exampleOut: "윤년입니다.",
      hints: ["1900년은 100의 배수라 평년, 2000년은 400의 배수라 윤년입니다."],
      solution: `import java.util.Scanner;

public class LeapYear {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int year = scanner.nextInt();

        if ((year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)) {
            System.out.println("윤년입니다.");
        } else {
            System.out.println("평년입니다.");
        }
        scanner.close();
    }
}`
    },

    // ================= 4. 반복문 문제 (15) =================
    {
      id: "lp1", unit: "loop", num: "반복문 1", finalPick: false, className: "Countdown",
      title: "N부터 1까지 카운트다운 후 발사!",
      desc: "정수 N(1~100)을 입력받아 N부터 1까지 한 줄에 하나씩 출력하고 마지막에 '발사!'를 출력하세요.",
      conditions: ["클래스 이름: Countdown", "for문과 i-- 사용", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "5",
      exampleOut: "5\n4\n3\n2\n1\n발사!",
      hints: ["for (int i = n; i >= 1; i--)"],
      solution: `import java.util.Scanner;

public class Countdown {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = n; i >= 1; i--) {
            System.out.println(i);
        }
        System.out.println("발사!");
        scanner.close();
    }
}`
    },
    {
      id: "lp2", unit: "loop", num: "반복문 2", finalPick: false, className: "SumToN",
      title: "1부터 N까지의 합 구하기",
      desc: "정수 N(1~10,000)을 입력받아 1부터 N까지 모든 정수의 합을 구하세요.",
      conditions: ["클래스 이름: SumToN", "for문과 += 사용", "합계 변수는 반복문 밖에서 0으로 초기화", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "100",
      exampleOut: "5050",
      hints: ["int sum = 0; for (int i = 1; i <= n; i++) sum += i;"],
      solution: `import java.util.Scanner;

public class SumToN {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int sum = 0;

        for (int i = 1; i <= n; i++) {
            sum += i;
        }
        System.out.println(sum);
        scanner.close();
    }
}`
    },
    {
      id: "lp3", unit: "loop", num: "반복문 3", finalPick: false, className: "MultipleSum",
      title: "A~B 사이 K의 배수 개수와 합계",
      desc: "정수 A, B, K를 입력받아 A 이상 B 이하의 정수 중 K의 배수 개수와 합계를 출력하세요 (0과 음수 배수 포함).",
      conditions: ["클래스 이름: MultipleSum", "for로 A부터 B까지 반복", "%로 배수 판정 (i % k == 0)", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "1 20 3",
      exampleOut: "개수: 6\n합계: 63",
      hints: ["0 % k == 0 이고 (-6) % 2 == 0 이므로 i % k == 0 만 체크하면 음수/0 모두 자동 포함!"],
      solution: `import java.util.Scanner;

public class MultipleSum {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        int k = scanner.nextInt();

        int count = 0;
        int sum = 0;
        for (int i = a; i <= b; i++) {
            if (i % k == 0) {
                count++;
                sum += i;
            }
        }
        System.out.println("개수: " + count);
        System.out.println("합계: " + sum);
        scanner.close();
    }
}`
    },
    {
      id: "lp4", unit: "loop", num: "반복문 4", finalPick: false, className: "DigitSum",
      title: "각 자리 숫자의 합 구하기",
      desc: "양의 정수 N을 입력받아 각 자리 숫자를 모두 더한 값을 출력하세요 (예: 1234 → 10).",
      conditions: ["while (n > 0) 활용", "% 10 과 /= 10 사용", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "1234",
      exampleOut: "10",
      hints: ["n % 10 으로 1의 자리를 꺼내 sum에 더하고, n /= 10 으로 1의 자리를 버립니다."],
      solution: `import java.util.Scanner;

public class DigitSum {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int sum = 0;

        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        System.out.println(sum);
        scanner.close();
    }
}`
    },
    {
      id: "lp5", unit: "loop", num: "반복문 5", finalPick: false, className: "ScoreRetry",
      title: "유효한 점수(0~100)가 나올 때까지 재입력",
      desc: "0 이상 100 이하의 점수가 입력될 때까지 do-while로 다시 입력받고, 올바른 점수를 출력하세요.",
      conditions: ["클래스 이름: ScoreRetry", "do ~ while 사용, do 블록 안에서 입력", "범위 검사에 || 사용", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "-5\n120\n70",
      exampleOut: "70",
      hints: ["while (score < 0 || score > 100); — 세미콜론 잊지 마세요!"],
      solution: `import java.util.Scanner;

public class ScoreRetry {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score;

        do {
            score = scanner.nextInt();
        } while (score < 0 || score > 100);

        System.out.println(score);
        scanner.close();
    }
}`
    },
    {
      id: "lp6", unit: "loop", num: "반복문 6", finalPick: false, className: "CountUntilNegative",
      title: "음수 입력 전까지 0 이상 정수 개수·합계",
      desc: "정수를 계속 입력받다가 음수가 입력되면 멈추고, 그 전까지 0 이상 정수의 개수와 합계를 출력하세요.",
      conditions: ["클래스 이름: CountUntilNegative", "while (true)와 break 사용", "음수 검사를 누적보다 먼저 수행", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "10\n20\n30\n-1",
      exampleOut: "개수: 3\n합계: 60",
      hints: ["int x = scanner.nextInt(); if (x < 0) break; count++; sum += x;"],
      solution: `import java.util.Scanner;

public class CountUntilNegative {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int count = 0;
        int sum = 0;

        while (true) {
            int n = scanner.nextInt();
            if (n < 0) {
                break;
            }
            count++;
            sum += n;
        }
        System.out.println("개수: " + count);
        System.out.println("합계: " + sum);
        scanner.close();
    }
}`
    },
    {
      id: "lp7", unit: "loop", num: "반복문 7", finalPick: false, className: "SkipMultipleOfThree",
      title: "1~N 중 3의 배수 제외하고 출력",
      desc: "정수 N(1~100)을 입력받아 1부터 N까지 중 3의 배수를 제외하고 한 줄에 하나씩 출력하세요.",
      conditions: ["클래스 이름: SkipMultipleOfThree", "for로 1~N 반복 (continue 활용 추천)", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "10",
      exampleOut: "1\n2\n4\n5\n7\n8\n10",
      hints: ["if (i % 3 == 0) continue; System.out.println(i);"],
      solution: `import java.util.Scanner;

public class SkipMultipleOfThree {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            if (i % 3 == 0) {
                continue;
            }
            System.out.println(i);
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp8", unit: "loop", num: "반복문 8", finalPick: false, className: "MultiplicationTable",
      title: "2~9단 구구단 출력",
      desc: "2~9 사이 정수를 입력받아 해당 단의 구구단을 출력하세요. 범위를 벗어나면 안내 문구만 출력합니다.",
      conditions: ["클래스 이름: MultiplicationTable", "범위 밖이면 '2~9 사이의 정수를 입력하세요.' 출력 후 종료", "정상 범위면 for 1~9 반복", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "2",
      exampleOut: "2 x 1 = 2\n2 x 2 = 4\n...\n2 x 9 = 18",
      hints: ["if (dan < 2 || dan > 9) 먼저 검사!"],
      solution: `import java.util.Scanner;

public class MultiplicationTable {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int dan = scanner.nextInt();

        if (dan < 2 || dan > 9) {
            System.out.println("2~9 사이의 정수를 입력하세요.");
        } else {
            for (int i = 1; i <= 9; i++) {
                System.out.println(dan + " x " + i + " = " + (dan * i));
            }
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp9", unit: "loop", num: "반복문 9 ⭐별", finalPick: false, className: "StarRightTriangle",
      title: "오른쪽 정렬 직각삼각형 별찍기",
      desc: "정수 N(1~20)을 입력받아 N줄짜리 오른쪽 정렬 직각삼각형을 별(*)로 출력하세요.",
      conditions: ["중첩 for문 사용", "i번째 줄: 공백 N-i개, 별 i개", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "  *\n **\n***",
      hints: ["안쪽 for문 2개: 공백(n - i), 별(i)"],
      solution: `import java.util.Scanner;

public class StarRightTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= i; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp10", unit: "loop", num: "반복문 10 ⭐격자", finalPick: false, className: "Checkerboard",
      title: "#과 . 바둑판 무늬 출력 (R×C)",
      desc: "세로 R, 가로 C를 입력받아 #과 .이 번갈아 나오는 R×C 바둑판을 출력하세요.",
      conditions: ["클래스 이름: Checkerboard", "중첩 for문(i, j) 사용", "한 번에 문자 하나씩 출력", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3 5",
      exampleOut: "#.#.#\n.#.#.\n#.#.#",
      hints: ["(i + j) % 2 == 0 이면 '#', 아니면 '.'"],
      solution: `import java.util.Scanner;

public class Checkerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int r = scanner.nextInt();
        int c = scanner.nextInt();

        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                System.out.print((i + j) % 2 == 0 ? "#" : ".");
            }
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp11", unit: "loop", num: "반복문 11 ⭐별", finalPick: false, className: "StarReverseTriangle",
      title: "오른쪽 정렬 역직각삼각형 별찍기",
      desc: "9번 오른쪽 정렬 삼각형을 위아래로 뒤집은 모양을 출력하세요.",
      conditions: ["클래스 이름: StarReverseTriangle", "\"*\".repeat() 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "***\n **\n  *",
      hints: ["i=1..N 일 때 공백 i-1개, 별 N-i+1개"],
      solution: `import java.util.Scanner;

public class StarReverseTriangle {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= i - 1; j++) System.out.print(" ");
            for (int j = 1; j <= n - i + 1; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp12", unit: "loop", num: "반복문 12 ⭐별", finalPick: false, className: "StarInvertedPyramid",
      title: "이등변 역삼각형 (역피라미드) 별찍기",
      desc: "첫 줄에 별 2N-1개부터 양쪽에서 하나씩 줄어 마지막 줄에 별 1개가 남는 이등변 역삼각형을 출력하세요.",
      conditions: ["클래스 이름: StarInvertedPyramid", "\"*\".repeat() 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "*****\n ***\n  *",
      hints: ["i를 n부터 1까지 줄이면 공백(n - i), 별(2*i - 1)로 매우 깔끔합니다!"],
      solution: `import java.util.Scanner;

public class StarInvertedPyramid {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = n; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp13", unit: "loop", num: "반복문 13 ⭐별", finalPick: false, className: "StarDiamond",
      title: "다이아몬드 별찍기",
      desc: "전체 2N-1줄, 가운데 N번째 줄이 별 2N-1개인 다이아몬드를 출력하세요.",
      conditions: ["클래스 이름: StarDiamond", "전체 줄 수 2N-1", "\"*\".repeat() 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "  *\n ***\n*****\n ***\n  *",
      hints: ["윗부분(i=1..n)과 아랫부분(i=n-1..1) 두 개의 for문으로 나누세요."],
      solution: `import java.util.Scanner;

public class StarDiamond {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        for (int i = n - 1; i >= 1; i--) {
            for (int j = 1; j <= n - i; j++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp14", unit: "loop", num: "반복문 14 ⭐별", finalPick: false, className: "StarCheckerboard",
      title: "별이 엇갈려 놓인 N×N 바둑판",
      desc: "총 N줄, 매 줄 별 N개가 공백 1칸 간격으로 놓이며 홀수 인덱스 줄은 한 칸 밀려 보이게 출력하세요.",
      conditions: ["클래스 이름: StarCheckerboard", "줄마다 별 N개, 사이 공백 1칸", "\"*\".repeat() 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "* * *\n * * *\n* * *",
      hints: ["i=0..n-1일 때 i%2==1이면 앞 공백 1칸, 별은 j<n-1일 때만 뒤에 공백 1칸!"],
      solution: `import java.util.Scanner;

public class StarCheckerboard {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 0; i < n; i++) {
            if (i % 2 == 1) System.out.print(" ");
            for (int j = 0; j < n; j++) {
                System.out.print("*");
                if (j < n - 1) System.out.print(" ");
            }
            System.out.println();
        }
        scanner.close();
    }
}`
    },
    {
      id: "lp15", unit: "loop", num: "반복문 15 ⭐별", finalPick: false, className: "StarHollowDiamond",
      title: "속이 빈 다이아몬드 별찍기",
      desc: "테두리에만 별을 찍고 안쪽은 공백으로 비운 크기 N 다이아몬드를 출력하세요.",
      conditions: ["클래스 이름: StarHollowDiamond", "별 영역(2i-1칸)의 첫 칸과 마지막 칸만 *", "\"*\".repeat() 사용 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3",
      exampleOut: "  *\n * *\n*   *\n * *\n  *",
      hints: ["if (j == 1 || j == 2 * i - 1) System.out.print(\"*\"); else System.out.print(\" \");"],
      solution: `import java.util.Scanner;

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
}`
    },

    // ================= 5. 배열과 메서드 (11) =================
    {
      id: "a1", unit: "array", num: "배열 1", finalPick: false, className: "StoredAverage",
      title: "실제 입력한 점수만으로 합계·평균·최고점 구하기",
      desc: "최대 5개 배열에 -1이 나오거나 가득 찰 때까지 점수를 입력받고, 실제 입력 개수(count)만으로 합계·평균·최고점을 출력하세요.",
      conditions: ["클래스 이름: StoredAverage", "입력 반복은 while문", "합계·평균·최고점은 for문 하나로 count만큼만 반복", "평균 소수 둘째 자리 (%.2f)", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "80 0 -1",
      exampleOut: "저장 공간: 5\n입력 개수: 2\n합계: 80\n평균: 40.00\n최고점: 80",
      hints: ["while (count < scores.length) 안에서 -1 검사 후 저장", "count == 0 이면 \"점수가 없습니다.\" 출력!"],
      solution: `import java.util.Scanner;

public class StoredAverage {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int[] scores = new int[5];
        int count = 0;

        while (count < scores.length) {
            int s = scanner.nextInt();
            if (s == -1) break;
            scores[count++] = s;
        }

        System.out.println("저장 공간: " + scores.length);
        System.out.println("입력 개수: " + count);

        if (count == 0) {
            System.out.println("점수가 없습니다.");
        } else {
            int sum = 0;
            int max = scores[0];
            for (int i = 0; i < count; i++) {
                sum += scores[i];
                if (scores[i] > max) max = scores[i];
            }
            System.out.println("합계: " + sum);
            System.out.printf("평균: %.2f%n", (double) sum / count);
            System.out.println("최고점: " + max);
        }
        scanner.close();
    }
}`
    },
    {
      id: "a2", unit: "array", num: "배열 2", finalPick: false, className: "MinMaxPosition",
      title: "최저점·최고점 첫 위치와 점수 차이",
      desc: "점수 n개를 배열에 저장하고 최저점과 최고점이 처음 나온 위치(1번부터)와 점수 차이를 출력하세요.",
      conditions: ["클래스 이름: MinMaxPosition", "int 배열과 for문 사용", "n == 0 예외 처리", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "5\n80 95 60 0 70",
      exampleOut: "최저점: 0 (4번)\n최고점: 95 (2번)\n점수 차이: 95",
      hints: ["처음 나온 위치를 유지하려면 <=, >= 가 아니라 <, > 로 비교해야 합니다!", "위치는 인덱스 + 1 입니다."],
      solution: `import java.util.Scanner;

public class MinMaxPosition {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        if (n == 0) {
            System.out.println("점수가 없습니다.");
            scanner.close();
            return;
        }

        int[] scores = new int[n];
        for (int i = 0; i < n; i++) scores[i] = scanner.nextInt();

        int minIdx = 0, maxIdx = 0;
        for (int i = 1; i < n; i++) {
            if (scores[i] < scores[minIdx]) minIdx = i;
            if (scores[i] > scores[maxIdx]) maxIdx = i;
        }

        System.out.println("최저점: " + scores[minIdx] + " (" + (minIdx + 1) + "번)");
        System.out.println("최고점: " + scores[maxIdx] + " (" + (maxIdx + 1) + "번)");
        System.out.println("점수 차이: " + (scores[maxIdx] - scores[minIdx]));
        scanner.close();
    }
}`
    },
    {
      id: "a3", unit: "array", num: "배열 3", finalPick: false, className: "ScoreSpread",
      title: "평균, 모분산, 모표준편차 계산",
      desc: "점수 n개의 평균, 모분산(편차 제곱의 평균), 모표준편차(Math.sqrt)를 소수점 둘째 자리까지 출력하세요.",
      conditions: ["클래스 이름: ScoreSpread", "Math.sqrt 사용", "소수점 둘째 자리 출력 (%.2f)", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "5\n80 95 60 0 70",
      exampleOut: "평균: 61.00\n분산: 1064.00\n표준편차: 32.62",
      hints: ["1차 for문으로 평균 avg 계산 → 2차 for문으로 (scores[i] - avg) * (scores[i] - avg) 누적 후 n으로 나누기"],
      solution: `import java.util.Scanner;

public class ScoreSpread {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        if (n == 0) {
            System.out.println("점수가 없습니다.");
            scanner.close();
            return;
        }

        int[] scores = new int[n];
        int sum = 0;
        for (int i = 0; i < n; i++) {
            scores[i] = scanner.nextInt();
            sum += scores[i];
        }

        double avg = (double) sum / n;
        double varSum = 0;
        for (int i = 0; i < n; i++) {
            double diff = scores[i] - avg;
            varSum += diff * diff;
        }
        double variance = varSum / n;
        double stdDev = Math.sqrt(variance);

        System.out.printf("평균: %.2f%n", avg);
        System.out.printf("분산: %.2f%n", variance);
        System.out.printf("표준편차: %.2f%n", stdDev);
        scanner.close();
    }
}`
    },
    {
      id: "a4", unit: "array", num: "배열 4", finalPick: false, className: "ScoreSearch",
      title: "배열 선형 탐색 (첫 위치, 모든 위치, 개수)",
      desc: "점수 n개와 찾을 점수 target이 주어질 때 첫 위치, 모든 위치, 나온 횟수를 출력하세요.",
      conditions: ["클래스 이름: ScoreSearch", "for문 사용, 배열 정렬 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "4\n80 95 60 80\n80",
      exampleOut: "첫 위치: 1번\n모든 위치: 1번 4번\n개수: 2",
      hints: ["firstPos = -1 로 초기화하고 처음 찾았을 때만 저장, StringBuilder로 모든 위치 누적!"],
      solution: `import java.util.Scanner;

public class ScoreSearch {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] scores = new int[n];
        for (int i = 0; i < n; i++) scores[i] = scanner.nextInt();
        int target = scanner.nextInt();

        int firstPos = -1;
        int count = 0;
        StringBuilder positions = new StringBuilder();

        for (int i = 0; i < n; i++) {
            if (scores[i] == target) {
                if (firstPos == -1) firstPos = i + 1;
                if (count > 0) positions.append(" ");
                positions.append(i + 1).append("번");
                count++;
            }
        }

        if (count == 0) {
            System.out.println(target + "점을 찾지 못했습니다.");
        } else {
            System.out.println("첫 위치: " + firstPos + "번");
            System.out.println("모든 위치: " + positions);
            System.out.println("개수: " + count);
        }
        scanner.close();
    }
}`
    },
    {
      id: "a5", unit: "array", num: "배열 5", finalPick: false, className: "MedianScore",
      title: "이중 for문 정렬 & 중간값 출력",
      desc: "점수 n개를 원본 배열은 유지한 채 복사본을 이중 for문으로 오름차순 정렬하고 중간값을 출력하세요.",
      conditions: ["클래스 이름: MedianScore", "이중 for문 정렬, Arrays.sort 사용 금지", "중간값 %.2f 출력", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "4\n100 0 80 59",
      exampleOut: "원래 배열: [100, 0, 80, 59]\n정렬 후: [0, 59, 80, 100]\n중간값: 69.50",
      hints: ["홀수: sorted[n / 2], 짝수: (sorted[n / 2 - 1] + sorted[n / 2]) / 2.0"],
      solution: `import java.util.Arrays;
import java.util.Scanner;

public class MedianScore {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        if (n == 0) {
            System.out.println("점수가 없습니다.");
            scanner.close();
            return;
        }

        int[] original = new int[n];
        int[] sorted = new int[n];
        for (int i = 0; i < n; i++) {
            original[i] = scanner.nextInt();
            sorted[i] = original[i];
        }

        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                if (sorted[i] > sorted[j]) {
                    int tmp = sorted[i];
                    sorted[i] = sorted[j];
                    sorted[j] = tmp;
                }
            }
        }

        double median = (n % 2 == 1)
                ? sorted[n / 2]
                : (sorted[n / 2 - 1] + sorted[n / 2]) / 2.0;

        System.out.println("원래 배열: " + Arrays.toString(original));
        System.out.println("정렬 후: " + Arrays.toString(sorted));
        System.out.printf("중간값: %.2f%n", median);
        scanner.close();
    }
}`
    },
    {
      id: "a6", unit: "array", num: "배열 6", finalPick: false, className: "ArrayListScores",
      title: "ArrayList로 무제한 점수 입력 및 통계",
      desc: "-1이 나올 때까지 점수를 ArrayList<Integer>에 저장(0~100 밖은 경고 출력 후 제외)하고 목록·개수·평균·평균 이상 인원을 출력하세요.",
      conditions: ["클래스 이름: ArrayListScores", "ArrayList<Integer> 사용", "평균 %.2f 출력", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "60 101 70 80 90 100 50 -1",
      exampleOut: "범위 밖 점수입니다: 101\n점수 목록: [60, 70, 80, 90, 100, 50]\n개수: 6\n평균: 75.00\n평균 이상: 3명",
      hints: ["예제 #3을 잘 보세요! 0~100 범위를 벗어나면 \"범위 밖 점수입니다: \" + s 를 출력하고 리스트에 추가하지 않습니다."],
      solution: `import java.util.ArrayList;
import java.util.Scanner;

public class ArrayListScores {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        ArrayList<Integer> scores = new ArrayList<>();

        while (true) {
            int s = scanner.nextInt();
            if (s == -1) break;
            if (s < 0 || s > 100) {
                System.out.println("범위 밖 점수입니다: " + s);
                continue;
            }
            scores.add(s);
        }

        if (scores.isEmpty()) {
            System.out.println("점수가 없습니다.");
        } else {
            int sum = 0;
            for (int s : scores) sum += s;
            double avg = (double) sum / scores.size();

            int above = 0;
            for (int s : scores) {
                if (s >= avg) above++;
            }

            System.out.println("점수 목록: " + scores);
            System.out.println("개수: " + scores.size());
            System.out.printf("평균: %.2f%n", avg);
            System.out.println("평균 이상: " + above + "명");
        }
        scanner.close();
    }
}`
    },
    {
      id: "a7", unit: "array", num: "메서드 7", finalPick: false, className: "AddMethod",
      title: "두 정수의 합을 반환하는 add 메서드",
      desc: "정수 두 개를 입력받아 합을 반환하는 메서드 add를 호출해 결과를 출력하세요.",
      conditions: ["클래스 이름: AddMethod", "add 메서드 정의 및 호출", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3 4",
      exampleOut: "결과: 7",
      hints: ["public static int add(int a, int b) { return a + b; }"],
      solution: `import java.util.Scanner;

public class AddMethod {
    public static int add(int a, int b) {
        return a + b;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int a = scanner.nextInt();
        int b = scanner.nextInt();
        System.out.println("결과: " + add(a, b));
        scanner.close();
    }
}`
    },
    {
      id: "a8", unit: "array", num: "메서드 8", finalPick: false, className: "ScoreValidator",
      title: "boolean 반환 isValidScore 메서드",
      desc: "정수 n개를 입력받아 isValidScore(score)로 0~100 유효 여부를 출력하고 마지막에 유효 점수 개수를 출력하세요.",
      conditions: ["클래스 이름: ScoreValidator", "boolean 반환 isValidScore 메서드 작성 및 호출", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "4\n80 105 -1 0",
      exampleOut: "80: 유효\n105: 범위 밖\n-1: 범위 밖\n0: 유효\n유효한 점수: 2개",
      hints: ["public static boolean isValidScore(int score) { return score >= 0 && score <= 100; }"],
      solution: `import java.util.Scanner;

public class ScoreValidator {
    public static boolean isValidScore(int score) {
        return score >= 0 && score <= 100;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int validCount = 0;

        for (int i = 0; i < n; i++) {
            int s = scanner.nextInt();
            if (isValidScore(s)) {
                System.out.println(s + ": 유효");
                validCount++;
            } else {
                System.out.println(s + ": 범위 밖");
            }
        }
        System.out.println("유효한 점수: " + validCount + "개");
        scanner.close();
    }
}`
    },
    {
      id: "a9", unit: "array", num: "메서드 9", finalPick: false, className: "GradeMethod",
      title: "등급 문자열 반환 grade 메서드",
      desc: "점수 n개를 입력받아 90↑A, 80↑B, 70↑C, 60↑D, 미만 F, 범위 밖 '잘못된 점수'를 반환하는 grade 메서드를 작성하세요.",
      conditions: ["클래스 이름: GradeMethod", "String 반환 grade 메서드 작성", "grade 메서드 안에서 출력 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "4\n89 90 -1 101",
      exampleOut: "89점: B\n90점: A\n-1점: 잘못된 점수\n101점: 잘못된 점수",
      hints: ["grade 안에서 score < 0 || score > 100 을 가장 먼저 검사하고 \"잘못된 점수\" 반환!"],
      solution: `import java.util.Scanner;

public class GradeMethod {
    public static String grade(int score) {
        if (score < 0 || score > 100) return "잘못된 점수";
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        if (score >= 60) return "D";
        return "F";
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        for (int i = 0; i < n; i++) {
            int s = scanner.nextInt();
            System.out.println(s + "점: " + grade(s));
        }
        scanner.close();
    }
}`
    },
    {
      id: "a10", unit: "array", num: "메서드 10", finalPick: false, className: "ScoreSumAverage",
      title: "배열을 받는 sum, average 메서드",
      desc: "점수 n개를 배열에 저장한 뒤 배열을 매개변수로 받는 sum, average 메서드를 호출해 결과를 출력하세요.",
      conditions: ["클래스 이름: ScoreSumAverage", "배열을 받는 sum, average 메서드 작성", "평균 %.2f 출력, n==0 예외 처리", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "5\n80 95 60 0 70",
      exampleOut: "합계: 305\n평균: 61.00",
      hints: ["average(int[] scores) 안에서 sum(scores)를 재사용하면 깔끔합니다!"],
      solution: `import java.util.Scanner;

public class ScoreSumAverage {
    public static int sum(int[] scores) {
        int total = 0;
        for (int s : scores) total += s;
        return total;
    }

    public static double average(int[] scores) {
        return (double) sum(scores) / scores.length;
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();

        if (n == 0) {
            System.out.println("점수가 없습니다.");
            scanner.close();
            return;
        }

        int[] scores = new int[n];
        for (int i = 0; i < n; i++) scores[i] = scanner.nextInt();

        System.out.println("합계: " + sum(scores));
        System.out.printf("평균: %.2f%n", average(scores));
        scanner.close();
    }
}`
    },
    {
      id: "a11", unit: "array", num: "메서드 11", finalPick: false, className: "ScoreReport",
      title: "maxScore & void printReport 메서드",
      desc: "점수 배열을 받아 개수·합계·평균·최고점을 출력하는 void printReport와 최고점을 반환하는 maxScore 메서드를 작성하세요.",
      conditions: ["클래스 이름: ScoreReport", "최고점 반환 maxScore 메서드", "void printReport 메서드에서 출력", "n==0이면 maxScore 호출 금지", "Scanner 사용 및 scanner.close() 호출"],
      exampleIn: "3\n90 80 60",
      exampleOut: "개수: 3\n합계: 230\n평균: 76.67\n최고점: 90",
      hints: ["printReport 안에서 if (scores.length == 0) 체크 후 return 하면 maxScore가 호출되지 않습니다."],
      solution: `import java.util.Scanner;

public class ScoreReport {
    public static int maxScore(int[] scores) {
        int max = scores[0];
        for (int i = 1; i < scores.length; i++) {
            if (scores[i] > max) max = scores[i];
        }
        return max;
    }

    public static void printReport(int[] scores) {
        if (scores.length == 0) {
            System.out.println("점수가 없습니다.");
            return;
        }
        int sum = 0;
        for (int s : scores) sum += s;
        System.out.println("개수: " + scores.length);
        System.out.println("합계: " + sum);
        System.out.printf("평균: %.2f%n", (double) sum / scores.length);
        System.out.println("최고점: " + maxScore(scores));
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        int[] scores = new int[n];
        for (int i = 0; i < n; i++) scores[i] = scanner.nextInt();

        printReport(scores);
        scanner.close();
    }
}`
    }
  ],

  // 과제 범위 객관식 퀴즈 (16문제)
  staticQuizzes: [
    {
      id: "aq1",
      topic: "자료형·형변환",
      question: "다음 코드의 출력 결과로 올바른 것은?",
      code: `int korean = 90, english = 85, math = 78;\ndouble avg = (korean + english + math) / 3;\nSystem.out.printf("%.2f", avg);`,
      options: ["84.33", "84.00", "84", "컴파일 에러"],
      answer: 1,
      explanation: "(90+85+78)/3은 int/int 정수 나눗셈이므로 84가 먼저 계산된 뒤 double 84.0으로 자동 변환되어 84.00이 출력됩니다! 84.33을 얻으려면 3.0으로 나눠야 합니다."
    },
    {
      id: "aq2",
      topic: "자료형·형변환",
      question: "System.out.printf()에서 char형 변수와 OS 독립적 줄바꿈을 나타내는 서식 지정자 조합은?",
      options: ["%s, \\n", "%c, %n", "%d, %n", "%ch, %nl"],
      answer: 1,
      explanation: "단일 문자(char)는 %c, 플랫폼 독립적 줄바꿈은 %n 입니다."
    },
    {
      id: "aq3",
      topic: "표준입출력",
      question: "BufferedReader의 readLine()을 사용할 때 main 메서드 선언부에 반드시 추가하거나 try-catch로 처리해야 하는 예외는?",
      options: ["NumberFormatException", "NullPointerException", "IOException", "InputMismatchException"],
      answer: 2,
      explanation: "readLine()과 close()는 Checked Exception인 IOException을 던지므로 main 메서드에 throws IOException을 선언해야 합니다."
    },
    {
      id: "aq4",
      topic: "표준입출력",
      question: "BufferedReader로 한 줄에 공백으로 구분된 두 정수를 입력받을 때, 연속된 공백까지 안전하게 분리하는 split 정규식 인자는?",
      options: ["split(\" \")", "split(\"\\\\s+\")", "split(\"\\n\")", "split(\",\")"],
      answer: 1,
      explanation: "trim().split(\"\\\\s+\")은 앞뒤 공백을 제거하고 하나 이상의 공백/탭 문자를 기준으로 문자열을 분리합니다."
    },
    {
      id: "aq5",
      topic: "조건문",
      question: "윤년(LeapYear) 판별 조건식으로 올바른 것은?",
      options: [
        "(year % 4 == 0) || (year % 100 != 0 && year % 400 == 0)",
        "(year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)",
        "year % 4 == 0 && year % 400 == 0",
        "year % 4 == 0 || year % 100 == 0"
      ],
      answer: 1,
      explanation: "4의 배수이면서 100의 배수가 아니거나, 400의 배수이면 윤년입니다. (1900→평년, 2000→윤년, 2024→윤년)"
    },
    {
      id: "aq6",
      topic: "조건문",
      question: "세 변 a, b, c가 삼각형을 이룰 수 없는 조건으로 올바른 것은? (a, b, c는 양수)",
      options: [
        "a + b < c && a + c < b && b + c < a",
        "a + b <= c || a + c <= b || b + c <= a",
        "a == b && b == c",
        "a + b > c || a + c > b"
      ],
      answer: 1,
      explanation: "어느 두 변의 합이라도 나머지 한 변보다 작거나 같으면(<=) 삼각형이 될 수 없습니다."
    },
    {
      id: "aq7",
      topic: "배열",
      question: "StoredAverage 문제에서 크기 5인 int 배열에 80, 0, -1을 입력했을 때, 실제 입력한 0점과 빈 칸의 초기값 0을 구분하는 올바른 방법은?",
      options: [
        "배열 값이 0이 아닌 요소만 센다",
        "실제 입력한 개수를 별도의 count 변수에 기록해 count만큼만 반복한다",
        "배열을 null로 초기화한다",
        "scores.length로 평균을 나눈다"
      ],
      answer: 1,
      explanation: "int 배열의 기본 초기값은 0이므로 값으로 구분할 수 없습니다. 실제 입력 개수 count 변수를 두고 0 ~ count-1 까지만 순회해야 합니다."
    },
    {
      id: "aq8",
      topic: "배열",
      question: "MinMaxPosition 문제에서 점수 배열이 [80, 95, 60, 95]일 때 최고점이 '처음' 나온 위치를 유지하려면 비교 조건을 어떻게 써야 하는가?",
      options: [
        "if (scores[i] >= scores[maxIdx]) maxIdx = i;",
        "if (scores[i] > scores[maxIdx]) maxIdx = i;",
        "if (scores[i] == scores[maxIdx]) maxIdx = i;",
        "if (scores[i] != scores[maxIdx]) maxIdx = i;"
      ],
      answer: 1,
      explanation: "엄격한 부등호(>)를 써야 같은 최댓값이 뒤에 다시 나와도 maxIdx가 덮어씌워지지 않고 첫 위치(2번)가 유지됩니다."
    },
    {
      id: "aq9",
      topic: "배열",
      question: "배열 길이가 짝수(n = 4)이고 오름차순 정렬된 배열이 [0, 59, 80, 100]일 때, 중간값(Median)을 구하는 올바른 식은?",
      options: [
        "sorted[n / 2]",
        "(sorted[n / 2 - 1] + sorted[n / 2]) / 2",
        "(sorted[n / 2 - 1] + sorted[n / 2]) / 2.0",
        "(sorted[0] + sorted[n - 1]) / 2.0"
      ],
      answer: 2,
      explanation: "가운데 두 인덱스 n/2 - 1(1번: 59)과 n/2(2번: 80)의 평균을 실수 나눗셈(/ 2.0)으로 구해야 69.50이 나옵니다."
    },
    {
      id: "aq10",
      topic: "ArrayList",
      question: "ArrayList<Integer> list 의 원소 개수를 구하는 메서드는?",
      options: ["list.length", "list.length()", "list.size()", "list.count()"],
      answer: 2,
      explanation: "배열은 arr.length(필드), String은 str.length()(메서드), ArrayList는 list.size()(메서드)입니다! 시험 단골 함정!"
    },
    {
      id: "aq11",
      topic: "메서드",
      question: "GradeMethod 문제의 필수 조건 'grade 메서드 안에서 출력하지 않는다'를 만족하는 올바른 메서드 시그니처는?",
      options: [
        "public static void grade(int score)",
        "public static String grade(int score)",
        "public static int grade(String score)",
        "public static boolean grade(int score)"
      ],
      answer: 1,
      explanation: "등급 문자열(\"A\", \"잘못된 점수\" 등)을 반환(return)하고 main에서 출력해야 하므로 반환 타입은 String입니다."
    },
    {
      id: "aq12",
      topic: "메서드",
      question: "ScoreReport 문제에서 점수가 0개(n = 0)일 때 maxScore(scores)를 호출하면 어떤 예외가 발생할 수 있는가?",
      options: [
        "ArithmeticException",
        "ArrayIndexOutOfBoundsException",
        "NumberFormatException",
        "ClassCastException"
      ],
      answer: 1,
      explanation: "길이가 0인 배열에서 scores[0]에 접근하면 ArrayIndexOutOfBoundsException이 발생하므로, 호출 전에 scores.length == 0 검사가 필수입니다."
    }
  ]
};
