// 迷你 Overleaf：支援「標題、段落文字、行內公式 $...$、獨立公式 $$...$$」的混合文件渲染與比對

(function () {
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 將 MathML 結構標準化以便比對公式是否等價
  function normalizeMathML(tex) {
    if (!window.katex) return tex.replace(/\s+/g, "");
    const rawMathML = window.katex.renderToString(tex, {
      displayMode: true,
      output: "mathml",
      throwOnError: true
    });

    const parser = new DOMParser();
    const doc = parser.parseFromString(rawMathML, "text/html");
    const mathEl = doc.querySelector("math");
    if (!mathEl) return "";

    mathEl.querySelectorAll("annotation").forEach((el) => el.remove());

    function serialize(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent.replace(/\s+/g, "");
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return "";
      const tag = node.tagName.toLowerCase();
      const childrenStr = Array.from(node.childNodes).map(serialize).join("");
      if (tag === "mrow" && node.children.length <= 1) {
        return childrenStr;
      }
      return `<${tag}>${childrenStr}</${tag}>`;
    }

    return serialize(mathEl);
  }

  // 渲染行內文字與行內公式 ($...$)
  function renderInlineText(text, forCompare = false, mathTokens = []) {
    // 先切分 $...$ 行內公式
    const parts = [];
    let i = 0;
    let buf = "";

    while (i < text.length) {
      if (text[i] === "$" && text[i + 1] !== "$") {
        if (buf) {
          parts.push({ type: "text", value: buf });
          buf = "";
        }
        const closeIdx = text.indexOf("$", i + 1);
        if (closeIdx === -1) {
          throw new Error("Unclosed inline math $");
        }
        parts.push({ type: "math", value: text.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
      } else {
        buf += text[i];
        i++;
      }
    }
    if (buf) parts.push({ type: "text", value: buf });

    return parts
      .map((part) => {
        if (part.type === "math") {
          if (forCompare) {
            const norm = normalizeMathML(part.value);
            mathTokens.push(norm);
            return `[[MATH:${norm}]]`;
          }
          return window.katex.renderToString(part.value, {
            displayMode: false,
            throwOnError: true
          });
        }

        // 處理 \textbf{...} 與 \textit{...} / \emph{...}
        let html = escapeHtml(part.value);
        html = html.replace(/\\textbf\{([^}]*)\}/g, "<strong>$1</strong>");
        html = html.replace(/\\(?:textit|emph)\{([^}]*)\}/g, "<em>$1</em>");
        if (forCompare) {
          return html.replace(/\s+/g, " ").trim();
        }
        return html;
      })
      .join(forCompare ? " " : "");
  }

  // 將混合 LaTeX 文件轉成 HTML（或用於比對的標準化簽章）
  function parseAndRender(src, forCompare = false) {
    // 1. 切分 $$...$$ 獨立公式區塊
    const segments = [];
    let idx = 0;
    while (idx < src.length) {
      const start = src.indexOf("$$", idx);
      if (start === -1) {
        segments.push({ type: "prose", value: src.slice(idx) });
        break;
      }
      if (start > idx) {
        segments.push({ type: "prose", value: src.slice(idx, start) });
      }
      const end = src.indexOf("$$", start + 2);
      if (end === -1) {
        throw new Error("Unclosed display math $$");
      }
      segments.push({ type: "displayMath", value: src.slice(start + 2, end).trim() });
      idx = end + 2;
    }

    const htmlChunks = [];
    const compareChunks = [];

    segments.forEach((seg) => {
      if (seg.type === "displayMath") {
        if (!seg.value) return;
        if (forCompare) {
          compareChunks.push(`[[DMATH:${normalizeMathML(seg.value)}]]`);
        } else {
          const rendered = window.katex.renderToString(seg.value, {
            displayMode: true,
            throwOnError: true
          });
          htmlChunks.push(`<div class="doc-display-math">${rendered}</div>`);
        }
        return;
      }

      // 處理文字段落與 \section / \subsection
      const lines = seg.value.split(/\r?\n/);
      let paraBuffer = [];

      function flushParagraph() {
        if (paraBuffer.length === 0) return;
        const joined = paraBuffer.join(" ").trim();
        paraBuffer = [];
        if (!joined) return;
        if (forCompare) {
          compareChunks.push(`<p>${renderInlineText(joined, true)}</p>`);
        } else {
          htmlChunks.push(`<p class="doc-para">${renderInlineText(joined, false)}</p>`);
        }
      }

      lines.forEach((line) => {
        const trimmed = line.trim();
        const secMatch = trimmed.match(/^\\section\*?\{(.+)\}$/);
        const subMatch = trimmed.match(/^\\subsection\*?\{(.+)\}$/);

        if (secMatch) {
          flushParagraph();
          if (forCompare) {
            compareChunks.push(`<h1>${secMatch[1].trim()}</h1>`);
          } else {
            htmlChunks.push(`<h3 class="doc-section">${escapeHtml(secMatch[1].trim())}</h3>`);
          }
        } else if (subMatch) {
          flushParagraph();
          if (forCompare) {
            compareChunks.push(`<h2>${subMatch[1].trim()}</h2>`);
          } else {
            htmlChunks.push(`<h4 class="doc-subsection">${escapeHtml(subMatch[1].trim())}</h4>`);
          }
        } else if (trimmed === "") {
          flushParagraph();
        } else {
          paraBuffer.push(trimmed);
        }
      });

      flushParagraph();
    });

    if (forCompare) {
      return compareChunks.join("|").replace(/\s+/g, " ").trim();
    }
    return htmlChunks.join("");
  }

  window.LatexDoc = {
    normalizeMathML,
    renderDocument(src, container) {
      const html = parseAndRender(src, false);
      container.innerHTML = html || "";
    },
    normalizeDocument(src) {
      return parseAndRender(src, true);
    }
  };
})();
