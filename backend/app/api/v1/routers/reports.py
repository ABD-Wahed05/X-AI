from fastapi import APIRouter, Depends, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
import datetime

from app.models.database import get_db, User, Prediction, Explanation
from app.services.auth_service import get_current_user
from app.config import RISK_LABELS, RISK_COLORS
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT

router = APIRouter(prefix="/api/v1/reports", tags=["Reports"])

RISK_ADVICE = {
    0: "Continue healthy habits and maintain your current routine. Consider periodic self-assessments every 3 months.",
    1: "Some concerning indicators detected. Consider stress management techniques and ensure adequate rest. Follow-up recommended in 2 weeks.",
    2: "Multiple significant risk factors identified. Please seek professional mental health consultation promptly. You are not alone — help is available.",
}

RESOURCES = [
    "iCall (India): 9152987821 | icallhelpline.org",
    "Vandrevala Foundation: 1860-2662-345 (24/7)",
    "NIMHANS Helpline: 080-46110007",
    "iMind (Karnataka): 104",
]


@router.get("/{prediction_id}/pdf")
def download_pdf(prediction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pred = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not pred:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Prediction not found")

    exp = db.query(Explanation).filter(Explanation.prediction_id == prediction_id).first()

    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=20*mm, rightMargin=20*mm, topMargin=20*mm, bottomMargin=20*mm)

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title", fontSize=22, fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=6)
    subtitle_style = ParagraphStyle("Sub", fontSize=11, fontName="Helvetica", alignment=TA_CENTER, textColor=colors.grey, spaceAfter=20)
    h2_style = ParagraphStyle("H2", fontSize=14, fontName="Helvetica-Bold", spaceAfter=8, spaceBefore=12)
    body_style = ParagraphStyle("Body", fontSize=10, fontName="Helvetica", spaceAfter=6, leading=15)
    disclaimer_style = ParagraphStyle("Disc", fontSize=9, fontName="Helvetica-Oblique", textColor=colors.grey, spaceAfter=6)

    risk_color_hex = RISK_COLORS[pred.risk_label]
    rlab_color = colors.HexColor(risk_color_hex)

    story = []
    story.append(Paragraph("MindGuard XAI", title_style))
    story.append(Paragraph("Mental Health Risk Assessment Report", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.lightgrey))
    story.append(Spacer(1, 10))

    # Risk result
    story.append(Paragraph("Risk Assessment Result", h2_style))
    risk_table = Table(
        [[Paragraph(pred.risk_label_text, ParagraphStyle("Risk", fontSize=20, fontName="Helvetica-Bold", textColor=colors.white, alignment=TA_CENTER))]],
        colWidths=[120*mm],
    )
    risk_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), rlab_color),
        ("ROUNDEDCORNERS", [8]),
        ("TOPPADDING", (0, 0), (-1, -1), 14),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
    ]))
    story.append(risk_table)
    story.append(Spacer(1, 10))

    # Probabilities
    story.append(Paragraph("Class Probabilities", h2_style))
    prob_data = [["Risk Level", "Probability"]]
    for label, prob in pred.probabilities.items():
        prob_data.append([label, f"{prob*100:.1f}%"])
    prob_table = Table(prob_data, colWidths=[80*mm, 60*mm])
    prob_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e293b")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f1f5f9"), colors.white]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("ALIGN", (1, 0), (1, -1), "CENTER"),
    ]))
    story.append(prob_table)
    story.append(Spacer(1, 10))

    # SHAP if available
    if exp:
        story.append(Paragraph("Top Contributing Factors (SHAP)", h2_style))
        combined = sorted(zip(exp.feature_names, exp.shap_values, exp.feature_values), key=lambda x: abs(x[1]), reverse=True)
        top = list(combined)[:8]
        shap_data = [["Feature", "Value", "SHAP Impact"]]
        for fname, sv, fval in top:
            shap_data.append([fname.replace("_", " ").title(), f"{fval:.1f}", f"{sv:+.4f}"])
        st = Table(shap_data, colWidths=[75*mm, 35*mm, 50*mm])
        st.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e293b")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f1f5f9"), colors.white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(st)
        story.append(Spacer(1, 10))

    # Advice
    story.append(Paragraph("Recommended Actions", h2_style))
    story.append(Paragraph(RISK_ADVICE[pred.risk_label], body_style))

    if pred.risk_label == 2:
        story.append(Paragraph("Mental Health Resources (India):", h2_style))
        for r in RESOURCES:
            story.append(Paragraph(f"• {r}", body_style))

    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.lightgrey))
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        f"⚠ DISCLAIMER: This report is for informational and screening purposes only and does not constitute a clinical diagnosis. "
        f"Please consult a qualified mental health professional for proper evaluation and treatment.",
        disclaimer_style
    ))
    story.append(Paragraph(
        f"Generated by MindGuard XAI | Model v{pred.model_version} | {datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}",
        disclaimer_style
    ))

    doc.build(story)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=mindguard_report_{prediction_id}.pdf"}
    )
