// Veda chimney manufacturing drawing in SOLIDWORKS: plots a sheet composed by mfg/compose.js (one A0 portrait sheet,
// items in sheet millimetres) onto a new drawing made from the Veda A0 template, fills the title block, and saves
// the drawing and a PDF copy. Lines, circles and arcs go into the sheet's sketch, texts become notes, and dimensions
// become real SOLIDWORKS dimensions (driven, with Veda's text such as "P.C.D 1650") between sketch points.
// Compiled together with StackToSolidWorks.cs (C# 5, mscorlib + System only).
using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;
using SolidWorks.Interop.sldworks;
using SolidWorks.Interop.swconst;

public static class VedaMfg
{
    static readonly CultureInfo IC = CultureInfo.InvariantCulture;
    static double D(string v) { return double.Parse(v, IC); }

    public class Settings
    {
        public string File = "", Template = "", TbDir = "", TbSpec = "", TbLogo = "";
        public List<string[]> Props = new List<string[]>();
        // the chimney assembly, open in SOLIDWORKS, for the linked parts sheet (none: the plotted sheet only)
        public ModelDoc2 Asm = null; public IMathUtility Mu = null; public string AsmFile = "";
    }

    public static string Build(ISldWorks sw, string stem, Settings s)
    {
        if (!File.Exists(s.File)) throw new Exception("The composed drawing file is missing: " + s.File);
        string tpl = s.Template;
        if (tpl == "" || !File.Exists(tpl))
        {
            if (s.TbDir == "" || !File.Exists(s.TbSpec)) throw new Exception("The Veda A0 drawing template is not installed (SolidWorks > Install Veda drawing templates).");
            VedaTitleBlock.BuildWith(sw, s.TbDir, s.TbSpec, s.TbLogo);
            tpl = Path.Combine(s.TbDir, "Veda A0.drwdot");
            if (!File.Exists(tpl)) throw new Exception("The Veda A0 drawing template could not be made.");
        }
        string[] rows = File.ReadAllLines(s.File);
        try { File.Copy(s.File, stem + " - MFG data.txt", true); } catch (Exception) { }   // kept for checking the plot
        double W = 841, H = 1189; int scale = 0;
        foreach (string r in rows) if (r.StartsWith("S|")) { string[] p = r.Split('|'); W = D(p[1]); H = D(p[2]); if (p.Length > 4) int.TryParse(p[4], out scale); }

        try { sw.CloseDoc(stem + " - MFG.SLDDRW"); } catch (Exception) { }   // an earlier copy left open would block the save
        var doc = (ModelDoc2)sw.NewDocument(tpl, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, W / 1000, H / 1000);
        if (doc == null) throw new Exception("SOLIDWORKS could not start a drawing from " + tpl + ".");
        var dd = (DrawingDoc)doc;
        bool askValue = sw.GetUserPreferenceToggle((int)swUserPreferenceToggle_e.swInputDimValOnCreate);
        sw.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swInputDimValOnCreate, false);
        int nLines = 0, nTexts = 0, nDims = 0;
        try
        {
            var sheet = (Sheet)dd.GetCurrentSheet();
            if (scale > 0) sheet.SetScale(1, scale, false, false);   // title block SCALE = the elevation's scale
            // Sketch geometry on a sheet is held in model size: SOLIDWORKS shows it shrunk by the sheet scale, so
            // sketch coordinates are multiplied by the scale (annotations - notes, dimension texts - are in paper size).
            double f = 1;
            try { var pr = sheet.GetProperties2() as double[]; if (pr != null && pr.Length > 3 && pr[2] > 0 && pr[3] > 0) f = pr[3] / pr[2]; } catch (Exception) { }
            dd.EditSheet();
            doc.ClearSelection2(true);
            var sm = doc.SketchManager;
            var groups = new Dictionary<string, List<SketchSegment>>();
            Action<SketchSegment, string, string> keep = delegate (SketchSegment seg, string w, string st)
            {
                if (seg == null) return;
                string key = w + "|" + st;
                if (!groups.ContainsKey(key)) groups[key] = new List<SketchSegment>();
                groups[key].Add(seg); nLines++;
            };
            Func<double, double> m = delegate (double mm) { return mm / 1000; };          // paper position (annotations)
            Func<double, double> g = delegate (double mm) { return mm * f / 1000; };      // sketch geometry

            // 1. geometry
            sm.AddToDB = true; sm.DisplayWhenAdded = false;
            foreach (string r in rows)
            {
                string[] p = r.Split('|');
                switch (p[0])
                {
                    case "L":
                        keep((SketchSegment)sm.CreateLine(g(D(p[1])), g(D(p[2])), 0, g(D(p[3])), g(D(p[4])), 0), p[5], p[6]);
                        break;
                    case "P":
                        {
                            string[] pts = p[4].Split(';');
                            var xy = new List<double[]>();
                            foreach (string q in pts) { string[] c = q.Split(','); xy.Add(new[] { D(c[0]), D(c[1]) }); }
                            int nseg = p[1] == "1" ? xy.Count : xy.Count - 1;
                            for (int i = 0; i < nseg; i++)
                            {
                                double[] a = xy[i], b = xy[(i + 1) % xy.Count];
                                if (Math.Abs(a[0] - b[0]) < 1e-6 && Math.Abs(a[1] - b[1]) < 1e-6) continue;
                                keep((SketchSegment)sm.CreateLine(g(a[0]), g(a[1]), 0, g(b[0]), g(b[1]), 0), p[2], p[3]);
                            }
                            break;
                        }
                    case "C":
                        keep((SketchSegment)sm.CreateCircleByRadius(g(D(p[1])), g(D(p[2])), 0, g(D(p[3]))), p[4], p[5]);
                        break;
                    case "A":
                        {
                            double cx = D(p[1]), cy = D(p[2]), rr = D(p[3]), a0 = D(p[4]) * Math.PI / 180, a1 = D(p[5]) * Math.PI / 180;
                            keep((SketchSegment)sm.CreateArc(g(cx), g(cy), 0, g(cx + rr * Math.Cos(a0)), g(cy + rr * Math.Sin(a0)), 0,
                                g(cx + rr * Math.Cos(a1)), g(cy + rr * Math.Sin(a1)), 0, 1), p[6], p[7]);
                            break;
                        }
                }
            }
            sm.AddToDB = false; sm.DisplayWhenAdded = true;
            foreach (KeyValuePair<string, List<SketchSegment>> kv in groups)
            {
                string[] k = kv.Key.Split('|');
                doc.ClearSelection2(true);
                foreach (SketchSegment seg in kv.Value) seg.Select4(true, null);
                dd.SetLineWidthCustom(D(k[0]) / 1000);
                if (k[1] == "hidden") dd.SetLineStyle("Dashed");
                else if (k[1] == "center") dd.SetLineStyle("Center");
            }
            doc.ClearSelection2(true);

            // 2. dimensions: two sketch points, a horizontal or vertical dimension, Veda's text, driven. The points go on
            //    a hidden layer so no dots show on the sheet or the PDF (the dimensions stay on the normal layer).
            const string ptLayer = "DIM POINTS";
            LayerMgr lm = null;
            try
            {
                lm = (LayerMgr)doc.GetLayerManager();
                if (lm.GetLayer(ptLayer) == null) lm.AddLayer(ptLayer, "Stack Studio dimension anchor points", 0, (int)swLineStyles_e.swLineCONTINUOUS, (int)swLineWeights_e.swLW_THIN);
                var ly = (Layer)lm.GetLayer(ptLayer);
                if (ly != null) { ly.Visible = false; ly.Printable = false; }
                lm.SetCurrentLayer("");
            }
            catch (Exception) { lm = null; }
            foreach (string r in rows)
            {
                if (!r.StartsWith("D|")) continue;
                string[] p = r.Split('|');
                double x1 = D(p[2]), y1 = D(p[3]), x2 = D(p[4]), y2 = D(p[5]), at = D(p[6]), h = D(p[7]), tp = D(p[8]);
                string text = string.Join("|", p, 10, p.Length - 10);
                sm.AddToDB = true;
                var pa = (SketchPoint)sm.CreatePoint(g(x1), g(y1), 0);
                var pb = (SketchPoint)sm.CreatePoint(g(x2), g(y2), 0);
                sm.AddToDB = false;
                if (pa == null || pb == null) continue;
                if (lm != null) { try { pa.Layer = ptLayer; pb.Layer = ptLayer; } catch (Exception) { } }
                doc.ClearSelection2(true);
                pa.Select4(false, null); pb.Select4(true, null);
                DisplayDimension dim = p[1] == "h"
                    ? (DisplayDimension)doc.AddHorizontalDimension2(m(tp), m(at), 0)
                    : (DisplayDimension)doc.AddVerticalDimension2(m(at), m(tp), 0);
                doc.ClearSelection2(true);
                if (dim == null) continue;
                try { ((Dimension)dim.GetDimension2(0)).DrivenState = (int)swDimensionDrivenState_e.swDimensionDriven; } catch (Exception) { }
                dim.SetText((int)swDimensionTextParts_e.swDimensionTextAll, text);
                var ann = (Annotation)dim.GetAnnotation();
                var tf = (TextFormat)ann.GetTextFormat(0);
                tf.CharHeight = h / 1000; tf.TypeFaceName = "Arial"; tf.WidthFactor = 0.85;
                ann.SetTextFormat(0, false, tf);
                nDims++;
            }

            // 3. texts
            foreach (string r in rows)
            {
                if (!r.StartsWith("T|")) continue;
                string[] p = r.Split('|');
                Note(doc, D(p[1]), D(p[2]), D(p[3]), p[4], D(p[5]), p[6] == "1", string.Join("|", p, 7, p.Length - 7));
                nTexts++;
            }
            doc.ClearSelection2(true);

            // 4. linked parts sheet: model views, parts list and balloons (a failure keeps the plotted sheet)
            string partsInfo = "", flatInfo = "";
            if (s.Asm != null && s.Mu != null && s.AsmFile != "")
            {
                try
                {
                    string r = VedaGA.AddPartsSheet(sw, s.Mu, doc, s.Asm, s.AsmFile, W, H);
                    int nl = r.IndexOf('\n');
                    partsInfo = nl < 0 ? r : r.Substring(0, nl);
                    StackToSolidWorks.Log("Parts sheet: " + r.Replace("\n", "\r\n  "));
                }
                catch (Exception ex) { partsInfo = "PARTSERR|" + ex.Message; StackToSolidWorks.Log("Parts sheet failed: " + ex.Message); }
                try
                {
                    string r2 = VedaGA.AddFlatSheet(sw, s.Mu, doc, s.Asm, s.AsmFile, W, H);
                    StackToSolidWorks.Log("Flat-pattern sheet: " + r2.Replace("\n", "\r\n  "));
                    int nl2 = r2.IndexOf('\n'); string head = nl2 < 0 ? r2 : r2.Substring(0, nl2);
                    string[] fp = head.Split('|');
                    if (fp.Length >= 3) flatInfo = "\r\nNOTE|Flat-pattern sheet: " + fp[1] + " sheet-metal parts laid flat with blank size, area and weight.";
                }
                catch (Exception ex) { flatInfo = "\r\nNOTE|Flat-pattern sheet not made: " + ex.Message.Replace("\r", " ").Replace("\n", " "); StackToSolidWorks.Log("Flat-pattern sheet failed: " + ex.Message); }
                try { ((DrawingDoc)doc).ActivateSheet(((Sheet)((DrawingDoc)doc).GetCurrentSheet()).GetName()); } catch (Exception) { }
            }

            // 5. title block (drawing properties) and save
            CustomPropertyManager pm = doc.Extension.get_CustomPropertyManager("");
            foreach (string[] pr in s.Props)
                pm.Add3(pr[0], (int)swCustomInfoType_e.swCustomInfoText, pr[1], (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);
            doc.ForceRebuild3(false);
            doc.ViewZoomtofit2();
            string file = stem + " - MFG.SLDDRW";
            int errors = 0, warnings = 0;
            if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
                (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
                throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
            // PDF copy; if the PDF is open in a viewer (locked), save it under a new name instead of losing it
            string pdf = Path.ChangeExtension(file, ".pdf");
            bool pdfColour = sw.GetUserPreferenceToggle((int)swUserPreferenceToggle_e.swPDFExportInColor);
            sw.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swPDFExportInColor, false);   // black lines on paper, as Veda prints
            for (int n = 0; n < 5; n++)
            {
                string tryPdf = n == 0 ? pdf : Path.ChangeExtension(file, null) + " (" + DateTime.Now.ToString("HHmmss") + (n > 1 ? "-" + n : "") + ").pdf";
                bool ok = false;
                try
                {
                    int e2 = 0, w2 = 0;
                    object pdfData = null;   // every sheet (the plotted sheet and the parts sheet) in the one PDF
                    try { var pd = (ExportPdfData)sw.GetExportFileData((int)swExportDataFileType_e.swExportPdfData); if (pd != null && pd.SetSheets((int)swExportDataSheetsToExport_e.swExportData_ExportAllSheets, null)) pdfData = pd; } catch (Exception) { }
                    ok = doc.Extension.SaveAs3(tryPdf, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
                        (int)swSaveAsOptions_e.swSaveAsOptions_Silent | (int)swSaveAsOptions_e.swSaveAsOptions_Copy, pdfData, null, ref e2, ref w2);
                    ok = ok && File.Exists(tryPdf) && File.GetLastWriteTime(tryPdf) > DateTime.Now.AddMinutes(-2);
                }
                catch (Exception) { }
                if (ok) { pdf = tryPdf; break; }
            }
            sw.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swPDFExportInColor, pdfColour);
            string partsNote = partsInfo.StartsWith("PARTS|")
                ? "\r\nNOTE|Parts sheet: " + partsInfo.Split('|')[1] + " parts listed, " + partsInfo.Split('|')[2] + " detail views, " + partsInfo.Split('|')[3] + " balloons (linked to the model)."
                : partsInfo.StartsWith("PARTSERR|") ? "\r\nNOTE|Parts sheet not made: " + partsInfo.Substring(9).Replace("\r", " ").Replace("\n", " ") : "";
            return "MFG|" + file + "|" + nLines + "|" + nDims + "|" + nTexts + "|" + pdf + partsNote + flatInfo;
        }
        finally
        {
            sw.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swInputDimValOnCreate, askValue);
        }
    }

    // One note with its anchor exactly on (x, y): x is the left end / centre / right end (a = L / C / R) along the
    // text, y the baseline; rot 0 or 90 degrees. Placed as "H8" first (no descenders), measured, moved, then given
    // its real text: the anchor stays put when the text changes.
    static void Note(ModelDoc2 doc, double x, double y, double hmm, string a, double rot, bool underline, string text)
    {
        doc.ClearSelection2(true);
        var note = (Note)doc.InsertNote("H8");
        if (note == null) return;
        var ann = (Annotation)note.GetAnnotation();
        var tf = (TextFormat)ann.GetTextFormat(0);
        tf.CharHeight = hmm / 1000; tf.TypeFaceName = "Arial"; tf.WidthFactor = 0.85;
        tf.Bold = false; tf.Italic = false; tf.Underline = underline;
        ann.SetTextFormat(0, false, tf);
        note.SetTextJustification(a == "C" ? (int)swTextJustification_e.swTextJustificationCenter
            : a == "R" ? (int)swTextJustification_e.swTextJustificationRight : (int)swTextJustification_e.swTextJustificationLeft);
        ann.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
        bool up = Math.Abs(rot - 90) < 1;
        if (up) note.Angle = Math.PI / 2;
        ann.SetPosition2(x / 1000, y / 1000, 0);
        for (int pass = 0; pass < 2; pass++)
        {
            var e = note.GetExtent() as double[];
            if (e == null || e.Length < 6) break;
            double dx, dy;
            if (!up)
            {
                double axp = a == "C" ? (e[0] + e[3]) / 2 : a == "R" ? e[3] : e[0];
                dx = x / 1000 - axp; dy = y / 1000 - e[1];
            }
            else
            {   // reading upwards: the baseline is the right-hand edge, the text runs along +y
                double ayp = a == "C" ? (e[1] + e[4]) / 2 : a == "R" ? e[4] : e[1];
                dx = x / 1000 - e[3]; dy = y / 1000 - ayp;
            }
            if (Math.Abs(dx) < 1e-6 && Math.Abs(dy) < 1e-6) break;
            var pos = ann.GetPosition() as double[];
            if (pos == null) break;
            ann.SetPosition2(pos[0] + dx, pos[1] + dy, 0);
        }
        note.SetText(text);
        doc.ClearSelection2(true);
    }
}
