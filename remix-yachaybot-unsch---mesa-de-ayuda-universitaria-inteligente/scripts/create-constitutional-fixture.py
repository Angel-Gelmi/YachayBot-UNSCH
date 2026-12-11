from reportlab.pdfgen import canvas
from pathlib import Path
target=Path('server/tests/fixtures/D-DEMO-BACH-001.pdf')
c=canvas.Canvas(str(target),pagesize=(595,842),invariant=1)
c.setFont('Helvetica-Bold',13)
c.drawString(45,790,'Reglamento ficticio de bachiller para pruebas RAG')
c.setFont('Helvetica',10)
c.drawString(45,768,'D-DEMO-BACH-001 | versión 1.0')
c.drawString(45,745,'DEMOSTRACIÓN: información ficticia, sin validez institucional')
c.drawString(45,700,'Artículo 1. Para solicitar el bachiller en esta demostración se requiere:')
c.drawString(45,680,'a) constancia de egreso; b) constancia de no adeudo de biblioteca.')
c.save()
