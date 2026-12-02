"use client";

import { useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";

const colors = [
  { name: "Papier", token: "--paper", hex: "#F9F8F2", use: "Fond de lecture" },
  { name: "Encre", token: "--ink", hex: "#22231F", use: "Texte principal" },
  { name: "Corail", token: "--coral", hex: "#FF775B", use: "Action principale" },
  { name: "Sapin", token: "--fir", hex: "#193B32", use: "Surface forte" },
  { name: "Sauge", token: "--sage", hex: "#DCE8D3", use: "Zone de repères" },
  { name: "Lavande", token: "--lavender", hex: "#D7CEEB", use: "Zone de frappe" },
  { name: "Beurre", token: "--lemon", hex: "#F5D875", use: "Touche repère" },
] as const;

export function Palette() {
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");
  async function copy(color: (typeof colors)[number]) {
    try {
      await navigator.clipboard.writeText(color.hex);
      setCopied(color.name);
      setMessage(color.name + " copié · " + color.hex);
    } catch {
      setCopied("");
      setMessage("Valeur à copier pour " + color.name + " : " + color.hex);
    }
  }
  return (
    <div>
      <div className="palette-band">
        {colors.map((color) => (
          <button type="button" className="swatch" key={color.token}
            style={{ "--chip": "var(" + color.token + ")" } as CSSProperties}
            title={"Copier " + color.hex} onClick={() => copy(color)}>
            <span className="sr-only">Copier </span>
            <span className="swatch-ink">
              <span className="copy-glyph">{copied === color.name ? <Check /> : <Copy />}</span>
            </span>
            <strong>{color.name}</strong><code>{color.hex}</code><span className="swatch-use">{color.use}</span>
          </button>
        ))}
      </div>
      <p className="copy-message" role="status">{message}</p>
    </div>
  );
}
