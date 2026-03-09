import { useState, useRef, useCallback, useEffect } from "react";

const LYRIC_POOL = [
  // Ayşel Gürel
  { id: "hicaz",     line: "Arada hicaz, arada caz nefesler",                       source: "Ayşel Gürel" },
  { id: "hevesler",  line: "Ne kadar uyarsa, o kadar ister",                         source: "Ayşel Gürel" },
  { id: "musait",    line: "Bir yanımız her duruma müsait",                           source: "Ayşel Gürel" },
  // Yonca Evcimik
  { id: "abone",     line: "Aboneyim abone",                                          source: "Yonca Evcimik" },
  { id: "biletler",  line: "Biletleri cebimde",                                       source: "Yonca Evcimik" },
  { id: "efervasan", line: "Efervesan vitaminler, gece sütü çiğ yumurta",            source: "Yonca Evcimik" },
  { id: "vapur",     line: "Bu sabah 8:15 vapurunda",                                 source: "Yonca Evcimik" },
  { id: "titretti",  line: "Dizlerimi titretti",                                       source: "Yonca Evcimik" },
  { id: "galiba",    line: "Aşık oldum galiba",                                        source: "Yonca Evcimik" },
  { id: "babam",     line: "Yakışıklı babam gibi, aşık oldum anam gibi",             source: "Yonca Evcimik" },
  { id: "baksa",     line: "Ah bir baksa, uzunları yaksa",                            source: "Yonca Evcimik" },
  { id: "demir",     line: "Bana demir atsa",                                          source: "Yonca Evcimik" },
  // Mirkelam
  { id: "pencuse",   line: "Şeşiçar ve pencüse",                                      source: "Mirkelam" },
  { id: "uslanmaz",  line: "Gönül uslanmaz",                                           source: "Mirkelam" },
  { id: "kandim",    line: "Kandım işte",                                               source: "Mirkelam" },
  // MFÖ
  { id: "sakin",     line: "Sakın gelme sözlerim kayıp",                               source: "MFÖ" },
  { id: "ayip",      line: "Ayıp ediyorum kendime",                                     source: "MFÖ" },
  { id: "sizi",      line: "Bir sızı var içimde ölesim tuttu",                         source: "MFÖ" },
  { id: "gurul",     line: "Yaşıyorum gürül gürül kaç gündür",                        source: "MFÖ" },
  { id: "lodos",     line: "Lodosum tuttu poyrazım soğuk",                             source: "MFÖ" },
  { id: "teoride",   line: "Teoride desen zehir gibi, pratik dersen sallanmakta",     source: "MFÖ" },
  { id: "humanist",  line: "Bazen ben hümanistim diyor, bazen rasyonalist oluyor",    source: "MFÖ" },
  { id: "kibar",     line: "Ne kibar çocuk diyor kız içinden, hem samimi hem vefalı", source: "MFÖ" },
];

// Load fonts from Google Fonts
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=DM+Sans:wght@700&display=swap";
document.head.appendChild(fontLink);

export default function App() {
  const [imageUrl, setImageUrl] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState("image/jpeg");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rendered, setRendered] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleFile = useCallback((file) => {
    if (!file) return;
    setResult(null); setRendered(null); setError(null);
    setImageUrl(URL.createObjectURL(file));
    setImageMime(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => setImageBase64(e.target.result.split(",")[1]);
    reader.readAsDataURL(file);
  }, []);

  useEffect(() => {
    if (!result || !imageBase64 || result.error) return;

    // Wait for font to load before drawing canvas
    Promise.resolve().then(() => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const W = img.width;
        const H = img.height;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, W, H);

        const green = "#00FF41";
        const face = result.face || { x: 0.2, y: 0.1, w: 0.5, h: 0.55 };
        const boxX = W * face.x;
        const boxY = H * face.y;
        const boxW = W * face.w;
        const boxH = H * face.h;

        // Detection box
        ctx.strokeStyle = green;
        ctx.lineWidth = Math.max(2, W * 0.004);
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Corner accents
        const cL = W * 0.05;
        const lw = Math.max(3, W * 0.007);
        ctx.strokeStyle = green;
        ctx.lineWidth = lw;
        [[boxX, boxY, 1, 1], [boxX + boxW, boxY, -1, 1], [boxX, boxY + boxH, 1, -1], [boxX + boxW, boxY + boxH, -1, -1]].forEach(([x, y, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(x + dx * cL, y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + dy * cL);
          ctx.stroke();
        });

        // Label — Share Tech Mono, wrap to two lines
        const fontSize = Math.max(11, W * 0.028);
        ctx.font = `${fontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
        const fullLabel = result.winner_line + "  " + result.score + "%";
        const tagPadX = W * 0.010;
        const tagPadY = W * 0.007;
        const maxW = boxW;
        const lineH = fontSize * 1.35;

        // Word-wrap
        const words = fullLabel.split(" ");
        const lines = [];
        let current = "";
        words.forEach(word => {
          const test = current ? current + " " + word : word;
          if (ctx.measureText(test).width <= maxW - tagPadX * 2) {
            current = test;
          } else {
            if (current) lines.push(current);
            current = word;
          }
        });
        if (current) lines.push(current);

        const tagH = lineH * lines.length + tagPadY * 2;
        const tagW = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)) + tagPadX * 2);
        const tagY = Math.max(0, boxY - tagH - 2);

        ctx.fillStyle = green;
        ctx.fillRect(boxX, tagY, tagW, tagH);
        ctx.fillStyle = "#000000";
        ctx.textBaseline = "middle";
        lines.forEach((line, i) => {
          ctx.fillText(line, boxX + tagPadX, tagY + tagPadY + lineH * (i + 0.5));
        });

        // Confidence bar at bottom
        const barH = H * 0.038;
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(0, H - barH, W, barH);
        ctx.fillStyle = green;
        ctx.fillRect(0, H - barH, W * (result.score / 100), barH);
        const smallFont = Math.max(10, W * 0.022);
        ctx.font = `${smallFont}px 'Courier New', monospace`;
        ctx.fillStyle = "#000";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(result.score + "%  " + result.winner_source, W - W * 0.02, H - barH / 2);

        setRendered(canvas.toDataURL("image/jpeg", 0.95));
      };
      img.onerror = () => setError("Fotoğraf yüklenemedi.");
      img.src = "data:" + imageMime + ";base64," + imageBase64;
    });
  }, [result, imageBase64, imageMime]);

  const classify = async () => {
    if (!imageBase64) return;
    setLoading(true); setResult(null); setRendered(null); setError(null);
    try {
      const lyricList = LYRIC_POOL.map((l, i) =>
        (i + 1) + '. id="' + l.id + '" | "' + l.line + '" (' + l.source + ')'
      ).join("\n");

      const prompt = `You are a poetic object-detection classifier. You label faces with Turkish lyric fragments instead of semantic labels — like YOLO but for feeling.

Lyric fragments:
${lyricList}

Look at this person's face — expression, energy, the feeling they carry. Pick the ONE lyric that lands most truthfully. Not flattering. Honest. The lyric is the label the machine found.

Also detect the face bounding box as fractions of image dimensions (0.0-1.0).

Return ONLY raw JSON (no markdown, no backticks). All ids must appear in all_scores. Scores must sum to 100.
{"winner_id":"kandim","winner_line":"Kandım işte","winner_source":"Mirkelam","score":85,"face":{"x":0.25,"y":0.08,"w":0.45,"h":0.55},"all_scores":[{"id":"hicaz","score":1},{"id":"hevesler","score":1},{"id":"musait","score":1},{"id":"abone","score":1},{"id":"biletler","score":0},{"id":"efervasan","score":0},{"id":"vapur","score":1},{"id":"titretti","score":0},{"id":"galiba","score":1},{"id":"babam","score":0},{"id":"baksa","score":0},{"id":"demir","score":0},{"id":"pencuse","score":1},{"id":"uslanmaz","score":1},{"id":"kandim","score":85},{"id":"sakin","score":1},{"id":"ayip","score":1},{"id":"sizi","score":1},{"id":"gurul","score":1},{"id":"lodos","score":1},{"id":"teoride","score":1},{"id":"humanist","score":1},{"id":"kibar","score":0}]}

Now classify the actual face. Return only JSON.`;

      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, imageMime, prompt })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.content.map(b => b.text || "").join("").trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("JSON bulunamadı: " + text.slice(0, 120));
      setResult(JSON.parse(jsonMatch[0]));
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
    setLoading(false);
  };

  const download = () => {
    if (!rendered) return;
    const a = document.createElement("a");
    a.href = rendered; a.download = "detection.jpg"; a.click();
  };

  const reset = () => {
    setImageUrl(null); setImageBase64(null);
    setResult(null); setRendered(null); setError(null);
  };

  const sorted = result?.all_scores ? [...result.all_scores].sort((a, b) => b.score - a.score) : [];
  const FONT = "'Courier New', monospace";

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0a0a",
      fontFamily: FONT,
      display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 20px",
      color: "#00FF41",
    }}>
      <div style={{ maxWidth: 480, width: "100%" }}>

        <div style={{ marginBottom: 36, borderBottom: "1px solid #00FF41", paddingBottom: 14 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: "#00FF4177", textTransform: "uppercase", marginBottom: 6 }}>
            Türkçe Pop 90'lar
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: "#00FF41", letterSpacing: 1 }}>
            lirik tespit v1.0
          </div>
        </div>

        <div
          onClick={() => !imageUrl && fileRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
          style={{
            border: imageUrl ? "1px solid #00FF4144" : "1px dashed #00FF4166",
            padding: imageUrl ? 0 : "48px 20px",
            textAlign: "center", cursor: imageUrl ? "default" : "pointer",
            marginBottom: 16, background: "#111",
          }}
        >
          {imageUrl
            ? <img src={imageUrl} alt="selfie" style={{ width: "100%", display: "block" }} />
            : <div style={{ color: "#00FF4166", fontSize: 12, letterSpacing: 2 }}>
                <div style={{ fontSize: 24, marginBottom: 10 }}>[ + ]</div>
                görüntü yükle
              </div>
          }
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => handleFile(e.target.files[0])} />
        </div>

        {imageUrl && !loading && !result && <>
          <button onClick={classify} style={{
            width: "100%", padding: 14, background: "#00FF41", color: "#000",
            border: "none", fontSize: 13, letterSpacing: 3, textTransform: "uppercase",
            cursor: "pointer", fontFamily: FONT, fontWeight: 700, marginBottom: 8,
          }}>Tespit Et</button>
          <button onClick={() => fileRef.current.click()} style={{
            width: "100%", padding: 10, background: "transparent", color: "#00FF4166",
            border: "1px solid #00FF4133", fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
            cursor: "pointer", fontFamily: FONT,
          }}>Görüntüyü değiştir</button>
        </>}

        {loading && (
          <div style={{ textAlign: "center", padding: 40, color: "#00FF41", fontSize: 11, letterSpacing: 3 }}>
            tarama yapılıyor...
          </div>
        )}

        {error && (
          <div style={{ padding: 14, background: "#1a0000", fontSize: 11, color: "#ff4444", marginBottom: 12 }}>
            HATA: {error}
          </div>
        )}

        {result && !result.error && (
          <div>
            {rendered
              ? <img src={rendered} alt="result" style={{ width: "100%", display: "block", marginBottom: 16 }} />
              : <div style={{ padding: 20, textAlign: "center", color: "#00FF4155", fontSize: 11 }}>render ediliyor...</div>
            }

            <div style={{ background: "#0f0f0f", border: "1px solid #00FF4122", padding: 16, marginBottom: 12 }}>
              <div style={{ fontSize: 9, letterSpacing: 4, color: "#00FF4155", marginBottom: 14, textTransform: "uppercase" }}>
                Sınıflandırma çıktısı
              </div>
              {sorted.map(s => {
                const lyric = LYRIC_POOL.find(l => l.id === s.id);
                if (!lyric) return null;
                const isWinner = s.id === result.winner_id;
                return (
                  <div key={s.id} style={{
                    display: "flex", justifyContent: "space-between",
                    alignItems: "baseline", marginBottom: 8, opacity: isWinner ? 1 : 0.25,
                  }}>
                    <span style={{ fontSize: isWinner ? 13 : 10, fontWeight: isWinner ? 700 : 400, flex: 1, paddingRight: 16, lineHeight: 1.5 }}>
                      {isWinner && "> "}{lyric.line}
                    </span>
                    <span style={{ fontSize: isWinner ? 13 : 10, fontWeight: isWinner ? 700 : 400, minWidth: 48, textAlign: "right" }}>
                      {Number(s.score).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {rendered && <button onClick={download} style={{
              width: "100%", padding: 14, background: "transparent", color: "#00FF41",
              border: "1px solid #00FF41", fontSize: 11, letterSpacing: 3, textTransform: "uppercase",
              cursor: "pointer", fontFamily: FONT, marginBottom: 8,
            }}>İndir</button>}

            <button onClick={reset} style={{
              width: "100%", padding: 10, background: "transparent", color: "#00FF4155",
              border: "1px solid #00FF4122", fontSize: 10, letterSpacing: 2, textTransform: "uppercase",
              cursor: "pointer", fontFamily: FONT,
            }}>Tekrar dene</button>
          </div>
        )}

        <div style={{ marginTop: 40, fontSize: 9, color: "#00FF4133", letterSpacing: 3, textAlign: "center" }}>
          Tavla · 8:15 · Abone · Sakın Gelme · Ali Desidero · Hadi Bakalım
        </div>
      </div>
    </div>
  );
}
