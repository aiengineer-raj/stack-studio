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
        // tag of each row (G| rows set it for the rows after them) and the elevation's place (E row)
        var tagOf = new string[rows.Length];
        double[] elevAt = null;
        {
            string t = "";
            for (int i = 0; i < rows.Length; i++)
            {
                if (rows[i].StartsWith("G|")) { t = rows[i].Substring(2) == "-" ? "" : rows[i].Substring(2); continue; }
                tagOf[i] = t;
                if (rows[i].StartsWith("E|")) { string[] p = rows[i].Split('|'); elevAt = new[] { D(p[1]), D(p[2]), D(p[3]) }; }
            }
        }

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

            // 0. the model's own elevation in place of the drawn one, with dimensions and balloons on the model
            View mElev = null;
            var linked = new HashSet<int>();          // dimension rows made on the model
            var linkedB = new HashSet<string>();      // balloon tags (eb:k) attached to the model
            var placedDetails = new HashSet<string>(); // model detail views made (their drawn geometry is left out)
            string elevInfo = "";
            if (s.Asm != null && s.Mu != null && s.AsmFile != "" && elevAt != null)
            {
                var elog = new System.Text.StringBuilder();
                try
                {
                    mElev = PlaceElevation(doc, s.Mu, s.Asm, s.AsmFile, elevAt[0], elevAt[1], (int)Math.Round(elevAt[2]), elog);
                    if (mElev != null)
                    {
                        var el = new Elev(mElev, doc, s.Mu, s.Asm, elog);
                        el.Ax = elevAt[0];
                        int nd = 0, nb = 0;
                        for (int i = 0; i < rows.Length; i++)
                        {
                            if (tagOf[i] != "ed" || !rows[i].StartsWith("D|")) continue;
                            nd++;
                            string why;
                            bool ok = false;
                            try { ok = LinkDim(el, rows[i].Split('|'), out why); } catch (Exception ex) { why = "error " + ex.Message; }
                            if (ok) linked.Add(i);
                            elog.AppendLine("  dimension " + rows[i].Substring(rows[i].LastIndexOf('|') + 1) + ": " + (ok ? "on the model (" + why + ")" : "drawn (" + why + ")"));
                        }
                        foreach (string r in rows)
                        {
                            if (!r.StartsWith("B|")) continue;
                            string[] p = r.Split('|');
                            if (p.Length > 8 && p[8] != "elev") continue;   // a model detail's balloon: with its view
                            nb++;
                            string why;
                            bool ok = false;
                            try { ok = LinkBalloon(el, p, out why); } catch (Exception ex) { why = "error " + ex.Message; }
                            if (ok) linkedB.Add("eb:" + p[1]);
                            elog.AppendLine("  balloon " + p[7] + ": " + (ok ? "on the model (" + why + ")" : "drawn (" + why + ")"));
                        }
                        elevInfo = "\r\nNOTE|Elevation from the model: " + linked.Count + " of " + nd + " dimensions and " + linkedB.Count + " of " + nb + " balloons on the model (they follow it when it changes).";
                        // model details (base plate plan, chair, gusset, ...)
                        int dMade = 0, dDims = 0, dLinked = 0, dBal = 0, dBalL = 0;
                        var dNames = new List<string>();
                        foreach (string r in rows)
                        {
                            if (!r.StartsWith("M|")) continue;
                            string[] mp = r.Split('|');
                            Elev de = null; View dv = null;
                            try { dv = PlaceDetail(doc, s.Mu, s.AsmFile, mp, elog, out de); } catch (Exception ex) { elog.AppendLine("detail " + mp[1] + " failed: " + ex.Message); }
                            if (dv == null || de == null) continue;
                            dMade++; dNames.Add(mp[1]); placedDetails.Add(mp[1]);
                            for (int i = 0; i < rows.Length; i++)
                            {
                                if (tagOf[i] != "md:" + mp[1] || !rows[i].StartsWith("D|")) continue;
                                dDims++;
                                string why; bool ok = false;
                                try { ok = LinkDim(de, rows[i].Split('|'), out why); } catch (Exception ex) { why = "error " + ex.Message; }
                                if (ok) { linked.Add(i); dLinked++; }
                                elog.AppendLine("  dimension " + rows[i].Substring(rows[i].LastIndexOf('|') + 1) + ": " + (ok ? "on the model (" + why + ")" : "drawn (" + why + ")"));
                            }
                            foreach (string r2 in rows)
                            {
                                if (!r2.StartsWith("B|")) continue;
                                string[] bp = r2.Split('|');
                                if (bp.Length < 9 || bp[8] != mp[1]) continue;
                                dBal++;
                                string why; bool ok = false;
                                try { ok = LinkBalloon(de, bp, out why); } catch (Exception ex) { why = "error " + ex.Message; }
                                if (ok) { linkedB.Add("eb:" + bp[1]); dBalL++; }
                                elog.AppendLine("  balloon " + bp[7] + ": " + (ok ? "on the model (" + why + ")" : "drawn (" + why + ")"));
                            }
                        }
                        if (dMade > 0) elevInfo += "\r\nNOTE|Details from the model (" + string.Join(", ", dNames.ToArray()) + "): " + dLinked + " of " + dDims + " dimensions and " + dBalL + " of " + dBal + " balloons on the model.";
                    }
                    else elevInfo = "\r\nNOTE|Elevation drawn (no model view stood upright).";
                }
                catch (Exception ex) { elevInfo = "\r\nNOTE|Elevation drawn (model view failed: " + ex.Message.Replace("\r", " ").Replace("\n", " ") + ")"; elog.AppendLine("failed: " + ex.Message); }
                StackToSolidWorks.Log("MFG elevation: " + elog.ToString().Replace("\n", "\r\n  "));
                if (scale > 0) sheet.SetScale(1, scale, false, false);   // a view going in resets the sheet scale
                doc.ClearSelection2(true);
            }
            Func<int, bool> skip = delegate (int i)
            {
                string t = tagOf[i] ?? "";
                if (mElev != null && t == "eg") return true;
                if (t.StartsWith("mg:") && placedDetails.Contains(t.Substring(3))) return true;
                return t.StartsWith("eb:") && linkedB.Contains(t);
            };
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
            for (int ri = 0; ri < rows.Length; ri++)
            {
                string r = rows[ri];
                if (skip(ri)) continue;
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
            for (int ri = 0; ri < rows.Length; ri++)
            {
                string r = rows[ri];
                if (!r.StartsWith("D|") || linked.Contains(ri) || skip(ri)) continue;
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
            for (int ri = 0; ri < rows.Length; ri++)
            {
                string r = rows[ri];
                if (!r.StartsWith("T|") || skip(ri)) continue;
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
            return "MFG|" + file + "|" + nLines + "|" + nDims + "|" + nTexts + "|" + pdf + elevInfo + partsNote + flatInfo;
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

    // ---------------- the model's own elevation on the manufacturing sheet ----------------
    // The composed sheet marks its elevation: geometry (G|eg), dimensions (G|ed) and balloons (B rows, G|eb:k). With
    // the chimney assembly open, the model's elevation view goes where the drawn one was (same scale, stack axis and
    // EL 0 at the same place on the sheet), each dimension is made between the model edges at its two ends (so it is
    // a reference dimension that follows the model), and each balloon's leader is attached to the model edge under
    // its arrow. Anything that cannot be matched to the model is plotted as before.

    class EdgeRef { public Edge E; public double[] X, Y; public double X0, X1, Y0, Y1; }
    class CompRef { public Component2 V; public double[] T; public double[] B; public List<EdgeRef> Edges; public string Name; }

    class Elev
    {
        public View V; public ModelDoc2 Doc; public IMathUtility Mu; public double[] VT; bool comVT;
        public List<CompRef> Comps = new List<CompRef>();
        public System.Text.StringBuilder Log;

        static double[] Xf(double[] t, double[] p)
        {
            double s = t.Length > 12 && t[12] != 0 ? t[12] : 1;
            return new[] { (p[0] * t[0] + p[1] * t[3] + p[2] * t[6]) * s + t[9],
                           (p[0] * t[1] + p[1] * t[4] + p[2] * t[7]) * s + t[10],
                           (p[0] * t[2] + p[1] * t[5] + p[2] * t[8]) * s + t[11] };
        }
        // model (assembly) point -> sheet mm
        public double[] Sheet(double[] p)
        {
            double[] q = comVT ? VedaGA.ToSheet(Mu, V, p) : Xf(VT, p);
            return new[] { q[0] * 1000, q[1] * 1000 };
        }

        public Elev(View v, ModelDoc2 doc, IMathUtility mu, ModelDoc2 asm, System.Text.StringBuilder log)
        {
            V = v; Doc = doc; Mu = mu; Log = log;
            VT = (double[])((MathTransform)v.ModelToViewTransform).ArrayData;
            double[] a = Xf(VT, new[] { 0.3, 1.7, -0.9 }), b = VedaGA.ToSheet(mu, v, new[] { 0.3, 1.7, -0.9 });
            comVT = Math.Abs(a[0] - b[0]) + Math.Abs(a[1] - b[1]) > 1e-7;
            if (comVT) log.AppendLine("  view transform read point by point");
            if (asm is PartDoc)
            {
                // a view of one part: its edges are in the view's own model space
                double[] pb = null;
                try { pb = ((PartDoc)asm).GetPartBox(true) as double[]; } catch (Exception) { }
                if (pb == null || pb.Length < 6) pb = new double[] { -10, -10, -10, 10, 10, 10 };
                Comps.Add(new CompRef { V = null, T = new double[] { 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0 }, B = SheetBox(pb), Name = Path.GetFileNameWithoutExtension(asm.GetPathName() ?? "") });
                log.AppendLine("  one part in the view");
                return;
            }
            var asmComps = new List<Component2>();
            var all = ((AssemblyDoc)asm).GetComponents(false) as object[];
            if (all != null) foreach (object o in all) { var c = o as Component2; if (c != null) asmComps.Add(c); }
            var vis = v.GetVisibleComponents() as object[];
            if (vis == null) return;
            foreach (object o in vis)
            {
                var c = o as Component2;
                if (c == null) continue;
                string path = c.GetPathName() ?? "";
                if (path.EndsWith(".SLDASM", StringComparison.OrdinalIgnoreCase)) continue;
                string vn = c.Name2 ?? "";
                Component2 ac = null;
                foreach (Component2 x in asmComps)
                {
                    string an = x.Name2 ?? "";
                    if (an != "" && (vn == an || vn.EndsWith("/" + an, StringComparison.OrdinalIgnoreCase))) { ac = x; break; }
                }
                if (ac == null) continue;
                double[] t = null, bx = null;
                try { t = (double[])ac.Transform2.ArrayData; } catch (Exception) { }
                try { bx = ac.GetBox(false, false) as double[]; } catch (Exception) { }
                if (t == null || bx == null || bx.Length < 6) continue;
                Comps.Add(new CompRef { V = c, T = t, B = SheetBox(bx), Name = Path.GetFileNameWithoutExtension(path) });
            }
            log.AppendLine("  " + Comps.Count + " parts in the elevation view");
        }

        List<EdgeRef> EdgesOf(CompRef c)
        {
            if (c.Edges != null) return c.Edges;
            c.Edges = new List<EdgeRef>();
            object[] ents = null;
            try { ents = V.GetVisibleEntities2(c.V, (int)swViewEntityType_e.swViewEntityType_Edge) as object[]; } catch (Exception) { }
            if (ents == null) return c.Edges;
            foreach (object eo in ents)
            {
                var e = eo as Edge;
                if (e == null) continue;
                try
                {
                    var cp = (CurveParamData)e.GetCurveParams3();
                    const int N = 12;
                    var r = new EdgeRef { E = e, X = new double[N + 1], Y = new double[N + 1], X0 = double.MaxValue, Y0 = double.MaxValue, X1 = double.MinValue, Y1 = double.MinValue };
                    for (int j = 0; j <= N; j++)
                    {
                        var ev = e.Evaluate2(cp.UMinValue + (cp.UMaxValue - cp.UMinValue) * j / N, 0) as double[];
                        double[] q = Sheet(Xf(c.T, new[] { ev[0], ev[1], ev[2] }));
                        r.X[j] = q[0]; r.Y[j] = q[1];
                        r.X0 = Math.Min(r.X0, q[0]); r.X1 = Math.Max(r.X1, q[0]); r.Y0 = Math.Min(r.Y0, q[1]); r.Y1 = Math.Max(r.Y1, q[1]);
                    }
                    c.Edges.Add(r);
                }
                catch (Exception) { }
            }
            return c.Edges;
        }

        static double SegDist(double px, double py, double ax, double ay, double bx, double by, out double qx, out double qy)
        {
            double dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 < 1e-12 ? 0 : ((px - ax) * dx + (py - ay) * dy) / l2;
            t = Math.Max(0, Math.Min(1, t)); qx = ax + t * dx; qy = ay + t * dy;
            return Math.Sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy));
        }

        // kind: 0 any edge, 1 one that shows as a horizontal line, 2 a vertical line
        static bool Kind(EdgeRef r, int kind)
        {
            double w = r.X1 - r.X0, h = r.Y1 - r.Y0;
            return kind == 0 || (kind == 1 ? h < 0.05 && w > 0.2 : w < 0.05 && h > 0.2);
        }

        // The visible edge passing nearest the sheet point (mm), within tol; q = the nearest point on it
        public EdgeRef Near(double px, double py, double tol, int kind, out double[] q, out string comp)
        {
            EdgeRef best = null; double bd = tol; q = null; comp = "";
            foreach (CompRef c in Comps)
            {
                if (px < c.B[0] - tol || px > c.B[2] + tol || py < c.B[1] - tol || py > c.B[3] + tol) continue;
                foreach (EdgeRef r in EdgesOf(c))
                {
                    if (!Kind(r, kind) || px < r.X0 - bd || px > r.X1 + bd || py < r.Y0 - bd || py > r.Y1 + bd) continue;
                    for (int j = 0; j + 1 < r.X.Length; j++)
                    {
                        double qx, qy, d = SegDist(px, py, r.X[j], r.Y[j], r.X[j + 1], r.Y[j + 1], out qx, out qy);
                        if (d < bd) { bd = d; best = r; q = new[] { qx, qy }; comp = c.Name; }
                    }
                }
            }
            return best;
        }

        // A horizontal-looking edge at the point's height (vertical dimensions) or a vertical-looking edge at its
        // x (horizontal dimensions), the nearest along the line, within reach mm
        public EdgeRef Level(double px, double py, bool horizontal, double tol, double reach, out string comp)
        {
            EdgeRef best = null; double bs = double.MaxValue; comp = "";
            foreach (CompRef c in Comps)
            {
                if (horizontal ? (py < c.B[1] - tol || py > c.B[3] + tol || px < c.B[0] - reach || px > c.B[2] + reach)
                               : (px < c.B[0] - tol || px > c.B[2] + tol || py < c.B[1] - reach || py > c.B[3] + reach)) continue;
                foreach (EdgeRef r in EdgesOf(c))
                {
                    if (!Kind(r, horizontal ? 1 : 2)) continue;
                    double off = horizontal ? Math.Abs((r.Y0 + r.Y1) / 2 - py) : Math.Abs((r.X0 + r.X1) / 2 - px);
                    if (off > tol) continue;
                    double gap = horizontal ? Math.Max(0, Math.Max(r.X0 - px, px - r.X1)) : Math.Max(0, Math.Max(r.Y0 - py, py - r.Y1));
                    if (gap > reach) continue;
                    double score = off * 20 + gap;
                    if (score < bs) { bs = score; best = r; comp = c.Name; }
                }
            }
            return best;
        }

        // A horizontal-looking edge running from xa to xb at height y (a circle seen edge-on, ends at its diameter)
        public EdgeRef Span(double xa, double xb, double y, double tol, out string comp)
        {
            EdgeRef best = null; double bs = double.MaxValue; comp = "";
            double lo = Math.Min(xa, xb), hi = Math.Max(xa, xb);
            foreach (CompRef c in Comps)
            {
                if (y < c.B[1] - tol || y > c.B[3] + tol || hi < c.B[0] - tol || lo > c.B[2] + tol) continue;
                foreach (EdgeRef r in EdgesOf(c))
                {
                    if (!Kind(r, 1)) continue;
                    double sc = Math.Abs(r.X0 - lo) + Math.Abs(r.X1 - hi) + Math.Abs((r.Y0 + r.Y1) / 2 - y);
                    if (Math.Abs(r.X0 - lo) > tol || Math.Abs(r.X1 - hi) > tol || Math.Abs((r.Y0 + r.Y1) / 2 - y) > tol) continue;
                    if (sc < bs) { bs = sc; best = r; comp = c.Name; }
                }
            }
            return best;
        }

        public double Ax;   // stack axis on the sheet, mm

        // a model box (x0 y0 z0 x1 y1 z1, m) as a box on the sheet (mm)
        public double[] SheetBox(double[] bx)
        {
            double x0 = double.MaxValue, y0 = double.MaxValue, x1 = double.MinValue, y1 = double.MinValue;
            for (int k = 0; k < 8; k++)
            {
                double[] q = Sheet(new[] { (k & 1) == 0 ? bx[0] : bx[3], (k & 2) == 0 ? bx[1] : bx[4], (k & 4) == 0 ? bx[2] : bx[5] });
                x0 = Math.Min(x0, q[0]); x1 = Math.Max(x1, q[0]); y0 = Math.Min(y0, q[1]); y1 = Math.Max(y1, q[1]);
            }
            return new[] { x0, y0, x1, y1 };
        }

        // closed edges off the centre (holes): their centres on the sheet
        public List<double[]> Holes(double cx, double cy, double minOff)
        {
            var res = new List<double[]>();
            foreach (CompRef c in Comps)
                foreach (EdgeRef r in EdgesOf(c))
                {
                    int n = r.X.Length;
                    if (Math.Abs(r.X[0] - r.X[n - 1]) + Math.Abs(r.Y[0] - r.Y[n - 1]) > 0.01) continue;   // not closed
                    double w = r.X1 - r.X0, h = r.Y1 - r.Y0;
                    if (w < 0.05 || Math.Abs(w - h) > 0.15 * w) continue;                                  // not a round hole seen square-on
                    double mx = (r.X0 + r.X1) / 2, my = (r.Y0 + r.Y1) / 2;
                    if (Math.Sqrt((mx - cx) * (mx - cx) + (my - cy) * (my - cy)) < minOff) continue;
                    res.Add(new[] { mx, my, w });
                }
            return res;
        }

        public bool Select(EdgeRef r, bool append)
        {
            var sd = (SelectData)((SelectionMgr)Doc.SelectionManager).CreateSelectData();
            sd.View = V;
            return ((Entity)r.E).Select4(append, sd);
        }
    }

    // Places the model's elevation: the view (front, back, right or left) in which the stack stands upright and the
    // ladder is on the left, as drawn; scale 1:n; the stack axis at ax and EL 0 at y0 (sheet mm).
    static View PlaceElevation(ModelDoc2 doc, IMathUtility mu, ModelDoc2 asm, string asmFile, double ax, double y0, int n, System.Text.StringBuilder log)
    {
        var dd = (DrawingDoc)doc;
        var box = (double[])((AssemblyDoc)asm).GetBox(0);
        if (box == null || box.Length < 6) throw new Exception("SOLIDWORKS did not give the size of the chimney assembly.");
        double[] ext = { box[3] - box[0], box[4] - box[1], box[5] - box[2] };
        int up = 0; for (int k = 1; k < 3; k++) if (ext[k] > ext[up]) up = k;
        double[] o = { 0, 0, 0 }, top = { 0, 0, 0 }; top[up] = 1;
        double[] lad = null;
        var comps = ((AssemblyDoc)asm).GetComponents(true) as object[];
        if (comps != null)
            foreach (object co in comps)
            {
                var c = co as Component2;
                if (c == null || (c.Name2 ?? "").IndexOf(" - Ladder", StringComparison.Ordinal) < 0) continue;
                var b = c.GetBox(false, false) as double[];
                if (b != null && b.Length >= 6) { lad = new[] { (b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2 }; break; }
            }
        View keep = null; string keptName = "";
        foreach (string name in new[] { "*Front", "*Back", "*Right", "*Left", "*Top", "*Bottom" })
        {
            var v = (View)dd.CreateDrawViewFromModelView3(asmFile, name, ax / 1000, y0 / 1000, 0);
            if (v == null) continue;
            double[] p0 = VedaGA.ToSheet(mu, v, o), p1 = VedaGA.ToSheet(mu, v, top);
            double dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.Sqrt(dx * dx + dy * dy);
            bool upright = len > 1e-9 && Math.Abs(dx) < 0.02 * len;
            if (upright && dy < 0) { v.Angle = Math.PI; doc.EditRebuild3(); }
            bool left = true;
            if (upright && lad != null) { double lx = VedaGA.ToSheet(mu, v, lad)[0] - VedaGA.ToSheet(mu, v, o)[0]; left = lx < -1e-4; }
            if (upright && left) { keep = v; keptName = name; break; }
            if (upright && keep == null) { keep = v; keptName = name; continue; }   // kept in case no view has the ladder on the left
            doc.ClearSelection2(true);
            if (doc.Extension.SelectByID2(v.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) doc.EditDelete();
            doc.ClearSelection2(true);
        }
        // a kept right-hand view that lost to a later one is deleted
        foreach (object vo in (object[])((Sheet)dd.GetCurrentSheet()).GetViews() ?? new object[0])
        {
            var v = vo as View;
            if (v == null || v == keep) continue;
            doc.ClearSelection2(true);
            if (doc.Extension.SelectByID2(v.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) doc.EditDelete();
        }
        doc.ClearSelection2(true);
        if (keep == null) return null;
        ElevViewName = keptName; UpAxis = up; MainElev = keep;
        VedaGA.SetScale(doc, keep, n);
        VedaGA.Move(keep, mu, o, ax / 1000, y0 / 1000);
        doc.EditRebuild3();
        try { keep.SetName2("ELEVATION (MODEL)"); } catch (Exception) { }
        double[] chk = VedaGA.ToSheet(mu, keep, o);
        log.AppendLine(string.Format(IC, "elevation: model view {0} at 1:{1}, EL 0 on the axis at {2:0.0}, {3:0.0} mm (wanted {4:0.0}, {5:0.0}){6}",
            keptName, n, chk[0] * 1000, chk[1] * 1000, ax, y0, lad == null ? ", no ladder" : ""));
        return keep;
    }

    internal static string ElevViewName = "";   // the named view the main elevation was made from
    internal static View MainElev = null;          // the model elevation on sheet 1 (details are taken from it)
    internal static int UpAxis = 1;               // the model axis along the stack

    // A detail as a view of one of the chimney's model files: M|name|file|orient|x|y|anchor|n|rot
    static View PlaceDetail(ModelDoc2 doc, IMathUtility mu, string asmFile, string[] p, System.Text.StringBuilder log, out Elev el)
    {
        el = null;
        var dd = (DrawingDoc)doc;
        string name = p[1], file = Path.Combine(Path.GetDirectoryName(asmFile), Path.GetFileNameWithoutExtension(asmFile) + " - " + p[2]), orient = p[3];
        double px = D(p[4]), py = D(p[5]), n = D(p[7]);
        if (p[2].StartsWith("@") && MainElev != null)
        {
            // a platform by its elevation (@P:el) or a ladder flight by its number (@L:n): found in the chimney assembly
            file = "";
            var top = MainElev.ReferencedDocument as AssemblyDoc;
            var comps = top == null ? null : top.GetComponents(true) as object[];
            if (comps != null)
                foreach (object co in comps)
                {
                    var c = co as Component2;
                    if (c == null) continue;
                    string pn = c.GetPathName() ?? "", fn = Path.GetFileNameWithoutExtension(pn);
                    if (p[2].StartsWith("@P:"))
                    {
                        if (!System.Text.RegularExpressions.Regex.IsMatch(fn, @" - P\d+$")) continue;
                        var bx = c.GetBox(false, false) as double[];
                        double pel = D(p[2].Substring(3));
                        if (bx != null && pel >= bx[UpAxis] - 0.05 && pel <= bx[UpAxis + 3] + 0.05) { file = pn; break; }
                    }
                    else
                    {
                        string want = p[2].Substring(3);
                        if (fn.EndsWith(" - Ladder " + want) || (want == "1" && fn.EndsWith(" - Ladder"))) { file = pn; break; }
                    }
                }
            if (file == "") { log.AppendLine("detail " + name + ": nothing in the assembly for " + p[2]); return null; }
        }
        if (orient == "detail")
        {
            // a detail view of the model elevation: around the point at elevation el, rm to the right of the axis
            if (MainElev == null || !p[6].StartsWith("det:")) { log.AppendLine("detail " + name + ": no model elevation to take it from"); return null; }
            string[] dp = p[6].Substring(4).Split(',');
            double del = D(dp[0]) / 1000, drm = D(dp[1]) / 1000, drd = D(dp[2]) / 1000;
            double[] org = { 0, 0, 0 }, dirv = new double[3]; double best = 0;
            for (int k = 0; k < 3; k++)
            {
                if (k == UpAxis) continue;
                double[] q = { 0, 0, 0 }; q[k] = 1;
                double dx = VedaGA.ToSheet(mu, MainElev, q)[0] - VedaGA.ToSheet(mu, MainElev, org)[0];
                if (Math.Abs(dx) > Math.Abs(best)) { best = dx; dirv = new double[3]; dirv[k] = Math.Sign(dx); }
            }
            double[] tg = new double[3];
            for (int k = 0; k < 3; k++) tg[k] = dirv[k] * drm;
            tg[UpAxis] = del;
            var dv = VedaGA.DetailAt(doc, dd, mu, MainElev, tg, drd, n, px / 1000, py / 1000, "E", log);
            if (dv == null) { log.AppendLine("detail " + name + ": the detail view could not be made"); return null; }
            // centred by its outline (the circle is filled by the shell and the rings), not by its transform, which a
            // new detail view does not always have ready
            var dol = dv.GetOutline() as double[];
            if (dol != null && dol.Length >= 4)
            {
                var pos = (double[])dv.Position;
                dv.Position = new double[] { pos[0] + px / 1000 - (dol[0] + dol[2]) / 2, pos[1] + py / 1000 - (dol[1] + dol[3]) / 2 };
                doc.ForceRebuild3(false);
            }
            // SOLIDWORKS' own "DETAIL E / SCALE" label is hidden: the drawing carries Veda's title
            try
            {
                var anns = dv.GetAnnotations() as object[];
                if (anns != null)
                    foreach (object ao in anns)
                    {
                        var an = ao as Annotation;
                        if (an == null || an.GetType() != (int)swAnnotationType_e.swNote) continue;
                        var nt = an.GetSpecificAnnotation() as Note;
                        string tx = nt == null ? "" : (nt.GetText() ?? "");
                        if (tx.IndexOf("DETAIL", StringComparison.OrdinalIgnoreCase) >= 0 || tx.IndexOf("SCALE", StringComparison.OrdinalIgnoreCase) >= 0)
                            an.Visible = (int)swAnnotationVisibilityState_e.swAnnotationHidden;
                    }
            }
            catch (Exception ex) { log.AppendLine("  label not hidden: " + ex.Message); }
            double[] chk = VedaGA.ToSheet(mu, dv, tg);
            el = new Elev(dv, doc, mu, MainElev.ReferencedDocument as ModelDoc2, log);
            el.Ax = px;
            log.AppendLine(string.Format(IC, "detail {0}: detail of the elevation at EL {1:0.000}, {2:0} mm out, 1:{3:0.##}; centre at {4:0.0}, {5:0.0} mm (wanted {6:0.0}, {7:0.0})",
                name, del, drm * 1000, n, chk[0] * 1000, chk[1] * 1000, px, py));
            return dv;
        }
        if (!File.Exists(file)) { log.AppendLine("detail " + name + ": no file " + Path.GetFileName(file)); return null; }
        double[] o = { 0, 0, 0 }, up = { 0, 0, 0 }; up[UpAxis] = 1;
        var names = new List<string>();
        if (orient == "elev" && ElevViewName != "") names.Add(ElevViewName);
        foreach (string nm in orient == "plan" ? new[] { "*Top", "*Bottom", "*Front", "*Back", "*Right", "*Left" } : new[] { "*Front", "*Back", "*Right", "*Left", "*Top", "*Bottom" })
            if (!names.Contains(nm)) names.Add(nm);
        View keep = null; double bestArea = -1; string kept = "";
        var made = new List<View>();
        foreach (string nm in names)
        {
            var v = (View)dd.CreateDrawViewFromModelView3(file, nm, px / 1000, py / 1000, 0);
            if (v == null) continue;
            made.Add(v);
            double[] a0 = VedaGA.ToSheet(mu, v, o), a1 = VedaGA.ToSheet(mu, v, up);
            double dx = a1[0] - a0[0], dy = a1[1] - a0[1], len = Math.Sqrt(dx * dx + dy * dy);
            if (orient == "plan") { if (len < 1e-6) { keep = v; kept = nm; break; } continue; }
            bool upright = len > 1e-9 && Math.Abs(dx) < 0.02 * len;
            if (!upright) continue;
            if (dy < 0) { v.Angle = Math.PI; doc.EditRebuild3(); }
            if (orient == "elev") { keep = v; kept = nm; break; }
            // face: the view showing the part largest, its far side (from the stack axis) on the right (face, faceflip)
            // or on the left (face-)
            var md = v.ReferencedDocument as ModelDoc2;
            double[] pb = null;
            try { pb = ((PartDoc)md).GetPartBox(true) as double[]; } catch (Exception) { }
            if (pb == null) continue;
            double x0 = double.MaxValue, y0 = double.MaxValue, x1 = double.MinValue, y1 = double.MinValue;
            for (int k = 0; k < 8; k++)
            {
                double[] q = VedaGA.ToSheet(mu, v, new[] { (k & 1) == 0 ? pb[0] : pb[3], (k & 2) == 0 ? pb[1] : pb[4], (k & 4) == 0 ? pb[2] : pb[5] });
                x0 = Math.Min(x0, q[0]); x1 = Math.Max(x1, q[0]); y0 = Math.Min(y0, q[1]); y1 = Math.Max(y1, q[1]);
            }
            bool farRight = (x0 + x1) / 2 > VedaGA.ToSheet(mu, v, o)[0];
            double area = (x1 - x0) * (y1 - y0) * ((farRight == (orient != "face-")) ? 1 : 0.5);
            if (area > bestArea + 1e-9) { bestArea = area; keep = v; kept = nm; }
        }
        foreach (View v in made)
        {
            if (v == keep) continue;
            doc.ClearSelection2(true);
            if (doc.Extension.SelectByID2(v.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) doc.EditDelete();
        }
        doc.ClearSelection2(true);
        if (keep == null) { log.AppendLine("detail " + name + ": no " + orient + " view of " + p[2]); return null; }
        if (orient == "faceflip") { keep.Angle = keep.Angle + Math.PI; doc.EditRebuild3(); }   // a gusset hanging down, shown standing
        keep.UseSheetScale = 0;
        keep.ScaleRatio = new double[] { 1, n };
        doc.EditRebuild3();
        var model = keep.ReferencedDocument as ModelDoc2;
        if (p.Length > 10 && p[10].Contains("hlv"))
            try { keep.SetDisplayMode4(false, (int)swDisplayMode_e.swHIDDEN_GREYED, false, true, false); doc.EditRebuild3(); } catch (Exception) { }
        if (orient == "plan" && p.Length > 8 && (p[8] == "elev" || p[8] == "out") && MainElev != null)
        {
            // turn the plan: 'elev' so a model direction runs across the sheet as on the elevation; 'out' so the part
            // stands out from the axis to the right
            double[] o0 = { 0, 0, 0 }, dirv = new double[3];
            if (p[8] == "elev")
            {
                double best = 0;
                for (int k = 0; k < 3; k++)
                {
                    if (k == UpAxis) continue;
                    double[] q = { 0, 0, 0 }; q[k] = 1;
                    double dx = VedaGA.ToSheet(mu, MainElev, q)[0] - VedaGA.ToSheet(mu, MainElev, o0)[0];
                    if (Math.Abs(dx) > Math.Abs(best)) { best = dx; dirv = new double[3]; dirv[k] = Math.Sign(dx); }
                }
            }
            else
            {
                double[] bx = model is PartDoc ? ((PartDoc)model).GetPartBox(true) as double[] : ((AssemblyDoc)model).GetBox(0) as double[];
                for (int k = 0; k < 3; k++) dirv[k] = k == UpAxis ? 0 : (bx[k] + bx[k + 3]) / 2;
            }
            double[] a0 = VedaGA.ToSheet(mu, keep, o0), a1 = VedaGA.ToSheet(mu, keep, dirv);
            double ang = Math.Atan2(a1[1] - a0[1], a1[0] - a0[0]);
            if (Math.Abs(ang) > 1e-3)
            {
                keep.Angle = keep.Angle - ang;
                doc.EditRebuild3();
                double[] b0 = VedaGA.ToSheet(mu, keep, o0), b1 = VedaGA.ToSheet(mu, keep, dirv);
                double ang2 = Math.Atan2(b1[1] - b0[1], b1[0] - b0[0]);
                if (Math.Abs(ang2) > 0.01) { keep.Angle = keep.Angle + 2 * ang; doc.EditRebuild3(); }   // turned the wrong way
                log.AppendLine(string.Format(IC, "  plan turned {0:0.0} deg ({1})", ang * 180 / Math.PI, p[8]));
            }
        }
        // parts not shown in this detail (e.g. the foundation bolts and nuts in the chair)
        if (p.Length > 9 && p[9] != "")
        {
            string[] pats = p[9].Split(',');
            int hidden = 0;
            Action<DrawingComponent> walk = null;
            walk = delegate (DrawingComponent dc)
            {
                var kids = dc.GetChildren() as object[];
                if (kids == null) return;
                foreach (object ko in kids)
                {
                    var k = ko as DrawingComponent;
                    if (k == null) continue;
                    string nm = "";
                    try { nm = k.Name ?? ""; } catch (Exception) { }
                    bool hit = false;
                    foreach (string pt in pats) if (pt != "" && nm.IndexOf(pt, StringComparison.OrdinalIgnoreCase) >= 0) hit = true;
                    if (hit) { try { k.Visible = false; hidden++; } catch (Exception) { } }
                    else walk(k);
                }
            };
            try { var root = keep.RootDrawingComponent; if (root != null) walk(root); } catch (Exception ex) { log.AppendLine("  hiding parts failed: " + ex.Message); }
            doc.EditRebuild3();
            log.AppendLine("  " + hidden + " parts hidden (" + p[9] + ")");
        }
        Action anchor = delegate
        {
            if (p[6].StartsWith("axis:"))
            {
                double[] at = { 0, 0, 0 }; at[UpAxis] = D(p[6].Substring(5)) / 1000;
                VedaGA.Move(keep, mu, at, px / 1000, py / 1000);
            }
            else
            {
                string[] f = p[6].Substring(4).Split(',');
                double[] bx = model is PartDoc ? ((PartDoc)model).GetPartBox(true) as double[] : ((AssemblyDoc)model).GetBox(0) as double[];
                double x0 = double.MaxValue, y0 = double.MaxValue, x1 = double.MinValue, y1 = double.MinValue;
                for (int k = 0; k < 8; k++)
                {
                    double[] q = VedaGA.ToSheet(mu, keep, new[] { (k & 1) == 0 ? bx[0] : bx[3], (k & 2) == 0 ? bx[1] : bx[4], (k & 4) == 0 ? bx[2] : bx[5] });
                    x0 = Math.Min(x0, q[0]); x1 = Math.Max(x1, q[0]); y0 = Math.Min(y0, q[1]); y1 = Math.Max(y1, q[1]);
                }
                double tx = x0 + D(f[0]) * (x1 - x0), ty = y0 + D(f[1]) * (y1 - y0);
                var pos = (double[])keep.Position;
                keep.Position = new double[] { pos[0] + px / 1000 - tx, pos[1] + py / 1000 - ty };
            }
            doc.EditRebuild3();
        };
        anchor();
        el = new Elev(keep, doc, mu, model, log);
        el.Ax = px;
        // turn a plan so a hole sits at the drawn angle (the holes are equispaced: the nearest one is turned)
        if (p.Length > 8 && p[8].Contains(","))   // a hole turned to an angle (not 'elev' / 'out', done above)
        {
            string[] rr = p[8].Split(',');
            double want = D(rr[0]), pitch = D(rr[1]);
            var hs = el.Holes(px, py, 2);
            if (hs.Count > 0)
            {
                double got = Math.Atan2(hs[0][1] - py, hs[0][0] - px) * 180 / Math.PI;
                double dlt = want - got; dlt = dlt - pitch * Math.Round(dlt / pitch);
                if (Math.Abs(dlt) > 0.2)
                {
                    keep.Angle = keep.Angle + dlt * Math.PI / 180;
                    doc.EditRebuild3();
                    anchor();
                    el = new Elev(keep, doc, mu, model, log); el.Ax = px;
                    hs = el.Holes(px, py, 2);
                    double got2 = hs.Count > 0 ? Math.Atan2(hs[0][1] - py, hs[0][0] - px) * 180 / Math.PI : double.NaN;
                    double miss = want - got2; miss = miss - pitch * Math.Round(miss / pitch);
                    if (Math.Abs(miss) > 0.5)
                    {   // turned the wrong way: the other way round
                        keep.Angle = keep.Angle - 2 * dlt * Math.PI / 180;
                        doc.EditRebuild3(); anchor();
                        el = new Elev(keep, doc, mu, model, log); el.Ax = px;
                    }
                }
                log.AppendLine(string.Format(IC, "  {0} holes found; turned {1:0.0} deg", hs.Count, dlt));
            }
            else log.AppendLine("  no holes found to turn the plan by");
        }
        try { keep.SetName2("DETAIL " + name.ToUpperInvariant()); } catch (Exception) { }
        log.AppendLine(string.Format(IC, "detail {0}: {1} {2} at 1:{3:0.##}", name, Path.GetFileName(file), kept, n));
        return keep;
    }

    static readonly System.Text.RegularExpressions.Regex OneValue = new System.Text.RegularExpressions.Regex(@"^(\D*?)(\d+(?:\.\d+)?)(\D*)$");

    // One elevation dimension between model edges. Returns true when made; the reason otherwise.
    static bool LinkDim(Elev el, string[] p, out string why)
    {
        why = "";
        string dir = p[1], text = string.Join("|", p, 10, p.Length - 10);
        double x1 = D(p[2]), y1 = D(p[3]), x2 = D(p[4]), y2 = D(p[5]), at = D(p[6]), h = D(p[7]), tp = D(p[8]);
        int flags = 0; int.TryParse(p[9], out flags);
        bool sym = (flags & 2) != 0;   // a schedule symbol (FLG. OD., T THK): the dimension follows the model, the text stays
        var m = OneValue.Match(text.Trim());
        if (!sym && !m.Success) { why = "text is not one value"; return false; }
        double want = sym ? double.NaN : D(m.Groups[2].Value);
        const double tol = 0.35, reach = 60;
        EdgeRef a = null, b = null; string ca = "", cb = "";
        double[] q;
        {
            // both ends on one edge (a straight edge measured along its length, a circle across its diameter)
            string c1, c2;
            var s1 = el.Near(x1, y1, tol, 0, out q, out c1); var s2 = el.Near(x2, y2, tol, 0, out q, out c2);
            if (s1 != null && s1 == s2)
            {
                bool along = dir == "h" ? s1.X1 - s1.X0 > 0.2 : s1.Y1 - s1.Y0 > 0.2;
                if (along) { a = s1; ca = c1; }
            }
        }
        if (a != null) { }
        else if (dir == "h")
        {
            // both ends are the ends of one edge seen as a horizontal line (a circle edge-on): its length
            if (Math.Abs(y1 - y2) < 0.05) { a = el.Span(x1, x2, y1, tol, out ca); cb = ""; }
            if (a == null)
            {
                a = el.Near(x1, y1, tol, 2, out q, out ca) ?? el.Level(x1, y1, false, tol, reach, out ca);
                b = el.Near(x2, y2, tol, 2, out q, out cb) ?? el.Level(x2, y2, false, tol, reach, out cb);
                if (a == null || b == null || a == b) { why = "no model edges at both ends"; return false; }
            }
        }
        else
        {
            a = el.Near(x1, y1, tol, 1, out q, out ca) ?? el.Level(x1, y1, true, tol, reach, out ca);
            b = el.Near(x2, y2, tol, 1, out q, out cb) ?? el.Level(x2, y2, true, tol, reach, out cb);
            if (a == null || b == null || a == b) { why = "no model edges at both ends"; return false; }
        }
        var doc = el.Doc;
        doc.ClearSelection2(true);
        if (!el.Select(a, false) || (b != null && !el.Select(b, true))) { doc.ClearSelection2(true); why = "edges could not be selected"; return false; }
        var dim = dir == "h" ? (DisplayDimension)doc.AddHorizontalDimension2(tp / 1000, at / 1000, 0) : (DisplayDimension)doc.AddVerticalDimension2(at / 1000, tp / 1000, 0);
        if (dim == null && b == null && a.X.Length > 1 && Math.Abs(a.X[0] - a.X[a.X.Length - 1]) + Math.Abs(a.Y[0] - a.Y[a.Y.Length - 1]) < 0.01)
        {
            // a whole circle seen square-on: its diameter
            doc.ClearSelection2(true);
            if (el.Select(a, false))
            {
                // a diameter dimension (shown as a straight one it read as the radius): text where Veda's was
                dim = doc.AddDiameterDimension2(dir == "h" ? tp / 1000 : at / 1000, dir == "h" ? at / 1000 : tp / 1000, 0) as DisplayDimension;
            }
        }
        doc.ClearSelection2(true);
        if (dim == null) { why = "SOLIDWORKS made no dimension (" + ca + " / " + cb + ")"; return false; }
        double got = double.NaN;
        try { got = ((Dimension)dim.GetDimension2(0)).SystemValue * 1000; } catch (Exception) { }
        if (sym)
        {
            dim.SetText((int)swDimensionTextParts_e.swDimensionTextAll, text);
            try
            {
                var ann = (Annotation)dim.GetAnnotation();
                var tf = (TextFormat)ann.GetTextFormat(0);
                tf.CharHeight = h / 1000; tf.TypeFaceName = "Arial"; tf.WidthFactor = 0.85;
                ann.SetTextFormat(0, false, tf);
            }
            catch (Exception) { }
            why = string.Format(IC, "{0}, measures {1:0.#}", ca + (cb != "" && cb != ca ? " / " + cb : ""), got);
            return true;
        }
        if (double.IsNaN(got) || Math.Abs(got - want) > 0.6)
        {
            why = string.Format(IC, "model gives {0:0.#} ({1} / {2})", got, ca, cb);
            try { var an = (Annotation)dim.GetAnnotation(); an.Select3(false, null); doc.EditDelete(); } catch (Exception) { }
            doc.ClearSelection2(true);
            return false;
        }
        try { dim.SetPrecision3(m.Groups[2].Value.Contains(".") ? 1 : 0, 0, 0, 0); } catch (Exception) { }
        // Veda's words round the linked value (a diameter dimension brings its own sign: Veda's is left off)
        bool diaDim = false;
        try { diaDim = dim.Type2 == (int)swDimensionType_e.swDiameterDimension; } catch (Exception) { }
        string pre = m.Groups[1].Value;
        if (diaDim) pre = pre.Replace("Ø", "").TrimStart();
        dim.SetText((int)swDimensionTextParts_e.swDimensionTextPrefix, pre);
        dim.SetText((int)swDimensionTextParts_e.swDimensionTextSuffix, m.Groups[3].Value);
        // a diameter sign SOLIDWORKS put into any text part of an edge-on circle's dimension is taken out
        try
        {
            bool dia = dim.Diametric;
            if (dia || text.Contains("O.D"))
            {
                var sb = new System.Text.StringBuilder();
                for (int part = 0; part <= 6; part++) { try { sb.Append(part + "=[" + dim.GetText(part) + "] "); } catch (Exception) { } }
                el.Log.AppendLine("    text parts (type " + dim.Type2 + ", diametric " + dia + "): " + sb.ToString());
            }
        }
        catch (Exception) { }
        foreach (int part in new[] { 1, 2, 3, 4, 5 })
        {
            try
            {
                string tx = dim.GetText(part) ?? "";
                if (tx.Contains("<MOD-DIAM>")) { dim.SetText(part, tx.Replace("<MOD-DIAM>", "")); el.Log.AppendLine("    removed the diameter sign from text part " + part); }
            }
            catch (Exception) { }
        }
        try
        {
            var ann = (Annotation)dim.GetAnnotation();
            var tf = (TextFormat)ann.GetTextFormat(0);
            tf.CharHeight = h / 1000; tf.TypeFaceName = "Arial"; tf.WidthFactor = 0.85;
            ann.SetTextFormat(0, false, tf);
        }
        catch (Exception) { }
        why = ca + (cb != "" && cb != ca ? " / " + cb : "");
        return true;
    }

    // One elevation balloon: its leader attached to the model edge under the arrow, the balloon where it was drawn.
    // Several item numbers: the first carries the leader, the others sit beside it.
    static bool LinkBalloon(Elev el, string[] p, out string why)
    {
        double tx = D(p[2]), ty = D(p[3]), cx = D(p[4]), cy = D(p[5]), r = D(p[6]);
        string[] nums = p[7].Split(',');
        double[] q; string comp;
        var e = el.Near(tx, ty, 1.2, 0, out q, out comp);
        var doc = el.Doc;
        doc.ClearSelection2(true);
        bool sel = false;
        if (e != null)
        {
            // picked at the nearest point of the edge, so the leader lands there; else the edge itself
            try { sel = doc.Extension.SelectByID2("", "EDGE", q[0] / 1000, q[1] / 1000, 0, false, 0, null, 0); } catch (Exception) { }
            if (sel)
            {
                var o = ((SelectionMgr)doc.SelectionManager).GetSelectedObject6(1, -1);
                if (!(o is Edge)) { doc.ClearSelection2(true); sel = false; }
            }
            if (!sel) sel = el.Select(e, false);
        }
        if (!sel)
        {
            // no edge there (a shell or cone seen side-on shows only its silhouette): the silhouette at the arrow,
            // else the part's face just inside it (towards the stack axis)
            double dx = el.Ax - tx, dl = Math.Abs(dx) < 1e-6 ? 1 : Math.Abs(dx);
            string[] kinds = { "SILHOUETTE", "FACE", "FACE" };
            double[] inset = { 0, 0.6, 1.5 };
            for (int k = 0; k < kinds.Length && !sel; k++)
            {
                double px = tx + dx / dl * inset[k];
                doc.ClearSelection2(true);
                try { sel = doc.Extension.SelectByID2("", kinds[k], px / 1000, ty / 1000, 0, false, 0, null, 0); } catch (Exception) { sel = false; }
                if (sel) comp = kinds[k].ToLowerInvariant();
            }
            if (!sel) { doc.ClearSelection2(true); why = "no model edge, silhouette or face at the arrow"; return false; }
        }
        var lead = MakeBalloon(doc, nums[0], cx, cy, true);
        if (lead == null) { why = "no balloon made"; return false; }
        if (lead.GetLeaderCount() < 1)
        {
            try { lead.Select3(false, null); doc.EditDelete(); } catch (Exception) { }
            why = "the balloon did not attach"; return false;
        }
        for (int i = 1; i < nums.Length; i++) MakeBalloon(doc, nums[i], cx + 2 * r * i, cy, false);
        doc.ClearSelection2(true);
        why = comp;
        return true;
    }

    static Annotation MakeBalloon(ModelDoc2 doc, string text, double cx, double cy, bool leader)
    {
        if (!leader) doc.ClearSelection2(true);
        var note = doc.InsertNote(text) as Note;
        doc.ClearSelection2(true);
        if (note == null) return null;
        var ann = (Annotation)note.GetAnnotation();
        try
        {
            var tf = (TextFormat)ann.GetTextFormat(0);
            tf.CharHeight = 0.0025; tf.TypeFaceName = "Arial"; tf.WidthFactor = 0.85;
            ann.SetTextFormat(0, false, tf);
        }
        catch (Exception) { }
        note.SetBalloon((int)swBalloonStyle_e.swBS_Circular, (int)swBalloonFit_e.swBF_2Chars);
        if (!leader) ann.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
        ann.SetPosition2(cx / 1000, cy / 1000, 0);
        return ann;
    }

}
