"""Build an English dual-study resume from the supplied CV and portfolio catalog."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from PIL import Image, ImageOps
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/akbope-dual-study-resume-en.pdf'
W,H=A4
c=canvas.Canvas(str(OUT),pagesize=A4)
c.setTitle('Akbope Bakytkeldy | Software Engineering | Dual Study')
c.setAuthor('Akbope Bakytkeldy')
INK='#183F36'; BLUE='#246C59'; MUTED='#506B61'
MINT='#BCECD8'; PALE='#F5FAF6'; LINE='#BDD9CC'
section_number=0
project_number=0
page_number=1
y=0

def p(text,size=9.2,bold=False,color=INK,gap=5):
 global y
 size+=2
 st=ParagraphStyle('body',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.32,textColor=HexColor(color))
 obj=Paragraph(text,st); _,h=obj.wrap(W-88,H); obj.drawOn(c,44,y-h); y-=h+gap
 if y<44: raise ValueError(f'Page overflow: {y}, {text}')

def section(label):
 global y, section_number
 section_number+=1
 y-=7
 c.setFillColor(HexColor(MINT));c.roundRect(14,y-18,23,18,5,fill=1,stroke=0)
 c.setFillColor(HexColor(BLUE));c.setFont('Helvetica-Bold',7)
 c.drawCentredString(25.5,y-12,f'{section_number:02d}')
 y-=4
 p(label.upper(),8.5,True,BLUE,10)


def link(label,url):return f'<a href="{url}" color="{BLUE}">{label}</a>'

def project(name,desc,url=None,details=None):
 global y, project_number
 project_number+=1
 title=name+(f' | {link("View project",url)}' if url else '')
 rows=[(title,9.4,True,3),(desc,9,False,4)]
 if details:rows.append((details,9,False,5))
 height=0
 for text,size,bold,gap in rows:
  size+=2
  q=Paragraph(text,ParagraphStyle('measure',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.32))
  height+=q.wrap(W-88,H)[1]+gap
 pad=6 if page_number>1 else 2
 height+=2*pad
 c.setFillColor(HexColor('#FFFFFF'));c.roundRect(39,y-height+1,W-78,height+4,5,fill=1,stroke=0)
 c.setFillColor(HexColor(MINT));c.roundRect(39,y-height+1,2,height+4,1,fill=1,stroke=0)
 y-=pad
 for text,size,bold,gap in rows:p(text,size,bold,gap=gap)
 y-=pad
 y-=10 if page_number>1 else 5

def background():
 c.setFillColor(HexColor(PALE));c.rect(0,0,W,H,fill=1,stroke=0)
 c.setFillColor(HexColor(MINT));c.rect(0,0,6,H,fill=1,stroke=0)

def footer(n):
 c.setStrokeColor(HexColor(LINE));c.line(44,34,W-44,34)
 c.setFillColor(HexColor(MUTED));c.setFont('Helvetica',7)
 c.drawString(44,21,'AKBOPE BAKYTKELDY  /  DEVELOPMENT & DESIGN')
 c.setFillColor(HexColor(INK));c.roundRect(W-85,12,41,17,8,fill=1,stroke=0)
 c.setFillColor(HexColor(MINT));c.setFont('Helvetica-Bold',7)
 c.drawCentredString(W-64.5,18,f'{n:02d} / 03');c.showPage()

background()
c.setFillColor(HexColor(MINT));c.rect(6,H-190,W-6,190,fill=1,stroke=0)
c.setFillColor(HexColor(BLUE));c.setFont('Helvetica-Bold',8)
c.drawString(44,H-27,'SOFTWARE ENGINEERING  /  DUAL-STUDY PLACEMENT')
c.setFillColor(HexColor(INK));c.setFont('Times-Bold',38)
c.drawString(42,H-68,'Akbope')
c.drawString(42,H-106,'Bakytkeldy')
c.setFont('Helvetica',10);c.drawString(44,H-127,'Frontend / Full-stack / Design')
photo=ImageOps.exif_transpose(Image.open(ROOT/'output/pdf/assets/akbope-resume-photo.jpg'))
c.setFillColor(HexColor(INK));c.roundRect(W-151,H-153,107,119,9,fill=1,stroke=0)
c.drawImage(ImageReader(photo),W-140,H-145,width=84,height=112,mask='auto')
y=H-146
p('Astana, Kazakhstan | '+link('bopebaqytkeldy@gmail.com','mailto:bopebaqytkeldy@gmail.com')+' | +7 777 696 03 09',8.4,gap=5)
p(' &nbsp; / &nbsp; '.join([link('Portfolio','https://akiboupie.vercel.app/'),link('GitHub: aqinaq','https://github.com/aqinaq'),link('LinkedIn','https://www.linkedin.com/in/akbope-bakytkeldy-b8a1332aa/')]),8.8,gap=5)
y=H-202
section('Profile')
p('Senior-year Software Engineering student at Astana IT University focused on frontend and full-stack development and design. Build independent web products from interface design through API development, data storage and automated testing. Interested in contributing to a development team and strengthening engineering skills through practical work.')
p('Availability: work schedule to be agreed with the company and university.',8.8,color=MUTED,gap=3)
section('Education')
p('Astana IT University | BSc in Software Engineering',10,True,gap=3)
section('Technical skills')
p('<b>Languages &amp; frontend:</b> JavaScript, TypeScript, Go, React, responsive interfaces, Vite.<br/><b>Backend &amp; data:</b> Express, API development, PostgreSQL, SQLite, browser storage.<br/><b>Engineering &amp; design:</b> Git, automated testing, CI checks, PWA/offline functionality, UX/UI.<br/><b>Additional:</b> Three.js, Leaflet, PDF.js, AI integration, bilingual interfaces.',9,gap=3)
section('Experience')
p('Qajet Taxi | Visual Designer | Remote',9.5,True,gap=7)
p('Alem.ai Foundation | Industrial Practice | 8 Jun - 4 Jul 2026',9.5,True,gap=3)
p('Studied Go, computer networking and peer-to-peer systems in a peer-learning summer programme.',9,gap=3)
section('Core software projects | 2026')
project('Focus10 | Independent full-stack product','Built a React, Express and PostgreSQL task and time tracker with guest workspaces, account conversion, weekly reports and CSV export.','https://focus10-ten.vercel.app/','Prevented overlapping timers with PostgreSQL locking and a unique index; implemented authentication and session handling. Project includes 127 automated tests.')
project('Agylshyn | Independent learning platform','Built bilingual English practice with answer checking, progressive hints, mistake review, spaced repetition, a teacher view and offline access.','https://aqinaq.github.io/agylshyn/','Developed a structured content pipeline covering 13 books and 21,562 questions, with automated checks for data integrity and answer matching.')

footer(1)
page_number=2
background()
c.setFillColor(HexColor(MINT));c.rect(6,H-80,W-6,80,fill=1,stroke=0)
c.setFillColor(HexColor(INK));c.setFont('Times-Bold',25)
c.drawString(43,H-39,'Ideas into working products.')
c.setFillColor(HexColor(BLUE));c.setFont('Helvetica',8)
c.drawString(44,H-58,'AKBOPE BAKYTKELDY  /  PROJECTS, TRAINING & TEAM EXPERIENCE')
y=H-91
section('Software projects | 2026')
project('Mountain | Independent product, currently testing','Built a private reader with multi-format import, contextual Kazakh translation, vocabulary review, reading progress and SQLite full-text search.','https://mountain-sepia.vercel.app/','Implemented chapter sanitization and one-time device linking; tested account races, reused link codes and schema migration.')
project('HackAlem AI | Team aigaalac | September 2026','Led development of a submitted Kazakh-language city simulator for the Astana Innovations challenge: budget allocation across five policy choices, district scores, 3D feedback and optional AI explanations. Submission score: 87/100.','https://github.com/BAITC-Hacks/hack-7859a9cd-aigaalac')
project('Akanki | Independent study app','Built flashcards, four-rating spaced review, quizzes and file imports; used JavaScript, localStorage and PDF.js for browser-side PDF extraction.','https://akanki.vercel.app/')
project('AIELTS | AI-assisted prototype','Developed bilingual speaking and writing practice with speech input, structured AI feedback and study modes. Scores are practice estimates.','https://aielts-sigma.vercel.app/')
project('JORYQ Travel | Portfolio demo','Built a React/TypeScript travel interface with six tour pages, Leaflet maps, two-tour comparison and PNG postcard export. Booking flows are demonstrations.','https://joryq.vercel.app/')
project('DOS Optics | Independent concept','Designed and built a multilingual frontend prototype with a 3D catalog, filtering, cart states, salon directory and appointment flow. Not a commissioned client project.','https://dosoptics.vercel.app/')
footer(2)
page_number=3
background()
c.setFillColor(HexColor(MINT));c.rect(6,H-80,W-6,80,fill=1,stroke=0)
c.setFillColor(HexColor(INK));c.setFont('Times-Bold',25)
c.drawString(43,H-39,'Design, build. Keep learning.')
c.setFillColor(HexColor(BLUE));c.setFont('Helvetica',8)
c.drawString(44,H-58,'AKBOPE BAKYTKELDY  /  PROJECTS, TRAINING & TEAM EXPERIENCE')
y=H-91
section('More projects | 2026')
project('MammaMia! Studio | Fictional studio demo','Built a React/TypeScript bilingual site with service pages, pricing logic, validated enquiry forms and SVG motion. No live booking backend.','https://mammamia-swart-delta.vercel.app/')
project('BAGYT Academy | Fictional academy demo','Built React/TypeScript course discovery with filters, programme comparison, a rule-based finder and accessible dialogs. Consultation forms are demonstrations.','https://bagyt-mauve.vercel.app/')
project('Sozdoku &amp; Tesokeu | Independent projects','Sozdoku: bilingual vocabulary puzzle in development. Tesokeu: one-word-at-a-time focus reader with a personal bookshelf and adjustable reading pace.')
project('Interactive 3D portfolio | Personal website','Built a React/Three.js portfolio with interactive rooms, project case studies, a graphic-design gallery, camera transitions and keyboard controls.','https://akiboupie.vercel.app/')
section('Training & languages')
p('<b>Cisco Networking Academy:</b> CCNA: Introduction to Networks (Nov 2026); IT Essentials (Feb 2026); Linux Essentials (Oct 2025).<br/><b>AWS Academy badges:</b> Cloud Developing; Cloud Foundations.<br/><b>Huawei courses:</b> AI Basics: Overview of AI; Search and AI (Apr 2025).<br/><b>Languages:</b> Kazakh - native; Russian - fluent; English - B2 (self-assessed).',8.7,gap=3)
section('Leadership & campus involvement')
p('Academic group representative for 23 classmates (2024-present); mentor to 20+ first-year students (2025-2026). Science and Innovation Affairs Committee member (Oct 2025-present); coordinated a guest speaker, venue and event promotion. Student Association copywriter (Dec 2024-May 2025). Volunteer at ICPC Northern Eurasia Final, Red Fest and Astana Finance Days.',8.7,gap=4)
footer(3)
c.save()
print(OUT)
