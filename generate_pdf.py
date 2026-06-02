from reportlab.pdfgen import canvas

def create_dummy_pdf(filename):
    c = canvas.Canvas(filename)
    c.drawString(100, 750, "This is a dummy research paper for RIVE testing.")
    c.drawString(100, 730, "It contains some keywords like profound learning to trigger the analyzer.")
    c.save()

if __name__ == "__main__":
    create_dummy_pdf("test_submission.pdf")
