// 教學模式關卡（循序漸進）與實戰模式題庫

window.TUTORIAL_LESSONS = [
  {
    id: "t1",
    type: "math",
    title: "第 1 題：次方與上標",
    latex: "x^2 + y^2 = z^2",
    hint: "使用 <code>^</code> 符號來表示上標（次方）。例如 <code>x^2</code> 會顯示為 x 的平方。"
  },
  {
    id: "t2",
    type: "math",
    title: "第 2 題：下標與大括號群組",
    latex: "a_1 + a_{10} = S_n",
    hint: "使用 <code>_</code> 表示下標。如果下標超過一個字元（例如 10），必須用大括號包起來：<code>a_{10}</code>。"
  },
  {
    id: "t3",
    type: "math",
    title: "第 3 題：分數表示法",
    latex: "\\frac{a + b}{2}",
    hint: "分數使用 <code>\\frac{分子}{分母}</code>。例如二分之一就是 <code>\\frac{1}{2}</code>。"
  },
  {
    id: "t4",
    type: "math",
    title: "第 4 題：根號",
    latex: "\\sqrt{b^2 - 4ac}",
    hint: "平方根使用 <code>\\sqrt{內容}</code>，裡面可以自由搭配上標與加減乘除。"
  },
  {
    id: "t5",
    type: "math",
    title: "第 5 題：希臘字母",
    latex: "\\alpha + \\beta = \\pi",
    hint: "希臘字母只要打反斜線加上英文名稱即可，例如 <code>\\alpha</code>、<code>\\beta</code>、<code>\\theta</code>、<code>\\pi</code>。"
  },
  {
    id: "t6",
    type: "math",
    title: "第 6 題：總和符號",
    latex: "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}",
    hint: "總和符號是 <code>\\sum</code>，搭配下標 <code>_{i=1}</code> 與上標 <code>^{n}</code> 就能寫出上下限。"
  },
  {
    id: "t7",
    type: "math",
    title: "第 7 題：定積分",
    latex: "\\int_{0}^{1} x^2 dx = \\frac{1}{3}",
    hint: "積分符號是 <code>\\int</code>，一樣可以用 <code>_{下限}^{上限}</code> 來標註積分範圍。"
  },
  {
    id: "t8",
    type: "math",
    title: "第 8 題：極限與無窮大",
    latex: "\\lim_{n \\to \\infty} \\frac{1}{n} = 0",
    hint: "極限使用 <code>\\lim</code>，箭頭是 <code>\\to</code>，無窮大符號則是 <code>\\infty</code>。"
  },
  {
    id: "t9",
    type: "document",
    title: "第 9 題：圖文混排與標題",
    latex: "\\section{Pythagorean Theorem}\nFor a right triangle with legs $a$ and $b$ and hypotenuse $c$, we have:\n$$a^2 + b^2 = c^2$$",
    hint: "使用 <code>\\section{標題}</code> 建立藍字標題，文字中用 <code>$...$</code> 包住行內公式，獨立置中公式則用 <code>$$...$$</code>。"
  },
  {
    id: "t10",
    type: "math",
    title: "第 10 題：多欄公式對齊",
    latex: "\\begin{array}{ll} \\textbf{sine:} & \\sin\\theta = \\frac{y}{r} \\\\ \\textbf{cosine:} & \\cos\\theta = \\frac{x}{r} \\end{array}",
    hint: "使用 <code>\\begin{array}{ll} ... \\end{array}</code> 建立兩欄左對齊表格，用 <code>&</code> 分隔欄位、<code>\\\\</code> 換行，粗體字用 <code>\\textbf{...}</code>。"
  }
];

window.PRACTICE_PROBLEMS = {
  easy: [
    {
      type: "document",
      title: "六個基本三角函數",
      latex: [
        "\\section{The Six Basic Trigonometric Functions}",
        "Consider an angle $\\theta$ in standard position on a circle of radius $r$. Let $P(x, y)$ be the point where the terminal side of $\\theta$ meets the circle. We define the six trigonometric ratios using $x$, $y$, and $r$:",
        "$$",
        "\\begin{array}{llll}",
        "\\textbf{sine:} & \\sin\\theta = \\frac{y}{r} & \\quad \\textbf{cosecant:} & \\csc\\theta = \\frac{r}{y} \\\\[8pt]",
        "\\textbf{cosine:} & \\cos\\theta = \\frac{x}{r} & \\quad \\textbf{secant:} & \\sec\\theta = \\frac{r}{x} \\\\[8pt]",
        "\\textbf{tangent:} & \\tan\\theta = \\frac{y}{x} & \\quad \\textbf{cotangent:} & \\cot\\theta = \\frac{x}{y}",
        "\\end{array}",
        "$$"
      ].join("\n"),
      hint: "提示：用 <code>\\section{...}</code> 寫標題，行內符號用 <code>$\\theta$</code>、<code>$r$</code>、<code>$P(x, y)$</code>，下方兩欄對齊可用 <code>$$\\begin{array}{llll} ... \\end{array}$$</code>。"
    },
    {
      type: "document",
      title: "正合微分方程判別條件",
      latex: [
        "\\section{Exact Differential Equations}",
        "Suppose $M(x, y)$ and $N(x, y)$ are continuous with continuous first partial derivatives on a rectangular region $R$. The differential equation $M(x, y)\\,dx + N(x, y)\\,dy = 0$ is \\textbf{exact} on $R$ if and only if:",
        "$$\\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x}$$"
      ].join("\n"),
      hint: "提示：偏微分符號是 <code>\\partial</code>，粗體字用 <code>\\textbf{exact}</code>，微小間距可用 <code>\\,</code>。"
    },
    {
      type: "document",
      title: "拉普拉斯轉換的平移定理",
      latex: [
        "\\section{First Shifting Theorem (s-Shifting)}",
        "If the Laplace transform of $f(t)$ is $\\mathcal{L}\\{f(t)\\} = F(s)$ for $s > k$, then multiplying $f(t)$ by an exponential factor $e^{at}$ shifts the transform in the $s$-domain:",
        "$$\\mathcal{L}\\{e^{at} f(t)\\} = F(s - a), \\quad s > k + a$$"
      ].join("\n"),
      hint: "提示：拉普拉斯符號是 <code>\\mathcal{L}</code>，大括號要加上反斜線 <code>\\{</code> 與 <code>\\}</code>，空白間距用 <code>\\quad</code>。"
    }
  ],
  medium: [
    {
      type: "document",
      title: "導數的拉普拉斯轉換",
      latex: [
        "\\section{Laplace Transform of Derivatives}",
        "Let $f(t)$ and $f'(t)$ be continuous functions of exponential order, with $\\mathcal{L}\\{f(t)\\} = F(s)$. Then the transforms of the first and second derivatives are given by:",
        "$$",
        "\\begin{array}{l}",
        "\\mathcal{L}\\{f'(t)\\} = sF(s) - f(0) \\\\[6pt]",
        "\\mathcal{L}\\{f''(t)\\} = s^2 F(s) - sf(0) - f'(0)",
        "\\end{array}",
        "$$"
      ].join("\n"),
      hint: "提示：兩行公式可用 <code>\\begin{array}{l} ... \\end{array}</code> 靠左對齊，換行加間距用 <code>\\\\[6pt]</code>。"
    },
    {
      type: "document",
      title: "積分的拉普拉斯轉換",
      latex: [
        "\\section{Laplace Transform of an Integral}",
        "If $f(t)$ is piecewise continuous and of exponential order with $\\mathcal{L}\\{f(t)\\} = F(s)$, then the Laplace transform of its definite integral from $0$ to $t$ is:",
        "$$\\mathcal{L}\\left\\{\\int_{0}^{t} f(\\tau)\\,d\\tau\\right\\} = \\frac{1}{s}F(s), \\quad s > 0$$"
      ].join("\n"),
      hint: "提示：自動伸縮大括號用 <code>\\left\\{</code> 與 <code>\\right\\}</code>，希臘字母 tau 是 <code>\\tau</code>。"
    }
  ],
  hard: [
    {
      type: "document",
      title: "柯西積分公式",
      latex: [
        "\\section{Cauchy's Integral Formula}",
        "Let $f(z)$ be analytic everywhere inside and on a simple closed contour $C$ taken in the positive (counterclockwise) sense. For any point $z_0$ interior to $C$:",
        "$$f(z_0) = \\frac{1}{2\\pi i} \\oint_{C} \\frac{f(z)}{z - z_0}\\,dz$$"
      ].join("\n"),
      hint: "提示：封閉路徑積分符號是 <code>\\oint_{C}</code>，下標用 <code>z_0</code>。"
    },
    {
      type: "document",
      title: "柯西—黎曼方程",
      latex: [
        "\\section{The Cauchy-Riemann Equations}",
        "Suppose a complex function $f(z) = u(x, y) + i v(x, y)$ is differentiable at a point $z_0 = x_0 + i y_0$. Then the first partial derivatives of $u$ and $v$ exist at $(x_0, y_0)$ and satisfy:",
        "$$\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y} \\quad \\textbf{and} \\quad \\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}$$"
      ].join("\n"),
      hint: "提示：偏微分使用 <code>\\frac{\\partial u}{\\partial x}</code>，中間的粗體字用 <code>\\textbf{and}</code> 搭配 <code>\\quad</code>。"
    }
  ]
};
