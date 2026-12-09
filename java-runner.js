// java-runner.js — 브라우저 내 Java 정적 조건 검사 + 시험 함정 첨삭 + 미니 Java 실행기 (무한루프 방지 포함)

window.JAVA_RUNNER = (function () {
  // 1) Java printf 포맷터 (%s, %d, %c, %b, %.nf, %n 지원)
  function formatPrintf(fmt, args) {
    let idx = 0;
    return String(fmt).replace(/%(?:(\.\d+)?([sdfcbn%]))/g, (match, prec, spec) => {
      if (spec === "%") return "%";
      if (spec === "n") return "\n";
      const val = args[idx++];
      if (spec === "d") return String(Math.trunc(Number(val)));
      if (spec === "f") {
        const digits = prec ? parseInt(prec.slice(1), 10) : 6;
        return Number(val).toFixed(digits);
      }
      if (spec === "b") return val ? "true" : "false";
      if (spec === "c") return String(val).charAt(0);
      return String(val);
    });
  }

  // 2) 주석/문자열 제거 버전 (정적 분석 시 오탐 방지)
  function stripCommentsAndStrings(code) {
    return String(code)
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/\/\/[^\n]*/g, " ")
      .replace(/"(?:\\.|[^"\\])*"/g, '""')
      .replace(/'(?:\\.|[^'\\])*'/g, "''");
  }

  // 3) 기본 문법 & 괄호/세미콜론 검사
  function checkSyntaxBasics(code) {
    const errors = [];
    const advice = [];
    const stripped = stripCommentsAndStrings(code);

    // 괄호 짝 검사
    const stack = [];
    const pairs = { "{": "}", "(": ")", "[": "]" };
    const closers = { "}": "{", ")": "(", "]": "[" };
    const lines = stripped.split("\n");
    for (let ln = 0; ln < lines.length; ln++) {
      for (const ch of lines[ln]) {
        if (pairs[ch]) stack.push({ ch, ln: ln + 1 });
        else if (closers[ch]) {
          if (!stack.length || stack[stack.length - 1].ch !== closers[ch]) {
            errors.push(`${ln + 1}번째 줄: 닫는 기호 '${ch}'의 짝이 맞지 않습니다.`);
          } else {
            stack.pop();
          }
        }
      }
    }
    if (stack.length) {
      const top = stack[stack.length - 1];
      errors.push(`${top.ln}번째 줄에서 열린 '${top.ch}'가 닫히지 않았습니다.`);
    }

    // 세미콜론 누락 의심 줄 검사
    const rawLines = code.split("\n");
    rawLines.forEach((raw, i) => {
      const t = raw.replace(/\/\/.*$/, "").trim();
      if (!t) return;
      if (/^(public|private|protected|class|if|else|for|while|do|switch|case|default|try|catch|finally|\{|\}|\/\*|\*)/.test(t)) return;
      if (t.endsWith(";") || t.endsWith("{") || t.endsWith("}") || t.endsWith(",") || t.endsWith(":")) return;
      // 다음 줄이 이어지는 식(.이나 +나 ?나 :)이 아닌 경우만
      const nextT = (rawLines[i + 1] || "").trim();
      if (/^[.+?:|&)]/.test(nextT) || t.endsWith("(") || t.endsWith("+") || t.endsWith("?") || t.endsWith(":")) return;
      errors.push(`${i + 1}번째 줄 끝에 세미콜론(;)이 빠진 것 같습니다: ${t.slice(0, 45)}`);
    });

    // 자주 틀리는 시험 함정 첨삭
    if (/System\.out\.(?:print|println|printf)\s*=/.test(stripped)) {
      errors.push("출력 메서드 뒤에 '='를 붙였습니다! 'System.out.printf=(...)'가 아니라 'System.out.printf(...)'처럼 괄호로 바로 호출해야 합니다.");
    }
    if (/\b\d+\s*<=?\s*[A-Za-z_]\w*\s*<=?\s*\d+/.test(stripped)) {
      errors.push("Java에서는 '0 <= score <= 100'처럼 비교 연산자를 연달아 쓸 수 없습니다. 'score >= 0 && score <= 100'으로 작성하세요!");
    }
    if (/\bfor\s*\([^)]*\)\s*;/.test(stripped)) {
      errors.push("for(...) 바로 뒤에 세미콜론(;)이 붙어 있습니다! 반복문 본문이 실행되지 않는 치명적 버그입니다.");
    }
    if (/\.equals\s*\(/.test(code) === false && /\b(op|str|name|input)\s*==\s*""/.test(stripped)) {
      advice.push("문자열 비교에 '=='를 사용했습니다! Java에서 문자열 내용 비교는 반드시 .equals()를 사용하세요. (교수님 강조 포인트)");
    }
    if (/%\s*2\s*==\s*1/.test(stripped)) {
      advice.push("홀수 판별에 '% 2 == 1'을 쓰면 음수 홀수(-5 % 2 == -1)에서 실패합니다! '% 2 != 0' 또는 '% 2 == 0'을 권장합니다.");
    }
    if (/\/\s*3\b/.test(stripped) && !/3\.0|\(\s*double\s*\)/.test(stripped)) {
      advice.push("정수끼리 나눗셈(/ 3)을 하면 소수점이 버려집니다! 평균 계산 시 (double) 형변환이나 3.0으로 나누세요.");
    }

    return { errors, advice };
  }

  // 4) 문제 필수 조건 자동 검증
  function checkConditions(code, problem) {
    const stripped = stripCommentsAndStrings(code);
    const checks = [];

    // 클래스 이름 체크
    const classRegex = new RegExp(`class\\s+${problem.className}\\b`);
    const hasClass = classRegex.test(stripped);
    checks.push({
      label: `클래스 이름: ${problem.className}`,
      pass: hasClass,
      tip: hasClass ? "" : `public class ${problem.className} 으로 클래스 이름을 맞춰주세요.`
    });

    // main 메서드 체크
    const hasMain = /static\s+void\s+main\s*\(/.test(stripped);
    checks.push({
      label: "main 메서드 선언",
      pass: hasMain,
      tip: hasMain ? "" : "public static void main(String[] args) 가 필요합니다."
    });

    // 각 필수 조건 항목별 스마트 검사
    for (const cond of problem.conditions) {
      let pass = true;
      let tip = "";

      if (cond.includes("클래스 이름")) {
        pass = hasClass;
        tip = pass ? "" : `클래스 이름을 ${problem.className}으로 작성해야 합니다.`;
      } else if (cond.includes("BufferedReader")) {
        const okBR = /BufferedReader/.test(stripped) && /InputStreamReader/.test(stripped) && /readLine\s*\(/.test(stripped);
        pass = okBR;
        tip = pass ? "" : "BufferedReader, InputStreamReader, readLine()을 사용하세요.";
      } else if (cond.includes("throws IOException")) {
        pass = /throws\s+IOException/.test(stripped);
        tip = pass ? "" : "main 메서드 선언에 throws IOException을 추가하세요.";
      } else if (cond.includes("reader.close")) {
        pass = /\.close\s*\(\s*\)/.test(stripped);
        tip = pass ? "" : "입력을 마친 뒤 reader.close()를 호출하세요.";
      } else if (cond.includes("Scanner") || cond.includes("scanner.close")) {
        const usesScanner = /Scanner/.test(stripped);
        const closes = /\.close\s*\(\s*\)/.test(stripped);
        pass = usesScanner && closes;
        tip = !usesScanner ? "Scanner를 선언해 입력을 받으세요." : (!closes ? "마지막에 scanner.close()를 호출하세요." : "");
      } else if (cond.includes("%.1f")) {
        pass = /%\.1f/.test(code);
        tip = pass ? "" : "printf()에서 소수 첫째 자리 서식 %.1f 를 사용하세요.";
      } else if (cond.includes("%.2f")) {
        pass = /%\.2f/.test(code);
        tip = pass ? "" : "printf()에서 소수 둘째 자리 서식 %.2f 를 사용하세요.";
      } else if (cond.includes("%n")) {
        pass = /%n/.test(code);
        tip = pass ? "" : "printf() 줄바꿈으로 %n 을 사용하세요.";
      } else if (cond.includes("printf() 한 번")) {
        const cnt = (code.match(/\.printf\s*\(/g) || []).length;
        pass = cnt === 1;
        tip = pass ? "" : `printf()를 정확히 1번만 호출해야 합니다 (현재 ${cnt}번).`;
      } else if (cond.includes("repeat() 사용 금지") || cond.includes("repeat") && cond.includes("금지")) {
        pass = !/\.repeat\s*\(/.test(stripped);
        tip = pass ? "" : "시험 금지 조건입니다! .repeat() 대신 중첩 for문을 사용하세요.";
      } else if (cond.includes("Math.max") && cond.includes("금지")) {
        pass = !/Math\.max\s*\(/.test(stripped);
        tip = pass ? "" : "Math.max() 대신 if문으로 최댓값을 구하세요.";
      } else if (cond.includes("Arrays.sort") && cond.includes("금지")) {
        pass = !/Arrays\.sort\s*\(/.test(stripped);
        tip = pass ? "" : "Arrays.sort() 대신 이중 for문으로 직접 정렬하세요.";
      } else if (cond.includes("do ~ while")) {
        pass = /\bdo\s*\{[\s\S]*\}\s*while\s*\(/.test(stripped);
        tip = pass ? "" : "do { ... } while (...); 구문을 사용하세요.";
      } else if (cond.includes("while (true)") && cond.includes("break")) {
        pass = /while\s*\(\s*true\s*\)/.test(stripped) && /\bbreak\s*;/.test(stripped);
        tip = pass ? "" : "while (true) 와 break; 를 함께 사용하세요.";
      } else if (cond.includes("i--")) {
        pass = /i--|--i/.test(stripped);
        tip = pass ? "" : "for문 변화식에 i-- 를 사용하세요.";
      } else if (cond.includes("ArrayList")) {
        pass = /ArrayList/.test(stripped);
        tip = pass ? "" : "ArrayList<Integer>를 사용해 점수를 저장하세요.";
      } else if (cond.includes("Math.sqrt")) {
        pass = /Math\.sqrt\s*\(/.test(stripped);
        tip = pass ? "" : "표준편차 계산에 Math.sqrt()를 사용하세요.";
      } else if (cond.includes("add 메서드")) {
        pass = /static\s+int\s+add\s*\(/.test(stripped);
        tip = pass ? "" : "public static int add(int a, int b) 메서드를 정의하세요.";
      } else if (cond.includes("isValidScore")) {
        pass = /static\s+boolean\s+isValidScore\s*\(/.test(stripped);
        tip = pass ? "" : "public static boolean isValidScore(int score) 메서드를 정의하세요.";
      } else if (cond.includes("grade 메서드")) {
        if (cond.includes("출력 금지")) {
          const m = code.match(/static\s+String\s+grade\s*\([^)]*\)\s*\{([\s\S]*?)\n\s*\}/);
          pass = !m || !/System\.out/.test(m[1]);
          tip = pass ? "" : "grade 메서드 안에서는 출력하지 말고 문자열만 return 하세요.";
        } else {
          pass = /static\s+String\s+grade\s*\(/.test(stripped);
          tip = pass ? "" : "public static String grade(int score) 메서드를 정의하세요.";
        }
      } else if (cond.includes("sum, average")) {
        pass = /static\s+int\s+sum\s*\(/.test(stripped) && /static\s+double\s+average\s*\(/.test(stripped);
        tip = pass ? "" : "배열을 받는 sum, average 메서드를 모두 정의하세요.";
      } else if (cond.includes("maxScore")) {
        pass = /static\s+int\s+maxScore\s*\(/.test(stripped);
        tip = pass ? "" : "최고점을 반환하는 maxScore 메서드를 정의하세요.";
      } else if (cond.includes("printReport")) {
        pass = /static\s+void\s+printReport\s*\(/.test(stripped);
        tip = pass ? "" : "보고서를 출력하는 void printReport 메서드를 정의하세요.";
      } else if (cond.includes("&&") || cond.includes("||")) {
        if (cond.includes("||") && cond.includes("&&")) {
          pass = /\|\|/.test(stripped) && /&&/.test(stripped);
          tip = pass ? "" : "|| 와 && 논리 연산자를 모두 사용하세요.";
        } else if (cond.includes("||")) {
          pass = /\|\|/.test(stripped);
          tip = pass ? "" : "|| 논리 연산자를 사용하세요.";
        } else {
          pass = /&&/.test(stripped);
          tip = pass ? "" : "&& 논리 연산자를 사용하세요.";
        }
      } else {
        // 일반 설명 조건은 패스하되 표시
        pass = true;
      }

      checks.push({ label: cond, pass, tip });
    }

    return checks;
  }

  // 균형 괄호를 지원하는 (int) 캐스팅 변환
  function replaceIntCasts(src) {
    let out = src;
    let idx;
    while ((idx = out.search(/\(\s*int\s*\)/)) !== -1) {
      const m = out.slice(idx).match(/^\(\s*int\s*\)\s*/);
      const afterStart = idx + m[0].length;
      if (out[afterStart] === "(") {
        let depth = 0;
        let end = afterStart;
        while (end < out.length) {
          if (out[end] === "(") depth++;
          else if (out[end] === ")") {
            depth--;
            if (depth === 0) { end++; break; }
          }
          end++;
        }
        const inner = out.slice(afterStart, end);
        out = out.slice(0, idx) + `Math.trunc${inner}` + out.slice(end);
      } else {
        const rest = out.slice(afterStart);
        const term = rest.match(/^[A-Za-z_0-9.]+(?:\([^)]*\))?/);
        const tStr = term ? term[0] : "0";
        out = out.slice(0, idx) + `Math.trunc(${tStr})` + out.slice(afterStart + tStr.length);
      }
    }
    return out;
  }

  // 5) 미니 Java -> JS 변환 및 안전 실행기
  function transpileJavaToJS(javaCode) {
    // 문자열/주석 보호
    const tokens = [];
    let safe = String(javaCode)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/[^\n]*/g, "")
      .replace(/"(?:\\.|[^"\\])*"/g, (m) => {
        tokens.push(m);
        return `__STR_${tokens.length - 1}__`;
      })
      .replace(/'(?:\\.|[^'\\])*'/g, (m) => {
        tokens.push(m);
        return `__STR_${tokens.length - 1}__`;
      });

    // import / package 제거
    safe = safe.replace(/^\s*(import|package)\s+[^;]+;/gm, "");

    // 바깥 class 선언 제거 (안쪽 본문 추출)
    const classIdx = safe.search(/\bclass\s+\w+\s*\{/);
    if (classIdx !== -1) {
      const openBrace = safe.indexOf("{", classIdx);
      const closeBrace = safe.lastIndexOf("}");
      if (openBrace !== -1 && closeBrace > openBrace) {
        safe = safe.slice(openBrace + 1, closeBrace);
      }
    }

    // double 변수 이름 수집 (println 시 95 -> 95.0 출력 보정용)
    const doubleVars = new Set();
    const dMatches = safe.matchAll(/\bdouble\s+([A-Za-z_]\w*)/g);
    for (const dm of dMatches) doubleVars.add(dm[1]);

    // 메서드 선언 변환: public static TYPE name(Type a, Type[] b) [throws ...] {
    safe = safe.replace(
      /(?:public|private|protected)?\s*static\s+(?:void|int|double|float|long|short|byte|char|boolean|String|int\[\]|double\[\]|String\[\])\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s]+)?\{/g,
      (_, name, params) => {
        const cleanParams = params
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => {
            const parts = p.split(/\s+/);
            return parts[parts.length - 1].replace(/\[\]/g, "");
          })
          .join(", ");
        return `function ${name}(${cleanParams}) {`;
      }
    );

    // Enhanced for-each: for (int s : scores) -> for (let s of scores)
    safe = safe.replace(
      /\bfor\s*\(\s*(?:int|double|float|long|short|byte|char|boolean|String|Integer)\s+(\w+)\s*:\s*([^)]+)\)/g,
      "for (let $1 of $2)"
    );

    // 일반 변수 선언: Scanner / BufferedReader / ArrayList / StringBuilder / 배열 / 기본형
    safe = safe.replace(/new\s+Scanner\s*\(\s*System\.in\s*\)/g, "new __Scanner(__INPUT)");
    safe = safe.replace(/new\s+BufferedReader\s*\(\s*new\s+InputStreamReader\s*\(\s*System\.in\s*\)\s*\)/g, "new __BufferedReader(__INPUT)");
    safe = safe.replace(/new\s+ArrayList\s*<[^>]*>\s*\(\s*\)/g, "new __ArrayList()");
    safe = safe.replace(/new\s+StringBuilder\s*\(\s*\)/g, "new __StringBuilder()");
    safe = safe.replace(/new\s+(?:int|double|float|long|short|byte)\s*\[([^\]]+)\]/g, "new Array($1).fill(0)");
    safe = safe.replace(/new\s+String\s*\[([^\]]+)\]/g, "new Array($1).fill('')");

    // 타입 선언 키워드 -> let
    safe = safe.replace(
      /\b(?:Scanner|BufferedReader|StringBuilder|ArrayList\s*<[^>]*>|String|int|double|float|long|short|byte|char|boolean)(?:\s*\[\s*\])?\s+(?=[A-Za-z_]\w*)/g,
      "let "
    );

    // 강제 형변환 (int) expr -> Math.trunc(...), (double) expr -> 1.0 * expr
    safe = replaceIntCasts(safe);
    safe = safe.replace(/\(\s*double\s*\)\s*/g, "1.0 * ");

    // 정수 복합 나눗셈 /= 보정 (예: n /= 10;)
    safe = safe.replace(/(\b[A-Za-z_]\w*)\s*\/=\s*([^;]+);/g, (m, v, rhs) => {
      if (doubleVars.has(v)) return m;
      return `${v} = Math.trunc(${v} / (${rhs}));`;
    });

    // Java split(regex) 보정
    safe = safe.replace(/\.split\s*\(([^)]+)\)/g, ".split(new RegExp($1))");

    // Integer.parseInt -> __parseInt, Arrays.toString -> __arraysToString
    safe = safe.replace(/Integer\.parseInt\s*\(/g, "__parseInt(");
    safe = safe.replace(/Arrays\.toString\s*\(/g, "__arraysToString(");
    safe = safe.replace(/System\.out\.println/g, "__println");
    safe = safe.replace(/System\.out\.print(?!ln|f)/g, "__print");
    safe = safe.replace(/System\.out\.printf/g, "__printf");

    // double 변수를 문자열과 + 연결할 때 95 -> 95.0 출력 보정
    for (const dv of doubleVars) {
      const re = new RegExp(`(\\+\\s*)${dv}\\b`, "g");
      safe = safe.replace(re, `$1__fmtDouble(${dv})`);
    }

    // str.equals(x) -> (str === x)
    safe = safe.replace(/([A-Za-z_]\w*|__STR_\d+__)\.equals\s*\(([^)]+)\)/g, "($1 === $2)");

    // 무한 루프 방지 카운터 삽입
    safe = safe.replace(/\b(while|for)\s*\(([^)]*)\)\s*\{/g, "$1 ($2) { if (++__steps > 50000) throw new Error('무한 루프가 감지되었습니다 (50,000회 초과). 증감식/종료조건을 확인하세요!'); ");
    safe = safe.replace(/\bdo\s*\{/g, "do { if (++__steps > 50000) throw new Error('무한 루프가 감지되었습니다 (50,000회 초과).'); ");

    // 문자열 복원
    safe = safe.replace(/__STR_(\d+)__/g, (_, i) => tokens[Number(i)]);

    return safe;
  }

  function executeJava(code, rawInput) {
    const inputStr = (!rawInput || rawInput === "(없음)") ? "" : String(rawInput);
    const out = [];

    // 런타임 헬퍼들
    class __Scanner {
      constructor(text) {
        this.tokens = text.trim() ? text.trim().split(/\s+/) : [];
        this.lines = text.split(/\r?\n/);
        this.pos = 0;
        this.linePos = 0;
      }
      nextInt() {
        if (this.pos >= this.tokens.length) throw new Error("입력이 부족합니다 (nextInt()에서 읽을 값이 없음).");
        const v = parseInt(this.tokens[this.pos++], 10);
        if (Number.isNaN(v)) throw new Error("정수가 아닌 값이 입력되었습니다.");
        return v;
      }
      nextDouble() {
        if (this.pos >= this.tokens.length) throw new Error("입력이 부족합니다.");
        return parseFloat(this.tokens[this.pos++]);
      }
      next() {
        if (this.pos >= this.tokens.length) throw new Error("입력이 부족합니다 (next()).");
        return this.tokens[this.pos++];
      }
      nextLine() {
        return this.lines[this.linePos++] ?? "";
      }
      close() {}
    }

    class __BufferedReader {
      constructor(text) {
        this.lines = text.split(/\r?\n/);
        this.pos = 0;
      }
      readLine() {
        if (this.pos >= this.lines.length) return null;
        return this.lines[this.pos++];
      }
      close() {}
    }

    class __ArrayList extends Array {
      add(v) { this.push(v); return true; }
      size() { return this.length; }
      get(i) { return this[i]; }
      isEmpty() { return this.length === 0; }
      toString() { return "[" + this.join(", ") + "]"; }
    }

    class __StringBuilder {
      constructor() { this.buf = ""; }
      append(v) { this.buf += String(v); return this; }
      toString() { return this.buf; }
    }

    const __print = (v = "") => { out.push(v instanceof __ArrayList || v instanceof __StringBuilder ? v.toString() : String(v)); };
    const __println = (v = "") => { __print(v); out.push("\n"); };
    const __printf = (fmt, ...args) => { out.push(formatPrintf(fmt, args)); };
    const __parseInt = (s) => parseInt(String(s).trim(), 10);
    const __arraysToString = (arr) => "[" + Array.from(arr).join(", ") + "]";
    const __fmtDouble = (v) => (typeof v === "number" && Number.isInteger(v) ? v.toFixed(1) : v);

    // 정수 나눗셈 보정: Java의 a / b (둘 다 정수 리터럴/정수일 때 0 방향 절사)는 JS에서 실수가 될 수 있음.
    // 단, 3.0이나 Number(...)로 캐스팅된 경우는 실수 나눗셈 유지.
    // 간단하고 안전한 실행을 위해 먼저 JS로 변환 후 실행
    try {
      const jsBody = transpileJavaToJS(code);
      const wrapped = `
        let __steps = 0;
        ${jsBody}
        if (typeof main === "function") {
          main([]);
        } else {
          throw new Error("main 메서드를 찾을 수 없습니다.");
        }
      `;
      const runner = new Function(
        "__INPUT", "__Scanner", "__BufferedReader", "__ArrayList", "__StringBuilder",
        "__print", "__println", "__printf", "__parseInt", "__arraysToString", "__fmtDouble",
        wrapped
      );
      runner(
        inputStr, __Scanner, __BufferedReader, __ArrayList, __StringBuilder,
        __print, __println, __printf, __parseInt, __arraysToString, __fmtDouble
      );
      // 정수 나눗셈 출력 보정 확인용 원문 반환
      return { ok: true, output: out.join("").replace(/\r\n/g, "\n").trimEnd() };
    } catch (err) {
      return { ok: false, error: err.message || String(err), output: out.join("") };
    }
  }

  // 6) 종합 검사 + 실행 + 첨삭 리포트 생성
  function reviewAndRun(code, problem, customInput) {
    const { errors, advice } = checkSyntaxBasics(code);
    const conditionChecks = checkConditions(code, problem);
    const allConditionsPass = conditionChecks.every((c) => c.pass);

    const testInput = customInput !== undefined ? customInput : problem.exampleIn;
    const isUsingExample = customInput === undefined || customInput === problem.exampleIn;
    const runRes = errors.length === 0 ? executeJava(code, testInput) : { ok: false, error: "문법 오류를 먼저 수정하면 실행할 수 있습니다.", output: "" };

    const expectedClean = String(problem.exampleOut || "").replace(/\r\n/g, "\n").trimEnd();
    const actualClean = String(runRes.output || "").replace(/\r\n/g, "\n").trimEnd();

    // 정수 나눗셈(예: 7 / 3 -> 2.3333 in JS vs 2 in Java) 경고 보정
    let outputMatch = false;
    if (runRes.ok && isUsingExample) {
      if (actualClean === expectedClean) {
        outputMatch = true;
      } else {
        // 만약 예시 출력이 "..." 생략 포함(예: 구구단)이면 앞 2줄과 마지막 줄 비교
        if (expectedClean.includes("...")) {
          const expLines = expectedClean.split("\n").filter((l) => l.trim() !== "...");
          const actLines = actualClean.split("\n");
          outputMatch = expLines.every((el) => actLines.includes(el));
        }
      }
    }

    // 추가 첨삭 조언 생성 (공백/줄바꿈/값 차이를 정확히 진단)
    if (runRes.ok && isUsingExample && !outputMatch) {
      const actLines = actualClean.split("\n");
      const expLines = expectedClean.split("\n");
      const noSpaceAct = actualClean.replace(/[ \t]+/g, "");
      const noSpaceExp = expectedClean.replace(/[ \t]+/g, "");
      const noWsAct = actualClean.replace(/\s+/g, "");
      const noWsExp = expectedClean.replace(/\s+/g, "");

      if (noSpaceAct === noSpaceExp) {
        advice.push("띄어쓰기(공백) 위치가 다릅니다! 값은 맞지만 자동 채점에서는 공백 1칸 차이도 오답 처리될 수 있습니다.");
      } else if (noWsAct === noWsExp) {
        advice.push(`줄바꿈(개행) 구조가 다릅니다! (내 출력 ${actLines.length}줄 vs 예상 ${expLines.length}줄) — print()/println() 또는 %n 위치를 확인하세요.`);
      } else if (actLines.length !== expLines.length) {
        advice.push(`출력 줄 수가 다릅니다! (내 출력 ${actLines.length}줄 vs 예상 ${expLines.length}줄)`);
      }

      // 첫 번째로 다른 줄을 정확히 짚어줌
      const maxL = Math.max(actLines.length, expLines.length);
      for (let i = 0; i < maxL; i++) {
        const aL = actLines[i] ?? "(없음)";
        const eL = expLines[i] ?? "(없음)";
        if (aL !== eL) {
          advice.push(`${i + 1}번째 줄 차이 → 내 출력: "${aL}" / 예상 출력: "${eL}"`);
          break;
        }
      }
    }
    if (allConditionsPass && errors.length === 0 && outputMatch) {
      advice.push("훌륭합니다! 필수 조건과 문법, 입출력 예시까지 모두 깔끔하게 통과했습니다. 🎉");
    }

    let status = "fail"; // pass | partial | fail
    if (errors.length === 0 && allConditionsPass && (!isUsingExample ? runRes.ok : outputMatch)) {
      status = "pass";
    } else if (errors.length === 0 && (outputMatch || allConditionsPass)) {
      status = "partial";
    }

    return {
      status,
      errors,
      advice,
      conditionChecks,
      runRes,
      expectedClean,
      actualClean,
      outputMatch,
      isUsingExample
    };
  }

  return { reviewAndRun, executeJava };
})();
