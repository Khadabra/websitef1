import math
import os
import pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parent
LOGOS = REPO / "public" / "assets" / "logos"
OUT = ROOT / "textures"
OUT.mkdir(parents=True, exist_ok=True)

FONT_BOLD_ITALIC = "C:/Windows/Fonts/arialbi.ttf"
FONT_BOLD = "C:/Windows/Fonts/arialbd.ttf"
FONT_IMPACT = "C:/Windows/Fonts/impact.ttf"
FONT_BAHN = "C:/Windows/Fonts/bahnschrift.ttf"


def _load_logo(name: str) -> Image.Image:
    return Image.open(LOGOS / name).convert("RGBA")


def _fit_on_canvas(img: Image.Image, w: int, h: int, pad: int = 12) -> Image.Image:
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    scale = min((w - 2 * pad) / max(1, img.width), (h - 2 * pad) / max(1, img.height))
    nw = max(1, int(round(img.width * scale)))
    nh = max(1, int(round(img.height * scale)))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((w - nw) // 2, (h - nh) // 2), resized)
    return canvas


def _recolor_monochrome_white(img: Image.Image) -> Image.Image:
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    px_in = img.load()
    px_out = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px_in[x, y]
            if a > 12:
                px_out[x, y] = (248, 250, 253, a)
    return out


def _recolor_keep_warm_accent(img: Image.Image, accent_mode: str) -> Image.Image:
    """Keep warm gold/yellow or red symbol pixels intact while turning dark text solid crisp white."""
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    px_in = img.load()
    px_out = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px_in[x, y]
            if a <= 8:
                continue
            alpha_boost = min(255, int(a * 1.35))
            if accent_mode == "gold" and r > 155 and g > 105 and b < 95:
                px_out[x, y] = (248, 194, 28, alpha_boost)
            elif accent_mode == "red" and r > 155 and g < 85 and b < 85:
                px_out[x, y] = (231, 59, 36, alpha_boost)
            else:
                px_out[x, y] = (250, 252, 255, alpha_boost)
    return out


def _draw_rotated_char(canvas: Image.Image, ch: str, font: ImageFont.FreeTypeFont, cx: float, cy: float, angle_deg: float, fill):
    tile = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.text((90, 90), ch, font=font, fill=fill, anchor="mm")
    rot = tile.rotate(-angle_deg, resample=Image.Resampling.BICUBIC)
    canvas.alpha_composite(rot, (int(round(cx - 90)), int(round(cy - 90))))


def make_tire_pzero_yellow():
    """1024x1024 transparent RGBA Pirelli P ZERO yellow medium tire sidewall decal."""
    size = 1024
    c = size // 2
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    yellow = (246, 198, 22, 255)
    # Sidewall arc brackets matching real F1 Pirelli tires
    ring_r = 398
    bbox = (c - ring_r, c - ring_r, c + ring_r, c + ring_r)
    draw.arc(bbox, start=132, end=228, fill=yellow, width=18)
    draw.arc(bbox, start=-48, end=48, fill=yellow, width=18)

    inner_r = 340
    ibbox = (c - inner_r, c - inner_r, c + inner_r, c + inner_r)
    draw.arc(ibbox, start=142, end=218, fill=(246, 198, 22, 185), width=5)
    draw.arc(ibbox, start=-38, end=38, fill=(246, 198, 22, 185), width=5)

    # Top "PIRELLI" badge strip in curved letters
    font_pir = ImageFont.truetype(FONT_IMPACT, 48)
    word_top = "PIRELLI"
    span_top = 46.0
    text_r_top = 396
    for idx, ch in enumerate(word_top):
        t = (idx / (len(word_top) - 1)) - 0.5
        ang = t * span_top  # 0 deg = 12 o'clock
        rad = math.radians(ang)
        px = c + text_r_top * math.sin(rad)
        py = c - text_r_top * math.cos(rad)
        _draw_rotated_char(img, ch, font_pir, px, py, ang, yellow)

    # Bottom "P ZERO" curved letters (oriented upright along bottom arc or readable along rim)
    font_pz = ImageFont.truetype(FONT_IMPACT, 48)
    word_bot = "P ZERO"
    span_bot = 42.0
    text_r_bot = 396
    for idx, ch in enumerate(word_bot):
        t = (idx / (len(word_bot) - 1)) - 0.5
        ang = 180.0 - t * span_bot  # upright readable from viewer facing bottom arc
        rad = math.radians(ang)
        px = c + text_r_bot * math.sin(rad)
        py = c - text_r_bot * math.cos(rad)
        _draw_rotated_char(img, ch, font_pz, px, py, ang - 180.0, yellow)

    img.save(OUT / "tire_pzero_yellow.png")


def make_decal_textures():
    # Pure white sponsor logos cleanly upscaled
    _fit_on_canvas(_recolor_monochrome_white(_load_logo("06_samsung_logo.png")), 1024, 256, 20).save(
        OUT / "decal_samsung_white.png"
    )
    _fit_on_canvas(_recolor_monochrome_white(_load_logo("03_hyundai_emblem.png")), 512, 288, 22).save(
        OUT / "decal_hyundai_emblem_white.png"
    )
    _fit_on_canvas(_recolor_monochrome_white(_load_logo("08_sk_hynix_logo.png")), 640, 288, 20).save(
        OUT / "decal_sk_hynix_white.png"
    )
    _fit_on_canvas(_recolor_keep_warm_accent(_load_logo("05_s_oil_logo.png"), "gold"), 640, 256, 20).save(
        OUT / "decal_soil.png"
    )
    _fit_on_canvas(_recolor_keep_warm_accent(_load_logo("09_kb_financial_logo.png"), "gold"), 768, 320, 18).save(
        OUT / "decal_kb_financial.png"
    )
    _fit_on_canvas(_recolor_keep_warm_accent(_load_logo("07_shinsegae_logo.png"), "red"), 768, 256, 18).save(
        OUT / "decal_shinsegae.png"
    )

    # N Line decal with transparent background (remove black box around "Line" while keeping bold red slash + crisp white "N Line")
    nline_raw = _load_logo("04_n_line_logo.png").resize((720, 160), Image.Resampling.LANCZOS)
    nline_clean = Image.new("RGBA", nline_raw.size, (0, 0, 0, 0))
    p_in = nline_raw.load()
    p_out = nline_clean.load()
    for y in range(nline_raw.height):
        for x in range(nline_raw.width):
            r, g, b, a = p_in[x, y]
            if a < 20:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if r > 155 and g < 85 and b < 85:
                p_out[x, y] = (231, 59, 36, a)
            elif lum > 115:
                p_out[x, y] = (248, 250, 253, a)
    _fit_on_canvas(nline_clean, 768, 256, 20).save(OUT / "decal_nline.png")

    # Isolated N badge (left 46% of N Line logo) for top nosecone
    n_only = nline_clean.crop((0, 0, int(nline_clean.width * 0.46), nline_clean.height))
    _fit_on_canvas(n_only, 512, 256, 22).save(OUT / "decal_n_badge.png")

    # Rear wing [Hyundai Emblem + HYUNDAI] wide lockup matching 06_f1_car_rear_wing_detail.png
    rw = Image.new("RGBA", (1280, 256), (0, 0, 0, 0))
    emb = _recolor_monochrome_white(_load_logo("03_hyundai_emblem.png")).resize((280, 146), Image.Resampling.LANCZOS)
    rw.alpha_composite(emb, (44, 55))
    rw_draw = ImageDraw.Draw(rw)
    font_hy = ImageFont.truetype(FONT_BOLD_ITALIC, 154)
    rw_draw.text((365, 132), "HYUNDAI", font=font_hy, fill=(248, 250, 253, 255), anchor="lm")
    rw.save(OUT / "decal_hyundai_wing.png")

    # Bold italic #27 racing numeral
    num = Image.new("RGBA", (512, 384), (0, 0, 0, 0))
    nd = ImageDraw.Draw(num)
    font_27 = ImageFont.truetype(FONT_BOLD_ITALIC, 290)
    nd.text((256, 196), "27", font=font_27, fill=(248, 250, 253, 255), anchor="mm")
    num.save(OUT / "decal_num27.png")

    # Compact white HYUNDAI + PIRELLI nose stack strip
    pir = Image.new("RGBA", (512, 160), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pir)
    pd.rectangle((24, 24, 488, 136), outline=(248, 250, 253, 255), width=8)
    font_pir_box = ImageFont.truetype(FONT_IMPACT, 88)
    pd.text((256, 82), "PIRELLI", font=font_pir_box, fill=(248, 250, 253, 255), anchor="mm")
    pir.save(OUT / "decal_pirelli_white.png")

    # White HYUNDAI wordmark only (nose + endplate slash)
    hyw = Image.new("RGBA", (768, 192), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hyw)
    hd.text((384, 98), "HYUNDAI", font=ImageFont.truetype(FONT_BOLD_ITALIC, 132), fill=(248, 250, 253, 255), anchor="mm")
    hyw.save(OUT / "decal_hyundai_word_white.png")


if __name__ == "__main__":
    make_tire_pzero_yellow()
    make_decal_textures()
    print("GENERATED_TEXTURES:", sorted(p.name for p in OUT.glob("*.png")))
