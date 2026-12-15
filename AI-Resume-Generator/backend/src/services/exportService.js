const puppeteer = require('puppeteer');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Link } = require('docx');

/**
 * Renders HTML string into a PDF buffer using Puppeteer.
 * @param {string} htmlContent 
 * @returns {Promise<Buffer>}
 */
const generatePDF = async (htmlContent) => {
  let browser = null;
  try {
    // Launch Puppeteer in headless mode with sandboxing disabled for safety
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set viewport to approximate A4 dimensions
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    
    // Inject the HTML content
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    // Generate PDF buffer
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0mm',
        bottom: '0mm',
        left: '0mm',
        right: '0mm'
      }
    });
    
    return pdfBuffer;
  } catch (error) {
    console.error('Puppeteer PDF generation error:', error);
    throw new Error('Failed to generate PDF document.');
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

/**
 * Programmatically generates a clean Word (.docx) file based on Resume Data.
 * @param {object} resumeData 
 * @returns {Promise<Buffer>}
 */
const generateDOCX = async (resumeData) => {
  try {
    const { personal = {}, skills = {}, education = [], experience = [], internships = [], projects = [], certifications = [], achievements = [] } = resumeData;
    
    const docChildren = [];

    // 1. HEADER (Name, Title, Contact Info)
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: personal.name || 'Your Name', bold: true, size: 32 }),
        ]
      })
    );

    if (personal.title) {
      docChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: personal.title, size: 22, italics: true, color: '4B5563' }),
          ]
        })
      );
    }

    const contactDetails = [];
    if (personal.email) contactDetails.push(personal.email);
    if (personal.phone) contactDetails.push(personal.phone);
    if (personal.location) contactDetails.push(personal.location);
    
    if (contactDetails.length > 0) {
      docChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [
            new TextRun({ text: contactDetails.join('  |  '), size: 18, color: '374151' }),
          ]
        })
      );
    }

    // Social Links
    const socialLinks = [];
    if (personal.linkedin) socialLinks.push(`LinkedIn: ${personal.linkedin}`);
    if (personal.github) socialLinks.push(`GitHub: ${personal.github}`);
    if (personal.portfolio) socialLinks.push(`Portfolio: ${personal.portfolio}`);

    if (socialLinks.length > 0) {
      docChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 240 },
          children: [
            new TextRun({ text: socialLinks.join('  |  '), size: 16, color: '4F46E5' }),
          ]
        })
      );
    }

    // 2. PROFESSIONAL SUMMARY
    if (personal.summary) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'PROFESSIONAL SUMMARY', bold: true, color: '1F2937' }),
          ]
        }),
        new Paragraph({
          spacing: { after: 200 },
          children: [
            new TextRun({ text: personal.summary, size: 20 }),
          ]
        })
      );
    }

    // 3. SKILLS
    const hasSkills = Object.values(skills).some(arr => Array.isArray(arr) && arr.length > 0);
    if (hasSkills) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'TECHNICAL SKILLS', bold: true, color: '1F2937' }),
          ]
        })
      );

      Object.keys(skills).forEach(category => {
        const skillList = skills[category];
        if (Array.isArray(skillList) && skillList.length > 0) {
          const catName = category.charAt(0).toUpperCase() + category.slice(1);
          docChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `${catName}: `, bold: true, size: 18 }),
                new TextRun({ text: skillList.join(', '), size: 18 }),
              ]
            })
          );
        }
      });

      docChildren.push(new Paragraph({ spacing: { after: 120 } }));
    }

    // 4. EXPERIENCE
    if (experience.length > 0) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'PROFESSIONAL EXPERIENCE', bold: true, color: '1F2937' }),
          ]
        })
      );

      experience.forEach(exp => {
        const start = exp.startDate ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
        const end = exp.current ? 'Present' : (exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');
        
        docChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({ text: `${exp.position || 'Position'} `, bold: true, size: 20 }),
              new TextRun({ text: `- ${exp.company || 'Company'} `, bold: true, italics: true, size: 20, color: '4B5563' }),
              new TextRun({ text: `(${start} - ${end})`, size: 18, color: '6B7280' }),
            ]
          })
        );

        if (exp.location) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: exp.location, size: 16, italics: true, color: '6B7280' })
              ]
            })
          );
        }

        // Responsibilities as bullet points
        if (Array.isArray(exp.responsibilities)) {
          exp.responsibilities.forEach(resp => {
            if (resp.trim()) {
              docChildren.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({ text: resp, size: 18 })
                  ]
                })
              );
            }
          });
        }
      });
      docChildren.push(new Paragraph({ spacing: { after: 120 } }));
    }

    // 5. INTERNSHIPS
    if (internships.length > 0) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'INTERNSHIPS', bold: true, color: '1F2937' }),
          ]
        })
      );

      internships.forEach(intern => {
        const start = intern.startDate ? new Date(intern.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
        const end = intern.current ? 'Present' : (intern.endDate ? new Date(intern.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');
        
        docChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({ text: `${intern.position || 'Intern'} `, bold: true, size: 20 }),
              new TextRun({ text: `- ${intern.company || 'Company'} `, bold: true, italics: true, size: 20, color: '4B5563' }),
              new TextRun({ text: `(${start} - ${end})`, size: 18, color: '6B7280' }),
            ]
          })
        );

        if (intern.location) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: intern.location, size: 16, italics: true, color: '6B7280' })
              ]
            })
          );
        }

        if (Array.isArray(intern.responsibilities)) {
          intern.responsibilities.forEach(resp => {
            if (resp.trim()) {
              docChildren.push(
                new Paragraph({
                  bullet: { level: 0 },
                  spacing: { after: 20 },
                  children: [
                    new TextRun({ text: resp, size: 18 })
                  ]
                })
              );
            }
          });
        }
      });
      docChildren.push(new Paragraph({ spacing: { after: 120 } }));
    }

    // 6. PROJECTS
    if (projects.length > 0) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'PROJECTS', bold: true, color: '1F2937' }),
          ]
        })
      );

      projects.forEach(proj => {
        const start = proj.startDate ? new Date(proj.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
        const end = proj.current ? 'Present' : (proj.endDate ? new Date(proj.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');

        docChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({ text: `${proj.title || 'Project'} `, bold: true, size: 20 }),
              new TextRun({ text: `(${start} - ${end})`, size: 18, color: '6B7280' }),
            ]
          })
        );

        if (proj.role) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [
                new TextRun({ text: `Role: ${proj.role}`, size: 16, color: '4B5563', italics: true }),
              ]
            })
          );
        }

        if (Array.isArray(proj.technologies) && proj.technologies.length > 0) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [
                new TextRun({ text: 'Technologies: ', bold: true, size: 18 }),
                new TextRun({ text: proj.technologies.join(', '), size: 18 }),
              ]
            })
          );
        }

        if (proj.contributions) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: proj.contributions, size: 18 })
              ]
            })
          );
        }
      });
      docChildren.push(new Paragraph({ spacing: { after: 120 } }));
    }

    // 7. EDUCATION
    if (education.length > 0) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'EDUCATION', bold: true, color: '1F2937' }),
          ]
        })
      );

      education.forEach(edu => {
        const start = edu.startDate ? new Date(edu.startDate).toLocaleDateString('en-US', { year: 'numeric' }) : '';
        const end = edu.current ? 'Present' : (edu.endDate ? new Date(edu.endDate).toLocaleDateString('en-US', { year: 'numeric' }) : '');

        docChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            children: [
              new TextRun({ text: `${edu.degree || 'Degree'} in ${edu.field || 'Field'} `, bold: true, size: 20 }),
              new TextRun({ text: `- ${edu.institution || 'Institution'} `, bold: true, italics: true, size: 20, color: '4B5563' }),
              new TextRun({ text: `(${start} - ${end})`, size: 18, color: '6B7280' }),
            ]
          })
        );

        if (edu.gpa) {
          docChildren.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `GPA: ${edu.gpa}`, size: 18 })
              ]
            })
          );
        }
      });
      docChildren.push(new Paragraph({ spacing: { after: 120 } }));
    }

    // 8. CERTIFICATIONS
    if (certifications.length > 0) {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 120, after: 60 },
          children: [
            new TextRun({ text: 'CERTIFICATIONS', bold: true, color: '1F2937' }),
          ]
        })
      );

      certifications.forEach(cert => {
        const dateStr = cert.issueDate ? new Date(cert.issueDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
        docChildren.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${cert.title || 'Certification'} `, bold: true, size: 18 }),
              new TextRun({ text: `- ${cert.issuer || 'Issuer'} `, size: 18 }),
              new TextRun({ text: `(${dateStr})`, size: 18, color: '6B7280' }),
            ]
          })
        );
      });
    }

    // Construct the Word document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: docChildren,
        },
      ],
    });

    // Output buffer
    const docBuffer = await Packer.toBuffer(doc);
    return docBuffer;
  } catch (error) {
    console.error('Word DOCX generation error:', error);
    throw new Error('Failed to generate DOCX document.');
  }
};

module.exports = {
  generatePDF,
  generateDOCX
};
