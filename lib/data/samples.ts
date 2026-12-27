import type { CodeLanguage } from "../types/index.ts";
export const playgroundLanguages: { id: CodeLanguage; label: string; monaco: string }[] = [
  { id: "javascript", label: "JavaScript", monaco: "javascript" }, { id: "python", label: "Python", monaco: "python" },
  { id: "c", label: "C", monaco: "c" }, { id: "cpp", label: "C++", monaco: "cpp" }, { id: "java", label: "Java", monaco: "java" },
];
export const samples: Record<string, { name: string; source: string }[]> = {
  javascript: [
    { name: "Hello and loops", source: 'console.log("Hello, Porashona!");\nfor (let i = 1; i <= 5; i++) console.log(i, i * i);\n' },
    { name: "Binary search", source: 'function search(a, t) {\n  let lo = 0, hi = a.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (a[mid] === t) return mid;\n    a[mid] < t ? (lo = mid + 1) : (hi = mid - 1);\n  }\n  return -1;\n}\nconsole.log(search([2, 5, 8, 13, 21], 13));\n' },
  ],
  python: [
    { name: "Hello and loops", source: 'print("Hello, Porashona!")\nfor i in range(1, 6):\n    print(i, i * i)\n' },
    { name: "Read input", source: 'numbers = list(map(int, input().split()))\nprint(sum(numbers))\n' },
  ],
  c: [{ name: "Factorial", source: '#include <stdio.h>\n\nlong fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }\n\nint main(void) {\n    printf("%ld\\n", fact(10));\n    return 0;\n}\n' }],
  cpp: [{ name: "Sort a vector", source: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v{5, 2, 9, 1};\n    std::sort(v.begin(), v.end());\n    for (int x : v) std::cout << x << " ";\n}\n' }],
  java: [{ name: "Hello", source: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Porashona!");\n    }\n}\n' }],
};
