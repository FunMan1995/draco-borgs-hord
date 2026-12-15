"""Build the favicon, apple touch icon, and Open Graph card from the avatar."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
AVATAR = ROOT / "assets" / "avatar.jpg"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def rounded(image, radius):
    mask = Image.new("L", image.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, image.size[0], image.size[1]), radius, fill=255)
    out = Image.new("RGBA", image.size, (0, 0, 0, 0))
    out.paste(image.convert("RGBA"), (0, 0))
    out.putalpha(mask)
    return out


def favicons():
    avatar = Image.open(AVATAR).convert("RGBA")
    avatar.resize((32, 32), Image.Resampling.LANCZOS).save(ROOT / "assets" / "favicon-32.png")
    avatar.resize((180, 180), Image.Resampling.LANCZOS).save(ROOT / "assets" / "apple-touch.png")
    avatar.save(
        ROOT / "favicon.ico",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )


def og_card():
    width, height = 1200, 630
    base = Image.new("RGBA", (width, height), (7, 6, 15, 255))
    glow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    draw.ellipse((-200, -260, 900, 480), fill=(190, 24, 90, 70))
    draw.ellipse((-40, 340, 1280, 980), fill=(36, 42, 190, 100))
    draw.polygon([(1040, -40), (1280, 360), (860, 360)], fill=(255, 45, 106, 22))
    image = Image.alpha_composite(base, glow)

    avatar = Image.open(AVATAR).convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
    framed = rounded(avatar, 42)
    plate = Image.new("RGBA", (384, 384), (0, 0, 0, 0))
    plate_draw = ImageDraw.Draw(plate)
    plate_draw.rounded_rectangle((0, 0, 383, 383), 52, fill=(246, 226, 168, 255))
    plate_draw.rounded_rectangle((6, 6, 377, 377), 48, fill=(18, 10, 32, 255))
    plate.paste(framed, (12, 12), framed)
    image.paste(plate, (64, 123), plate)

    text_x = 500
    max_width = width - text_x - 64
    size = 84
    name_font = ImageFont.truetype(SERIF, size)
    while name_font.getlength("Dr. Draco Borg") > max_width and size > 48:
        size -= 2
        name_font = ImageFont.truetype(SERIF, size)

    ink = ImageDraw.Draw(image)
    eyebrow = ImageFont.truetype(SANS, 26)
    body = ImageFont.truetype(SANS, 32)
    domain = ImageFont.truetype(SANS, 26)
    ink.text((text_x, 168), "DRACO BORG'S HORD", font=eyebrow, fill=(246, 226, 168, 255))
    ink.text((text_x, 220), "Dr. Draco Borg", font=name_font, fill=(247, 241, 230, 255))
    ink.line((text_x, 340, text_x + 360, 340), fill=(231, 195, 106, 255), width=3)
    ink.text((text_x, 372), "Music, voice, games,", font=body, fill=(243, 234, 220, 255))
    ink.text((text_x, 420), "and the journey forward.", font=body, fill=(243, 234, 220, 255))
    ink.text((text_x, 510), "draco-borgs-hord.net", font=domain, fill=(246, 226, 168, 255))

    image.convert("RGB").save(ROOT / "assets" / "og.jpg", quality=88, optimize=True)


if __name__ == "__main__":
    favicons()
    og_card()
    print("images ok")
