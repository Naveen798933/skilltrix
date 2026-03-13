const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const generateQRCode = require('./qrGenerator');

/**
 * Generates a PDF Certificate with injected QR code and student details.
 */
async function generateCertificatePDF(certData) {
    return new Promise(async (resolve, reject) => {
        try {
            const { studentName, courseName, score, rank, studentId, certificateId, completionDate } = certData;
            
            // Define paths
            const templatePath = path.join(__dirname, '../../certificates/templates/certificate-template.png');
            const outputPath = path.join(__dirname, `../../certificates/generated/${certificateId}.pdf`);

            // Verify template exists (warning if not, we create blank bg)
            const hasTemplate = fs.existsSync(templatePath);

            const doc = new PDFDocument({
                layout: 'landscape',
                size: 'A4',
            });

            const stream = fs.createWriteStream(outputPath);
            doc.pipe(stream);

            // Add background template if it exists
            if (hasTemplate) {
                doc.image(templatePath, 0, 0, { width: 841.89, height: 595.28 });
            } else {
                // Fallback basic styling if no image template available
                doc.rect(0, 0, 841.89, 595.28).fill('#ffffff');
                doc.rect(20, 20, 801.89, 555.28).stroke('#4F46E5'); // Indigo border
            }

            // Generate Verification QR Code
            // The QR code links to the verification route on the frontend
            const verificationUrl = `https://skilltrix-platform.com/verify-certificate.html?id=${certificateId}`;
            const qrCodeDataUrl = await generateQRCode(verificationUrl);
            const qrBuffer = Buffer.from(qrCodeDataUrl.split(',')[1], 'base64');

            // Inject Data into PDF
            // Note: Coordinate values are approximate and would normally be fine-tuned to fit the specific PNG template
            doc.font('Helvetica-Bold').fontSize(40).fillColor('#0F172A').text('Certificate of Completion', 0, 150, { align: 'center' });
            
            doc.font('Helvetica').fontSize(20).fillColor('#475569').text('This is to proudly certify that', 0, 220, { align: 'center' });
            
            doc.font('Helvetica-BoldOblique').fontSize(35).fillColor('#4F46E5').text(studentName, 0, 260, { align: 'center' });
            
            doc.font('Helvetica').fontSize(20).fillColor('#475569').text('has successfully completed the course', 0, 320, { align: 'center' });
            
            doc.font('Helvetica-Bold').fontSize(25).fillColor('#0F172A').text(courseName, 0, 360, { align: 'center' });
            
            doc.font('Helvetica').fontSize(15).fillColor('#475569').text(`Grade: ${score}% (${rank} Rank)`, 0, 400, { align: 'center' });

            // Bottom Left Details
            doc.fontSize(12).fillColor('#94A3B8').text(`Student ID: ${studentId}`, 50, 500);
            doc.text(`Certificate ID: ${certificateId}`, 50, 520);
            doc.text(`Completed: ${completionDate}`, 50, 540);

            // Print QR Code in bottom right
            doc.image(qrBuffer, 690, 450, { fit: [100, 100] });
            
            doc.end();

            stream.on('finish', () => resolve(outputPath));
            stream.on('error', (err) => reject(err));

        } catch (error) {
            console.error("PDF Generation Error:", error);
            reject(error);
        }
    });
}

module.exports = generateCertificatePDF;
