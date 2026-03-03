import { Request, Response } from 'express';
import { YargitayService } from '../services/yargitay.service';

export class YargitayController {
    static async search(req: Request, res: Response) {
        try {
            const results = await YargitayService.search(req.body);
            // results is { data: { data: [...], ... }, metadata: ... }
            // return results.data which has the actual list in results.data.data
            res.status(200).json({
                success: true,
                data: results.data || {}
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    static async getDecision(req: Request, res: Response) {
        try {
            const { id } = req.query;
            if (!id) throw new Error('ID is required');
            const decision = await YargitayService.getDecision(id as string);
            res.status(200).json({
                success: true,
                data: decision
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // NOTE: Download functionality might require puppeteer on the server
    // For now, return HTML and let the client handle it if possible, 
    // or provide a placeholder for the PDF download route
    static async downloadPdf(req: Request, res: Response) {
        try {
            const { id } = req.query;
            if (!id) throw new Error('ID is required');

            const decision = await YargitayService.getDecision(id as string);
            const html = decision.data; // The raw html string

            // Normally we'd use puppeteer here:
            /*
            const browser = await puppeteer.launch();
            const page = await browser.newPage();
            await page.setContent(html);
            const pdf = await page.pdf({ format: 'A4' });
            await browser.close();
            res.contentType('application/pdf');
            res.send(pdf);
            */

            // For experimental purposes, just sending the HTML back with a hint
            res.status(200).json({
                success: true,
                message: 'PDF generation requires puppeteer to be installed on the server.',
                html: html
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}
