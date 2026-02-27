import { useState, useEffect } from "react";
import yaml from "js-yaml";

// ─── Constants ────────────────────────────────────────────────────────────────
const YEARS = Array.from({ length: 27 }, (_, i) => 2000 + i);
const ALL_CATEGORIES = ["design", "music", "exhibition", "university", "writing"];

// ─── MD Loader ────────────────────────────────────────────────────────────────
// Place your .md files in public/years/YYYY.md
// Parses frontmatter (YAML between --- delimiters) + body text

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, content: raw };
  return { data: yaml.load(match[1]) || {}, content: match[2] };
}

async function loadYear(year) {
  try {
    const res = await fetch(`/years/${year}.md`);
    if (!res.ok) return null;
    const raw = await res.text();
    const { data, content } = parseFrontmatter(raw);
    return { ...data, reflection: content.trim(), hasContent: true };
  } catch (err) {
    console.error(`Failed to load ${year}:`, err);
    return null;
  }
}

// ─── Shared styles ────────────────────────────────────────────────────────────
const MONO = "'JetBrains Mono', monospace";
const SERIF = "'DM Serif Display', serif";
const FG = "#f0ece4";
const FG_DIM = "#9a9080";
const BORDER = "#1e1e1e";
const BG = "#0d0d0d";
const BG_CARD = "#111";

const metaText = {
  fontFamily: MONO,
  fontSize: "11px",
  color: "#666",
  letterSpacing: "0.04em",
  margin: "0 0 4px",
  display: "block",
  fontWeight: 400,
};

const navBtn = {
  all: "unset",
  cursor: "pointer",
  fontFamily: MONO,
  fontSize: "14px",
  color: "#444",
  padding: "4px 8px",
  transition: "color 0.15s",
};

function SectionLabel({ children }) {
  return (
    <p style={{
      fontFamily: MONO,
      fontSize: "9px",
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: "#2e2e2e",
      margin: "0 0 14px",
      fontWeight: 500,
    }}>
      {children}
    </p>
  );
}

// ─── Components ───────────────────────────────────────────────────────────────

function YearSpine({ years, yearIndex, activeYear, onSelect }) {
  return (
    <nav style={{
      width: "68px",
      flexShrink: 0,
      borderRight: `1px solid ${BORDER}`,
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      padding: "28px 0",
      gap: "1px",
    }}>
      {years.map((year) => {
        const meta = yearIndex[year];
        const isActive = year === activeYear;
        const hasContent = meta?.hasContent;
        return (
          <button
            key={year}
            onClick={() => onSelect(year)}
            style={{
              all: "unset",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "3px 14px 3px 18px",
              fontFamily: MONO,
              fontSize: "10.5px",
              letterSpacing: "0.04em",
              color: isActive ? FG : hasContent ? "#555" : "#252525",
              fontWeight: isActive ? "500" : "400",
              transition: "color 0.12s",
              borderLeft: isActive ? `2px solid ${FG}` : "2px solid transparent",
            }}
          >
            {year}
            {hasContent && (
              <span style={{
                width: "3px",
                height: "3px",
                borderRadius: "50%",
                background: isActive ? FG : "#3a3a3a",
                flexShrink: 0,
              }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}

function OverviewGrid({ years, yearIndex, onSelect }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(148px, 1fr))",
      gap: "2px",
      padding: "28px",
      overflowY: "auto",
      flex: 1,
    }}>
      {years.map((year) => {
        const meta = yearIndex[year];
        const hasContent = meta?.hasContent;
        const cover = meta?.cover || meta?.collections?.[0]?.images?.[0]?.url || meta?.images?.[0]?.url;
        return (
          <button
            key={year}
            onClick={() => onSelect(year)}
            style={{
              all: "unset",
              cursor: "pointer",
              position: "relative",
              aspectRatio: "4/3",
              background: hasContent ? BG_CARD : BG,
              overflow: "hidden",
              border: `1px solid ${BORDER}`,
            }}
          >
            {hasContent && cover && (
              <img
                src={cover}
                alt={String(year)}
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.45, display: "block" }}
              />
            )}
            <span style={{
              position: "absolute",
              bottom: "8px",
              left: "10px",
              fontFamily: MONO,
              fontSize: "11px",
              color: hasContent ? FG : "#252525",
              letterSpacing: "0.06em",
            }}>
              {year}
            </span>
            {!hasContent && (
              <span style={{
                position: "absolute",
                top: "8px",
                right: "10px",
                fontFamily: MONO,
                fontSize: "8px",
                color: "#1e1e1e",
                letterSpacing: "0.12em",
              }}>
                —
              </span>
            )}
            {hasContent && meta.categories?.length > 0 && (
              <div style={{
                position: "absolute",
                top: "8px",
                left: "10px",
                display: "flex",
                gap: "4px",
                flexWrap: "wrap",
              }}>
                {meta.categories.slice(0, 2).map((cat) => (
                  <span key={cat} style={{
                    fontFamily: MONO,
                    fontSize: "7px",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "#444",
                    background: "rgba(0,0,0,0.7)",
                    padding: "2px 5px",
                  }}>
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

function CategoryFilter({ categories, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
      {ALL_CATEGORIES.map((cat) => {
        const on = active.includes(cat);
        const exists = categories?.includes(cat);
        return (
          <button
            key={cat}
            onClick={() => exists && onChange(cat)}
            style={{
              all: "unset",
              cursor: exists ? "pointer" : "default",
              padding: "2px 9px",
              border: `1px solid ${on ? FG : exists ? "#333" : "#1a1a1a"}`,
              fontFamily: MONO,
              fontSize: "9px",
              letterSpacing: "0.1em",
              color: on ? FG : exists ? "#444" : "#1e1e1e",
              textTransform: "uppercase",
              transition: "all 0.12s",
            }}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

const lightboxBtn = {
  fontFamily: MONO,
  fontSize: "9px",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: FG,
  textDecoration: "none",
  padding: "4px 12px",
  border: `1px solid #333`,
  transition: "border-color 0.15s",
  cursor: "pointer",
  background: "none",
};

function Lightbox({ image, onClose }) {
  const [showPdf, setShowPdf] = useState(false);
  const isPdf = image.linkUrl?.endsWith(".pdf") || image.pdfUrl;
  const pdfUrl = image.pdfUrl || image.linkUrl;

  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  // PDF viewer mode
  if (showPdf && pdfUrl) {
    return (
      <div onClick={onClose} style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.94)",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "zoom-out",
      }}>
        <iframe
          src={pdfUrl}
          title={image.caption || "PDF"}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "80vw",
            height: "85vh",
            border: "none",
            background: "#1a1a1a",
            cursor: "default",
          }}
        />
        <div onClick={(e) => e.stopPropagation()} style={{
          display: "flex",
          gap: "12px",
          marginTop: "12px",
          alignItems: "center",
        }}>
          {image.caption && (
            <span style={{ fontFamily: MONO, fontSize: "10px", color: "#444", letterSpacing: "0.06em" }}>
              {image.caption}
            </span>
          )}
          <button onClick={() => setShowPdf(false)} style={lightboxBtn}>
            {image.url ? "Image" : "Close"}
          </button>
          <a href={pdfUrl} download onClick={(e) => e.stopPropagation()} style={lightboxBtn}>
            Download
          </a>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onClose} style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.94)",
      zIndex: 100,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "zoom-out",
    }}>
      {image.url && (
        <img
          src={image.url}
          alt={image.caption}
          style={{ maxWidth: "90vw", maxHeight: "88vh", objectFit: "contain" }}
          onClick={(e) => e.stopPropagation()}
        />
      )}
      <div onClick={(e) => e.stopPropagation()} style={{
        position: "absolute",
        bottom: "20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
      }}>
        {image.caption && (
          <p style={{
            fontFamily: MONO,
            fontSize: "10px",
            color: "#444",
            letterSpacing: "0.06em",
            margin: 0,
          }}>
            {image.caption}
          </p>
        )}
        <div style={{ display: "flex", gap: "8px" }}>
          {isPdf && (
            <button onClick={() => setShowPdf(true)} style={lightboxBtn}>
              View PDF
            </button>
          )}
          {image.linkUrl && (
            <a
              href={image.linkUrl}
              download={isPdf ? true : undefined}
              target={isPdf ? undefined : "_blank"}
              rel={isPdf ? undefined : "noopener noreferrer"}
              style={lightboxBtn}
            >
              {isPdf ? "Download" : (image.linkLabel || "Open")}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function ImageGrid({ images, onOpen }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
      gap: "2px",
    }}>
      {images.map((img, i) => (
        <button
          key={i}
          onClick={() => onOpen(img)}
          style={{
            all: "unset",
            cursor: "zoom-in",
            aspectRatio: "3/4",
            overflow: "hidden",
            background: BG_CARD,
          }}
        >
          <img
            src={img.url}
            alt={img.caption}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "opacity 0.2s" }}
          />
        </button>
      ))}
    </div>
  );
}

const ATTACHMENT_TYPE_LABELS = { pdf: "PDF", video: "Video", audio: "Audio", link: "Link" };

function AttachmentList({ attachments, onOpenThumbnail }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {attachments.map((att, i) => {
        if (att.thumbnail) {
          return (
            <button
              key={i}
              onClick={() => onOpenThumbnail({
                url: att.thumbnail,
                caption: att.title,
                linkUrl: att.url,
                ...(att.type === "pdf" && { pdfUrl: att.url }),
              })}
              style={{
                all: "unset",
                cursor: "zoom-in",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "8px 0",
                borderBottom: `1px solid ${BORDER}`,
              }}
            >
              <img
                src={att.thumbnail}
                alt={att.title}
                style={{ width: "48px", height: "48px", objectFit: "cover", flexShrink: 0 }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{
                  fontFamily: MONO,
                  fontSize: "8px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#444",
                }}>
                  {ATTACHMENT_TYPE_LABELS[att.type] || att.type}
                </span>
                <span style={{ fontFamily: MONO, fontSize: "11px", color: FG, letterSpacing: "0.04em" }}>
                  {att.title}
                </span>
              </div>
            </button>
          );
        }
        if (att.type === "pdf") {
          return (
            <button
              key={i}
              onClick={() => onOpenThumbnail({
                caption: att.title,
                pdfUrl: att.url,
                linkUrl: att.url,
              })}
              style={{
                all: "unset",
                cursor: "pointer",
                display: "flex",
                alignItems: "baseline",
                gap: "10px",
                padding: "6px 0",
                borderBottom: `1px solid ${BORDER}`,
              }}
            >
              <span style={{
                fontFamily: MONO,
                fontSize: "8px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#444",
                flexShrink: 0,
                width: "40px",
              }}>
                PDF
              </span>
              <span style={{ fontFamily: MONO, fontSize: "11px", color: FG, letterSpacing: "0.04em" }}>
                {att.title}
              </span>
            </button>
          );
        }
        return (
          <a
            key={i}
            href={att.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "10px",
              padding: "6px 0",
              borderBottom: `1px solid ${BORDER}`,
              textDecoration: "none",
            }}
          >
            <span style={{
              fontFamily: MONO,
              fontSize: "8px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#444",
              flexShrink: 0,
              width: "40px",
            }}>
              {ATTACHMENT_TYPE_LABELS[att.type] || att.type}
            </span>
            <span style={{ fontFamily: MONO, fontSize: "11px", color: FG, letterSpacing: "0.04em" }}>
              {att.title}
            </span>
          </a>
        );
      })}
    </div>
  );
}

function YearView({ year, data, onPrev, onNext }) {
  const [activeCategories, setActiveCategories] = useState([]);
  const [lightboxImage, setLightboxImage] = useState(null);

  const toggleCategory = (cat) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  if (!data) {
    return (
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "48px 64px",
        gap: "48px",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <h1 style={{
            fontFamily: SERIF,
            fontSize: "clamp(72px, 10vw, 120px)",
            color: "#1e1e1e",
            margin: 0,
            lineHeight: 1,
            letterSpacing: "-0.02em",
          }}>
            {year}
          </h1>
          <div style={{ display: "flex", gap: "16px", paddingTop: "8px" }}>
            <button onClick={onPrev} style={navBtn}>←</button>
            <button onClick={onNext} style={navBtn}>→</button>
          </div>
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          height: "30vh",
          fontFamily: MONO,
          fontSize: "10px",
          color: "#252525",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
        }}>
          Not yet cataloged — add /years/{year}.md to populate
        </div>
      </div>
    );
  }

  return (
    <div style={{
      flex: 1,
      overflowY: "auto",
      padding: "48px 64px",
      display: "flex",
      flexDirection: "column",
      gap: "48px",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h1 style={{
            fontFamily: SERIF,
            fontSize: "clamp(72px, 10vw, 120px)",
            color: FG,
            margin: 0,
            lineHeight: 1,
            letterSpacing: "-0.02em",
          }}>
            {year}
          </h1>
          <div style={{ marginTop: "14px" }}>
            <CategoryFilter
              categories={data.categories}
              active={activeCategories}
              onChange={toggleCategory}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: "16px", paddingTop: "8px" }}>
          <button onClick={onPrev} style={navBtn}>←</button>
          <button onClick={onNext} style={navBtn}>→</button>
        </div>
      </div>

      {/* Reflection */}
      {data.reflection && (
        <div style={{ maxWidth: "600px" }}>
          <p style={{
            fontFamily: SERIF,
            fontSize: "17px",
            lineHeight: "1.75",
            color: FG_DIM,
            margin: 0,
            fontStyle: "italic",
          }}>
            {data.reflection}
          </p>
        </div>
      )}

      {/* Collections */}
      {data.collections?.length > 0 ? (
        <div style={{ display: "flex", gap: "24px" }}>
          {data.collections.map((col, i) => (
            col.images?.length > 0 && (
              <section key={i} style={{ flex: 1, minWidth: 0 }}>
                <SectionLabel>{col.name || "Work"}</SectionLabel>
                <ImageGrid images={col.images} onOpen={setLightboxImage} />
              </section>
            )
          ))}
        </div>
      ) : data.images?.length > 0 && (
        <section>
          <SectionLabel>Work</SectionLabel>
          <ImageGrid images={data.images} onOpen={setLightboxImage} />
        </section>
      )}

      {/* Attachments */}
      {data.attachments?.length > 0 && (
        <section>
          <SectionLabel>Attachments</SectionLabel>
          <AttachmentList attachments={data.attachments} onOpenThumbnail={setLightboxImage} />
        </section>
      )}

      {/* Exhibitions */}
      {data.exhibitions?.length > 0 && (
        <section>
          <SectionLabel>Exhibitions</SectionLabel>
          {data.exhibitions.map((ex, i) => (
            <p key={i} style={metaText}>
              {ex.title}
              {ex.venue && (
                <span style={{ color: "#333", marginLeft: "8px" }}>{ex.venue}</span>
              )}
            </p>
          ))}
        </section>
      )}

      {/* Releases */}
      {data.releases?.length > 0 && (
        <section>
          <SectionLabel>Releases</SectionLabel>
          {data.releases.map((rel, i) => (
            <a key={i} href={rel.url || "#"} style={{ ...metaText, color: FG, textDecoration: "none" }}>
              {rel.title}
            </a>
          ))}
        </section>
      )}

      {lightboxImage && (
        <Lightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
      )}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [activeYear, setActiveYear] = useState(2014);
  const [view, setView] = useState("year");
  const [yearIndex, setYearIndex] = useState({});
  const [loading, setLoading] = useState(false);

  // Load active year data on demand
  useEffect(() => {
    if (yearIndex[activeYear] !== undefined) return;
    setLoading(true);
    loadYear(activeYear).then((data) => {
      setYearIndex((prev) => ({ ...prev, [activeYear]: data }));
      setLoading(false);
    });
  }, [activeYear]);

  // Preload overview data for all years (lightweight — just checks if file exists)
  useEffect(() => {
    YEARS.forEach((year) => {
      if (yearIndex[year] !== undefined) return;
      loadYear(year).then((data) => {
        setYearIndex((prev) => ({ ...prev, [year]: data }));
      });
    });
  }, []);

  const currentIndex = YEARS.indexOf(activeYear);
  const activeData = yearIndex[activeYear];

  const selectYear = (y) => {
    setActiveYear(y);
    setView("year");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;1,300&family=DM+Serif+Display:ital@0;1&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${BG}; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: ${BG}; }
        ::-webkit-scrollbar-thumb { background: #1e1e1e; }
        button:focus-visible { outline: 1px solid #444; }
      `}</style>

      <div style={{
        display: "flex",
        height: "100vh",
        background: BG,
        color: FG,
        overflow: "hidden",
      }}>
        {/* Year spine */}
        <YearSpine
          years={YEARS}
          yearIndex={yearIndex}
          activeYear={activeYear}
          onSelect={selectYear}
        />

        {/* Main */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Top bar */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 64px",
            borderBottom: `1px solid ${BORDER}`,
            flexShrink: 0,
          }}>
            <span style={{
              fontFamily: MONO,
              fontSize: "10px",
              color: "#2a2a2a",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              fontWeight: 500,
            }}>
              Archive / 2000–2026
            </span>
            <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
              {loading && (
                <span style={{ fontFamily: MONO, fontSize: "9px", color: "#2a2a2a", letterSpacing: "0.1em" }}>
                  loading
                </span>
              )}
              {["year", "overview"].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  style={{
                    all: "unset",
                    cursor: "pointer",
                    fontFamily: MONO,
                    fontSize: "9px",
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: view === v ? FG : "#2a2a2a",
                    transition: "color 0.15s",
                    fontWeight: view === v ? "500" : "400",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          {view === "overview" ? (
            <OverviewGrid years={YEARS} yearIndex={yearIndex} onSelect={selectYear} />
          ) : (
            <YearView
              year={activeYear}
              data={activeData}
              onPrev={() => currentIndex > 0 && setActiveYear(YEARS[currentIndex - 1])}
              onNext={() => currentIndex < YEARS.length - 1 && setActiveYear(YEARS[currentIndex + 1])}
            />
          )}
        </div>
      </div>
    </>
  );
}
