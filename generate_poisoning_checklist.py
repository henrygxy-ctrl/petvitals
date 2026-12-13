"""Generate the one-page PetVitals emergency printable (requires ReportLab)."""
from pathlib import Path
import sys
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

INK = colors.HexColor("#182134")
MUTED = colors.HexColor("#495567")
LINE = colors.HexColor("#9EAABB")
LIGHT = colors.HexColor("#F1F3F5")


def para(text, size=11, leading=15, *, bold=False, color=INK, center=False):
    return Paragraph(text, ParagraphStyle(
        "text", fontName="Helvetica-Bold" if bold else "Helvetica",
        fontSize=size, leading=leading, textColor=color,
        alignment=TA_CENTER if center else 0,
    ))


def section(title, rows, *, urgent=False):
    table = Table(
        [[para(escape(label), bold=True), para(detail)] for label, detail in rows],
        colWidths=[142, 374], hAlign="LEFT",
    )
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT),
        ("BACKGROUND", (1, 0), (1, -1), colors.white),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.5, LINE),
        ("BOX", (0, 0), (-1, -1), 1 if urgent else 0.5, INK if urgent else LINE),
    ]))
    return [para(title, 14, 18, bold=True), Spacer(1, 6), table, Spacer(1, 17)]


def generate(path):
    if not path.parent.exists():
        path.parent.mkdir(parents=True)
    doc = SimpleDocTemplate(
        str(path), pagesize=letter, leftMargin=42, rightMargin=42,
        topMargin=40, bottomMargin=38, title="Pet Poisoning Emergency Checklist",
        author="PetVitals", invariant=1,
    )
    story = [para("Pet Poisoning Emergency Checklist", 20, 25, bold=True, center=True), Spacer(1, 13)]
    story += section("1. Suspect poisoning? Get help now", [
        ("Severe signs", "If your pet is unconscious, is having trouble breathing, is bleeding, or is having seizures, <b>go to an emergency veterinary clinic immediately.</b>"),
        ("Call promptly", "<b>Call your veterinarian or an animal poison control service now</b>, even if your pet seems normal. Do not wait for symptoms or to fill out this checklist."),
        ("U.S. hotlines (24/7)", '<link href="https://www.aspca.org/news/what-do-if-your-pet-poisoned">ASPCA Animal Poison Control: <b>888-426-4435</b></link><br/><link href="https://www.petpoisonhelpline.com/contact/">Pet Poison Helpline: <b>855-764-7661</b></link>'),
    ], urgent=True)
    story += section("2. Have this information ready if available", [
        ("Item or product", "Name, brand, ingredients, or a photo of the package, label, or plant."),
        ("Amount and time", "How much your pet may have been exposed to, when it happened, and whether it was swallowed, inhaled, or got on the skin."),
        ("Pet details", "Species, breed, age, weight, current symptoms, medications, and known health conditions."),
    ])
    story += section("3. Avoid common mistakes", [
        ("Skip home remedies", "Do not induce vomiting or give peroxide, salt, oil, milk, activated charcoal, or other home remedies unless a veterinary professional directs you to."),
        ("Prevent further exposure", "If safe to do so, move pets away from the area and secure the product. Do not delay getting help to clean up."),
    ])
    story += [para('<link href="https://www.getpetvitals.com/">PetVitals.com</link> educational resource. This checklist does not replace veterinary care.', 9, 12, color=MUTED)]
    doc.build(story)


if __name__ == "__main__":
    output = Path(sys.argv[1]) if len(sys.argv) > 1 else (
        Path(__file__).resolve().parent / "public/downloads/pet-poisoning-emergency-checklist.pdf"
    )
    generate(output)
