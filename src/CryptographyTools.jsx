import { useState, useCallback } from "react";

// ─── Caesar Cipher ───────────────────────────────────────────────────────────
function caesarEncrypt(text, shift) {
  shift = ((shift % 26) + 26) % 26;
  return text
    .toUpperCase()
    .split("")
    .map((c) => {
      if (c >= "A" && c <= "Z")
        return String.fromCharCode(((c.charCodeAt(0) - 65 + shift) % 26) + 65);
      return c;
    })
    .join("");
}

function CaesarPanel() {
  const [input, setInput] = useState("HELLO WORLD");
  const [shift, setShift] = useState(3);
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState(null);

  const run = (m) => {
    setMode(m);
    if (m === "brute") {
      const lines = Array.from({ length: 25 }, (_, i) => {
        const s = i + 1;
        return `Shift ${String(s).padStart(2, " ")}: ${caesarEncrypt(input, s)}`;
      }).join("\n");
      setOutput(lines);
    } else {
      const s = m === "encrypt" ? shift : 26 - shift;
      setOutput(caesarEncrypt(input, s));
    }
  };

  return (
    <div>
      <span style={styles.badge("info")}>
        🔄 Substitution cipher — shifts each letter by N positions
      </span>
      <div style={styles.row}>
        <div style={{ flex: 2 }}>
          <label style={styles.label}>📝 Plaintext / Ciphertext</label>
          <textarea
            style={{ ...styles.textarea, borderColor: "#bfdbfe" }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>🔢 Shift (0–25)</label>
          <input
            type="number"
            min={0}
            max={25}
            value={shift}
            onChange={(e) => setShift(Number(e.target.value))}
            style={{
              ...styles.input,
              marginBottom: 16,
              borderColor: "#bfdbfe",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
          <div style={styles.bigNumber}>{shift}</div>
        </div>
      </div>
      <div style={styles.btnRow}>
        <button
          style={{ ...styles.btn, flex: 1 }}
          onClick={() => run("encrypt")}
          onMouseEnter={(e) => (e.target.style.transform = "translateY(-3px)")}
          onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
        >
          🔒 Encrypt
        </button>
        <button
          style={{ ...styles.btn, flex: 1 }}
          onClick={() => run("decrypt")}
          onMouseEnter={(e) => (e.target.style.transform = "translateY(-3px)")}
          onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
        >
          🔓 Decrypt
        </button>
        <button
          style={{ ...styles.btn, flex: 1 }}
          onClick={() => run("brute")}
          onMouseEnter={(e) => (e.target.style.transform = "translateY(-3px)")}
          onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
        >
          🔨 Brute Force
        </button>
      </div>
      <label style={styles.label}>📤 Result</label>
      <pre style={styles.result}>
        {output || "Click a button above to see the result..."}
      </pre>
    </div>
  );
}

// ─── Playfair Cipher ─────────────────────────────────────────────────────────
function buildPlayfairMatrix(key) {
  const clean = key
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .replace(/J/g, "I");
  const seen = new Set();
  const letters = [];
  for (const c of clean + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!seen.has(c)) {
      seen.add(c);
      letters.push(c);
    }
  }
  return Array.from({ length: 5 }, (_, r) => letters.slice(r * 5, r * 5 + 5));
}

function pfPos(matrix, c) {
  for (let r = 0; r < 5; r++)
    for (let col = 0; col < 5; col++) if (matrix[r][col] === c) return [r, col];
  return [-1, -1];
}

function playfairCipher(text, key, mode) {
  const matrix = buildPlayfairMatrix(key);
  const clean = text
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .replace(/J/g, "I");
  let prepared = "";
  let i = 0;
  while (i < clean.length) {
    prepared += clean[i];
    if (i + 1 < clean.length) {
      if (clean[i] === clean[i + 1]) {
        prepared += "X";
        i++;
      } else {
        prepared += clean[i + 1];
        i += 2;
      }
    } else {
      prepared += "X";
      i++;
    }
  }
  if (prepared.length % 2 !== 0) prepared += "X";
  const d = mode === "encrypt" ? 1 : -1;
  let result = "";
  for (let j = 0; j < prepared.length; j += 2) {
    const a = prepared[j],
      b = prepared[j + 1];
    const [ar, ac] = pfPos(matrix, a);
    const [br, bc] = pfPos(matrix, b);
    if (ar === br) {
      result += matrix[ar][(ac + d + 5) % 5] + matrix[br][(bc + d + 5) % 5];
    } else if (ac === bc) {
      result += matrix[(ar + d + 5) % 5][ac] + matrix[(br + d + 5) % 5][bc];
    } else {
      result += matrix[ar][bc] + matrix[br][ac];
    }
  }
  return result;
}

function PlayfairPanel() {
  const [key, setKey] = useState("KEYWORD");
  const [input, setInput] = useState("HIDE THE GOLD");
  const [output, setOutput] = useState("");
  const matrix = buildPlayfairMatrix(key);

  const run = (m) => setOutput(playfairCipher(input, key, m));

  return (
    <div>
      <span style={styles.badge("warning")}>
        🎲 Digraph cipher — encrypts pairs of letters using a 5×5 key matrix
      </span>
      <div style={styles.row}>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>🔑 Keyword</label>
          <input
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            style={{ ...styles.input, borderColor: "#fdba74" }}
            onFocus={(e) => (e.target.style.borderColor = "#f59e0b")}
            onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
          />
          <p style={styles.small}>Letters only · duplicates removed · I = J</p>
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>📊 5×5 Matrix</label>
          <div style={styles.matrixGrid}>
            {matrix.flat().map((c, idx) => (
              <div key={idx} style={styles.matrixCell}>
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <label style={styles.label}>✏️ Text (letters only, I=J)</label>
        <textarea
          style={{ ...styles.textarea, borderColor: "#fdba74" }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={(e) => (e.target.style.borderColor = "#f59e0b")}
          onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
        />
      </div>
      <div style={styles.btnRow}>
        <button
          style={{
            ...styles.btn,
            background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
            borderColor: "#f59e0b",
            flex: 1,
          }}
          onClick={() => run("encrypt")}
          onMouseEnter={(e) => (e.target.style.transform = "translateY(-3px)")}
          onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
        >
          🔒 Encrypt
        </button>
        <button
          style={{
            ...styles.btn,
            background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
            borderColor: "#f59e0b",
            flex: 1,
          }}
          onClick={() => run("decrypt")}
          onMouseEnter={(e) => (e.target.style.transform = "translateY(-3px)")}
          onMouseLeave={(e) => (e.target.style.transform = "translateY(0)")}
        >
          🔓 Decrypt
        </button>
      </div>
      <label style={styles.label}>📤 Result</label>
      <pre style={styles.result}>
        {output || "Click a button above to see the result..."}
      </pre>
    </div>
  );
}

// ─── Dictionary Attack ────────────────────────────────────────────────────────
async function sha256(msg) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(msg),
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const DEFAULT_WORDS = `password\n123456\nadmin\nsecret\nhello\nqwerty\nletmein\ndragon\nmonkey\nshadow\nmaster\nbatman`;

function DictPanel() {
  const [target, setTarget] = useState("");
  const [hashType, setHashType] = useState("plain");
  const [words, setWords] = useState(DEFAULT_WORDS);
  const [results, setResults] = useState([]);
  const [found, setFound] = useState(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async () => {
    setRunning(true);
    setResults([]);
    setFound(null);
    const wordList = words
      .split("\n")
      .map((w) => w.trim())
      .filter(Boolean);
    const log = [];
    let foundWord = null;
    for (const word of wordList) {
      const hash = hashType === "sha256" ? await sha256(word) : word;
      const match =
        hashType === "plain"
          ? word.toLowerCase() === target.toLowerCase()
          : hash === target.toLowerCase();
      log.push({ word, hash, match });
      if (match) {
        foundWord = word;
        break;
      }
    }
    setResults(log);
    setFound(foundWord);
    setRunning(false);
  }, [target, hashType, words]);

  return (
    <div>
      <span style={styles.badge("success")}>
        🎯 Tries known passwords from a wordlist to crack a hash
      </span>
      <div style={styles.row}>
        <div style={{ flex: 2 }}>
          <label style={styles.label}>🎯 Target Hash</label>
          <input
            type="text"
            placeholder="Paste SHA-256 hash or plain text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            style={{ ...styles.input, borderColor: "#86efac" }}
          />
          <p style={styles.small}>
            Paste a SHA-256 hash or plain text for direct compare
          </p>
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>🔐 Hash Type</label>
          <select
            value={hashType}
            onChange={(e) => setHashType(e.target.value)}
            style={{
              ...styles.input,
              cursor: "pointer",
              borderColor: "#86efac",
            }}
          >
            <option value="plain">Plain text</option>
            <option value="sha256">SHA-256</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <label style={styles.label}>📋 Wordlist (one per line)</label>
        <textarea
          style={{ ...styles.textarea, minHeight: 120, borderColor: "#86efac" }}
          value={words}
          onChange={(e) => setWords(e.target.value)}
        />
      </div>
      <div style={styles.btnRow}>
        <button
          style={{
            ...styles.btn,
            background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
            borderColor: "#22c55e",
            flex: 1,
          }}
          onClick={run}
          disabled={running}
          onMouseEnter={(e) =>
            !running && (e.target.style.transform = "translateY(-3px)")
          }
          onMouseLeave={(e) =>
            !running && (e.target.style.transform = "translateY(0)")
          }
        >
          {running ? "⏳ Running..." : "🚀 Run Attack"}
        </button>
      </div>
      {results.length > 0 && (
        <>
          <label style={styles.label}>📊 Attack Log</label>
          <div style={styles.dictList}>
            {results.map((r, i) => (
              <div
                key={i}
                style={{
                  ...styles.dictItem,
                  background: r.match ? "#f0fdf4" : "#ffffff",
                }}
              >
                <span
                  style={{
                    fontFamily: '"Courier New", monospace',
                    fontWeight: 600,
                  }}
                >
                  {r.word}
                </span>
                <span
                  style={{
                    color: r.match ? "#16a34a" : "#9ca3af",
                    fontFamily: '"Courier New", monospace',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {r.match
                    ? "✓ MATCH"
                    : hashType === "sha256"
                      ? r.hash.substring(0, 16) + "…"
                      : "✗"}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12 }}>
            {found ? (
              <span style={styles.badge("success")}>
                ✅ Password cracked: "{found}"
              </span>
            ) : (
              <span style={styles.badge("warning")}>
                ❌ No match found in {results.length} words
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: "#1f2937",
    marginBottom: 8,
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    fontSize: 14,
    fontFamily: '"Segoe UI", sans-serif',
    border: "2px solid #e5e7eb",
    borderRadius: 10,
    background: "#ffffff",
    color: "#111827",
    boxSizing: "border-box",
    outline: "none",
    transition: "border-color 0.3s, box-shadow 0.3s",
  },
  textarea: {
    width: "100%",
    minHeight: 100,
    padding: "12px 14px",
    fontSize: 14,
    fontFamily: '"Segoe UI", sans-serif',
    border: "2px solid #e5e7eb",
    borderRadius: 10,
    background: "#ffffff",
    color: "#111827",
    resize: "vertical",
    boxSizing: "border-box",
    outline: "none",
    transition: "border-color 0.3s, box-shadow 0.3s",
  },
  result: {
    background: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
    border: "2px solid #e5e7eb",
    borderRadius: 10,
    padding: "16px 18px",
    fontFamily: '"Courier New", monospace',
    fontSize: 14,
    minHeight: 80,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    color: "#111827",
    lineHeight: 1.8,
    boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.05)",
  },
  btn: {
    padding: "12px 24px",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: '"Segoe UI", sans-serif',
    border: "2px solid #3b82f6",
    borderRadius: 10,
    background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
    cursor: "pointer",
    color: "#ffffff",
    transition: "all 0.3s",
    boxShadow: "0 4px 6px rgba(59, 130, 246, 0.3)",
  },
  btnRow: { display: "flex", gap: 12, margin: "20px 0", flexWrap: "wrap" },
  row: { display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 16 },
  bigNumber: {
    fontSize: 48,
    fontWeight: 700,
    textAlign: "center",
    padding: 16,
    fontFamily: '"Courier New", monospace',
    color: "#3b82f6",
    background: "linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%)",
    borderRadius: 10,
    border: "2px solid #bfdbfe",
  },
  badge: (type) => {
    const map = {
      info: { background: "#dbeafe", color: "#1e40af", border: "#93c5fd" },
      warning: { background: "#fed7aa", color: "#b45309", border: "#fdba74" },
      success: { background: "#dcfce7", color: "#166534", border: "#86efac" },
    };
    return {
      display: "inline-block",
      fontSize: 12,
      fontWeight: 600,
      padding: "6px 14px",
      borderRadius: 8,
      marginBottom: 16,
      fontFamily: '"Segoe UI", sans-serif',
      border: `2px solid ${map[type].border}`,
      ...map[type],
    };
  },
  matrixGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 6,
    maxWidth: 200,
  },
  matrixCell: {
    width: 36,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #3b82f6",
    borderRadius: 8,
    fontFamily: '"Courier New", monospace',
    fontSize: 14,
    fontWeight: 600,
    background: "linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%)",
    color: "#1e40af",
  },
  small: { fontSize: 12, color: "#6b7280", marginTop: 6, fontWeight: 500 },
  dictList: {
    maxHeight: 240,
    overflowY: "auto",
    border: "2px solid #e5e7eb",
    borderRadius: 10,
    background: "#f9fafb",
  },
  dictItem: {
    padding: "12px 16px",
    fontSize: 14,
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: '"Courier New", monospace',
    background: "#ffffff",
    transition: "background-color 0.2s",
  },
};

// ─── App ──────────────────────────────────────────────────────────────────────
const TABS = ["Caesar Cipher", "Playfair Cipher", "Dictionary Attack"];

export default function CryptographyTools() {
  const [active, setActive] = useState(0);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
        padding: "2rem 1rem",
        fontFamily: '"Segoe UI", sans-serif',
      }}
    >
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <h1
            style={{
              fontSize: 36,
              fontWeight: 700,
              marginBottom: 8,
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            🔐 Cryptography Tools
          </h1>
          <p
            style={{
              fontSize: 15,
              color: "#6b7280",
              marginBottom: 0,
              fontWeight: 500,
            }}
          >
            Caesar Cipher · Playfair Cipher · Dictionary Attack
          </p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 0,
            borderBottom: "3px solid #e5e7eb",
            marginBottom: 28,
            background: "#ffffff",
            borderRadius: "12px 12px 0 0",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
          }}
        >
          {TABS.map((t, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              style={{
                padding: "14px 24px",
                fontSize: 14,
                fontWeight: active === i ? 700 : 600,
                fontFamily: '"Segoe UI", sans-serif',
                border: "none",
                background: active === i ? "#f0f9ff" : "transparent",
                cursor: "pointer",
                color: active === i ? "#3b82f6" : "#6b7280",
                borderBottom:
                  active === i ? "3px solid #3b82f6" : "3px solid transparent",
                marginBottom: -3,
                transition: "all 0.3s",
                flex: 1,
                textAlign: "center",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content Panel */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "0 0 12px 12px",
            padding: "28px",
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.08)",
          }}
        >
          {active === 0 && <CaesarPanel />}
          {active === 1 && <PlayfairPanel />}
          {active === 2 && <DictPanel />}
        </div>
      </div>
    </div>
  );
}
