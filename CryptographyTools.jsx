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
        Substitution cipher — shifts each letter by N positions
      </span>
      <div style={styles.row}>
        <div style={{ flex: 2 }}>
          <label style={styles.label}>Plaintext / Ciphertext</label>
          <textarea
            style={styles.textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>Shift (0–25)</label>
          <input
            type="number"
            min={0}
            max={25}
            value={shift}
            onChange={(e) => setShift(Number(e.target.value))}
            style={{ ...styles.input, marginBottom: 8 }}
          />
          <div style={styles.bigNumber}>{shift}</div>
        </div>
      </div>
      <div style={styles.btnRow}>
        <button style={styles.btn} onClick={() => run("encrypt")}>Encrypt ↗</button>
        <button style={styles.btn} onClick={() => run("decrypt")}>Decrypt ↗</button>
        <button style={styles.btn} onClick={() => run("brute")}>Brute Force (25) ↗</button>
      </div>
      <label style={styles.label}>Result</label>
      <pre style={styles.result}>{output || "Click encrypt or decrypt above"}</pre>
    </div>
  );
}

// ─── Playfair Cipher ─────────────────────────────────────────────────────────
function buildPlayfairMatrix(key) {
  const clean = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  const seen = new Set();
  const letters = [];
  for (const c of clean + "ABCDEFGHIKLMNOPQRSTUVWXYZ") {
    if (!seen.has(c)) { seen.add(c); letters.push(c); }
  }
  return Array.from({ length: 5 }, (_, r) => letters.slice(r * 5, r * 5 + 5));
}

function pfPos(matrix, c) {
  for (let r = 0; r < 5; r++)
    for (let col = 0; col < 5; col++)
      if (matrix[r][col] === c) return [r, col];
  return [-1, -1];
}

function playfairCipher(text, key, mode) {
  const matrix = buildPlayfairMatrix(key);
  const clean = text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  let prepared = "";
  let i = 0;
  while (i < clean.length) {
    prepared += clean[i];
    if (i + 1 < clean.length) {
      if (clean[i] === clean[i + 1]) { prepared += "X"; i++; }
      else { prepared += clean[i + 1]; i += 2; }
    } else { prepared += "X"; i++; }
  }
  if (prepared.length % 2 !== 0) prepared += "X";
  const d = mode === "encrypt" ? 1 : -1;
  let result = "";
  for (let j = 0; j < prepared.length; j += 2) {
    const a = prepared[j], b = prepared[j + 1];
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
        Digraph cipher — encrypts pairs of letters using a 5×5 key matrix
      </span>
      <div style={styles.row}>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>Keyword</label>
          <input
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            style={styles.input}
          />
          <p style={styles.small}>Letters only · duplicates removed · I = J</p>
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>5×5 Matrix</label>
          <div style={styles.matrixGrid}>
            {matrix.flat().map((c, idx) => (
              <div key={idx} style={styles.matrixCell}>{c}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={styles.label}>Text (letters only, I=J)</label>
        <textarea
          style={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div style={styles.btnRow}>
        <button style={styles.btn} onClick={() => run("encrypt")}>Encrypt ↗</button>
        <button style={styles.btn} onClick={() => run("decrypt")}>Decrypt ↗</button>
      </div>
      <label style={styles.label}>Result</label>
      <pre style={styles.result}>{output || "Click encrypt or decrypt above"}</pre>
    </div>
  );
}

// ─── Dictionary Attack ────────────────────────────────────────────────────────
async function sha256(msg) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(msg)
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
    const list = words.split("\n").map((w) => w.trim()).filter(Boolean);
    const log = [];
    let foundWord = null;
    for (const word of list) {
      const hash = hashType === "sha256" ? await sha256(word) : word;
      const match =
        hashType === "plain"
          ? word.toLowerCase() === target.toLowerCase()
          : hash === target.toLowerCase();
      log.push({ word, hash, match });
      if (match) { foundWord = word; break; }
    }
    setResults(log);
    setFound(foundWord);
    setRunning(false);
  }, [target, hashType, words]);

  return (
    <div>
      <span style={styles.badge("success")}>
        Tries known passwords from a wordlist to crack a hash
      </span>
      <div style={styles.row}>
        <div style={{ flex: 2 }}>
          <label style={styles.label}>Target Hash</label>
          <input
            type="text"
            placeholder="Paste SHA-256 hash or plain text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            style={styles.input}
          />
          <p style={styles.small}>Paste a SHA-256 hash or plain text for direct compare</p>
        </div>
        <div style={{ flex: 1 }}>
          <label style={styles.label}>Hash Type</label>
          <select
            value={hashType}
            onChange={(e) => setHashType(e.target.value)}
            style={{ ...styles.input, cursor: "pointer" }}
          >
            <option value="plain">Plain text</option>
            <option value="sha256">SHA-256</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={styles.label}>Wordlist (one per line)</label>
        <textarea
          style={{ ...styles.textarea, minHeight: 100 }}
          value={words}
          onChange={(e) => setWords(e.target.value)}
        />
      </div>
      <div style={styles.btnRow}>
        <button style={styles.btn} onClick={run} disabled={running}>
          {running ? "Running…" : "Run Attack ↗"}
        </button>
      </div>
      {results.length > 0 && (
        <>
          <label style={styles.label}>Attack Log</label>
          <div style={styles.dictList}>
            {results.map((r, i) => (
              <div key={i} style={styles.dictItem}>
                <span style={{ fontFamily: "monospace" }}>{r.word}</span>
                <span style={{ color: r.match ? "#16a34a" : "#9ca3af", fontFamily: "monospace", fontSize: 12 }}>
                  {r.match
                    ? "✓ MATCH"
                    : hashType === "sha256"
                    ? r.hash.substring(0, 16) + "…"
                    : "✗"}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8 }}>
            {found ? (
              <span style={styles.badge("success")}>Password cracked: "{found}"</span>
            ) : (
              <span style={styles.badge("warning")}>No match found in {results.length} words</span>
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
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    color: "#6b7280",
    marginBottom: 6,
  },
  input: {
    width: "100%",
    padding: "8px 10px",
    fontSize: 13,
    fontFamily: "monospace",
    border: "0.5px solid #d1d5db",
    borderRadius: 8,
    background: "transparent",
    color: "inherit",
    boxSizing: "border-box",
    outline: "none",
  },
  textarea: {
    width: "100%",
    minHeight: 80,
    padding: "8px 10px",
    fontSize: 13,
    fontFamily: "monospace",
    border: "0.5px solid #d1d5db",
    borderRadius: 8,
    background: "transparent",
    color: "inherit",
    resize: "vertical",
    boxSizing: "border-box",
    outline: "none",
  },
  result: {
    background: "#f9fafb",
    border: "0.5px solid #e5e7eb",
    borderRadius: 8,
    padding: "12px 14px",
    fontFamily: "monospace",
    fontSize: 13,
    minHeight: 60,
    whiteSpace: "pre-wrap",
    wordBreak: "break-all",
    color: "#111827",
    lineHeight: 1.7,
  },
  btn: {
    padding: "8px 16px",
    fontSize: 13,
    fontFamily: "monospace",
    border: "0.5px solid #d1d5db",
    borderRadius: 8,
    background: "transparent",
    cursor: "pointer",
    color: "inherit",
  },
  btnRow: { display: "flex", gap: 8, margin: "12px 0" },
  row: { display: "flex", gap: 16, alignItems: "flex-start" },
  bigNumber: {
    fontSize: 32,
    fontWeight: 500,
    textAlign: "center",
    padding: 8,
    fontFamily: "monospace",
  },
  badge: (type) => {
    const map = {
      info: { background: "#eff6ff", color: "#1d4ed8" },
      warning: { background: "#fffbeb", color: "#92400e" },
      success: { background: "#f0fdf4", color: "#166534" },
    };
    return {
      display: "inline-block",
      fontSize: 11,
      padding: "3px 10px",
      borderRadius: 8,
      marginBottom: 16,
      fontFamily: "monospace",
      ...map[type],
    };
  },
  matrixGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 4,
    maxWidth: 180,
  },
  matrixCell: {
    width: 30,
    height: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "0.5px solid #e5e7eb",
    borderRadius: 4,
    fontFamily: "monospace",
    fontSize: 13,
    fontWeight: 500,
  },
  small: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  dictList: {
    maxHeight: 200,
    overflowY: "auto",
    border: "0.5px solid #e5e7eb",
    borderRadius: 8,
  },
  dictItem: {
    padding: "8px 12px",
    fontSize: 13,
    borderBottom: "0.5px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
  },
};

// ─── App ──────────────────────────────────────────────────────────────────────
const TABS = ["Caesar Cipher", "Playfair Cipher", "Dictionary Attack"];

export default function CryptographyTools() {
  const [active, setActive] = useState(0);

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "2rem 1rem", fontFamily: "monospace" }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>Cryptography Tools</h1>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 24 }}>
        Caesar Cipher · Playfair Cipher · Dictionary Attack
      </p>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, borderBottom: "0.5px solid #e5e7eb", marginBottom: 24 }}>
        {TABS.map((t, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            style={{
              padding: "8px 18px",
              fontSize: 13,
              fontFamily: "monospace",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: active === i ? "#111827" : "#6b7280",
              borderBottom: active === i ? "2px solid #111827" : "2px solid transparent",
              marginBottom: -1,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {active === 0 && <CaesarPanel />}
      {active === 1 && <PlayfairPanel />}
      {active === 2 && <DictPanel />}
    </div>
  );
}
