import {it,expect} from 'vitest';
import path from 'node:path';
import {parseTsv,ocrPage} from '../jobs/ocr.js';
import {config} from '../config.js';
it('TSV conserva filas, unidades, confianza y cajas normalizadas',()=>{
 const tsv='level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n1\t1\t0\t0\t0\t0\t0\t0\t1000\t2000\t-1\t\n5\t1\t1\t1\t1\t1\t100\t200\t20\t30\t96\tS/\n5\t1\t1\t1\t1\t2\t130\t200\t80\t30\t64\t10.00';
 const r=parseTsv(tsv);expect(r.text).toBe('S/ 10.00');expect(r.boxes[0].x).toBe(.1);expect(r.quality.lowConfidence).toBe(1);expect(r.lines).toHaveLength(1);
});
it('OCR real 300 dpi español sobre página física del calendario; nunca aprueba una página',async()=>{
 const r=await ocrPage(path.join(config.officialSourcesDir,'calendario-presencial-2026-ii.pdf'),6,'ocr-contract');
 expect(r.text.length).toBeGreaterThan(50);expect(r.boxes.length).toBeGreaterThan(10);expect(r.dpi).toBe(300);expect(r.engine).toContain('tesseract');expect(r.quality.requiresReview).toBe(true);
},120000);
it('falta de ejecutable genera diagnóstico recuperable',async()=>{
 const original=config.tesseract;config.tesseract='does-not-exist-yachay-ocr';
 try{await expect(ocrPage(path.join(config.officialSourcesDir,'calendario-presencial-2026-ii.pdf'),6,'missing-tool')).rejects.toThrow('OCR_UNAVAILABLE');}finally{config.tesseract=original;}
});
