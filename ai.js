// Google Gemini 免費 API 整合：依使用者輸入的數學主題自動生成 LaTeX 練習題

(function () {
  const GEMINI_ENDPOINT =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

  const SYSTEM_RULES = `You are a LaTeX math problem generator for a KaTeX-based practice app.
Return ONLY valid JSON with these exact 3 string keys:
{
  "title": "簡短的純中文定理或公式名稱（不要英文括號或冒號）",
  "latex": "LaTeX document string",
  "hint": "簡短的繁體中文語法提示（可用 <code>...</code> 標示關鍵指令）"
}

STRICT LaTeX formatting rules (must work in our KaTeX mini-document renderer):
1. Format "latex" as a short textbook-style document:
   - Line 1: \\section{Short English Title}
   - Line 2: A brief 1-2 sentence English explanation with inline math wrapped in $...$ and bold words in \\textbf{...}.
   - Line 3+: Display math wrapped in $$...$$.
2. Only use standard KaTeX-supported math commands (\\frac, \\sqrt, \\sum, \\int, \\oint, \\lim, \\partial, \\mathcal{L}, \\begin{array}{...}...\\end{array}, \\textbf, \\left, \\right, Greek letters).
3. Do NOT use \\begin{align}, \\begin{equation}, \\begin{cases} outside $$, \\usepackage, or custom macros. Use \\begin{array} inside $$...$$ for multi-line or multi-column alignment.`;

  window.TeXFlowAI = {
    async generateFromTopic(apiKey, topic) {
      const cleanKey = (apiKey || "").trim();
      if (!cleanKey) {
        throw new Error("請先輸入免費的 Gemini API Key。");
      }

      const cleanTopic = (topic || "").trim();
      if (!cleanTopic) {
        throw new Error("請輸入想練習的數學主題，例如「線性代數特徵值」。");
      }

      const prompt = `${SYSTEM_RULES}\n\nCreate a textbook-style practice problem about this topic: "${cleanTopic}".`;
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(cleanKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4
          }
        })
      });

      if (!res.ok) {
        let errMsg = `API 請求失敗 (${res.status})`;
        try {
          const errData = await res.json();
          if (errData?.error?.message) {
            errMsg = errData.error.message;
          }
        } catch {
          // ignore JSON parse error
        }
        throw new Error(errMsg);
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("AI 沒有回傳內容，請再試一次。");
      }

      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        const match = rawText.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("AI 回傳格式無法解析，請再試一次。");
        parsed = JSON.parse(match[0]);
      }

      if (!parsed.title || !parsed.latex) {
        throw new Error("AI 回傳缺少題目標題或 LaTeX 內容。");
      }

      return {
        type: "document",
        title: String(parsed.title).trim(),
        latex: String(parsed.latex).trim(),
        hint: String(
          parsed.hint || "提示：可使用 <code>\\section{...}</code>、<code>$...$</code> 與 <code>$$...$$</code> 完成排版。"
        ).trim()
      };
    }
  };
})();
